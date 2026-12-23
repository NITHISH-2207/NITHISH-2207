import fs from 'node:fs/promises';
import path from 'node:path';

export const CACHE_PATH = path.resolve('profile/data/cache.json');
export const LATEST_PATH = path.resolve('profile/data/latest.json');
export const MANUAL_STATS_PATH = path.resolve('profile/manual-stats.json');

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function todayIstIso() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

export function makeRecord({
  platform,
  profileUrl,
  method,
  value = null,
  date = todayIso(),
  status = 'Verified',
  freshness = 'live',
  error = null
}) {
  return { platform, profileUrl, method, value, date, status, freshness, error };
}

export async function readJsonSafe(filePath, fallback = {}) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export async function writeJson(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}
