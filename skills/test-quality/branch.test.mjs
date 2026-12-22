// Unit tests for branch.mjs (ADR 0028 A4, A5, A18, A19, A20): lcov branch records (BRDA) of the changed source lines, the branch target, no data, and
// coverage-ignore comments. Pure, no I/O.
//   node --test skills/test-quality/branch.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { branchFindings, ignoreComments, noDataTags, parseLcovBranches } from './branch.mjs';

const src = (...lines) => lines.join('\n');
const LCOV = src(
  'TN:',
  'SF:/repo/src/a.mjs',
  'FN:2,f',
  'BRDA:1,0,0,1',
  'BRDA:2,1,0,2',
  'BRDA:2,2,0,1',
  'BRDA:2,3,0,0',
  'BRDA:5,4,0,-',
  'BRF:5',
  'BRH:3',
  'DA:1,1',
  'end_of_record',
  'SF:src/b.mjs',
  'DA:1,1',
  'end_of_record',
);
const changedOf = obj => new Map(Object.entries(obj).map(([f, lines]) => [f, new Set(lines)]));
const ids = r => r.findings.map(f => [f.check, f.file, f.line]);

describe('reading lcov branch records', () => {
  // Lcov / happy
  it('should give each file its branch records with line, block, branch and times taken when lcov has BRDA lines', () => {
    const m = parseLcovBranches(LCOV);
    assert.deepEqual([...m.keys()], ['/repo/src/a.mjs', 'src/b.mjs']);
    assert.deepEqual(m.get('/repo/src/a.mjs'), [
      { line: 1, block: '0', branch: '0', taken: 1 },
      { line: 2, block: '1', branch: '0', taken: 2 },
      { line: 2, block: '2', branch: '0', taken: 1 },
      { line: 2, block: '3', branch: '0', taken: 0 },
      { line: 5, block: '4', branch: '0', taken: 0 },
    ]);
    assert.deepEqual(m.get('src/b.mjs'), []);
  });

  // Lcov / fail
  it('should give no records when the text is not lcov or a BRDA line is broken', () => {
    assert.deepEqual([...parseLcovBranches('hello\nBRDA:1,0,0,1\n').entries()], []);
    assert.deepEqual(parseLcovBranches(src('SF:a.js', 'BRDA:x,0,0,1', 'BRDA:2,0', 'BRDA:3,0,0,1', 'end_of_record')).get('a.js'), [{ line: 3, block: '0', branch: '0', taken: 1 }]);
    assert.deepEqual([...parseLcovBranches(undefined).entries()], []);
  });

  // Lcov / fail
  it('should skip a BRDA line when its times taken is not a number', () => {
    assert.deepEqual(parseLcovBranches(src('SF:a.js', 'BRDA:1,0,0,x', 'BRDA:2,0,0,3', 'end_of_record')).get('a.js'), [{ line: 2, block: '0', branch: '0', taken: 3 }]);
  });

  // Lcov / edge
  it('should join the records and read CRLF ends and backslash paths when a file shows up twice', () => {
    const m = parseLcovBranches('SF:src\\c.py\r\nBRDA:3,0,0,0\r\nend_of_record\r\nSF:src\\c.py\r\nBRDA:3,0,0,4\r\nBRDA:3,0,1,-\r\nend_of_record\r\n');
    assert.deepEqual(m.get('src/c.py'), [{ line: 3, block: '0', branch: '0', taken: 4 }, { line: 3, block: '0', branch: '1', taken: 0 }]);
  });
});

describe('a hostile lcov file', () => {
  // Lcov / edge
  it('should read 50,000 branch records of one file in under a second when the lcov is large', () => {
    const text = `SF:big.js\n${Array.from({ length: 50000 }, (_, i) => `BRDA:${i + 1},0,0,1`).join('\n')}\nend_of_record\n`;
    const t = performance.now();
    const m = parseLcovBranches(text);
    const ms = performance.now() - t;
    assert.deepEqual([m.get('big.js').length, m.get('big.js')[49999]], [50000, { line: 50000, block: '0', branch: '0', taken: 1 }]);
    assert.ok(ms < 1000, `${Math.round(ms)} ms`);
  });
});

