import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

function isPlaceholderUri(uri) {
  return /<user>|<password>|xxxxx|your[-_]?/i.test(uri || '');
}

export function isDatabaseConfigured() {
  return Boolean(MONGODB_URI) && !isPlaceholderUri(MONGODB_URI);
}

function getConnectionHelp(error) {
  if (!MONGODB_URI) {
    return 'MONGODB_URI is not configured. Showing demo content instead.';
  }

  if (isPlaceholderUri(MONGODB_URI)) {
    return 'MONGODB_URI still contains placeholder values. Showing demo content instead.';
  }

  if (error?.code === 'ECONNREFUSED' && error?.syscall === 'querySrv') {
    return 'MongoDB Atlas DNS lookup failed. Check the cluster host, DNS/network, and Atlas Network Access.';
  }

  if (error?.code === 'ENOTFOUND' || error?.code === 'ETIMEOUT') {
    return 'MongoDB host could not be reached. Check the cluster hostname, internet connection, DNS, and Atlas Network Access.';
  }

  return 'MongoDB connection failed. Check MONGODB_URI and Atlas Network Access.';
}

export function formatMongoError(error) {
  const detail = error?.message ? ` ${error.message}` : '';
  return `${getConnectionHelp(error)}${detail}`;
}

let cached = global._mongoose;

if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (!isDatabaseConfigured()) {
    throw new Error(getConnectionHelp());
  }

  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 2500,
      })
      .then((mongoose) => mongoose);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw new Error(formatMongoError(error));
  }

  return cached.conn;
}
