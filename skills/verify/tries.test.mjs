// Tries outside the DoD (ADR 0052): the section of one try, its verdict, and what is still open.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markedSections } from './marker.mjs';
import { openTries, trySection, withVerdict } from './tries.mjs';

const T = { id: 'T1', kind: 'wrong', run: 'node cli.mjs export --rows abc', want: 'a message that names --rows' };
const ran = { env: 'cloud', run: T.run, commit: 'abc1234', output: 'boom', code: 1 };
const ISSUE = 'https://github.com/o/r/issues/7';
const linesOf = s => s.split('\n');
const count = (s, start) => linesOf(s).filter(l => l.startsWith(start)).length;
const section = (id = 'T1') => trySection({ ...T, id }, ran);

// Tries / happy
test('should write an intact section with the command, the wanted result, the exit and the output when a try ran', () => {
  const s = section();
  assert.equal(linesOf(s)[0], '## Try:T1');
  assert.deepEqual(linesOf(s).slice(2, 9), ['env: cloud', `run: ${T.run}`, 'result: waiting', 'commit: abc1234', 'kind: wrong', `want: ${T.want}`, 'exit: 1']);
  assert.ok(s.includes('```\nboom\n```'), s);
  assert.equal(markedSections(s).get('Try:T1').intact, true);
});

// Finds / happy
test('should set the result to nothing found and keep the section intact when the verdict is nothing found', () => {
  const s = withVerdict(section(), { verdict: 'nothing found' });
  assert.ok(linesOf(s).includes('result: nothing found'), s);
  assert.equal(count(s, 'result: '), 1);
  assert.equal(count(s, 'found: '), 0);
  assert.equal(markedSections(s).get('Try:T1').intact, true);
});

// Finds / happy
test('should put found and issue after the result when the verdict is a bug or a use case', () => {
  for (const verdict of ['bug', 'use case']) {
    const s = withVerdict(section(), { verdict, text: 'it writes half a file', issue: ISSUE });
    const at = linesOf(s).indexOf(`result: ${verdict}`);
    assert.deepEqual(linesOf(s).slice(at, at + 3), [`result: ${verdict}`, 'found: it writes half a file', `issue: ${ISSUE}`], verdict);
    assert.equal(markedSections(s).get('Try:T1').intact, true);
  }
});

// Finds / edge
test('should replace the first verdict when a second one is given', () => {
  const bug = withVerdict(section(), { verdict: 'bug', text: 'first', issue: ISSUE });
  const other = withVerdict(bug, { verdict: 'use case', text: 'second', issue: ISSUE });
  assert.deepEqual([count(other, 'result: '), count(other, 'found: '), count(other, 'issue: ')], [1, 1, 1]);
  assert.ok(linesOf(other).includes('found: second'));
  const none = withVerdict(bug, { verdict: 'nothing found' });
  assert.deepEqual([count(none, 'result: '), count(none, 'found: '), count(none, 'issue: ')], [1, 0, 0]);
  assert.equal(markedSections(none).get('Try:T1').intact, true);
});

// Finds / fail
test('should give null when the section was edited by hand or has no marker', () => {
  const verdict = { verdict: 'nothing found' };
  assert.equal(withVerdict(section().replace('boom', 'fine'), verdict), null);
  assert.equal(withVerdict('## Try:T1\nresult: waiting\n', verdict), null);
});

// Finds / fail
test('should say what is open when a try did not run, has no verdict or a bug has no issue', () => {
  const md = `# Verify\n\n${section('T2')}${withVerdict(section('T3'), { verdict: 'bug', text: 'half a file' })}`;
  assert.deepEqual(openTries(md, ['T1', 'T2', 'T3']), [
    { id: 'T1', why: 'T1: no run in the verify file' },
    { id: 'T2', why: 'T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case' },
    { id: 'T3', why: 'T3: the bug has no issue: give --issue <url>' },
  ]);
});

// Finds / fail
test('should keep a use case open when it has no issue', () => {
  const md = withVerdict(section(), { verdict: 'use case', text: 'export to stdout' });
  assert.deepEqual(openTries(md, ['T1']).map(o => o.id), ['T1']);
});

// Finds / happy
test('should report nothing when each try has a verdict and each find has its issue', () => {
  const md = [
    withVerdict(section('T1'), { verdict: 'nothing found' }),
    withVerdict(section('T2'), { verdict: 'bug', text: 'half a file', issue: ISSUE }),
    withVerdict(section('T3'), { verdict: 'use case', text: 'export to stdout', issue: ISSUE }),
  ].join('');
  assert.deepEqual(openTries(md, ['T1', 'T2', 'T3']), []);
});
