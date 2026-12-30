// Integration tests for conditions.mjs (ADR 0052 DoD Cases): code of rare shapes runs for real in one process. Each condition writes down what it gave, and the
// counts that the check works out of the V8 ranges must be the same numbers.
//   node --test skills/test-quality/conditions.shapes.test.mjs
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SHAPES } from './fixtures/shapes.mjs';
import { caseCounts, conditionsOf, readReports } from './conditions.mjs';

const RUNNER = (files, out) => `import { writeFileSync } from 'node:fs';
const all = []; let seen;
globalThis.v = (n, x) => { const s = (seen[n] ??= { true: 0, false: 0, null: 0, 'not null': 0 }); s[!!x]++; s[x == null ? 'null' : 'not null']++; return x; };
globalThis.t = fn => { try { fn(); } catch { /* a shape may throw */ } };
globalThis.o = { p: 1, x: 0, g: x => x };
for (const file of ${JSON.stringify(files)}) { all.push(seen = {}); await import(file); }
writeFileSync(${JSON.stringify(out)}, JSON.stringify(all));`;
const ATOM = /^(?:!|\()*v\((\d+), [^()]*\)[!)]*$/; // the text of a condition that is one v(n, x)

let dir, ran;
before(() => {
  dir = realpathSync(mkdtempSync(join(tmpdir(), 'tq-shapes-')));
  const rows = Object.values(SHAPES).flat(), files = rows.map(([lang], i) => join(dir, `shape${i}.${lang}`));
  rows.forEach(([, lines], i) => writeFileSync(files[i], lines.join('\n')));
  const main = join(dir, 'main.mjs'), out = join(dir, 'seen.json'), cov = join(dir, 'cov');
  writeFileSync(main, RUNNER(files, out));
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  void NODE_TEST_CONTEXT;
  const p = spawnSync(process.execPath, [main], { env: { ...env, NODE_V8_COVERAGE: cov }, encoding: 'utf8' });
  assert.equal(p.status, 0, p.stderr);
  const seen = JSON.parse(readFileSync(out, 'utf8')), reports = readReports(cov, files);
  ran = new Map(rows.map((row, i) => [row, { seen: seen[i], reports: reports.get(files[i]) }]));
});
after(() => rmSync(dir, { recursive: true, force: true }));

/** Each shape of a group: the cases are the listed ones, and each count is the number of times that the condition really gave this value. */
function agree(group) {
  for (const row of SHAPES[group]) {
    const [lang, lines, want] = row, source = lines.join('\n'), { seen, reports } = ran.get(row);
    const cases = conditionsOf(source, null, lang.slice(1)), counts = caseCounts(cases, reports);
    assert.deepEqual(cases.map((c, i) => `${c.line} ${c.kind} ${c.text} ${c.case}${counts[i] === null ? ' = open' : ''}`), want, source);
    const atoms = cases.flatMap((c, i) => (c.kind !== 'loop' && counts[i] !== null && ATOM.test(c.text) ? [[c, counts[i]]] : []));
    const real = ([c]) => seen[ATOM.exec(c.text)[1]]?.[c.case] ?? 0;
    assert.deepEqual(atoms.map(([c, n]) => `${c.text} ${c.case} ${n}`), atoms.map(a => `${a[0].text} ${a[0].case} ${real(a)}`), source);
  }
}

describe('the counts of rare shapes of code', () => {
  // Cases / edge
  it('should count each value as it ran when a loop has labels, throws, closures or conditions in its header', () => agree('loops'));

  // Cases / edge
  it('should count each value as it ran when a do loop has no block, a jump or a function in its body', () => agree('do loops'));

  // Cases / edge
  it('should count each value as it ran when an if has labelled blocks, jumps or a loop in its else', () => agree('if, else and labels'));

  // Cases / edge
  it('should count each value as it ran when a condition is the value of an assignment, a comma list or a member named like a keyword', () => agree('values and names'));

  // Cases / edge
  it('should count each value as it ran when an optional chain skips the part that holds the condition', () => agree('optional chains'));

  // Cases / edge
  it('should count each value as it ran when static and own fields of a class follow each other', () => agree('classes'));

  // Cases / edge
  it('should count each value as it ran when TypeScript marks stand next to a condition', () => agree('TypeScript'));
});
