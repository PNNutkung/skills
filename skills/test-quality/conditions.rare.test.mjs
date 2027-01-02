// Unit tests for conditions.mjs (ADR 0054 DoD RareShapes and NotTold, issue #193): hand-made reports with the ranges that V8 writes for rare shapes of code. Pure, no
// I/O; conditions.rare.int.test.mjs runs the same shapes for real.
//   node --test skills/test-quality/conditions.rare.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { caseCounts, conditionFindings, conditionsOf } from './conditions.mjs';

/** The cases of source as "text case = count". functions: for each function its ranges as [the text it covers, count]; the whole file ran once. */
function counts(source, ...functions) {
  const range = ([text, count]) => { const at = source.indexOf(text); assert.ok(at >= 0, text); return { startOffset: at, endOffset: at + text.length, count }; };
  const report = [[[source, 1]], ...functions].map(ranges => ({ functionName: 'f', isBlockCoverage: true, ranges: ranges.map(range) }));
  const cases = conditionsOf(source, null), got = caseCounts(cases, [report]);
  return { cases, got, list: cases.map((c, i) => `${c.text} ${c.case} = ${got[i] ?? 'open'}`) };
}
const textsOf = source => conditionsOf(source, null).map(c => c.text);

describe('the right side of a logical assignment', () => {
  const SOURCE = 'function f(x) { x ??= a && b; }';

  // NotTold / happy
  it('should say "cannot be told" when the right side of ??= holds a && b and was never reached', () => {
    assert.deepEqual(counts(SOURCE, [[SOURCE, 2], ['&& b', 0]]).list, ['x null = open', 'x not null = open', 'a true = 0', 'a false = open']);
  });

  // NotTold / happy
  it('should say "cannot be told" for the side without a counter when the operator is ||= or &&=', () => {
    const or = 'function f(x) { x ||= a && b; }', and = 'function f(x) { x &&= a || b; }';
    assert.deepEqual(counts(or, [[or, 2], ['&& b', 0]]).list, ['x true = open', 'x false = open', 'a true = 0', 'a false = open']);
    assert.deepEqual(counts(and, [[and, 2], ['|| b', 0]]).list, ['x true = open', 'x false = open', 'a true = open', 'a false = 0']);
  });

  // NotTold / edge
  it('should count the true side when the counter after && shows that the right side ran', () => {
    assert.deepEqual(counts(SOURCE, [[SOURCE, 3], ['&& b', 1]]).list, ['x null = open', 'x not null = open', 'a true = 1', 'a false = open']);
    assert.deepEqual(counts(SOURCE, [[SOURCE, 1], ['&& b', 1]]).list, ['x null = open', 'x not null = open', 'a true = 1', 'a false = 0']); // one call, and it was true
  });

  // NotTold / edge
  it('should count nothing when the function with the assignment never ran', () => {
    assert.deepEqual(counts(SOURCE, [[SOURCE, 0]]).list, ['x null = 0', 'x not null = 0', 'a true = 0', 'a false = 0']);
  });

  // NotTold / edge
  it('should count both sides of a plain assignment when it has the same right side', () => {
    const plain = 'function f(x) { x = a && b; }';
    assert.deepEqual(counts(plain, [[plain, 2], ['&& b', 0]]).list, ['a true = 0', 'a false = 2']);
  });

  // NotTold / fail
  it('should give a note and no finding when only the uncounted side is left', () => {
    const { cases, got } = counts(SOURCE, [[SOURCE, 3], ['&& b', 1]]);
    assert.deepEqual(conditionFindings({ file: 'a.mjs', cases, counts: got, allow: [] }), { findings: [], notes: [
      'a.mjs:1 "x" null: cannot be told from the run counts', 'a.mjs:1 "x" not null: cannot be told from the run counts', 'a.mjs:1 "a" false: cannot be told from the run counts'] });
  });
});

