// The baseline of a numeric expect (ADR 0032 A6, A9, A20): a plan number as it is, or a command whose output is read with the same `from`.
// A command is tried up to 3 times in total, again only after a non-zero exit, a timeout or no match; a 0 or a text that is not a number gives the same every time, so it is never tried again.
import { captureNumber, fmt, lastCapture } from './number.mjs';
import { runCommand } from './runner.mjs';

export const TRIES_MAX = 3;
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

/** What went wrong on one try, or null when it gave a match. */
function tryProblem(t, from, seconds) {
  if (t.timedOut) return `timeout after ${seconds}s`;
  if (t.exit !== 0) return `exit ${t.exit}`;
  return t.text === null ? `no match for ${from}` : null;
}

/** What judge() takes from a read baseline. */
export const judgedBase = base => base && (base.error === undefined ? { value: base.value } : { error: base.error });

/** -> Promise<{ value, tries } | { error, tries }>; tries: [{ exit, timedOut, text }] (text: the captured text, or null). Never rejects. */
export async function readBaseline(spec, { run = runCommand, cwd, env, timeoutSec } = {}) {
  const b = spec?.baseline;
  if (typeof b === 'number') return { value: b, tries: [] };
  if (!isObject(b)) return { error: 'no baseline', tries: [] };
  const tries = [];
  let problem = null;
  while (tries.length < TRIES_MAX) {
    const r = await run(b.run, { cwd, env, timeoutSec });
    const t = { exit: r.code, timedOut: Boolean(r.timedOut), text: null };
    const cap = !t.timedOut && t.exit === 0 ? lastCapture(spec.from, r.output) : null;
    if (cap) t.text = cap.text;
    tries.push(t);
    problem = tryProblem(t, spec.from, r.seconds);
    if (problem) continue;
    const p = captureNumber(cap);
    return p.error ? { error: p.error, tries } : { value: p.value, tries };
  }
  return { error: `${problem} (${TRIES_MAX} tries)`, tries };
}

/** The baseline: line of a section (A20): every try of a command, or the plan number. */
export function baselineLine(result) {
  const tries = result?.tries ?? [];
  if (!tries.length) return `baseline: ${result?.error ?? `${fmt(result?.value)} (plan)`}`;
  return `baseline: ${tries.map((t, i) => `try ${i + 1} ${tryText(t, result, i === tries.length - 1)}`).join('; ')}`;
}

function tryText(t, result, last) {
  if (t.timedOut) return 'timeout';
  if (t.exit !== 0) return `exit ${t.exit}`;
  if (t.text === null) return 'no match';
  return last && result.error ? result.error : t.text;
}
