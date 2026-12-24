// The tokens of a round (ADR 0040): all sessions and subagents of this repo folder on this machine since the start, cache included.
import { readFileSync } from 'node:fs';
import { listTranscripts, projectsRoot, selectSessions } from '../../skills/retro/sessions.mjs';
import { parseTranscript } from '../../skills/retro/transcript.mjs';

const EVER = { from: '', to: '\uffff' };
const timeOf = line => Date.parse(JSON.parse(line).timestamp);

/** The tokens of one transcript since a time, or null when a line with tokens has no time. */
function tokensOf(path, start) {
  const lines = readFileSync(path, 'utf8').split('\n').filter(l => l.trim());
  if (lines.some(l => Number.isNaN(timeOf(l)) && JSON.parse(l).message?.usage)) return null;
  const { input, output, cacheRead, cacheCreate } = parseTranscript(lines.filter(l => timeOf(l) >= start).join('\n')).tokens;
  return input + output + cacheRead + cacheCreate;
}

/** -> the sum, or null when no session of the round, or a part of one, can be read: an unknown number is not 0. */
export function tokensSince({ root, env, from, now }) {
  try {
    const all = listTranscripts(projectsRoot(env)), sessions = selectSessions(all, { repo: root, from, to: now.toISOString() });
    const timeless = selectSessions(all.map(m => ({ ...m, start: '0', end: '0', isTimeless: !m.start })), { repo: root, ...EVER }).filter(m => m.isTimeless && m.summary.toolCalls + m.summary.models.length > 0);
    if (!sessions.length || timeless.length || sessions.some(s => s.summary.badLines)) return null;
    const counts = sessions.map(s => tokensOf(s.path, Date.parse(from)));
    return counts.includes(null) ? null : counts.reduce((a, b) => a + b, 0);
  } catch { return null; }
}