describe('a condition next to the start of another function', () => {
  // RareShapes / happy
  it('should read the count around a method when the condition is in its computed name', () => {
    const source = 'function f(a, k) { return class { [a && k]() {} }; }';
    assert.deepEqual(counts(source, [[source, 2], ['&& k', 1]], [['[a && k]() {}', 0]]).list, ['a true = 1', 'a false = 1']);
  });

  // RareShapes / fail
  it('should say that the false side never ran when a computed name was only ever true', () => {
    const source = 'function f(a, k) { return { async [a && k]() {} }; }';
    assert.deepEqual(counts(source, [[source, 2]], [['async [a && k]() {}', 7]]).list, ['a true = 2', 'a false = 0']);
  });

  // RareShapes / happy
  it('should read the count around an arrow function when a body starts with it', () => {
    const source = 'function f(a, b) { if (b) q => 1, a && 1; }';
    assert.deepEqual(counts(source, [[source, 3], ['q => 1, a && 1;', 2], ['&& 1', 1]], [['q => 1', 0]]).list, ['b true = 2', 'b false = 1', 'a true = 1', 'a false = 1']);
  });

  // RareShapes / edge
  it('should keep the count of the arrow function when the condition is in its own body', () => {
    const source = 'function f(a) { if (a) q => b && 1; }';
    assert.deepEqual(counts(source, [[source, 3], ['q => b && 1;', 2]], [['q => b && 1', 5], ['&& 1', 4]]).list, ['a true = 2', 'a false = 1', 'b true = 4', 'b false = 1']);
  });
});

describe('a condition after a jump', () => {
  // RareShapes / fail
  it('should count neither side when a jump stands before the condition in the same block', () => {
    for (const jump of ['return 1;', 'throw 1;']) {
      const source = `function f(a, b) { ${jump} a && b; }`;
      assert.deepEqual(counts(source, [[source, 2], ['&& b', 0]]).list, ['a true = 0', 'a false = 0'], source);
    }
  });

  // RareShapes / edge
  it('should count the condition when the jump is the body of an if before it', () => {
    const source = 'function f(a, b) { if (b) return 1; a && b; }';
    assert.deepEqual(counts(source, [[source, 3], ['return 1;', 1], [' a && b; }', 2], ['&& b', 1]]).list, ['b true = 1', 'b false = 2', 'a true = 1', 'a false = 1']);
  });
});

describe('the conditions next to a regular expression', () => {
  // RareShapes / happy
  it('should give no case from a regular expression when it starts a statement after a block', () => {
    assert.deepEqual(textsOf('function f(a) {\n  if (a) { a++; }\n  /x||y/.test(a);\n}'), ['a', 'a']);
  });

  // RareShapes / edge
  it('should give no case from a regular expression when it holds brackets or many operators', () => {
    for (const regex of ['/(||{}||b)/', `/${'a||'.repeat(63)};/`]) assert.deepEqual(textsOf(`function f(a) {\n  if (a) { a++; }\n  ${regex}.test('a');\n}`), ['a', 'a'], regex);
  });

  // RareShapes / edge
  it('should give the cases between two divisions when the first one follows an object', () => {
    assert.deepEqual(textsOf('x = { n: 1 } / (a || b) / 2;'), ['a', 'a']);
  });
});

describe('a report with its functions in another order', () => {
  // RareShapes / edge
  it('should give the same counts when the report names the small function before the whole file', () => {
    const source = 'function f(a) { return a && 1; }', cases = conditionsOf(source, null), all = (from, to, count) => ({ startOffset: from, endOffset: to, count });
    const file = { functionName: '', ranges: [all(0, source.length, 1)] }, f = { functionName: 'f', ranges: [all(0, source.length, 3), all(source.indexOf('&&'), source.indexOf(';'), 2)] };
    const inner = { functionName: 'g', ranges: [all(source.indexOf('{'), source.length, 3), all(source.indexOf('&&'), source.indexOf(';'), 2)] };
    assert.deepEqual(caseCounts(cases, [[file, inner]]), [2, 1]);
    assert.deepEqual(caseCounts(cases, [[inner, file]]), [2, 1]);
    assert.deepEqual(caseCounts(cases, [[file, f]]), [2, 1]);
  });
});

describe('text that is no whole program', () => {
  // RareShapes / fail
  it('should still find the conditions when a class or a switch has no body', () => {
    assert.deepEqual([...new Set(textsOf('(class) || a; b && c'))], ['class', 'b']);
    assert.deepEqual([...new Set(textsOf('class A; { b && c }'))], ['b']);
    assert.deepEqual([...new Set(textsOf('switch (a) x && y;'))], ['x']);
    assert.deepEqual([...new Set(textsOf('x ??= y ? z; b && c'))], ['x', 'b']);
  });
});

