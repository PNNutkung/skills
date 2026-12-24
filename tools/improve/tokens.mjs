// The tokens of a round (ADR 0040): all sessions and subagents of this repo folder on this machine since the start, cache included.
import { readFileSync } from 'node:fs';
import { listTranscripts, projectsRoot, selectSessions } from '../../skills/retro/sessions.mjs';
import { parseTranscript } from '../../skills/retro/transcript.mjs';

const isSince = from => line => { try { return Date.parse(JSON.parse(line).timestamp) >= from; } catch { return false; } };

/** -> the sum, or null when no session of the round can be read: an unknown number is not 0. */
export function tokensSince({ root, env, from, now }) {
  let sessions;
  try { sessions = selectSessions(listTranscripts(projectsRoot(env)), { repo: root, from, to: now.toISOString() }); } catch { return null; }
  if (!sessions.length) return null;
  const start = Date.parse(from);
  return sessions.map(s => parseTranscript(readFileSync(s.path, 'utf8').split('\n').filter(isSince(start)).join('\n')).tokens)
    .reduce((n, t) => n + t.input + t.output + t.cacheRead + t.cacheCreate, 0);
}
