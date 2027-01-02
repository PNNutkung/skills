// errorLine on the output of a red Node test (ADR 0054): the reason is in the block under `error: |-`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { errorLine } from './runner.mjs';

/** The TAP of one red test. block: the lines under `error: |-`; pad: the spaces before the whole test. */
const tap = (block, pad = '') => ['not ok 1 - should add', '  ---', '  duration_ms: 0.8', "  failureType: 'testCodeFailure'", '  error: |-', ...block.map(l => `    ${l}`), "  code: 'ERR_ASSERTION'", "  name: 'AssertionError'", '  expected: 2', '  actual: 1', '  ...'].map(l => pad + l).join('\n');
const lastLine = text => text.trim().split('\n').at(-1);

// RedReason / happy
test('should take the first line of the block when an error line ends with a block mark', () => {
  assert.equal(errorLine(tap(['the sum is wrong', '', '1 !== 2', ''])), 'the sum is wrong');
});

// RedReason / happy
test('should add the next line with text when the first line of the block ends with a colon', () => {
  assert.equal(errorLine(tap(['Expected values to be strictly equal:', '', '1 !== 2', ''])), 'Expected values to be strictly equal: 1 !== 2');
  assert.equal(errorLine(tap(['The input did not match the regular expression /x/. Input:', '', "'abc'", ''])), "The input did not match the regular expression /x/. Input: 'abc'");
});

// RedReason / edge
test('should read the block when the red test is inside a suite or is not the only one', () => {
  const first = tap(['Expected values to be strictly equal:', '', '1 !== 2', ''], '    ');
  assert.equal(errorLine(`TAP version 13\n${first}\n${tap(['another reason'])}\nnot ok 1 - sums\n  ---\n  error: '1 subtest failed'\n  ...`), 'Expected values to be strictly equal: 1 !== 2');
});

// RedReason / edge
test('should take no line from outside the block when its only line ends with a colon', () => {
  assert.equal(errorLine(tap(['cannot read the file:', ''])), 'cannot read the file:');
});

// RedReason / fail
test('should never give the block mark when the output stops after it', () => {
  for (const other of [undefined, lastLine]) assert.doesNotMatch(errorLine('not ok 1 - should add\n  ---\n  error: |-\n', other), /\|-/);
});

// RedReason / edge
test('should give no line of the stack when the block holds nothing else', () => {
  assert.equal(errorLine('not ok 1 - should add\n  ---\n  error: |-\n    at add (a.mjs:1:1)\n'), 'not ok 1 - should add');
});

// RedReason / edge
test('should give the line itself when the reason stands on the error line', () => {
  assert.equal(errorLine("not ok 1 - should add\n  ---\n  error: 'the sum is 6'\n  code: 'ERR_TEST_FAILURE'\n  ..."), "error: 'the sum is 6'");
});

// RedReason / edge
test('should take the reason when it stands only one character deeper than the error line', () => {
  assert.equal(errorLine('not ok 1 - should add\n  ---\n  error: |-\n   the sum is wrong\n  ...'), 'the sum is wrong');
});

// RedReason / fail
test('should not take the next key as the reason when the block is empty', () => {
  assert.equal(errorLine("not ok 1 - should add\n  ---\n  error: |-\n  code: 'E1'\n  ..."), 'not ok 1 - should add');
});