describe('the time on long or broken text', () => {
  /** The time that the processor worked on it: the time on the clock also grows when other programs run. */
  const ms = text => { const start = process.cpuUsage(); conditionsOf(text, null); const { user, system } = process.cpuUsage(start); return (user + system) / 1000; };

  // RareShapes / fail
  it('should end at once when the word class comes many times with no body', () => {
    assert.ok(ms('class '.repeat(26)) < 500); // each word more took twice as long: 3 seconds for 26
  });

  // NotTold / edge
  it('should need no more than some times as long when a chain of values is four times as long', () => {
    for (const chain of [n => `${Array.from({ length: n }, (_, i) => `a === ${i} ? ${i} : `).join('')}0;`, n => `${'x ??= '.repeat(n)}1;`]) {
      const best = text => Math.min(ms(text), ms(text), ms(text));
      assert.ok(best(chain(4000)) < 12 * best(chain(1000)) + 150, chain(2));
    }
  });
});

describe('the first and the last text of a file', () => {
  // RareShapes / edge
  it('should count neither side when the file starts with a jump', () => {
    assert.deepEqual(counts('throw 1; a && b;').list, ['a true = 0', 'a false = 0']);
  });

  // RareShapes / edge
  it('should read the members of a class when the text starts with a class that has no name', () => {
    assert.deepEqual(counts('class { return; z = a && b; }').list, ['a true = 1', 'a false = 0']);
  });

  // RareShapes / edge
  it('should give both sides when the text starts with a block that multiplies a name such as async', () => {
    const source = '{ async *[a && b]; }';
    assert.deepEqual(counts(source, [[source, 1], ['&& b', 0]]).list, ['a true = 0', 'a false = 1']);
  });

  // RareShapes / edge
  it('should say "cannot be told" when the condition before a return threw and one token follows on the last line', () => {
    const source = 'if (f()) return\n;';
    assert.deepEqual(counts(source, [[source, 1], ['return\n;', 0]]).list, ['f() true = 0', 'f() false = open']);
  });

  // RareShapes / edge
  it('should count the name of a member when a comment that ends with a carriage return hides the line before it', () => {
    const source = '//\rlet o = {\n[a || b]() { } };'; // V8 ends the comment at the \r: the first token that the check sees is the [
    assert.deepEqual(counts(source, [[source, 1], ['|| b', 0]], [['[a || b]() { }', 0]]).list, ['a true = 1', 'a false = 0']);
  });

  // RareShapes / edge
  it('should keep the own fields apart from the static ones when the start of the class is hidden in the same way', () => {
    const source = '//\rclass K {\n["r"] = a || b; static s = a || b }\nnew K; new K; new K;', from = source.indexOf('{'), to = source.indexOf('}') + 1;
    const all = (functionName, ...ranges) => ({ functionName, isBlockCoverage: true, ranges: ranges.map(([startOffset, endOffset, count]) => ({ startOffset, endOffset, count })) });
    const report = [all('', [0, source.length, 1]), all('<instance_members_initializer>', [from, to, 3]), all('<static_initializer>', [from, to, 1])]; // the ranges of Node 22
    const cases = conditionsOf(source, null), got = caseCounts(cases, [report]);
    assert.deepEqual(cases.map((c, i) => `${c.text} ${c.case} = ${got[i]}`), ['a true = 0', 'a false = 3', 'a true = 0', 'a false = 1']);
  });

  // RareShapes / edge
  it('should take only the first character of a function as a part of the code around it when no name in brackets is there', () => {
    assert.deepEqual(counts('if (a) x&&y;', [['x&&y', 5]]).list, ['a true = 1', 'a false = 0', 'x true = 5', 'x false = 0']);
  });

  // RareShapes / edge
  it('should count nothing outside the functions of a report when the code of the file itself is not in it', () => {
    const source = 'if (a) function f() { g(); }\nif (b) function g() { h(); }', cases = conditionsOf(source, null);
    const report = ['function f() { g(); }', 'function g() { h(); }'].map(text => ({ functionName: 'f', isBlockCoverage: true, ranges: [{ startOffset: source.indexOf(text), endOffset: source.indexOf(text) + text.length, count: 1 }] }));
    assert.deepEqual(caseCounts(cases, [report]), [0, 0, 0, 0]); // the report after v8.takeCoverage() holds only what ran since then
  });

  // RareShapes / edge
  it('should count the if when its body is a function that ends with the file', () => {
    assert.deepEqual(counts('if (a) x => x', [['x => x', 0]]).list, ['a true = 1', 'a false = 0']);
  });
});
