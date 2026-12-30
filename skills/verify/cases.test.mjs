// The Cases section (ADR 0052): which real run reached each new condition case, the reasons of the plan, and what is open.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyReasons, casesSection, openCases } from './cases.mjs';
import { markedSections } from './marker.mjs';

const row = (line, text, c, more = {}) => ({ file: 'src/a.mjs', line, text, case: c, runs: [], told: true, ...more });
const RAN = row(12, 'a', 'false', { runs: ['T1'] });
const REASON = row(30, 'full', 'true', { reason: 'the disk cannot be made full' });
const OPEN = row(40, 'b', 'false');
const UNTOLD = row(9, 'n', 'no round', { told: false });
const meta = { commit: 'abc1234', notes: [] };
const has = (s, line) => s.split('\n').includes(line);

// RealCases / happy
test('should write one line per case with its run or reason and pass when no case is open', () => {
  const s = casesSection([RAN, REASON], meta);
  assert.equal(s.split('\n')[0], '## Cases:');
  assert.ok(has(s, 'src/a.mjs:12 "a" false: T1'), s);
  assert.ok(has(s, 'src/a.mjs:30 "full" true: no real run (the disk cannot be made full)'), s);
  assert.ok(has(s, 'result: pass'), s);
  assert.ok(s.includes('abc1234'), s);
  assert.equal(markedSections(s).get('Cases:').intact, true);
});

// RealCases / fail
test('should fail the section when a case has no run and no reason', () => {
  const s = casesSection([RAN, OPEN], meta);
  assert.ok(has(s, 'src/a.mjs:40 "b" false: no real run and no reason'), s);
  assert.ok(has(s, 'result: fail'), s);
});

// RealCases / edge
test('should say cannot be told, name both runs and keep the notes when rows and notes need it', () => {
  const s = casesSection([UNTOLD, row(14, 'c', 'true', { runs: ['T1', 'AC2'] })], { ...meta, notes: ['single conditions were not counted'] });
  assert.ok(has(s, 'src/a.mjs:9 "n" no round: cannot be told'), s);
  assert.match(s, /^src\/a\.mjs:14 "c" true: T1.*AC2$/m);
  assert.ok(s.includes('single conditions were not counted'), s);
});

// RealCases / edge
test('should pass and say there is no new condition when there are no rows', () => {
  const s = casesSection([], meta);
  assert.ok(has(s, 'result: pass'), s);
  assert.ok(s.includes('no new condition on the changed lines'), s);
});

// RealCases / fail
test('should give one text per open case when the section has lines without a run and a reason', () => {
  const why = openCases(`# Verify\n\n${casesSection([RAN, OPEN, row(41, 'd', 'true'), REASON], meta)}`);
  assert.equal(why.length, 2);
  assert.ok(why[0].includes('src/a.mjs:40') && why[1].includes('src/a.mjs:41'), why.join('; '));
});

// RealCases / happy
test('should give nothing open when every case has a run or a reason, or there is no section', () => {
  assert.deepEqual(openCases(casesSection([RAN, REASON], meta)), []);
  assert.deepEqual(openCases('# Verify\n\n## AC1\nresult: pass\n'), []);
});

const WHY = 'the disk cannot be made full';
const at = (line, c, why = WHY) => ({ at: `src/a.mjs:${line}`, case: c, why });

// Unreached / happy
test('should set the reason on every row at that place and case when no run reached it', () => {
  const rows = [row(30, 'full', 'true'), row(30, 'x', 'true'), row(30, 'full', 'false'), row(31, 'y', 'true')];
  const got = applyReasons(rows, [at(30, 'true')]);
  assert.deepEqual(got.errors, []);
  assert.deepEqual(got.rows.map(r => r.reason || null), [WHY, WHY, null, null]);
});

// Unreached / fail
test('should refuse the entry when the case did run, is no case of the change or has a short why', () => {
  const cases = [
    [at(30, 'true'), [row(30, 'full', 'true', { runs: ['T1'] })], 'cases: src/a.mjs:30 true did run (T1): remove the entry'],
    [at(99, 'true'), [row(30, 'full', 'true')], 'cases: src/a.mjs:99 true is not a case of this change'],
    [at(30, 'true', 'no disk'), [row(30, 'full', 'true')], 'cases: src/a.mjs:30 true needs why (3 words or more)'],
    [at(30, 'true', null), [row(30, 'full', 'true')], 'cases: src/a.mjs:30 true needs why (3 words or more)'],
  ];
  for (const [entry, rows, error] of cases) {
    const got = applyReasons(rows, [entry]);
    assert.deepEqual(got.errors, [error]);
    assert.ok(!got.rows[0].reason, error);
  }
});

// Unreached / edge
test('should keep the rows and give no error when the plan has no cases', () => {
  for (const cases of [undefined, []]) {
    const got = applyReasons([OPEN], cases);
    assert.deepEqual(got.errors, []);
    assert.deepEqual(got.rows, [OPEN]);
  }
});
