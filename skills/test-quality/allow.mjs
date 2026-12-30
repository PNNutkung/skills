// The opt-out tag of the test-quality check (ADR 0028 A7, A20, DoD Allow): `// allow: <check> <id>` or `# allow: <check> <id>` in the comment block
// right above a test or a line, or at the end of that line. It counts only when the id is a DoD item id or an answer id (A<n>) of the ADR that covers
// the file; any other id is a finding AllowId. Pure, no I/O.

export const CHECKS = Object.freeze(['Taut', 'Pin', 'Copy', 'NoAssert', 'Trivial', 'Skip', 'Swallow', 'SelfMock', 'Order', 'UiState', 'Smoke', 'Branch', 'Condition', 'NoData',
  'Ignore', 'Blank', 'Kill']);
const BY_LOWER = new Map(CHECKS.map(c => [c.toLowerCase(), c]));
const TAG = /^\s*\*?\s*allow:\s*([A-Za-z][\w-]*)\s+([A-Za-z][\w.-]*)\s*\*?\s*$/;
const FIX = 'name a DoD item id or an answer id (A<n>) of the ADR whose touches cover this file, or remove the tag';
// retro P5: a comment that starts like a tag of a known check but is not the bare form (a reason after the id, no id) would be ignored with no word
const NEAR = /^\s*\*?\s*allow:\s*([A-Za-z][\w-]*)(?![\w-])(.*)$/;
const NEAR_FIX = 'put the reason on its own comment line and keep the tag bare: `allow: <check> <id>`';
const PLACE_FIX = 'put the tag in a line comment right above its test (inside a loop, not above the loop; in Python above the first decorator), or remove it';

/** The DoD item ids (the first word of each `- [ ]` item or the first column of a table row in `## Definition of done`) and the answer ids
 * (`### A<n>:` headings) of the given ADR texts. */
export function validIds(adrTexts) {
  const ids = new Set();
  for (const text of adrTexts) {
    if (typeof text !== 'string') continue;
    let inDod = false;
    for (const line of text.split('\n')) {
      if (/^##\s/.test(line)) { inDod = /^##\s+Definition of done\s*$/i.test(line); continue; }
      const answer = /^###\s+(A\d+)\s*:/.exec(line);
      if (answer) ids.add(answer[1]);
      if (!inDod) continue;
      const item = /^\s*-\s+\[[ xX]\]\s+([A-Za-z][\w.-]*)\b/.exec(line);
      if (item) { ids.add(item[1]); continue; }
      const row = /^\s*\|\s*([A-Za-z][\w.-]*)\s*\|/.exec(line);
      if (row && !/^(id|-+)$/i.test(row[1])) ids.add(row[1]);
    }
  }
  return ids;
}

/** The allow tags in a parsed or tokenized file ({comments}): [{check, id, line, known}]; check is the canonical id when known. A near miss (a known check
 *  not in the bare form) comes with near: true and the rest of the comment as its id, so no id list holds it and it allows nothing. */
export function allowTags(parsed) {
  const out = [];
  for (const c of parsed.comments) {
    const m = TAG.exec(c.text);
    if (!m) {
      const n = NEAR.exec(c.text), canon = n && BY_LOWER.get(n[1].toLowerCase());
      if (canon) out.push({ check: canon, id: n[2].trim(), line: c.line, known: true, near: true });
      continue;
    }
    const canon = BY_LOWER.get(m[1].toLowerCase());
    out.push({ check: canon || m[1], id: m[2], line: c.line, known: !!canon });
  }
  return out;
}

const codeLinesCache = new WeakMap();
function codeLines(parsed) {
  let set = codeLinesCache.get(parsed);
  if (set) return set;
  set = new Set();
  for (const t of parsed.tokens) {
    if (t.t === 'nl') continue;
    for (let l = t.line; l <= t.endLine; l++) set.add(l);
  }
  codeLinesCache.set(parsed, set);
  return set;
}

/** The tags in reach of `line`: at its end or in the comment-only block right above it (a blank or code line ends the block). */
export function tagsAt(parsed, line) {
  const tags = allowTags(parsed);
  const code = codeLines(parsed);
  const commentLines = new Set(parsed.comments.map(c => c.line));
  const out = tags.filter(t => t.line === line);
  for (let l = line - 1; l >= 1 && !code.has(l) && commentLines.has(l); l--) out.push(...tags.filter(t => t.line === l));
  return out;
}

/** Whether a valid tag for this check is in reach of `line` (tagsAt). */
export function allowedAt(parsed, line, check, valid) {
  if (!valid || typeof valid.has !== 'function') return false;
  const want = String(check).toLowerCase();
  return tagsAt(parsed, line).some(t => t.check.toLowerCase() === want && valid.has(t.id));
}

/** AllowId findings for tags on changed lines (changed: a Set of line numbers, or null for every line) whose check or id is not valid; AllowTag for a near
 * miss and for a Kill tag that no test has in reach (the kill check reads it only there, and runs hours later, after the mutation gate). */
export function badTags({ file, parsed, valid, changed }) {
  const out = [], ofTests = new Set((parsed.tests ?? []).flatMap(x => tagsAt(parsed, x.start).map(t => t.line)));
  for (const t of allowTags(parsed)) {
    if (changed && !changed.has(t.line)) continue;
    if (t.near) out.push({ check: 'AllowTag', file, line: t.line, message: `allow tag for ${t.check} is not in the bare form "allow: ${t.check} <id>" (it has "${t.id.slice(0, 60)}"), so it is ignored`, fix: NEAR_FIX });
    else if (!t.known) out.push({ check: 'AllowId', file, line: t.line, message: `allow tag names an unknown check "${t.check}" (known: ${CHECKS.join(', ')})`, fix: FIX });
    else if (!valid || !valid.has(t.id)) out.push({ check: 'AllowId', file, line: t.line, message: `allow tag id ${t.id} is not a DoD item id or an answer id of the ADR`, fix: FIX });
    else if (t.check === 'Kill' && !ofTests.has(t.line)) out.push({ check: 'AllowTag', file, line: t.line, message: `allow tag for Kill ${t.id} has no test right under it, so it is ignored`, fix: PLACE_FIX });
  }
  return out;
}
