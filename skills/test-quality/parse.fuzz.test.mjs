// Fuzz tests for parse.mjs (ADR 0028 A15, DoD Fuzz): random and mutated test source never crashes the reader; it gives tests or a named error with a line.
// Inputs come from a seeded PRNG (no deps, the same inputs every run). Well under the 30 s file cap.
//   node --test skills/test-quality/parse.fuzz.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseTests } from './parse.mjs';
import { checkStatic } from './static.mjs';

function prng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SEED = 20261211;
const ROUNDS = 1500;
const int = (rnd, lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const pick = (rnd, list) => list[int(rnd, 0, list.length - 1)];

const JS_BITS = ['test(', "it('should a when b', ", 'describe(', '() => {', '}', ')', '(', '{', '[', ']', ';', '\n', ' ', "'", '"', '`', '${', '/', '/*', '*/', '//',
  'expect(', ').toBe(', 'assert.equal(', 'const X = ', '5', '-1', 'try {', '} catch (e) {', 'jest.mock(', "'./a.js'", 'import { a } from ', 'page.click(',
  'async ({ page }) =>', '.skip', '.only', '<div>', '</div>', '\\', 'x', 'fetch(', '?.', '=>', ',', 'function f(', 'return /re/g', '#!', ' '];
const PY_BITS = ['def test_a(', 'def f(', '):', '\n', '    ', '\t', 'assert ', ' == ', '(', ')', '[', ']', '{', '}', "'", '"', '"""', "'''", 'f"{', 'rb"', '#', '\\',
  'class TestA:', '@pytest.mark.skip', 'try:', 'except E:', 'raise', 'import a', 'from . import b', 'X = 5', 'page.click(', 'requests.get(', ',', ':', 'x'];

const shapeOk = (p, label) => {
  assert.ok(Array.isArray(p.tests), `${label}: tests is a list`);
  assert.ok(Array.isArray(p.imports) && Array.isArray(p.consts) && Array.isArray(p.helpers), `${label}: file facts are lists`);
  for (const t of p.tests) {
    assert.equal(typeof t.name, 'string', label);
    assert.ok(Number.isInteger(t.line) && t.line >= 1 && t.end >= t.line, `${label}: test lines ${t.line}-${t.end}`);
    assert.ok(Array.isArray(t.asserts) && Array.isArray(t.skips), label);
  }
  if (p.error !== undefined) {
    assert.ok(Number.isInteger(p.error.line) && p.error.line >= 1, `${label}: error line ${p.error.line}`);
    assert.equal(typeof p.error.message, 'string', label);
    assert.ok(p.error.message.length > 0, label);
  }
};

const mutate = (rnd, text) => {
  let s = text;
  const edits = int(rnd, 1, 8);
  for (let e = 0; e < edits; e++) {
    const at = int(rnd, 0, s.length);
    const op = int(rnd, 0, 2);
    if (op === 0) s = s.slice(0, at) + s.slice(at + int(rnd, 1, 6));
    else if (op === 1) s = s.slice(0, at) + pick(rnd, ['"', "'", '`', '(', ')', '{', '}', '/', '\n', '#', '\\', '${', '"""']) + s.slice(at);
    else { const b = int(rnd, 0, s.length); s = s.slice(0, Math.min(at, b)) + s.slice(Math.max(at, b)) + s.slice(Math.min(at, b), Math.max(at, b)); }
  }
  return s;
};

describe('random test source', () => {
  // Fuzz / happy
  it('should return tests or a named error with a line when the JS input is random fragments', () => {
    const rnd = prng(SEED);
    for (let r = 0; r < ROUNDS; r++) {
      const text = Array.from({ length: int(rnd, 0, 60) }, () => pick(rnd, JS_BITS)).join('');
      const lang = pick(rnd, ['js', 'ts', 'jsx', 'tsx', 'mjs', 'cjs']);
      shapeOk(parseTests(text, lang), `js round ${r}`);
    }
  });

  // Fuzz / happy
  it('should return tests or a named error with a line when the Python input is random fragments', () => {
    const rnd = prng(SEED + 1);
    for (let r = 0; r < ROUNDS; r++) {
      const text = Array.from({ length: int(rnd, 0, 60) }, () => pick(rnd, PY_BITS)).join('');
      shapeOk(parseTests(text, 'py'), `py round ${r}`);
    }
  });

  // Fuzz / fail
  it('should give a named error when a real test file is cut or mutated', () => {
    const rnd = prng(SEED + 2);
    const js = readFileSync(new URL('./fixtures/cheats.spec.js.txt', import.meta.url), 'utf8');
    const py = readFileSync(new URL('./fixtures/test_cheats.py.txt', import.meta.url), 'utf8');
    let errors = 0;
    for (let r = 0; r < ROUNDS; r++) {
      const [text, lang] = r % 2 ? [py, 'py'] : [js, 'js'];
      const p = parseTests(mutate(rnd, text), lang);
      shapeOk(p, `mutated round ${r}`);
      if (p.error) errors++;
    }
    assert.ok(errors > 0, 'some mutations break the syntax and give a named error');
  });

  // Fuzz / happy
  it('should give well-formed findings and never throw when the static checks read random and mutated files', () => {
    const rnd = prng(SEED + 3);
    const js = readFileSync(new URL('./fixtures/cheats.spec.js.txt', import.meta.url), 'utf8');
    const py = readFileSync(new URL('./fixtures/test_cheats.py.txt', import.meta.url), 'utf8');
    const checks = new Set();
    for (let r = 0; r < ROUNDS; r++) {
      const lang = r % 2 ? 'py' : 'js';
      const text = r % 3 === 0 ? Array.from({ length: int(rnd, 0, 60) }, () => pick(rnd, lang === 'py' ? PY_BITS : JS_BITS)).join('') : mutate(rnd, lang === 'py' ? py : js);
      const parsed = parseTests(text, lang);
      const changed = r % 4 === 0 ? null : new Set(Array.from({ length: 5 }, () => int(rnd, 1, 80)));
      const f = checkStatic({ file: lang === 'py' ? 'tests/test_cart.py' : 'tests/cart.spec.js', parsed, changed, sourceConsts: { '../src/retry.js': { MAX_RETRIES: 3 } }, allow: ['A6'] });
      assert.ok(Array.isArray(f), `round ${r}`);
      for (const x of f) {
        assert.ok(typeof x.check === 'string' && typeof x.message === 'string' && typeof x.fix === 'string' && Number.isInteger(x.line), `round ${r}: ${JSON.stringify(x)}`);
        checks.add(x.check);
      }
    }
    assert.ok(checks.has('Parse') && checks.has('Taut'), `both parse errors and findings show up: ${[...checks]}`);
  });

  // Fuzz / edge
  it('should not throw when the input is not text, is empty or is deeply nested', () => {
    for (const text of [undefined, null, 42, {}, '', '\n\n', '((((((((((', '`${`${`${`${`${'.repeat(200), '['.repeat(20000), 'x = ' + '<a>'.repeat(30000), 'def f(:\n' + ' '.repeat(5000) + 'x']) {
      for (const lang of ['js', 'py', 'tsx']) shapeOk(parseTests(text, lang), `${String(text).slice(0, 20)} ${lang}`);
    }
  });
});
