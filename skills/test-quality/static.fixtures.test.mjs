// The static checks on whole fixture files with planted cheats (ADR 0028 A14): every `plant: <Check>` comment gets exactly that finding on its line,
// and the clean tests get none. Reads the fixtures as text; nothing runs them.
//   node --test skills/test-quality/static.fixtures.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkStatic } from './static.mjs';
import { parseTests } from './parse.mjs';

const read = name => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');
const plants = text => text.split('\n').flatMap((l, i) => [...l.matchAll(/plant: (\w+)/g)].map(m => `${m[1]}@${i + 1}`)).filter(p => !p.startsWith('Check')).sort();
const found = findings => findings.map(f => `${f.check}@${f.line}`).sort();

describe('fixture files with planted cheats', () => {
  // Lang / happy
  it('should find every planted cheat and nothing else when the JS fixture is checked', () => {
    const text = read('cheats.spec.js.txt');
    const parsed = parseTests(text, 'js');
    assert.equal(parsed.error, undefined);
    const f = checkStatic({ file: 'tests/cheats.spec.js', parsed, changed: null, sourceConsts: { '../src/retry.js': { MAX_RETRIES: 3 } } });
    assert.deepEqual(found(f), plants(text));
    for (const x of f) assert.equal(x.file, 'tests/cheats.spec.js');
  });

  // Lang / happy
  it('should find every planted cheat and nothing else when the Python fixture is checked', () => {
    const text = read('test_cheats.py.txt');
    const parsed = parseTests(text, 'py');
    assert.equal(parsed.error, undefined);
    const f = checkStatic({ file: 'tests/test_cart.py', parsed, changed: null, sourceConsts: { 'app.retry': { MAX_RETRIES: 3 } } });
    assert.deepEqual(found(f), plants(text));
  });

  // Lang / edge
  it('should check only the changed test when one line of the fixture changed', () => {
    const text = read('cheats.spec.js.txt');
    const line = text.split('\n').findIndex(l => l.includes('expect(true).toBe(true)')) + 1;
    const f = checkStatic({ file: 'tests/cheats.spec.js', parsed: parseTests(text, 'js'), changed: new Set([line]), sourceConsts: {} });
    assert.deepEqual(found(f), [`Trivial@${line}`]);
  });

  // Lang / fail
  it('should give no findings and keep the parse error when the file cannot be read', () => {
    const parsed = parseTests('test("should a when b", () => {', 'js');
    assert.ok(parsed.error);
    const f = checkStatic({ file: 'a.test.js', parsed, changed: null, sourceConsts: {} });
    assert.deepEqual(f.map(x => x.check), ['Parse']);
    assert.match(f[0].message, /unclosed|could not/);
  });
});