describe('uncovered branches on changed lines', () => {
  // Branch / fail
  it('should list every uncovered branch on a changed line with file, line, block and branch when coverage is under the target', () => {
    const r = branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [2, 5] }) });
    assert.equal(r.pct, 50);
    assert.deepEqual(ids(r), [['Branch', 'src/a.mjs', 2], ['Branch', 'src/a.mjs', 5]]);
    assert.match(r.findings[0].message, /block 3 branch 0/);
    assert.match(r.findings[0].message, /50% .*target 100%/);
    assert.match(r.findings[0].fix, /test/);
  });

  // Branch / happy
  it('should give 100 and no finding when every branch on the changed lines ran', () => {
    const r = branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [1] }) });
    assert.deepEqual(r, { pct: 100, findings: [] });
  });

  // Branch / edge
  it('should give 100 when the changed lines hold no branch and ignore uncovered branches on other lines', () => {
    const r = branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [3, 4] }) });
    assert.deepEqual(r, { pct: 100, findings: [] });
  });

  // Renames / edge
  it('should read only the repo file when a test ran a copy of it from another folder', () => {
    const copy = src('SF:src/c.mjs', 'BRDA:3,0,0,1', 'end_of_record', 'SF:../../tmp/alone-1/src/c.mjs', 'BRDA:3,0,0,0', 'end_of_record');
    assert.deepEqual(branchFindings({ lcov: copy, changed: changedOf({ 'src/c.mjs': [3] }) }), { pct: 100, findings: [] });
    const outside = src('SF:../../tmp/alone-1/src/c.mjs', 'BRDA:3,0,0,1', 'end_of_record');
    assert.deepEqual(ids(branchFindings({ lcov: outside, changed: changedOf({ 'src/c.mjs': [3] }) })), [['NoData', 'src/c.mjs', 3]]);
  });
});

describe('the branch target', () => {
  // BranchMin / happy
  it('should pass with the percent when the target is lowered to the coverage or below', () => {
    const changed = changedOf({ 'src/a.mjs': [2] });
    assert.deepEqual(branchFindings({ lcov: LCOV, changed, min: 50 }), { pct: (2 / 3) * 100, findings: [] });
    assert.deepEqual(branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [2, 5] }), min: 50 }).findings, []);
  });

  // BranchMin / fail
  it('should list the uncovered branches when the coverage is under a lowered target', () => {
    assert.deepEqual(ids(branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [2] }), min: 67 })), [['Branch', 'src/a.mjs', 2]]);
  });

  // BranchMin / edge
  it('should take 100 when no target is given and accept the ends 0 and 100', () => {
    assert.deepEqual(ids(branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [2] }) })), [['Branch', 'src/a.mjs', 2]]);
    assert.deepEqual(ids(branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [2] }), min: 100 })), [['Branch', 'src/a.mjs', 2]]);
    assert.deepEqual(branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [2, 5] }), min: 0 }).findings, []);
  });

  // BranchMin / fail
  it('should throw and name the range when the target is not a whole number from 0 to 100', () => {
    for (const min of ['80', NaN, -1, 101, 99.5, null]) {
      assert.throws(() => branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [2] }), min }), /whole number from 0 to 100/, String(min));
    }
  });
});

describe('no branch data for a changed file', () => {
  // NoData / fail
  it('should report NoData with the fix when a changed source file has no branch records', () => {
    const r = branchFindings({ lcov: LCOV, changed: changedOf({ 'src/b.mjs': [4, 2], 'src/c.py': [1] }) });
    assert.deepEqual(ids(r), [['NoData', 'src/b.mjs', 2], ['NoData', 'src/c.py', 1]]);
    assert.match(r.findings[0].fix, /lcov/);
    assert.match(r.findings[0].fix, /--branch|BRDA/);
  });

  // NoData / happy
  it('should not report NoData when the file has branch records or no changed line', () => {
    assert.deepEqual(branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [1], 'src/b.mjs': [] }) }).findings, []);
  });

  // NoData / edge
  it('should report NoData for every changed file when the lcov is empty, whatever the target', () => {
    assert.deepEqual(ids(branchFindings({ lcov: '', changed: changedOf({ 'x.js': [3] }), min: 0 })), [['NoData', 'x.js', 3]]);
  });
});

