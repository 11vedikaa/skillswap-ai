import assert from 'node:assert/strict';
import { getLocalDataDir, getLocalDataPath } from '../lib/local-data-store.js';

const dir = getLocalDataDir();
assert.ok(dir, 'expected a local data directory');
assert.ok(dir.includes('skillswap') || dir.includes('tmp') || dir.includes('.local-data'));

const filePath = getLocalDataPath('users.json');
assert.ok(filePath.endsWith('users.json'));
console.log('Local data path check passed:', dir);
