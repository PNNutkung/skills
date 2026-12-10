// The Read log of a verify run (ADR 0027 A17): hooks/verify-read.mjs appends a line per Read of a planned image; verify.mjs seen reads it.
import { createHash } from 'node:crypto';
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const READS_FILE = 'reads.jsonl';

/** Appends { session, path, sha256, time } as one JSON line to <run>/reads.jsonl (mode 0600). */
export function appendRead(run, { session, path, sha256, time }) {
  mkdirSync(run, { recursive: true, mode: 0o700 });
  appendFileSync(join(run, READS_FILE), `${JSON.stringify({ session, path, sha256, time })}\n`, { mode: 0o600 });
}

/** The records of <run>/reads.jsonl; a bad line is skipped, a missing file gives []. */
export function readReads(run) {
  let text = '';
  try { text = readFileSync(join(run, READS_FILE), 'utf8'); } catch { return []; }
  const out = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    try { const r = JSON.parse(line); if (r && typeof r === 'object' && !Array.isArray(r)) out.push(r); } catch { /* skip */ }
  }
  return out;
}

/** sha256 hex of the file's bytes, or null when it cannot be read. */
export function sha256File(abs) {
  try { return createHash('sha256').update(readFileSync(abs)).digest('hex'); } catch { return null; }
}
