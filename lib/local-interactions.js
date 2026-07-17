import { randomUUID } from 'crypto';
import { readFile, writeFile } from 'fs/promises';
import { demoUsers } from '@/lib/demo-users';
import { addLocalUserCredits, findLocalUserById, withoutPassword } from '@/lib/local-users';
import { ensureLocalDataDir, getLocalDataPath } from '@/lib/local-data-store';

const storePath = getLocalDataPath('interactions.json');

async function readStore() {
  try {
    const raw = await readFile(storePath, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return { bookings: [], conversations: [], messages: [] };
  }
}

async function writeStore(store) {
  await ensureLocalDataDir();
  await writeFile(storePath, JSON.stringify(store, null, 2));
}

async function findUser(id) {
  return withoutPassword(await findLocalUserById(id)) || demoUsers.find((user) => user._id === id) || null;
}

function publicUser(user) {
  if (!user) return null;
  return {
    _id: user._id,
    name: user.name,
    avatarSeed: user.avatarSeed,
    college: user.college,
  };
}

export async function createLocalBooking({ sessionUser, teacherId, skillName, date, durationHours, message }) {
  const teacher = await findUser(teacherId);
  const student = await findUser(sessionUser.id);
  if (!teacher) {
    const error = new Error('Teacher not found');
    error.status = 404;
    throw error;
  }
  if (teacherId === sessionUser.id) {
    const error = new Error("You can't book a session with yourself");
    error.status = 400;
    throw error;
  }

  const booking = {
    _id: `booking-${randomUUID()}`,
    teacher: publicUser(teacher),
    student: publicUser(student) || {
      _id: sessionUser.id,
      name: sessionUser.name,
      avatarSeed: sessionUser.avatarSeed,
    },
    skillName,
    date,
    durationHours: Number(durationHours),
    creditsCost: Math.ceil(Number(durationHours)),
    message: message || '',
    status: 'pending',
    teacherConfirmedComplete: false,
    studentConfirmedComplete: false,
    reviewed: false,
    createdAt: new Date().toISOString(),
  };

  const store = await readStore();
  store.bookings.push(booking);
  await writeStore(store);
  return booking;
}

export async function listLocalBookings(userId) {
  const store = await readStore();
  return store.bookings
    .filter((booking) => booking.teacher?._id === userId || booking.student?._id === userId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

export async function updateLocalBooking(userId, bookingId, action) {
  const store = await readStore();
  const booking = store.bookings.find((item) => item._id === bookingId);

  if (!booking) {
    const error = new Error('Booking not found');
    error.status = 404;
    throw error;
  }

  const isTeacher = booking.teacher?._id === userId;
  const isStudent = booking.student?._id === userId;
  if (!isTeacher && !isStudent) {
    const error = new Error('Not your booking');
    error.status = 403;
    throw error;
  }

  if (action === 'confirm') {
    if (!isTeacher) {
      const error = new Error('Only the teacher can confirm');
      error.status = 403;
      throw error;
    }
    if (booking.status !== 'pending') {
      const error = new Error('Booking is not pending');
      error.status = 400;
      throw error;
    }
    booking.status = 'confirmed';
  } else if (action === 'decline') {
    if (!isTeacher) {
      const error = new Error('Only the teacher can decline');
      error.status = 403;
      throw error;
    }
    if (booking.status !== 'pending') {
      const error = new Error('Booking is not pending');
      error.status = 400;
      throw error;
    }
    booking.status = 'declined';
  } else if (action === 'cancel') {
    if (!['pending', 'confirmed'].includes(booking.status)) {
      const error = new Error('This booking can no longer be cancelled');
      error.status = 400;
      throw error;
    }
    booking.status = 'cancelled';
  } else if (action === 'complete') {
    if (booking.status !== 'confirmed') {
      const error = new Error('Booking must be confirmed before it can be completed');
      error.status = 400;
      throw error;
    }
    if (isTeacher) booking.teacherConfirmedComplete = true;
    if (isStudent) booking.studentConfirmedComplete = true;
    if (isTeacher && booking.student?._id?.startsWith('demo-')) {
      booking.studentConfirmedComplete = true;
    }
    if (isStudent && booking.teacher?._id?.startsWith('demo-')) {
      booking.teacherConfirmedComplete = true;
    }
    if (booking.teacherConfirmedComplete && booking.studentConfirmedComplete) {
      booking.status = 'completed';
      if (!booking.creditsAwarded) {
        await addLocalUserCredits(booking.teacher._id, booking.creditsCost);
        booking.creditsAwarded = true;
      }
    }
  } else {
    const error = new Error('Unknown action');
    error.status = 400;
    throw error;
  }

  booking.updatedAt = new Date().toISOString();
  await writeStore(store);
  return booking;
}

export async function ensureLocalTeachingRequest(teacher) {
  if (!teacher?.skillsOffered?.length) return null;

  const store = await readStore();
  const hasIncoming = store.bookings.some(
    (booking) => booking.teacher?._id === teacher._id && ['pending', 'confirmed'].includes(booking.status)
  );
  if (hasIncoming) return null;

  const skill = teacher.skillsOffered[0];
  const student = demoUsers.find((user) => user._id !== teacher._id) || {
    _id: 'demo-student',
    name: 'Demo Learner',
    avatarSeed: 'demo-learner',
    college: 'SkillSwap Campus',
  };

  const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
  date.setMinutes(0, 0, 0);

  const booking = {
    _id: `booking-${randomUUID()}`,
    teacher: publicUser(teacher),
    student: publicUser(student),
    skillName: skill.name,
    date: date.toISOString(),
    durationHours: 1,
    creditsCost: 1,
    message: `I'd like to learn ${skill.name}.`,
    status: 'pending',
    teacherConfirmedComplete: false,
    studentConfirmedComplete: false,
    reviewed: false,
    createdAt: new Date().toISOString(),
  };

  store.bookings.push(booking);
  await writeStore(store);
  return booking;
}

export async function listLocalConversations(userId) {
  const store = await readStore();
  return store.conversations
    .filter((conversation) => conversation.participants.some((user) => user._id === userId))
    .sort((a, b) => new Date(b.lastMessageAt || b.createdAt) - new Date(a.lastMessageAt || a.createdAt));
}

export async function findOrCreateLocalConversation(userId, otherUserId) {
  const other = await findUser(otherUserId);
  const me = await findUser(userId);
  if (!other) {
    const error = new Error('User not found');
    error.status = 404;
    throw error;
  }

  const store = await readStore();
  let conversation = store.conversations.find((item) => {
    const ids = item.participants.map((user) => user._id);
    return ids.includes(userId) && ids.includes(otherUserId) && ids.length === 2;
  });

  if (!conversation) {
    conversation = {
      _id: `conversation-${randomUUID()}`,
      participants: [
        publicUser(me) || { _id: userId, name: 'You' },
        publicUser(other),
      ],
      lastMessage: '',
      lastMessageAt: null,
      createdAt: new Date().toISOString(),
    };
    store.conversations.push(conversation);
    await writeStore(store);
  }

  return conversation;
}

export async function listLocalMessages(userId, conversationId) {
  const store = await readStore();
  const conversation = store.conversations.find((item) => item._id === conversationId);
  if (!conversation || !conversation.participants.some((user) => user._id === userId)) {
    const error = new Error('Not your conversation');
    error.status = 403;
    throw error;
  }
  return store.messages.filter((message) => message.conversation === conversationId);
}

export async function createLocalMessage(userId, conversationId, text) {
  const store = await readStore();
  const conversation = store.conversations.find((item) => item._id === conversationId);
  if (!conversation || !conversation.participants.some((user) => user._id === userId)) {
    const error = new Error('Not your conversation');
    error.status = 403;
    throw error;
  }

  const message = {
    _id: `message-${randomUUID()}`,
    conversation: conversationId,
    sender: userId,
    text: text.trim(),
    createdAt: new Date().toISOString(),
  };

  store.messages.push(message);
  conversation.lastMessage = message.text.slice(0, 100);
  conversation.lastMessageAt = message.createdAt;
  await writeStore(store);
  return message;
}
