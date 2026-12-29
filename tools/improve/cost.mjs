// What a problem cost (ADR 0049): the minutes and the tokens between 2 lines of a session record. Only the numbers leave this file: no message names a path or a text.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { isCounted } from './tokens.mjs';

const MINUTE = 60_000, PAUSE_MAX = 30 * MINUTE;
/** Most raw tokens are cheap reads of the cache. These are the price steps of the models in use, for input = 1 (public price page, 2026-12-29). */
const WEIGHTS = { input: 1, output: 5, write5m: 1.25, write1h: 2, read: 0.05 };

const UNREAD = 'the 2 lines of "lost" cannot be read, or a line between them: give the path and the line numbers of the session record, or "unknown"';

/** ["<record>:<first line>", "<record>:<last line>"] -> { path, first, last }; "unknown" -> null */
export function rangeOf(lost, cwd) {
  if (lost === 'unknown') return null;
  const [a, b, ...more] = Array.isArray(lost) ? lost.map(ref => /^(.+):([1-9]\d*)$/.exec(ref)) : [];
  if (!a || !b || more.length) throw new Error('signals.json must say what was lost: "lost": ["<record>:<first line>", "<record>:<last line>"], or "lost": "unknown"');
  const [path, other] = [a, b].map(m => resolve(cwd, m[1])), [first, last] = [a, b].map(m => Number(m[2]));
  if (path !== other || first >= last) throw new Error('"lost" needs 2 lines of one record, the first one before the last one');
  return { path, first, last };
}
/** The folder with the records of the agents that a session started: costOf() counts them for the session. */
const helpersIn = path => join(path.replace(/\.jsonl$/, ''), 'subagents');
const isHelperOf = (a, b) => a.path.startsWith(helpersIn(b.path) + sep);
export const isShared = (a, b) => (a.path === b.path ? a.first <= b.last && b.first <= a.last : isHelperOf(a, b) || isHelperOf(b, a));

const readLines = path => readFileSync(path, 'utf8').split('\n');
const parse = list => list.filter(l => l.trim()).map(l => JSON.parse(l));
const timeOf = line => Date.parse(line.timestamp);

function weigh(usage) {
  if (!isCounted(usage)) throw new Error('a number cannot be read');
  const writes = usage.cache_creation_input_tokens ?? 0, long = usage.cache_creation?.ephemeral_1h_input_tokens ?? 0;
  return (usage.input_tokens ?? 0) * WEIGHTS.input + (usage.output_tokens ?? 0) * WEIGHTS.output + (usage.cache_read_input_tokens ?? 0) * WEIGHTS.read
    + (writes - long) * WEIGHTS.write5m + long * WEIGHTS.write1h;
}
/** A message stands on many lines with the same usage: it counts one time. A line with no message id counts alone. */
const tokensOf = list => [...new Map(list.filter(l => l.message?.usage).map((l, i) => [l.message.id ?? i, l.message.usage])).values()].reduce((n, usage) => n + weigh(usage), 0);

function helpersOf(path) {
  const folder = helpersIn(path);
  return existsSync(folder) ? readdirSync(folder, { recursive: true }).filter(n => n.endsWith('.jsonl')).map(n => join(folder, n)) : [];
}

/** -> { minutes, tokens }: a pause over 30 minutes is no lost time; the agents that worked between the 2 times count with their tokens. */
export function costOf({ path, first, last }) {
  try {
    const all = readLines(path), mine = parse(all.slice(first - 1, last)), from = timeOf(JSON.parse(all[first - 1])), to = timeOf(JSON.parse(all[last - 1]));
    const times = mine.filter(l => l.timestamp !== undefined).map(timeOf).sort((a, b) => a - b);
    if ([from, to, ...times].some(Number.isNaN)) throw new Error('a time cannot be read');
    const gaps = times.slice(1).map((t, i) => t - times[i]).filter(gap => gap <= PAUSE_MAX);
    const helpers = helpersOf(path).map(p => tokensOf(parse(readLines(p)).filter(l => timeOf(l) >= from && timeOf(l) <= to)));
    return { minutes: Math.round(gaps.reduce((a, b) => a + b, 0) / MINUTE), tokens: Math.round(helpers.reduce((a, b) => a + b, tokensOf(mine))) };
  } catch { throw new Error(UNREAD); }
}
