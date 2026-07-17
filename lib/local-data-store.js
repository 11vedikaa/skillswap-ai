import { mkdir } from 'fs/promises';
import os from 'os';
import path from 'path';

function isServerlessRuntime() {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY);
}

export function getLocalDataDir() {
  if (process.env.LOCAL_DATA_DIR) {
    return process.env.LOCAL_DATA_DIR;
  }

  if (isServerlessRuntime()) {
    return path.join(os.tmpdir(), '.local-data');
  }

  return path.join(process.cwd(), '.local-data');
}

export function getLocalDataPath(fileName) {
  return path.join(getLocalDataDir(), fileName);
}

export async function ensureLocalDataDir() {
  const dir = getLocalDataDir();
  await mkdir(dir, { recursive: true });
  return dir;
}
