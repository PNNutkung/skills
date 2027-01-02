// Unit tests for tokenize of parse.mjs (ADR 0054 DoD RareShapes, issue #193): a / after the } of a block starts a regular expression, and after the } of a value it is
// a division. Node compiles each JavaScript text here, and it takes only one of the two readings, so a row with the wrong one cannot be written. Pure, no I/O.
//   node --test skills/test-quality/parse.slash.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { Script } from 'node:vm';
import { tokenize } from './parse.mjs';

const REGEX = '/x||y/.test(q);', DIVIDE = '/ 2 / n';
/** The regular expressions of a text, and how many / it has as an operator. */
function slashes(text, lang = 'js') {
  const { tokens, error } = tokenize(text, lang);
  assert.equal(error, undefined, text);
  return [tokens.filter(t => t.t === 're').map(t => t.v), tokens.filter(t => t.t === 'p' && t.v === '/').length];
}
const ONE_REGEX = [['/x||y/'], 0], TWO_DIVISIONS = [[], 2];
/** The texts that tokenize reads in another way than want, with what it read. */
function misread(want, texts, lang, compiles = true) {
  if (compiles) for (const text of texts) assert.doesNotThrow(() => new Script(text), text);
  return texts.map(text => [text, slashes(text, lang)]).filter(([, read]) => !isDeepStrictEqual(read, want));
}

describe('a slash after the end of a block', () => {
  // RareShapes / happy
  it('should read a regular expression when it follows a block or the body of a statement', () => {
    assert.deepEqual(misread(ONE_REGEX, [
      `{ }\n${REGEX}`, `{ { } ${REGEX} }`, `q; { q; }\n${REGEX}`, `if (q) { q; }\n${REGEX}`, `if (q) { } else { }\n${REGEX}`, `if (q) q; else { } ${REGEX}`, `if (q) { } else if (n) { } ${REGEX}`,
      `for (const a of q) { }\n${REGEX}`, `for (let i = 0; i < 1; i++) { } ${REGEX}`, `while (q) { }\n${REGEX}`, `do { { } ${REGEX} } while (q);`, `do { } while (q); { } ${REGEX}`, `L: { }\n${REGEX}`, `L: for (;;) { } ${REGEX}`,
      `try { } catch { }\n${REGEX}`, `try { } catch (e) { } ${REGEX}`, `try { } finally { }\n${REGEX}`, `try { { } ${REGEX} } finally { }`, `try { } catch (e) { { } ${REGEX} }`,
    ]), []);
  });

  // RareShapes / happy
  it('should read a regular expression when it follows a switch or a block of a case', () => {
    assert.deepEqual(misread(ONE_REGEX, [`switch (q) { }\n${REGEX}`, `switch (q) { case 1: { } ${REGEX} }`, `switch (q) { default: { } ${REGEX} }`, `switch (q) { case n ? 1 : 2: { } ${REGEX} }`, `switch (q) { case { n: 1 }: { } ${REGEX} }`]), []);
  });

  // RareShapes / happy
  it('should read a regular expression when it follows the declaration of a function or a class', () => {
    assert.deepEqual(misread(ONE_REGEX, [
      `function g() { }\n${REGEX}`, `function* g() { } ${REGEX}`, `async function g() { }\n${REGEX}`, `async function* g() { } ${REGEX}`, `q; function g(a = { n: 1 }, { b } = {}) { } ${REGEX}`, `{ function g() { } ${REGEX} }`,
      `class A { }\n${REGEX}`, `class A extends B { m() { } } ${REGEX}`, `class A extends m({ n: 1 }) { } ${REGEX}`, `if (q) { } class A { } ${REGEX}`,
    ]), []);
    assert.deepEqual(misread(ONE_REGEX, [`export default function () { }\n${REGEX}`, `export default async function () { } ${REGEX}`, `export default class { }\n${REGEX}`, `export function g() { } ${REGEX}`, `export class A { } ${REGEX}`], 'mjs', false), []); // not a script
  });

  // RareShapes / edge
  it('should read a regular expression when it follows a block inside the body of a function or a method', () => {
    assert.deepEqual(misread(ONE_REGEX, [
      `const g = () => { }\n${REGEX}`, `const g = () => { { } ${REGEX} };`, `g(q => { if (q) { } ${REGEX} });`, `q = function () { { } ${REGEX} };`, `q = { a: () => { { } ${REGEX} } };`,
      `q = { m() { { } ${REGEX} } };`, `q = { get m() { { } ${REGEX} } };`, `q = { async *[n]() { if (q) { } ${REGEX} } };`, `class A { m() { { } ${REGEX} } }`, `class A { static { { } ${REGEX} } }`, `class A { static async m() { { } ${REGEX} } }`,
      `q = class { #p() { { } ${REGEX} } };`, `q = \`\${() => { { } ${REGEX} }}\`;`,
    ]), []);
  });
});

