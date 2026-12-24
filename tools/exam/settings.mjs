// The exam's fixed values (ADR 0035): one JSON file, every key required, an unknown key refused. Node 22+, no dependencies.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export class SettingsError extends Error {}

const whole = v => Number.isInteger(v) && v >= 1;
const text = v => typeof v === 'string' && v.trim() !== '';
const globs = v => Array.isArray(v) && v.length > 0 && v.every(text);
const usd = v => Number.isFinite(v) && v > 0;
const LOOP = { linesMax: whole, candidatesMax: whole, costMaxUsd: usd };
const loop = v => Boolean(v) && Object.keys(v).length === Object.keys(LOOP).length && Object.entries(LOOP).every(([key, good]) => good(v[key]));
const KEYS = {
  model: [text, 'a model name'],
  runsPerCase: [whole, 'a whole number from 1'],
  maxTurns: [whole, 'a whole number from 1'],
  practiceMin: [whole, 'a whole number from 1'],
  hiddenCount: [whole, 'a whole number from 1'],
  costMaxUsd: [usd, 'a number above 0'],
  concurrency: [v => whole(v) && v <= 8, 'a whole number from 1 to 8'],
  examRepo: [v => typeof v === 'string' && /^[\w.-]+\/[\w.-]+$/.test(v), 'owner/name'],
  judged: [globs, 'a list of globs'],
  locked: [globs, 'a list of globs'],
  loop: [loop, '{linesMax, candidatesMax, costMaxUsd}: whole numbers from 1 and a number above 0'],
  textCapBytes: [whole, 'a whole number from 1'],
  textRoomBytes: [whole, 'a whole number from 1'],
};

export function parseSettings(raw, file) {
  let s;
  try { s = JSON.parse(raw); } catch (e) { throw new SettingsError(`${file} is not JSON: ${e.message}`); }
  if (!s || typeof s !== 'object' || Array.isArray(s)) throw new SettingsError(`${file} must hold one object`);
  for (const key of Object.keys(s)) if (!Object.hasOwn(KEYS, key)) throw new SettingsError(`${file}: unknown key ${key}`);
  for (const [key, [good, want]] of Object.entries(KEYS)) if (!good(s[key])) throw new SettingsError(`${file}: ${key} must be ${want}`);
  return s;
}

export function loadSettings(root) {
  const file = join(root, 'tools', 'exam', 'settings.json');
  let raw;
  try { raw = readFileSync(file, 'utf8'); } catch (e) { throw new SettingsError(`cannot read ${file}: ${e.code}`); }
  return parseSettings(raw, file);
}
