// Golden tests for parse.mjs (ADR 0028 Interface): each corpus file under fixtures/parse-corpus and each broken snippet below must read to the
// record in fixtures/parse-corpus/golden.json, field by field (tokens, brackets, comments, imports, consts, decls, helpers, tests, mocks, error).
// A change of the reader shows as a diff here. Check the diff by hand, then write the new record with:
//   GOLDEN=write node --test skills/test-quality/parse.corpus.test.mjs
import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { parseTests } from './parse.mjs';

const DIR = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'parse-corpus');
const GOLDEN = join(DIR, 'golden.json');
const WRITE = process.env.GOLDEN === 'write';
const golden = WRITE ? {} : JSON.parse(readFileSync(GOLDEN, 'utf8'));

// Plain JSON of a parse result: Maps become [key, value] lists, the source text is left out.
const plain = v => {
  if (v instanceof Map) return [...v].map(([k, x]) => [k, plain(x)]);
  if (Array.isArray(v)) return Array.from(v, x => plain(x) ?? null);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'source').map(([k, x]) => [k, plain(x)]));
  return v;
};
const check = (key, source, lang) => {
  const got = plain(parseTests(source, lang));
  if (WRITE) { golden[key] = got; return; }
  assert.ok(golden[key], `no golden record for ${key}`);
  for (const field of new Set([...Object.keys(golden[key]), ...Object.keys(got)])) assert.deepEqual(got[field], golden[key][field], `${key}: ${field}`);
};
if (WRITE) after(() => writeFileSync(GOLDEN, `${JSON.stringify(golden)}\n`));

const BROKEN = [
  ['js', "const a = 'open"],
  ['js', 'const a = "open\nnext";'],
  ['js', 'const a = `open ${b'],
  ['js', 'const a = `open'],
  ['js', '/* open'],
  ['js', 'f(a]'],
  ['js', 'f(a'],
  ['js', 'a)'],
  ['js', '`${a)}`'],
  ['jsx', 'const a = <div>{b'],
  ['jsx', 'const a = <div a="x'],
  ['jsx', 'const a = <div><span>'],
  ['jsx', 'const a = <div </div'],
  ['js', 'const a = <div>x</div>;'],
  ['js', '#!only a shebang'],
  ['js', 'a = b\n/re/.test(c) / 2'],
  ['js', 'x = y /\n2'],
  ['py', "a = 'open"],
  ['py', 'a = """open'],
  ['py', 'a = f"{b'],
  ['py', 'f(a]'],
  ['py', 'f(a'],
  ['py', 'def test_a(:\n    pass'],
  ['py', 'def test_a(\n    x):\n    assert x'],
  ['py', '\n\n   \n'],
  ['rb', 'puts 1'],
  ['js', ''],
  ['js', 42],
  ['js', '/a/.test(x)'],
  ['js', 'a\n`open'],
  ['js', 'a = `\nopen'],
  ['js', 'a } b'],
  ['js', '(a)'],
  ['js', 'spyOn(a, "b")'],
  ['js', "import { q }\n'use strict'"],
  ['py', '  def test_a():\n    assert x'],
  ['py', 'class K'],
  ['py', '(a)'],
  ['py', 'patch("a")'],
  ['js', "import { q } 'a' 'b'"],
  ['ts', 'const t: T'],
  ['js', "test('a', () => { spyOn("],
  ['py', 'def test_a():\n    assert f('],
];

describe('reading the corpus files', () => {
  for (const name of readdirSync(DIR).filter(f => f.endsWith('.txt')).sort()) {
    // Lang / happy
    it(`should match the golden record when it reads ${name}`, () => {
      check(name, readFileSync(join(DIR, name), 'utf8'), name.split('.')[1]);
    });
  }
});

describe('reading broken snippets', () => {
  // Lang / fail
  it('should match the golden record, error included, when the text is broken or odd', () => {
    BROKEN.forEach(([lang, source], i) => check(`broken ${i}`, source, lang));
  });
});
