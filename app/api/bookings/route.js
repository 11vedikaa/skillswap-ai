import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Booking from '@/models/Booking';
import { pusherServer } from '@/lib/pusher';
import { createLocalBooking, listLocalBookings } from '@/lib/local-interactions';

// GET /api/bookings — everything the current user is teaching or learning
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
  } catch (error) {
    console.warn('Using local bookings list:', error.message);
    return NextResponse.json(await listLocalBookings(session.user.id));
  }

  const bookings = await Booking.find({
    $or: [{ teacher: session.user.id }, { student: session.user.id }],
  })
    .populate('teacher', 'name avatarSeed')
    .populate('student', 'name avatarSeed')
    .sort({ date: -1 })
    .lean();

  return NextResponse.json(bookings);
}

// POST /api/bookings — request a session. Credits are escrowed immediately
// (deducted from the student) so a teacher can trust the request is real,
// but not paid out to the teacher until the session is confirmed complete
// by both sides. This is the core trust mechanism of the credit system.
export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { teacherId, skillName, date, durationHours, message } = body;

  if (!teacherId || !skillName || !date || !durationHours) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }
  if (teacherId === session.user.id) {
    return NextResponse.json({ error: "You can't book a session with yourself" }, { status: 400 });
  }

  try {
    await connectDB();
  } catch (error) {
    console.warn('Creating local booking:', error.message);
    try {
      const booking = await createLocalBooking({
        sessionUser: session.user,
        teacherId,
        skillName,
        date,
        durationHours,
        message,
      });
      return NextResponse.json(booking, { status: 201 });
    } catch (localError) {
      return NextResponse.json(
        { error: localError.message || 'Could not create booking' },
        { status: localError.status || 500 }
      );
    }
  }

  const creditsCost = Math.ceil(Number(durationHours)); // 1 credit per hour, rounded up

  const student = await User.findById(session.user.id);
  const teacher = await User.findById(teacherId);

  if (!teacher) return NextResponse.json({ error: 'Teacher not found' }, { status: 404 });
  if (student.credits < creditsCost) {
    return NextResponse.json(
      { error: `You need ${creditsCost} credits for this session but only have ${student.credits}.` },
      { status: 400 }
    );
  }

  // Escrow: deduct from student now, don't credit teacher until completion.
  student.credits -= creditsCost;
  await student.save();

  const booking = await Booking.create({
    teacher: teacherId,
    student: session.user.id,
    skillName,
    date,
    durationHours,
    creditsCost,
    message: message || '',
    status: 'pending',
  });

  // Real-time notify the teacher's private channel so they see the request instantly.
  try {
    await pusherServer.trigger(`private-user-${teacherId}`, 'booking:new', {
      bookingId: booking._id,
      studentName: student.name,
      skillName,
    });
  } catch (e) {
    console.error('Pusher notify failed (non-fatal):', e.message);
  }

  return NextResponse.json(booking, { status: 201 });
}
