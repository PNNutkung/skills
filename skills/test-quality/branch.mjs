// The branch check of the test-quality guard (ADR 0028 A4, A5, A18-A20): branch coverage of the changed source lines from lcov branch records (BRDA).
// parseLcovBranches(text) reads the records; branchFindings({lcov, changed, min, ignores, noData, allow}) -> {pct, findings} gives one Branch finding per
// uncovered branch on a changed line when the percent is under the target, NoData for a changed source file with no branch records (unless the file
// carries `allow: NoData A<n>` with a valid answer id), and Ignore for a coverage-ignore comment on a changed line without a valid allow tag.
// ignoreComments(text, lang) and noDataTags(text, lang) find those comments. Pure, no I/O.
import { allowTags, tagsAt } from './allow.mjs';
import { family, tokenize } from './parse.mjs';

const FIX = {
  Branch: 'add a test that runs this branch and asserts its result',
  NoData: 'make the cover command write lcov with branch records (BRDA): node --test --experimental-test-coverage --test-reporter=lcov, '
    + 'c8/jest/vitest --coverage with the lcov reporter, or coverage.py: coverage run --branch, then coverage lcov',
  Ignore: 'add a test for the branch and remove the comment, or add `// allow: Ignore <id>` (`# allow: Ignore <id>`) with a DoD item id or an answer id',
  AllowId: 'a NoData tag needs the owner\'s answer: name an answer id (A<n>) of the ADR whose touches cover this file, or remove the tag',
};
const ANSWER = /^A\d+$/;
const norm = p => String(p).replace(/\\/g, '/');

/** lcov text -> Map(source file -> [{line, block, branch, taken}]); `-` (never run) counts as taken 0; a file listed twice keeps the higher count. */
export function parseLcovBranches(text) {
  const out = new Map(), seen = new Map(); // seen: file -> Map(line,block,branch -> record), so a large file stays linear
  let file = null;
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith('SF:')) {
      file = norm(line.slice(3));
      if (!out.has(file)) { out.set(file, []); seen.set(file, new Map()); }
      continue;
    }
    if (line === 'end_of_record') { file = null; continue; }
    if (file === null || !line.startsWith('BRDA:')) continue;
    const parts = line.slice(5).split(',');
    if (parts.length < 4 || !/^\d+$/.test(parts[0])) continue;
    const taken = parts[parts.length - 1] === '-' ? 0 : Number(parts[parts.length - 1]);
    if (!Number.isFinite(taken)) continue;
    const rec = { line: Number(parts[0]), block: parts[1], branch: parts.slice(2, -1).join(','), taken };
    const key = `${rec.line},${rec.block},${rec.branch}`, same = seen.get(file).get(key);
    if (same) same.taken = Math.max(same.taken, rec.taken);
    else { out.get(file).push(rec); seen.get(file).set(key, rec); }
  }
  return out;
}

/** The coverage-ignore comments of a source text: [{line, kind, tags: [{check, id}]}]; kind is c8, v8, istanbul, node:coverage or pragma. */
export function ignoreComments(text, lang) {
  const fam = family(lang);
  if (!fam) return [];
  const toks = tokenize(text, lang);
  const out = [];
  for (const c of toks.comments) {
    const m = fam === 'js' ? /^\s*\*?\s*(c8|v8|istanbul|node:coverage)\s+(ignore|disable)\b/.exec(c.text) : /\bpragma:\s*no\s+(cover|branch)\b/.exec(c.text);
    if (!m) continue;
    out.push({ line: c.line, kind: fam === 'js' ? m[1] : 'pragma', tags: tagsAt(toks, c.line).map(t => ({ check: t.check, id: t.id })) });
  }
  return out;
}

/** The `allow: NoData <id>` tags of a source text, anywhere in it: [{line, id}]. */
export function noDataTags(text, lang) {
  if (!family(lang)) return [];
  return allowTags(tokenize(text, lang)).filter(t => t.check === 'NoData').map(t => ({ line: t.line, id: t.id }));
}

/**
 * lcov: lcov text; changed: Map(repo path -> Set of changed lines) of the changed source files; min: the target, a whole number 0-100 (default 100; anything else throws);
 * ignores: [{file, line, kind, tags}] from ignoreComments; noData: [{file, line, id}] from noDataTags, the owner's answer that lets a file with no
 * branch records pass (ADR 0028 DoD NoData: only an answer id A<n> counts, a DoD item id does not); allow: the valid allow ids (Set or array).
 * -> {pct, findings}: pct is the covered share of the branches on changed lines (100 when there are none).
 */
export function branchFindings({ lcov, changed = new Map(), min, ignores = [], noData = [], allow } = {}) {
  if (min !== undefined && !(Number.isInteger(min) && min >= 0 && min <= 100)) throw new TypeError(`branch target must be a whole number from 0 to 100, got ${String(min)}`);
  const target = min ?? 100;
  const valid = allow instanceof Set ? allow : new Set(Array.isArray(allow) ? allow : []);
  const records = parseLcovBranches(lcov);
  const findings = [];
  const uncovered = [];
  let total = 0, covered = 0;
  for (const [file, lines] of changed) {
    if (!lines || !lines.size) continue;
    const key = norm(file);
    // The repo's own file only: an exact path wins; a path out of the cover folder (`../`) is a copy a test ran elsewhere (ADR 0031).
    const exact = [...records].filter(([sf]) => sf === key);
    const recs = (exact.length ? exact : [...records].filter(([sf]) => sf.endsWith(`/${key}`) && !sf.startsWith('../'))).flatMap(([, list]) => list);
    if (!recs.length) {
      if (noData.some(t => t.file === file && ANSWER.test(t.id) && valid.has(t.id))) continue;
      findings.push({ check: 'NoData', file, line: Math.min(...lines), message: `the coverage data has no branch records for the changed file ${file}`, fix: FIX.NoData });
      continue;
    }
    for (const r of recs) {
      if (!lines.has(r.line)) continue;
      total++;
      if (r.taken > 0) covered++;
      else uncovered.push({ file, r });
    }
  }
  const pct = total ? (covered / total) * 100 : 100;
  if (pct < target) {
    for (const { file, r } of uncovered) {
      findings.push({ check: 'Branch', file, line: r.line, message: `block ${r.block} branch ${r.branch} on ${file}:${r.line} never ran (${Math.floor(pct * 100) / 100}% of the branches on changed lines ran, target ${target}%)`, fix: FIX.Branch });
    }
  }
  for (const ig of ignores) {
    if (!changed.get(ig.file)?.has(ig.line)) continue;
    if ((ig.tags || []).some(t => String(t.check).toLowerCase() === 'ignore' && valid.has(t.id))) continue;
    findings.push({ check: 'Ignore', file: ig.file, line: ig.line, message: `a ${ig.kind} coverage-ignore comment on the changed line ${ig.file}:${ig.line} hides a branch from the check`, fix: FIX.Ignore });
  }
  for (const t of noData) {
    if (!changed.get(t.file)?.has(t.line) || (ANSWER.test(t.id) && valid.has(t.id))) continue;
    findings.push({ check: 'AllowId', file: t.file, line: t.line, message: `allow tag id ${t.id} on a NoData tag is not an answer id (A<n>) of the ADR`, fix: FIX.AllowId });
  }
  findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  return { pct, findings };
}
