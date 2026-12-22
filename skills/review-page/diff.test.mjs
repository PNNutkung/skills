// A line diff for the changed text on a page (ADR 0033).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { lineDiff } from './diff.mjs';

const same = text => ({ kind: 'same', text });
const old = text => ({ kind: 'old', text });
const added = text => ({ kind: 'new', text });
const side = (diff, kind) => diff.filter(d => d.kind === 'same' || d.kind === kind).map(d => d.text).join('\n');

/** The length of the longest common subsequence of two line lists: a slow, plain second way to count the kept lines. */
function common(a, b) {
  if (!a.length || !b.length) return 0;
  const [x, ...restA] = a, [y, ...restB] = b;
  return x === y ? 1 + common(restA, restB) : Math.max(common(restA, b), common(a, restB));
}

describe('line diff', () => {
  // Ticket / happy
  it('should mark the old line before the new line when one line changes', () => {
    assert.deepEqual(lineDiff('a\nx\nb', 'a\ny\nb'), [same('a'), old('x'), added('y'), same('b')]);
  });

  // Ticket / happy
  it('should mark only the added or the removed line when the rest is equal', () => {
    assert.deepEqual(lineDiff('a\nb\n', 'a\nnew\nb\n'), [same('a'), added('new'), same('b'), same('')]);
    assert.deepEqual(lineDiff('a\ngone\nb', 'a\nb'), [same('a'), old('gone'), same('b')]);
    assert.deepEqual(lineDiff('a', 'a\nb\nc'), [same('a'), added('b'), added('c')]);
    assert.deepEqual(lineDiff('a\nb\nc', 'c'), [old('a'), old('b'), same('c')]);
  });

  // Ticket / edge
  it('should put all removed lines before the added lines when several lines change at one place', () => {
    assert.deepEqual(lineDiff('a\n1\n2\nb', 'a\n3\n4\n5\nb'), [same('a'), old('1'), old('2'), added('3'), added('4'), added('5'), same('b')]);
    assert.deepEqual(lineDiff('1\n2', '3'), [old('1'), old('2'), added('3')]);
  });

  // Ticket / edge
  it('should mark every line as new when there was no text before', () => {
    assert.deepEqual(lineDiff('', 'a\nb'), [added('a'), added('b')]);
  });

  // Ticket / edge
  it('should mark every line as the same when only the line ends differ', () => {
    assert.deepEqual(lineDiff('a\r\nb', 'a\nb'), [same('a'), same('b')]);
    assert.deepEqual(lineDiff('a\nb', 'a\r\nb'), [same('a'), same('b')]);
  });

  // Ticket / fail
  it('should not match a line when it differs only in case or spaces', () => {
    assert.deepEqual(lineDiff('a', 'A'), [old('a'), added('A')]);
    assert.deepEqual(lineDiff('a', 'a '), [old('a'), added('a ')]);
  });

  // Ticket / edge
  it('should keep as many lines as possible and give back both texts when lines repeat', () => {
    const texts = ['a', 'b\na', 'a\nb\nc\na\nb\nb\na', 'c\nb\na\nb\na\nc', 'c\nc\na', 'a\n\nb\n', 'x\ny'];
    for (const before of texts) for (const after of texts) {
      const diff = lineDiff(before, after), where = JSON.stringify([before, after]);
      assert.equal(side(diff, 'new'), after, where);
      assert.equal(side(diff, 'old'), before, where);
      assert.equal(diff.filter(d => d.kind === 'same').length, common(before.split('\n'), after.split('\n')), where);
      assert.ok(!diff.some((d, i) => d.kind === 'old' && diff[i - 1]?.kind === 'new'), where);
    }
  });
});
