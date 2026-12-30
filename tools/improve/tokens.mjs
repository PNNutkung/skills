// The tokens of a round (ADR 0040): all sessions and subagents of this repo folder on this machine since the start, cache included.
import { readFileSync, statSync } from 'node:fs';
import { listTranscripts, projectsRoot, selectSessions } from '../../skills/retro/sessions.mjs';
import { parseTranscript } from '../../skills/retro/transcript.mjs';

const COUNTS = ['input_tokens', 'output_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens'];
export const isCounted = usage => COUNTS.every(key => usage[key] === undefined || usage[key] === null || Number.isFinite(usage[key]));

/** The tokens of one transcript since a time; throws when a line, its time or a number cannot be read. */
function tokensOf(path, start) {
  const mine = readFileSync(path, 'utf8').split('\n').filter(l => l.trim()).filter(l => {
    const { timestamp, message } = JSON.parse(l), at = Date.parse(timestamp);
    if (message?.usage && (Number.isNaN(at) || !isCounted(message.usage))) throw new Error('a line with tokens cannot be read');
    return at >= start;
  });
  const { input, output, cacheRead, cacheCreate } = parseTranscript(mine.join('\n')).tokens;
  return input + output + cacheRead + cacheCreate;
}

/** -> the sum, or null when no session of the round, or a part of one, can be read: an unknown number is not 0. */
export function tokensSince({ root, env, from, now }) {
  const start = Date.parse(from), isOfRepo = m => selectSessions([{ ...m, start: from, end: from }], { repo: root, from, to: from }).length > 0;
  try {
    const written = listTranscripts(projectsRoot(env)).filter(m => statSync(m.path).mtimeMs >= start); // an older file has nothing of this round
    if (!selectSessions(written, { repo: root, from, to: now.toISOString() }).length) return null;
    if (written.some(m => !m.cwds.length && tokensOf(m.path, start))) return null; // it could be of this folder
    return written.filter(isOfRepo).reduce((n, m) => n + tokensOf(m.path, start), 0);
  } catch { return null; }
}
