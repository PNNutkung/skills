// The equivalent-mutant file, mutation-equivalent.json (ADR 0011 A16): {"schema": 1, "marks": [{id, file, line, reason, judge}]}. A judge marks a SURVIVOR whose edit no
// input can tell apart from the original; the engine then reports it `equivalent` and leaves it out of the score. A mark applies only while the mutant id (a hash of
// file, line and edit) is the same: once the line changes, the mark marks nothing. The file is data a caller wrote: it is checked, never trusted.
// retro P4: a mark keeps the edit it marks (op, before, after); carryMarks moves a mark whose id is gone to the one survivor with the same edit on a line with
// the same text in the same file (a pure move), with "carried from <old id>" in its reason; a mark whose line text changed is never carried. addMarks refuses
// a judge who is the author of the code (opts.author, which the caller's run records): a judge, not the author, decides that no input can tell them apart.
//   node equivalent.mjs carry --file <mutation-equivalent.json> --result <mutation Result JSON> [--from <the older Result JSON>]
import { existsSync, readFileSync, realpathSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const SCHEMA = 1, REASON_MIN = 20;
const isObject = x => typeof x === 'object' && x !== null && !Array.isArray(x);
const nonEmpty = s => typeof s === 'string' && s !== '';
const wellFormed = m => isObject(m) && nonEmpty(m.id) && nonEmpty(m.file) && Number.isInteger(m.line) && m.line >= 1 && typeof m.reason === 'string' && typeof m.judge === 'string';

/** The marks of a schema 1 document; throws on anything else (the reason's length is checked when a mark is added, not here). */
export function parseMarks(text) {
  let doc;
  try { doc = JSON.parse(text); } catch (e) { throw new Error(`equivalent file: not JSON (${e.message})`); }
  if (!isObject(doc) || doc.schema !== SCHEMA) throw new Error(`equivalent file: want {"schema": ${SCHEMA}, "marks": [...]}`);
  if (!Array.isArray(doc.marks)) throw new Error('equivalent file: marks must be a list');
  const bad = doc.marks.findIndex(m => !wellFormed(m));
  if (bad >= 0) throw new Error(`equivalent file: mark ${bad} needs id, file, line (an integer from 1), reason and judge`);
  return doc.marks;
}

/** The marks in the file at path; [] when there is no file. */
export const readMarks = path => (existsSync(path) ? parseMarks(readFileSync(path, 'utf8')) : []);

// a mark as the file keeps it: the edit (op, before, after) only when known
const stored = ({ id, file, line, reason, judge, op, before, after }) => ({ id, file, line, reason, judge, ...(typeof before === 'string' && typeof after === 'string' ? { op, before, after } : {}) });
function writeMarks(path, marks) {
  const part = `${path}.part`;
  writeFileSync(part, `${JSON.stringify({ schema: SCHEMA, marks: marks.map(stored) }, null, 2)}\n`);
  renameSync(part, path);
}
const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Adds marks to the file (created when missing), each with the edit of its survivor. Refuses, writing nothing, a mark whose id is not a survivor of result,
 *  whose reason is under 20 characters, or whose judge is opts.author (who wrote the code: a name or a list of names). */
export function addMarks(path, marks, result, { author } = {}) {
  if (!Array.isArray(marks)) throw new Error('addMarks: marks must be a list');
  const survivors = new Map((result?.mutants ?? []).filter(m => m.result === 'survived').map(m => [m.id, m]));
  for (const m of marks) {
    if (!wellFormed(m)) throw new Error(`addMarks: a mark needs id, file, line, reason and judge: ${JSON.stringify(m)?.slice(0, 200)}`);
    if (!survivors.has(m.id)) throw new Error(`addMarks: ${m.id} is not a survivor of the result: only a surviving mutant can be marked equivalent`);
    if (m.reason.trim().length < REASON_MIN) throw new Error(`addMarks: the reason for ${m.id} must be at least ${REASON_MIN} characters`);
    if (m.judge.trim() === '') throw new Error(`addMarks: the mark for ${m.id} needs a judge`);
    if ([author ?? []].flat().some(a => typeof a === 'string' && a.trim() && sameName(m.judge, a))) throw new Error(`addMarks: the judge of ${m.id} (${m.judge}) wrote the code: a judge who is not the author marks a survivor equivalent`);
  }
  const have = readMarks(path);
  const added = marks.filter(m => !have.some(h => h.id === m.id)).map(m => { const s = survivors.get(m.id); return { ...m, op: s.op, before: s.before, after: s.after }; });
  writeMarks(path, [...have, ...added]);
  return readMarks(path);
}

/** Moves each mark whose id is not in result to the one survivor of result with the same file, op, line text (before) and edit (after), with
 *  "(carried from <old id>)" after its reason. The edit comes from the mark, else from the older Result `from`. A mark with no known edit, no such survivor,
 *  or more than one stays as it is. Writes the file only when a mark moved. -> { carried: [{ from, to, file, line }], marks } */
export function carryMarks(path, result, { from } = {}) {
  const marks = readMarks(path), mutants = result?.mutants ?? [], ids = new Set(mutants.map(m => m.id));
  const older = new Map((from?.mutants ?? []).map(m => [m.id, m])), taken = new Set(marks.map(m => m.id)), carried = [];
  const next = marks.map(k => {
    const edit = typeof k.before === 'string' ? k : older.get(k.id);
    if (ids.has(k.id) || typeof edit?.before !== 'string') return k;
    const hits = mutants.filter(m => m.result === 'survived' && m.file === k.file && m.op === edit.op && m.before === edit.before && m.after === edit.after && !taken.has(m.id));
    if (hits.length !== 1) return k;
    const [m] = hits;
    taken.add(m.id);
    carried.push({ from: k.id, to: m.id, file: m.file, line: m.line });
    return { ...k, id: m.id, line: m.line, op: m.op, before: m.before, after: m.after, reason: `${k.reason} (carried from ${k.id})` };
  });
  if (carried.length) writeMarks(path, next);
  return { carried, marks: carried.length ? readMarks(path) : marks };
}

/** A mark that may mark a survivor: a reason of REASON_MIN+ characters after trimming and a judge that is not blank (a hand-written file obeys addMarks' rules). */
const counts = m => typeof m?.reason === 'string' && m.reason.trim().length >= REASON_MIN && typeof m.judge === 'string' && m.judge.trim() !== '';

/** A new mutant list: each survivor whose id has a valid mark (see counts) becomes `equivalent`; nothing else changes. */
export function applyMarks(mutants, marks) {
  const ids = new Set(marks.filter(counts).map(m => m.id));
  return mutants.map(m => (m.result === 'survived' && ids.has(m.id) ? { ...m, result: 'equivalent' } : { ...m }));
}

// ---------------------------------------------------------------- the carry command
const USAGE = 'usage: equivalent.mjs carry --file <mutation-equivalent.json> --result <mutation Result JSON> [--from <the older Result JSON>]';
/** argv after the script -> { code, out }: exit 0 with {ok, carried}, 2 with {ok: false, error} for a usage error or a file it cannot read. */
export function main(argv) {
  const [cmd, ...rest] = argv, o = {};
  for (let i = 0; i < rest.length; i += 2) {
    const k = { '--file': 'file', '--result': 'result', '--from': 'from' }[rest[i]];
    if (!k || rest[i + 1] === undefined) return { code: 2, out: { ok: false, error: USAGE } };
    o[k] = rest[i + 1];
  }
  if (cmd !== 'carry' || !o.file || !o.result) return { code: 2, out: { ok: false, error: USAGE } };
  try {
    const read = f => JSON.parse(readFileSync(f, 'utf8'));
    const r = carryMarks(o.file, read(o.result), o.from ? { from: read(o.from) } : {});
    return { code: 0, out: { ok: true, carried: r.carried } };
  } catch (e) { return { code: 2, out: { ok: false, error: e.message } }; }
}

const self = () => { try { return realpathSync(fileURLToPath(import.meta.url)); } catch { return null; } };
if (process.argv[1] && (() => { try { return realpathSync(process.argv[1]); } catch { return null; } })() === self()) {
  const { code, out } = main(process.argv.slice(2));
  console.log(JSON.stringify(out));
  process.exitCode = code;
}