describe('an owner answer that lets a file with no branch data pass', () => {
  const py = src('import os', '# allow: NoData A3', 'def f(): pass', '# allow: Ignore A3', "s = '# allow: NoData A4'");

  // NoData / happy
  it('should list the NoData tags of a source file with their line and id when the file carries them', () => {
    assert.deepEqual(noDataTags(py, 'py'), [{ line: 2, id: 'A3' }]);
    assert.deepEqual(noDataTags(src('export const x = 1;', '/* allow: NoData A12 */'), 'js'), [{ line: 2, id: 'A12' }]);
    assert.deepEqual(noDataTags('allow: NoData A1', 'go'), []);
  });

  // NoData / happy
  it('should not report NoData when the file carries a tag with a valid answer id anywhere in it', () => {
    const r = branchFindings({ lcov: '', changed: changedOf({ 'stub/site.py': [1], 'src/b.mjs': [3] }), noData: [{ file: 'stub/site.py', line: 9, id: 'A3' }], allow: new Set(['A3']) });
    assert.deepEqual(ids(r), [['NoData', 'src/b.mjs', 3]]);
  });

  // NoData / fail
  it('should keep NoData and report AllowId on a changed tag line when the id is a DoD item id or not in the ADR', () => {
    const noData = [{ file: 'a.py', line: 2, id: 'NoData' }, { file: 'a.py', line: 5, id: 'A9' }, { file: 'a.py', line: 8, id: 'A9' }];
    const r = branchFindings({ lcov: '', changed: changedOf({ 'a.py': [1, 2, 8] }), noData, allow: new Set(['NoData', 'A7']) });
    assert.deepEqual(ids(r), [['NoData', 'a.py', 1], ['AllowId', 'a.py', 2], ['AllowId', 'a.py', 8]]);
    assert.match(r.findings[1].message, /answer id/);
    assert.match(r.findings[1].fix, /A<n>/);
  });

  // NoData / edge
  it('should still report the uncovered branches when a file with branch records carries a valid tag', () => {
    const r = branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [5] }), noData: [{ file: 'src/a.mjs', line: 5, id: 'A3' }], allow: new Set(['A3']) });
    assert.deepEqual(ids(r), [['Branch', 'src/a.mjs', 5]]);
  });
});

describe('coverage-ignore comments on changed lines', () => {
  const js = src(
    'export function f(x) {',
    '  /* c8 ignore next */',
    '  if (x) return 1;',
    '  /* istanbul ignore else */ if (y) {}',
    '  // allow: Ignore A5',
    '  /* node:coverage ignore next */',
    "  const s = '/* c8 ignore next */';",
    '}',
  );

  // Ignore / happy
  it('should list each ignore comment with its line, kind and the allow tags in reach when a file has them', () => {
    assert.deepEqual(ignoreComments(js, 'js'), [
      { line: 2, kind: 'c8', tags: [] },
      { line: 4, kind: 'istanbul', tags: [] },
      { line: 6, kind: 'node:coverage', tags: [{ check: 'Ignore', id: 'A5' }] },
    ]);
    assert.deepEqual(ignoreComments(src('if x:  # pragma: no cover', '    y()  # pragma: no branch', 's = "# pragma: no cover"'), 'py'),
      [{ line: 1, kind: 'pragma', tags: [] }, { line: 2, kind: 'pragma', tags: [] }]);
  });

  // Ignore / fail
  it('should report Ignore when an ignore comment on a changed line has no valid allow tag', () => {
    const ignores = ignoreComments(js, 'js').map(x => ({ file: 'src/a.mjs', ...x }));
    const r = branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [2, 4, 6] }), ignores, allow: new Set(['A9']) });
    assert.deepEqual(ids(r).filter(x => x[0] === 'Ignore'), [['Ignore', 'src/a.mjs', 2], ['Ignore', 'src/a.mjs', 4], ['Ignore', 'src/a.mjs', 6]]);
    assert.match(r.findings.find(f => f.check === 'Ignore').fix, /allow: Ignore/);
  });

  // Ignore / fail
  it('should sort findings by file and then by line when Ignore and Branch findings mix', () => {
    const ignores = [{ file: 'src/a.mjs', line: 1, kind: 'c8', tags: [] }];
    const r = branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [1, 5], 'src/0.mjs': [9] }), ignores });
    assert.deepEqual(ids(r), [['NoData', 'src/0.mjs', 9], ['Ignore', 'src/a.mjs', 1], ['Branch', 'src/a.mjs', 5]]);
  });

  // Ignore / edge
  it('should not report Ignore when the tag id is valid or the comment line did not change', () => {
    const ignores = ignoreComments(js, 'js').map(x => ({ file: 'src/a.mjs', ...x }));
    const r = branchFindings({ lcov: LCOV, changed: changedOf({ 'src/a.mjs': [1, 6] }), ignores, allow: new Set(['A5']) });
    assert.deepEqual(r.findings, []);
    assert.deepEqual(ignoreComments('x', 'go'), []);
  });
});
