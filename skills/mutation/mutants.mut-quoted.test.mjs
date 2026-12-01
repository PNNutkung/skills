// Review fix (ADR 0011): changedLines reads git's C-quoted file names, and runMutation mutates a source whose name git quotes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CALC, TEST_CALC, calcOpts, calcRepo } from './fixtures/repo.mjs';
import { changedLines } from './mutants.mjs';
import { runMutation } from './engine.mjs';

const hunk = '\n@@ -0,0 +1,2 @@\n+x\n+y\n';

test('should key the changed lines by the decoded name when the diff header holds a C-quoted path', () => {
  const keys = patch => [...changedLines(patch).keys()];
  assert.deepEqual(keys(`+++ "b/src/caf\\303\\251.mjs"${hunk}`), ['src/café.mjs']);
  assert.deepEqual(keys(`+++ "b/src/q\\"t.mjs"${hunk}`), ['src/q"t.mjs']);
  assert.deepEqual(keys(`+++ "b/src/a\\\\b.mjs"${hunk}`), ['src/a\\b.mjs']);
  assert.deepEqual(keys(`+++ "b/src/a\\tb.mjs"${hunk}`), ['src/a\tb.mjs']);
  assert.deepEqual(keys(`+++ "b/src/a\\nb.mjs"${hunk}`), ['src/a\nb.mjs']);
  assert.deepEqual([...changedLines(`+++ "b/src/caf\\303\\251.mjs"${hunk}`)], [['src/café.mjs', [1, 2]]]);
});

test('should decode every C escape git writes to its control byte when the quoted path holds one', () => {
  const key = esc => [...changedLines(`+++ "b/x\\${esc}y.mjs"${hunk}`).keys()][0];
  assert.deepEqual(['a', 'b', 't', 'n', 'v', 'f', 'r'].map(key), ['\x07', '\b', '\t', '\n', '\v', '\f', '\r'].map(c => `x${c}y.mjs`));
});

test('should keep the escaped character itself when the quoted path holds an escape git never writes', () => {
  assert.deepEqual([...changedLines(`+++ "b/src/a\\qb.mjs"${hunk}`).keys()], ['src/aqb.mjs']);
});

test('should make mutants for the file when the source name is one git quotes', async t => {
  const fx = calcRepo(t, {
    source: CALC,
    testText: TEST_CALC.replace('../src/calc.mjs', '../src/café.mjs'),
    extra: { 'src/café.mjs': CALC },
  });
  const r = await runMutation(calcOpts(fx));
  assert.ok(!/no mutable changed lines/.test(r.reason ?? ''), r.reason);
  assert.ok(r.mutants.some(m => m.file === 'src/café.mjs'), JSON.stringify(r.mutants.map(m => m.file)));
});
