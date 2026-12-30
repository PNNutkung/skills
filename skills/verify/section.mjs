// Pure writer of docs/verify/<slug>.md sections (ADR 0009 A1, A12): code writes each run's section under a hash marker, and a rerun
// replaces only the sections of the items that ran.
import { markedList, markerLine, splitSections } from './marker.mjs';
import { itemState, outcomeLabel } from '../../lib/outcome/outcome.mjs';

export const CAP = 8000;
const FENCE = '```';

/** Output over cap chars keeps its head and tail, and says so. */
export function capOutput(text, cap = CAP) {
  const s = String(text ?? '');
  if (s.length <= cap) return s;
  const half = Math.floor(cap / 2);
  return `${s.slice(0, half)}\n... [cut: the output was ${s.length} chars; the first and last ${half} are kept] ...\n${s.slice(-half)}`;
}

// a line starting with ``` would close the block early, so it gets one leading space
const fenceSafe = s => s.split('\n').map(l => (l.startsWith(FENCE) ? ` ${l}` : l)).join('\n');
// a commit hook that strips trailing whitespace must find nothing to change here, or the section hash breaks; the lookbehind keeps a long run of spaces linear
const trimEnds = s => s.replace(/(?<![ \t])[ \t]+(?=\r?$)/gm, '');
export const oneLine = s => String(s ?? '').replace(/\s*\n\s*/g, ' ').trim();

/** One section: heading, marker, env/run/result/commit/expect/image/want/image-sha256/seen/why lines, the extra lines (perf, ADR 0014) and the output
 *  block. Ends with a blank line. want, image-sha256 and seen (ADR 0027) sit right after image, inside the hashed body. */
export function renderSection({ id, env, run, result, commit, expect, image, want, imageSha, seen, why, extra = [], output }) {
  const lines = [`env: ${oneLine(env)}`, `run: ${oneLine(run)}`, `result: ${oneLine(result)}`];
  if (commit) lines.push(`commit: ${oneLine(commit)}`); // the code that this result is about (ADR 0044)
  if (expect) lines.push(`expect: ${oneLine(expect)}`);
  if (image) lines.push(`image: ${oneLine(image)}`);
  if (want) lines.push(`want: ${oneLine(want)}`);
  if (imageSha) lines.push(`image-sha256: ${oneLine(imageSha)}`);
  if (seen) lines.push(`seen: ${oneLine(seen)}`);
  if (why) lines.push(`why: ${oneLine(why)}`); // inside the hashed body, so a failed section stays intact
  for (const l of extra ?? []) lines.push(oneLine(l));
  lines.push(FENCE, fenceSafe(trimEnds(capOutput(output)).replace(/\n+$/, '')), FENCE);
  const body = `${lines.join('\n')}\n`;
  return `## ${id}\n${markerLine(body)}\n${body}\n`;
}

// ---- image sections (ADR 0027): read the field lines above the output block, and flip one intact section between waiting and pass ----
const FIELDS = { result: 'result', image: 'image', want: 'want', imageSha: 'image-sha256', seen: 'seen' };

/** The field lines above the output block of one section: { result, image, want, imageSha, seen }, null when a line is missing. */
export function sectionFields(text) {
  const out = Object.fromEntries(Object.keys(FIELDS).map(k => [k, null]));
  for (const line of String(text ?? '').split('\n')) {
    if (line.startsWith(FENCE)) break;
    for (const [k, name] of Object.entries(FIELDS)) if (out[k] === null && line.startsWith(`${name}: `)) out[k] = line.slice(name.length + 2).trim();
  }
  return out;
}

/** One field line above the output block, such as `issue: <url>`; null when it is missing. */
export function fieldOf(text, name) {
  for (const line of String(text ?? '').split('\n')) {
    if (line.startsWith(FENCE)) return null;
    if (line.startsWith(`${name}: `)) return line.slice(name.length + 2).trim();
  }
  return null;
}

