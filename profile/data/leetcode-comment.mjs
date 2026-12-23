import fs from 'node:fs/promises';
import path from 'node:path';

export const README_PATH = path.resolve('README.md');

export const DEFAULT_LEETCODE_DATA = {
  override: false,
  date: '2026-12-23',
  solved: 359,
  easy: 215,
  medium: 125,
  hard: 19,
  rating: 1383,
  submissions: 624,
  activeDays: 211,
  maxStreak: 68,
  today: 1
};

const LINE_RE = /<!--\s*LEETCODE_DATA:\s*([^>]+?)\s*-->/;

export function formatLeetCodeComment(data) {
  const d = { ...DEFAULT_LEETCODE_DATA, ...data };
  const todayVal = d.today === null || d.today === undefined ? 'null' : Number(d.today);
  return `<!-- LEETCODE_DATA: override=${Boolean(d.override)}, date=${d.date}, solved=${d.solved}, easy=${d.easy}, medium=${d.medium}, hard=${d.hard}, rating=${d.rating}, submissions=${d.submissions}, activeDays=${d.activeDays}, maxStreak=${d.maxStreak}, today=${todayVal} -->`;
}

export function parseLeetCodeComment(readmeText) {
  const match = readmeText.match(LINE_RE);
  if (!match) {
    return { valid: false, warning: 'LEETCODE_DATA comment not found in README.md', data: null };
  }

  const pairs = match[1].split(',').map((p) => p.trim()).filter(Boolean);
  const parsed = {};
  for (const pair of pairs) {
    const eq = pair.indexOf('=');
    if (eq === -1) {
      return { valid: false, warning: `Invalid LEETCODE_DATA token: "${pair}"`, data: null };
    }
    const k = pair.slice(0, eq).trim();
    const v = pair.slice(eq + 1).trim();
    parsed[k] = v;
  }

  const required = ['override', 'date', 'solved', 'easy', 'medium', 'hard', 'rating', 'submissions', 'activeDays', 'maxStreak', 'today'];
  for (const key of required) {
    if (!(key in parsed)) {
      return { valid: false, warning: `Missing LEETCODE_DATA field: ${key}`, data: null };
    }
  }

  if (parsed.override !== 'true' && parsed.override !== 'false') {
    return { valid: false, warning: `Invalid override value "${parsed.override}" (expected true or false)`, data: null };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(parsed.date)) {
    return { valid: false, warning: `Invalid date "${parsed.date}" (expected YYYY-MM-DD)`, data: null };
  }

  const numKeys = ['solved', 'easy', 'medium', 'hard', 'rating', 'submissions', 'activeDays', 'maxStreak'];
  const out = { override: parsed.override === 'true', date: parsed.date };

  for (const nk of numKeys) {
    const n = Number(parsed[nk]);
    if (!Number.isFinite(n) || n < 0) {
      return { valid: false, warning: `Invalid numeric value for ${nk}: "${parsed[nk]}"`, data: null };
    }
    out[nk] = Math.round(n);
  }

  if (parsed.today === 'null' || parsed.today === '') {
    out.today = null;
  } else {
    const t = Number(parsed.today);
    if (!Number.isFinite(t) || t < 0) {
      return { valid: false, warning: `Invalid today value: "${parsed.today}"`, data: null };
    }
    out.today = Math.round(t);
  }

  return { valid: true, warning: null, data: out };
}

export async function readLeetCodeComment() {
  try {
    const text = await fs.readFile(README_PATH, 'utf8');
    const res = parseLeetCodeComment(text);
    if (!res.valid && res.warning) {
      console.warn(`[LEETCODE_DATA warning] ${res.warning}`);
    }
    return res;
  } catch {
    return { valid: false, warning: 'README.md not readable', data: null };
  }
}