describe('a slash after the end of a value', () => {
  // RareShapes / happy
  it('should read a division when it follows an object', () => {
    assert.deepEqual(misread(TWO_DIVISIONS, [
      `q = { n: 1 } ${DIVIDE};`, `q = { n: 1 }\n${DIVIDE};`, `const a = { } ${DIVIDE};`, `q += { } ${DIVIDE};`, `g({ n: 1 } ${DIVIDE});`, `g(q, { n: 1 } ${DIVIDE});`, `({ n: 1 } ${DIVIDE});`, `[{ n: 1 } ${DIVIDE}];`, `function g() { return { n: 1 } ${DIVIDE}; }`,
      `q = () => ({ n: 1 } ${DIVIDE});`, `q ? { n: 1 } ${DIVIDE} : 0;`, `q ? 0 : { n: 1 } ${DIVIDE};`, `q ? n ? 1 : 2 : { n: 1 } ${DIVIDE};`, `q && { n: 1 } ${DIVIDE};`, `q = { a: { b: 1 } ${DIVIDE} };`, `q = { a() { }, b: { } ${DIVIDE} };`, `typeof { n: 1 } ${DIVIDE};`, `if ({ n: 1 } ${DIVIDE}) { }`, `switch (q) { case { n: 1 } ${DIVIDE}: }`,
    ]), []);
  });

  // RareShapes / happy
  it('should read a division when it follows a function or a class that is a value', () => {
    assert.deepEqual(misread(TWO_DIVISIONS, [
      `q = function () { } ${DIVIDE};`, `q = function g() { } ${DIVIDE};`, `q = async function () { } ${DIVIDE};`, `q = function* () { } ${DIVIDE};`, `(function () { } ${DIVIDE});`, `g(function () { } ${DIVIDE});`, `!function () { } ${DIVIDE};`, `function g() { return function () { } ${DIVIDE}; }`,
      `q = class { } ${DIVIDE};`, `q = class A extends B { m() { } } ${DIVIDE};`, `(class { } ${DIVIDE});`, `q ? 0 : class { } ${DIVIDE};`,
    ]), []);
  });

  // RareShapes / happy
  it('should read a division when it follows or stands in a template', () => {
    assert.deepEqual(misread(TWO_DIVISIONS, [`\`\${q}\` ${DIVIDE};`, `q = \`a\${q}b\${n}c\` ${DIVIDE};`, `q = \`\${{ n: 1 } ${DIVIDE}}\`;`, `q = \`a\${q}b\${{ n: 1 } ${DIVIDE}}\`;`, `q = \`\${() => { }}\` ${DIVIDE};`, `q = \`\${{ n: 1 }}\` ${DIVIDE};`]), []);
  });

  // RareShapes / edge
  it('should read a division when the object is the last part of a ternary with a number such as .5', () => {
    assert.deepEqual(misread(TWO_DIVISIONS, [`q = (n?.5:{ } ${DIVIDE});`, `q = [n?.5:{ } ${DIVIDE}];`, `q = \`\${n?.5:{ } ${DIVIDE}}\`;`, `q = q?n:{ } ${DIVIDE};`]), []);
  });

  // RareShapes / edge
  it('should read a division when it follows an object that is the value of a key with the name class or function', () => {
    assert.deepEqual(misread(TWO_DIVISIONS, [`q = { class: { } ${DIVIDE} };`, `q = { function: { n: 1 } ${DIVIDE} };`]), []);
  });

  // RareShapes / edge
  it('should read both kinds when a block and an object follow each other', () => {
    assert.deepEqual(misread([['/x||y/'], 2], [`{ q = { n: 1 } ${DIVIDE}; }\n${REGEX}`, `if (q) { } ${REGEX} q = { } ${DIVIDE};`, `q = { m() { { } ${REGEX} } } ${DIVIDE};`, `q = function () { { } ${REGEX} } ${DIVIDE};`, `q = { a: 1 }; { } ${REGEX} q = \`\${q}\` ${DIVIDE};`]), []);
  });
});

describe('a slash in TypeScript and JSX', () => {
  // RareShapes / edge
  it('should tell a block from an object when TypeScript types stand next to them', () => {
    assert.deepEqual(misread(ONE_REGEX, [
      `interface X { }\n${REGEX}`, `interface X { a: number; b: { c: string } }\n${REGEX}`, `enum E { A }\n${REGEX}`, `namespace N { }\n${REGEX}`, `function g(): { a: number } { return q; }\n${REGEX}`, `function g(a: { b: number }): void { }\n${REGEX}`,
      `class A { m(): { a: number } { { } ${REGEX} } }`, `class A<T> implements B { }\n${REGEX}`,
    ], 'ts', false), []);
    assert.deepEqual(misread(TWO_DIVISIONS, [`const a: { n: number } = { n: 1 } ${DIVIDE};`, `q = function (): { a: number } { return n; } ${DIVIDE};`, `g<X>({ n: 1 } ${DIVIDE});`], 'ts', false), []);
  });

  // RareShapes / edge
  it('should find the end of a JSX expression when a slash in its braces has a quote or a brace after it', () => {
    const kinds = text => { const { tokens, error } = tokenize(text, 'jsx'); return [tokens.map(t => t.t === 'jsx' ? 'jsx' : t.v), error]; };
    assert.deepEqual(kinds("<a b={{ n: 1 } / '}/'.length} />; z"), [['jsx', ';', 'z'], undefined]);
    assert.deepEqual(kinds("<a>{{ n: 1 } / '}/'.length}</a>; z"), [['jsx', ';', 'z'], undefined]);
    assert.deepEqual(kinds("<a b={() => { if (q) { } /'}/.test(q); }} />; z"), [['jsx', ';', 'z'], undefined]);
    assert.deepEqual(kinds("<a>{() => { if (q) { } /'}/.test(q); }}</a>; z"), [['jsx', ';', 'z'], undefined]);
  });
});

