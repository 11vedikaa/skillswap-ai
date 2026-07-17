import { randomUUID } from 'crypto';
import { readFile, writeFile } from 'fs/promises';
import { ensureLocalDataDir, getLocalDataPath } from '@/lib/local-data-store';

const storePath = getLocalDataPath('users.json');

export async function readLocalUsers() {
  try {
    const raw = await readFile(storePath, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return [];
  }
}

async function writeUsers(users) {
  await ensureLocalDataDir();
  await writeFile(storePath, JSON.stringify(users, null, 2));
}

export async function findLocalUserByEmail(email) {
  const users = await readLocalUsers();
  return users.find((user) => user.email === email.toLowerCase()) || null;
}

export async function findLocalUserById(id) {
  const users = await readLocalUsers();
  return users.find((user) => user._id === id) || null;
}

export async function updateLocalUser(id, update) {
  const users = await readLocalUsers();
  const index = users.findIndex((user) => user._id === id);
  if (index === -1) return null;

  users[index] = {
    ...users[index],
    ...update,
    updatedAt: new Date().toISOString(),
  };
  await writeUsers(users);
  return users[index];
}

export async function addLocalUserCredits(id, amount) {
  const users = await readLocalUsers();
  const index = users.findIndex((user) => user._id === id);
  if (index === -1) return null;

  users[index].credits = (users[index].credits || 0) + amount;
  users[index].updatedAt = new Date().toISOString();
  await writeUsers(users);
  return users[index];
}

export function withoutPassword(user) {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

export async function createLocalUser({ name, email, password, college }) {
  const users = await readLocalUsers();
  const normalizedEmail = email.toLowerCase();

  if (users.some((user) => user.email === normalizedEmail)) {
    const error = new Error('An account with that email already exists');
    error.code = 'DUPLICATE_EMAIL';
    throw error;
  }

  const user = {
    _id: `local-${randomUUID()}`,
    name,
    email: normalizedEmail,
    password,
    college: college || '',
    bio: '',
    avatarSeed: normalizedEmail,
    credits: 4,
    skillsOffered: [],
    skillsWanted: [],
    availability: [],
    ratingAvg: 0,
    ratingCount: 0,
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  await writeUsers(users);

  return user;
}