/** text rebuilt with edit(headLines) applied to the field lines and a new marker; null unless text is one intact code-written section. */
export function rebuild(text, edit) {
  const parts = splitSections(text ?? '');
  const marked = markedList(text ?? '');
  if (parts.length !== 1 || marked.length !== 1 || !marked[0].intact) return null;
  const lines = String(text).split('\n');
  const rest = lines.slice(2);
  const fence = rest.findIndex(l => l.startsWith(FENCE));
  const head = edit(rest.slice(0, fence < 0 ? rest.length : fence));
  if (!head) return null;
  const body = [...head, ...(fence < 0 ? [] : rest.slice(fence))].join('\n');
  return `${lines[0]}\n${markerLine(body)}\n${body}`;
}
const setResult = (head, result) => head.map(l => (l.startsWith('result: ') ? `result: ${result}` : l));
const noSeen = head => head.filter(l => !l.startsWith('seen: '));

/** The section with result: pass and seen: <text> after image-sha256 (or want, or image); null when it is not one intact section with an image. */
export function withSeen(text, { seen }) {
  return rebuild(text, head => {
    const h = noSeen(setResult(head, 'pass'));
    const at = ['image-sha256: ', 'want: ', 'image: '].map(p => h.findIndex(l => l.startsWith(p))).find(i => i >= 0);
    if (at === undefined) return null;
    h.splice(at + 1, 0, `seen: ${oneLine(seen)}`);
    return h;
  });
}

/** The section with result: waiting and no seen line; null when it is not one intact section. */
export const withoutSeen = text => rebuild(text, head => noSeen(setResult(head, 'waiting')));

export const fileHeader = (slug, adrNo) => `# Verify: ${slug} (${adrNo ? `ADR ${adrNo}` : 'claims'})`;

const idOf = text => /^## (\S+)/.exec(text)?.[1] ?? null;

/** md with each new section put in place of the first section of its id (or appended); every other byte stays. */
export function mergeSections(md, sections, header) {
  if (md === null || md === undefined || md === '') return `${header}\n\n${sections.join('')}`;
  const parts = splitSections(md);
  const extra = [];
  for (const text of sections) {
    const id = idOf(text);
    const at = parts.findIndex(p => p.id === id);
    if (at < 0) { extra.push(text); continue; }
    // keep the whitespace that separated the old section from what follows
    const tail = /\s*$/.exec(parts[at].text)[0] || '\n';
    parts[at] = { id, text: text.trimEnd() + tail };
  }
  let out = parts.map(p => p.text).join('');
  if (extra.length) out = `${out}${out.endsWith('\n\n') ? '' : out.endsWith('\n') ? '\n' : '\n\n'}${extra.join('')}`;
  return out;
}

// The outcomes section (ADR 0012 VerifyOut): the id "Outcomes:" holds a colon, so it can never be a DoD item id.
export const OUTCOMES_ID = 'Outcomes:';
const tableCell = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ').trim();

/** The outcome's result from its items' result lines, by the shared rule (ADR 0029 A5): met, not met, not met (accepted) or not run. */
const outcomeResult = (ids, results) => outcomeLabel(ids.map(id => itemState(results[id])));

/** `## Outcomes: met or not` under a marker: one table row per outcome with its result. results = { itemId: result line }. */
export function outcomesSection(outcomes, results = {}) {
  const rows = outcomes.map(o => `| ${[o.metric, o.today, o.target, o.provenBy.join(', '), outcomeResult(o.provenBy, results)].map(tableCell).join(' | ')} |`);
  const body = ['| Metric | Today | Target | Proven by | Result |', '|---|---|---|---|---|', ...rows, ''].join('\n');
  return `## ${OUTCOMES_ID} met or not\n${markerLine(body)}\n${body}`;
}

/** md with any old outcomes section taken out and the new one (if any) put at the end. */
export function placeOutcomes(md, section) {
  const kept = splitSections(md).filter(p => p.id === null || p.id.split(/\s/)[0] !== OUTCOMES_ID).map(p => p.text).join('');
  if (!section) return kept;
  return `${kept}${kept.endsWith('\n\n') ? '' : kept.endsWith('\n') ? '\n' : '\n\n'}${section}`;
}
