// Review fix (ADR 0011 A16): applyMarks enforces the reason length and the judge itself, so a hand-written file cannot mark a survivor equivalent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyMarks } from './equivalent.mjs';

const S = id => ({ id, file: 'a.mjs', line: 1, result: 'survived' });
const mark = (id, reason, judge) => ({ id, file: 'a.mjs', line: 1, reason, judge });
const GOOD = 'no input can tell this edit from the original line';

test('should leave a survivor survived when its mark has a reason under 20 characters or an empty judge', () => {
  const out = applyMarks([S('X-1'), S('X-2'), S('X-3'), S('X-4'), S('X-5')], [
    mark('X-1', 'too short', 'judge-1'),
    mark('X-2', GOOD, ''),
    mark('X-3', `   ${'x'.repeat(10)}   `, 'judge-1'),
    mark('X-4', GOOD, '   '),
    mark('X-5', GOOD, 'judge-1'),
  ]);
  assert.deepEqual(out.map(m => m.result), ['survived', 'survived', 'survived', 'survived', 'equivalent']);
});

test('should mark a survivor equivalent when its reason is exactly 20 characters after trimming and the judge is set', () => {
  const out = applyMarks([S('X-1')], [mark('X-1', `  ${'y'.repeat(20)}  `, 'j')]);
  assert.equal(out[0].result, 'equivalent');
});