describe('a slash in text with braces that do not match', () => {
  // RareShapes / fail
  it('should give the error of the bracket when a brace has no partner', () => {
    const errorOf = (text, lang = 'js') => tokenize(text, lang).error;
    assert.deepEqual(['}}}} / 2 / n', ')](} /x||y/', 'function } / 2', 'class ] { } / 2', 'x = { / 2', '{{{{ /x||y/', '`${', '`${ { }', 'case : } /', '? : ? : } / 2'].map(text => errorOf(text)), [
      { line: 1, message: 'unbalanced }: nothing opened it' }, { line: 1, message: 'unbalanced ): nothing opened it' }, { line: 1, message: 'unbalanced }: nothing opened it' }, { line: 1, message: 'unbalanced ]: nothing opened it' },
      { line: 1, message: 'unclosed {' }, { line: 1, message: 'unclosed {' }, { line: 1, message: 'unclosed template' }, { line: 1, message: 'unclosed template' },
      { line: 1, message: 'unbalanced }: nothing opened it' }, { line: 1, message: 'unbalanced }: nothing opened it' },
    ]);
    assert.equal(errorOf('<a b={ } } />', 'jsx'), undefined); // text in the tag that the reader skips
    assert.deepEqual(errorOf('<a b={ ( { ', 'jsx'), { line: 1, message: 'unterminated JSX expression' });
  });
});

// mulberry32: the same texts on each run
function random(seed) {
  let a = seed;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { int: n => Math.floor(next() * n), pick: list => list[Math.floor(next() * list.length)] };
}

describe('slashes in random text', () => {
  // RareShapes / fuzz
  it('should find exactly the regular expressions that were written when blocks and values are nested at random', () => {
    const r = random(193);
    for (let round = 0; round < 400; round++) {
      let id = 0, divisions = 0;
      const written = [];
      const value = d => {
        const v = d > 3 ? r.pick(['{ }', '{ n: 1 }', 'function () { }', '`${q}`']) : r.pick([() => `{ a: ${value(d + 1)}, m() { ${block(d + 1)} } }`, () => `function () { ${block(d + 1)} }`, () => `class { m() { ${block(d + 1)} } }`, () => `\`a\${${value(d + 1)}}b\``, () => `[${value(d + 1)}]`, () => `(q ? ${value(d + 1)} : ${value(d + 1)})`, () => `(() => { ${block(d + 1)} })`])();
        if (r.int(2)) return v;
        divisions += 2;
        return `${v} / 2 / n`;
      };
      const statement = d => {
        if (d > 3 || r.int(4) === 0) { const re = `/x||{y${id++}/`; written.push(re); return `${re}.test(q);`; }
        return r.pick([() => `{ ${block(d + 1)} }`, () => `if (q) { ${block(d + 1)} } else { ${block(d + 1)} }`, () => `while (q) { ${block(d + 1)} }`, () => `function g${id++}() { ${block(d + 1)} }`, () => `class A${id++} { m() { ${block(d + 1)} } }`, () => `switch (q) { case 1: { ${block(d + 1)} } ${block(d + 1)} }`, () => `q = ${value(d + 1)};`, () => `q ? ${value(d + 1)} : ${value(d + 1)};`])();
      };
      function block(d) { return Array.from({ length: 1 + r.int(3) }, () => statement(d)).join(r.pick([' ', '\n'])); }
      const text = block(0);
      assert.doesNotThrow(() => new Script(text), text);
      assert.deepEqual(slashes(text, 'js'), [written, divisions], text);
    }
  });

  // RareShapes / fuzz
  it('should read on to the end when brackets, slashes and words come in any order', () => {
    const r = random(54), BITS = ['{', '}', '{', '}', '(', ')', '[', ']', '`', '${', '/', '/', ':', '?', ';', '=>', '=', ',', '<a>', '</a>', 'function', 'class', 'case', 'async', 'return', 'x', '\n'];
    for (let round = 0; round < 3000; round++) {
      const text = Array.from({ length: r.int(30) }, () => r.pick(BITS)).join(' ');
      for (const lang of ['js', 'ts', 'jsx']) assert.doesNotMatch(tokenize(text, lang).error?.message ?? '', /could not read the file/, text);
    }
  });
});
