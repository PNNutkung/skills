// One exam at a time (ADR 0035, Busy): a lock file made with O_EXCL. A lock of a dead process, an unreadable one or one older than maxAgeMs is taken over.
import { randomUUID } from 'node:crypto';
import { linkSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export const MAX_AGE_MS = 12 * 60 * 60 * 1000;

export function isAlive(pid) {
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}

const read = file => { try { return readFileSync(file, 'utf8'); } catch { return null; } };
const drop = file => rmSync(file, { force: true });
const parse = text => { try { return JSON.parse(text) ?? {}; } catch { return {}; } };

/** True when the lock is ours. Only the holder of `<file>.claim` may replace a dead lock, so two sessions never take the same one over. */
function take(file, mine, isHeld, link) {
  const fresh = `${file}.${randomUUID()}`; // written whole first, then linked: no reader ever sees a half-written lock
  writeFileSync(fresh, mine);
  try {
    for (;;) {
      try { link(fresh, file); return { ok: true }; } catch (e) { if (e.code !== 'EEXIST') throw e; }
      const text = read(file);
      if (text === null) continue; // released just now
      const held = parse(text);
      if (isHeld(held)) return { ok: false, pid: held.pid };
      const claimFile = `${file}.claim`, claim = take(claimFile, mine, isHeld, link); // a claim of a dead process is taken over the same way
      if (!claim.ok) return claim;
      try {
        if (read(file) === text) { renameSync(fresh, file); return { ok: true }; }
      } finally { drop(claimFile); }
    }
  } finally { drop(fresh); }
}

export function acquire(file, { pid = process.pid, now = Date.now(), alive = isAlive, maxAgeMs = MAX_AGE_MS, link = linkSync } = {}) {
  mkdirSync(dirname(file), { recursive: true });
  const mine = JSON.stringify({ pid, at: now, token: randomUUID() });
  const got = take(file, mine, held => Number.isInteger(held.pid) && alive(held.pid) && now - held.at <= maxAgeMs, link);
  if (!got.ok) return got;
  return { ok: true, release() { if (read(file) === mine) drop(file); } };
}
