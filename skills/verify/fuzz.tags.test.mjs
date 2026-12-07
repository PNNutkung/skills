// Fuzz: random tagged titles, test files and runner output never make tag credit throw or credit an item no pass line holds whole (ADR 0024).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { judge, titleOnLine } from './expect.mjs';
import { tagTitles, testFiles } from './tagmap.mjs';

let seed = 0x68a7c3e1;
const rand = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 2 ** 32; };
const pick = a => a[Math.floor(rand() * a.length)];
const RUNS = 500;
const WORDS = ['should', 'when', 'x', 'y', 'rows', 'AC1', '(', ')', '.', '*', '+', '?', '[', ']', '$', '^', '|', '\\', ' ', '>', '::', 'é', '${', '`'];
const title = () => Array.from({ length: 1 + Math.floor(rand() * 8) }, () => pick(WORDS)).join(' ').trim() || 'should x when y';
const PRESETS = ['node', 'pytest', 'vitest', 'jest'];
const MARKS = ['✔ ', 'ok 1 - ', '✖ ', 'not ok 1 - ', '✓ ', '× ', 'f.py::', '# Subtest: ', 'x > ', ''];
const TAILS = ['', ' (1ms)', ' (3 ms)', ' 4ms', ' # SKIP', '[1]', ' PASSED', ' FAILED', ' more', 'x', ' and z'];
const FILE_LINES = ['// AC1 / happy', '// AC2 / fail', '// AC1 / weird', '# AC1 / edge', '/* AC1 / happy */', '/*', '*/', '@decorator(', ')', '', '// note',
  "it('should x when y', () => {});", "test('should z when w', () => {});", 'it(', "  'should t when u',", 'def test_should_a_when_b():', 'it(`should ${x} when y`, () => {});', 'const a = 1;'];

describe('tag credit under random input', () => {
  // Whole / edge
  it('should find a title on a line only when a pass mark or separator stands right before the whole title', () => {
    for (let i = 0; i < RUNS; i++) {
      const t = title(), preset = pick(PRESETS);
      const line = `${pick(['', '  '])}${pick(MARKS)}${rand() < 0.5 ? t : title()}${pick(TAILS)}`;
      if (!titleOnLine(preset, t, line)) continue;
      assert.ok(line.includes(t), JSON.stringify({ preset, t, line }));
      assert.doesNotMatch(line, /✖|×|not ok|FAILED/, JSON.stringify({ preset, t, line }));
    }
  });

  // Tag / edge
  it('should never pass an item from a title that is on no passing line when output is random', () => {
    for (let i = 0; i < RUNS; i++) {
      const t = title(), preset = pick(PRESETS);
      const run = { node: 'node --test a.test.mjs', pytest: 'pytest -v', vitest: 'npx vitest run', jest: 'npx jest' }[preset];
      const lines = Array.from({ length: Math.floor(rand() * 6) }, () => `${pick(MARKS)}${rand() < 0.3 ? t : title()}${pick(TAILS)}`);
      const out = [...lines, pick(['ℹ pass 1', '# pass 2', '3 passed', 'Tests: 2 passed', '']), pick(['ℹ fail 0', '# fail 0', ''])].join('\n');
      const r = judge({ id: 'Zq9', run }, { code: 0, output: out, timedOut: false }, { titles: new Set([t]) });
      if (r.pass) assert.ok(out.split('\n').some(l => titleOnLine(preset, t, l)), JSON.stringify({ t, out }));
    }
  });

  // Bad / edge
  it('should never throw and credit only known ids when test files are random', () => {
    for (let i = 0; i < RUNS; i++) {
      const files = { 'a.test.mjs': Array.from({ length: Math.floor(rand() * 12) }, () => pick(FILE_LINES)).join('\n'), 't/test_b.py': Array.from({ length: Math.floor(rand() * 6) }, () => pick(FILE_LINES)).join('\n') };
      const r = tagTitles([...Object.keys(files), 'gone.test.mjs'], f => files[f] ?? null, ['AC1', 'AC2'], { named: rand() < 0.5 });
      for (const [id, set] of r.titles) {
        assert.ok(['AC1', 'AC2'].includes(id), id);
        for (const t of set) assert.doesNotMatch(t, /\$\{/);
      }
      for (const w of r.warnings) assert.equal(typeof w.why, 'string');
    }
  });

  // Files / edge
  it('should never throw and name only words of the command when commands are random', () => {
    const tracked = ['a.test.mjs', 'tests/test_c.py', 'src/x.mjs'];
    for (let i = 0; i < RUNS; i++) {
      const words = Array.from({ length: Math.floor(rand() * 6) }, () => pick(['node', '--test', '-v', 'pytest', 'a.test.mjs', './a.test.mjs', '"tests"', 'tests/', 'x.py', 'test_d.py', '&&', ';', '', 'z.spec.ts::k']));
      const r = testFiles(words.join(' '), tracked);
      assert.equal(typeof r.named, 'boolean');
      if (!r.named) assert.deepEqual(r.files, ['a.test.mjs', 'tests/test_c.py']);
    }
  });
});
