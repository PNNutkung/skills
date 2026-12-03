// Tests for tags.mjs (ADR 0019 A1, A4, A8, A9): readTags(file, text, ids) reads the `<Id> / <kind>` comment right above each test. Pure, no I/O.
// The last test fuzzes the parser with a seeded generator (no Math.random), so a failure prints its seed and case and replays the same way.
//   node --test tags.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readTags } from './tags.mjs';

const IDS = ['AC1', 'AC2', 'AC3'];
const read = (file, lines, ids = IDS) => readTags(file, lines.join('\n'), ids);
const short = r => ({ tags: r.tags.map(t => `${t.dod}/${t.kind} ${t.test}`), bad: r.bad.map(b => `${b.line} ${b.why}`) });
const JS_TEST = "test('should add when given two numbers', () => {});";
const PY_TEST = 'def test_should_add_when_given_two():';

// TagAccepted / happy
test('should read a tag for the test below when a JS line comment sits right above it', () => {
  const r = read('tests/a.test.mjs', ['// AC1 / happy', JS_TEST]);
  assert.deepEqual(r, { tags: [{ dod: 'AC1', kind: 'happy', test: 'should add when given two numbers', file: 'tests/a.test.mjs', line: 1 }], bad: [] });
});

// TagAccepted / happy
test('should read a tag for the test below when a Python comment or a one-line block comment sits right above it', () => {
  assert.deepEqual(short(read('tests/test_a.py', ['# AC2 / edge', PY_TEST, '    assert add(1, 1) == 2'])), { tags: ['AC2/edge test_should_add_when_given_two'], bad: [] });
  assert.deepEqual(short(read('src/a.test.ts', ['/* AC3 / fail */', "it('should throw when the input is empty', () => {"])), { tags: ['AC3/fail should throw when the input is empty'], bad: [] });
});

// TagAccepted / edge
test('should read the tag when blank lines, other comments and decorators sit between it and the test', () => {
  const py = read('tests/test_a.py', ['# AC1 / fail', '', '# the parser refuses a trailing Z', '@pytest.mark.parametrize("x", [1, 2])', '@pytest.mark.slow', '', 'async def test_should_refuse_when_z_trails(x):']);
  assert.deepEqual(short(py), { tags: ['AC1/fail test_should_refuse_when_z_trails'], bad: [] });
  assert.equal(py.tags[0].line, 1);
  const js = read('tests/a.test.mjs', ['  // AC2 / happy', '  // why: see the ticket', '', '  /* note */', "  test('should add when nested in describe', () => {"]);
  assert.deepEqual(short(js), { tags: ['AC2/happy should add when nested in describe'], bad: [] });
});

// TagAccepted / fail
test('should list a bad tag and read none when a code line sits between the tag and the test', () => {
  const r = read('tests/a.test.mjs', ['// AC1 / happy', 'const x = 1;', JS_TEST]);
  assert.deepEqual(short(r), { tags: [], bad: ['1 no test line under it'] });
  assert.equal(r.bad[0].file, 'tests/a.test.mjs');
  assert.match(r.bad[0].text, /AC1 \/ happy/);
});

// TagPlace / happy
test('should read no tag when the tag is a trailing comment on the test line', () => {
  assert.deepEqual(short(read('tests/a.test.mjs', ["test('should add when given two numbers', () => {}); // AC1 / happy"])), { tags: [], bad: [] });
  assert.deepEqual(short(read('tests/test_a.py', ['def test_should_add_when_given_two():  # AC1 / happy'])), { tags: [], bad: [] });
});

// TagPlace / edge
test('should not give a test the tag that comes after its line when the tag sits below the test', () => {
  const r = read('tests/a.test.mjs', [JS_TEST, '// AC1 / happy']);
  assert.deepEqual(short(r), { tags: [], bad: ['2 no test line under it'] });
  const between = read('tests/a.test.mjs', ["test('should one when first', () => {});", '// AC1 / happy', '  expect(1).toBe(1);', "test('should two when second', () => {});"]);
  assert.deepEqual(short(between), { tags: [], bad: ['2 no test line under it'] }, 'a tag inside the first test body above a code line is read for neither test');
});

// BadTag / fail
test('should list a bad tag when the tag names an id that is not in the DoD', () => {
  assert.deepEqual(short(read('tests/a.test.mjs', ['// AC9 / happy', JS_TEST])), { tags: [], bad: ['1 unknown DoD id'] });
});

// BadTag / edge
test('should list a bad tag when the kind is not happy, fail or edge', () => {
  assert.deepEqual(short(read('tests/test_a.py', ['# AC1 / sad', PY_TEST])), { tags: [], bad: ['1 kind must be happy, fail or edge'] });
});

// BadTag / happy
test('should list a bad tag when the tag is the last line of the file', () => {
  assert.deepEqual(short(read('tests/a.test.mjs', [JS_TEST, '', '// AC2 / edge'])), { tags: [], bad: ['3 no test line under it'] });
  assert.deepEqual(short(read('tests/test_a.py', ['# AC2 / edge', ''])), { tags: [], bad: ['1 no test line under it'] });
});

// OnePair / happy
test('should keep the first tag and list the second as bad when one test carries two tags', () => {
  const r = read('tests/a.test.mjs', ['// AC1 / happy', '// AC2 / fail', JS_TEST]);
  assert.deepEqual(short(r), { tags: ['AC1/happy should add when given two numbers'], bad: ['2 test already stands for AC1/happy'] });
});

// OnePair / fail
test('should give each test its own tag when two tagged tests follow each other', () => {
  const r = read('tests/test_a.py', ['# AC1 / happy', 'def test_should_a_when_b():', '    pass', '', '# AC1 / fail', 'def test_should_c_when_d():', '    pass']);
  assert.deepEqual(short(r), { tags: ['AC1/happy test_should_a_when_b', 'AC1/fail test_should_c_when_d'], bad: [] });
  assert.deepEqual(r.tags.map(t => t.line), [1, 5]);
});

// TagAccepted / edge
test('should read no tags when the file is of no known language', () => {
  assert.deepEqual(read('tests/test_a.sh', ['# AC1 / happy', 'test_ac1_happy() { true; }']), { tags: [], bad: [] });
  assert.deepEqual(read('README.md', ['// AC1 / happy', JS_TEST]), { tags: [], bad: [] });
});

// TagFuzz / edge
test('should return empty lists and not throw when the text is empty or not a string', () => {
  for (const text of ['', '\n\n', undefined, null]) assert.deepEqual(readTags('tests/a.test.mjs', text, IDS), { tags: [], bad: [] }, String(text));
});

// ---------------------------------------------------------------- fuzz
// mulberry32: a small seeded PRNG, so every run draws the same cases
const prng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const FUZZ_SEED = 19, FUZZ_CASES = 2000;
const FUZZ_IDS = ['AC1', 'AC2', 'B7'], ALL_IDS = [...FUZZ_IDS, 'AC9', 'ac1x'], KINDS = ['happy', 'fail', 'edge'], ALL_KINDS = [...KINDS, 'sad', 'Happy'];
const JUNK = 'abc xyz=(){}[];:\'"`/*#@.,-_0123456789';
const STYLE = { js: [t => `// ${t}`, t => `/* ${t} */`], py: [t => `# ${t}`] };
const NOTE = ['note', 'see the ticket', 'TODO: more cases', 'why: the parser is strict'];

/** One random file: lines plus what each line is (the oracle's truth, kept apart from the text). */
function fuzzCase(rnd, lang) {
  const pick = a => a[Math.floor(rnd() * a.length)], out = [], n = 1 + Math.floor(rnd() * 14);
  for (let i = 0; i < n; i++) {
    const r = rnd(), pad = rnd() < 0.3 ? '  ' : '';
    if (r < 0.3) { const dod = pick(ALL_IDS), kind = pick(ALL_KINDS); out.push({ text: pick(STYLE[lang])(`${dod} / ${kind}`), kind: 'tag', dod, tagKind: kind }); }
    else if (r < 0.42) out.push({ text: rnd() < 0.5 ? '' : '   ', kind: 'blank' });
    else if (r < 0.52) {
      if (lang === 'js' && rnd() < 0.4) { // a block comment over several lines; a tag or a test line inside it is part of the comment
        const inner = [` * ${pick(NOTE)}`, ` * ${pick(ALL_IDS)} / ${pick(ALL_KINDS)}`, `  test('should hide ${i} when commented', () => {`];
        for (const text of [`${pad}/* ${pick(NOTE)}`, ...inner.filter(() => rnd() < 0.7), `${pad} */`]) out.push({ text, kind: 'comment' });
      } else out.push({ text: pad + pick(STYLE[lang])(pick(NOTE)), kind: 'comment' });
    }
    else if (r < 0.58) {
      if (rnd() < 0.4) for (const text of [`${pad}@${pick(['pytest.mark.parametrize', 'x.y'])}(`, `${pad}    ${pick(['"x", [1, 2],', '1, (2, 3),', '{"a": [1]},'])}`, `${pad})`]) out.push({ text, kind: 'decorator' }); // one decorator over 3 lines
      else out.push({ text: `${pad}@${pick(['pytest.mark.slow', 'decorate', 'x.y(1)'])}`, kind: 'decorator' });
    }
    else if (r < 0.8) {
      const name = lang === 'js' ? `should ${pick(['add', 'fail', 'stop'])} ${i} when ${pick(['empty', 'full'])}` : `test_should_${pick(['add', 'stop'])}_${i}_when_${pick(['empty', 'full'])}`;
      const q = pick(["'", '"', '`']);
      const text = lang === 'js' ? `${pad}${pick(['test', 'it', 'test.only'])}(${q}${name}${q}, () => {` : `${pad}${rnd() < 0.3 ? 'async ' : ''}def ${name}():`;
      if (lang === 'js' && rnd() < 0.25) { out.push({ text: `${pad}test(`, kind: 'call' }); out.push({ text: `${pad}  ${q}${name}${q},`, kind: 'test', name }); } // the title on the next line
      else out.push({ text, kind: 'test', name });
    } else {
      let junk = 'x';
      for (let k = Math.floor(rnd() * 20); k > 0; k--) junk += JUNK[Math.floor(rnd() * JUNK.length)];
      out.push({ text: pad + junk, kind: 'code' });
    }
  }
  return out;
}

/** The test line a line at index i belongs to: the next test line with only blank, comment, decorator or tag lines between; else -1. */
const ownerOf = (lines, i) => { for (let j = i + 1; j < lines.length; j++) { if (lines[j].kind === 'test') return j; if (lines[j].kind === 'code') return -1; } return -1; };

// TagFuzz / happy
test('should never throw and read each tag only right above its test when lines are random', () => {
  const rnd = prng(FUZZ_SEED), WHYS = new Set(['no test line under it', 'unknown DoD id', 'kind must be happy, fail or edge']);
  for (let c = 0; c < FUZZ_CASES; c++) {
    const lang = rnd() < 0.5 ? 'js' : 'py', file = lang === 'js' ? 'tests/f.test.mjs' : 'tests/test_f.py', lines = fuzzCase(rnd, lang), text = lines.map(l => l.text).join('\n');
    const where = `case ${c} (seed ${FUZZ_SEED}):\n${text}`;
    let r;
    assert.doesNotThrow(() => { r = readTags(file, text, FUZZ_IDS); }, where);
    assert.ok(Array.isArray(r.tags) && Array.isArray(r.bad), where);
    const seen = new Set();
    for (const t of r.tags) {
      const i = t.line - 1, at = lines[i];
      assert.equal(at?.kind, 'tag', `a tag is read only from a tag line: ${JSON.stringify(t)}\n${where}`);
      assert.deepEqual([t.dod, t.kind, t.file], [at.dod, at.tagKind, file], where);
      assert.ok(FUZZ_IDS.includes(t.dod) && KINDS.includes(t.kind), `only a known id and kind count: ${JSON.stringify(t)}\n${where}`);
      const owner = ownerOf(lines, i);
      assert.notEqual(owner, -1, `no tag is read across a code line or past the last test: ${JSON.stringify(t)}\n${where}`);
      assert.equal(t.test, lines[owner].name, where);
      assert.ok(!seen.has(owner), `one tag per test: ${JSON.stringify(t)}\n${where}`);
      seen.add(owner);
    }
    // every test whose first tag above it is well formed gets exactly that tag
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].kind !== 'tag') continue;
      const owner = ownerOf(lines, i), first = lines.findIndex((l, k) => l.kind === 'tag' && ownerOf(lines, k) === owner);
      if (owner === -1 || first !== i || !FUZZ_IDS.includes(lines[i].dod) || !KINDS.includes(lines[i].tagKind)) continue;
      assert.ok(r.tags.some(t => t.line === i + 1 && t.test === lines[owner].name), `the first well-formed tag above a test is read (line ${i + 1})\n${where}`);
    }
    for (const b of r.bad) assert.ok(WHYS.has(b.why) || /^test already stands for \S+\/(happy|fail|edge)$/.test(b.why), `${b.why}\n${where}`);
    for (let i = 0; i < lines.length; i++) {
      const wellFormed = lines[i].kind === 'tag' && FUZZ_IDS.includes(lines[i].dod) && KINDS.includes(lines[i].tagKind);
      if (wellFormed && ownerOf(lines, i) === -1) assert.ok(r.bad.some(b => b.line === i + 1 && b.why === 'no test line under it'), `a tag with no test under it is bad (line ${i + 1})\n${where}`);
    }
  }
});

// TagAccepted / edge
test('should read the tag when a decorator or a block comment spans several lines between it and the test', () => {
  const py = read('tests/test_a.py', ['# AC1 / happy', '@pytest.mark.parametrize(', '    "x", [1, 2],', ')', PY_TEST]);
  assert.deepEqual(short(py), { tags: ['AC1/happy test_should_add_when_given_two'], bad: [] });
  const js = read('tests/a.test.mjs', ['// AC2 / fail', '/*', ' * why: see the ticket', ' const x = 1;', ' */', JS_TEST]);
  assert.deepEqual(short(js), { tags: ['AC2/fail should add when given two numbers'], bad: [] });
});

// TagAccepted / edge
test('should read the tag when the test title sits on the line after the test call', () => {
  const r = read('tests/a.test.mjs', ['// AC1 / edge', 'test(', "  'should split the title when the line is long',", '  () => {});', '', '// AC2 / happy', JS_TEST]);
  assert.deepEqual(short(r), { tags: ['AC1/edge should split the title when the line is long', 'AC2/happy should add when given two numbers'], bad: [] }, 'the next test reads its own tag');
});

// TagPlace / edge
test('should give no test the tag when the test line sits inside a block comment', () => {
  const r = read('tests/a.test.mjs', ['// AC1 / happy', '/*', JS_TEST, '*/', 'const x = 1;']);
  assert.deepEqual(short(r), { tags: [], bad: ['1 no test line under it'] });
});

// BadTag / edge
test('should treat a comment that only looks like a path or a url as a plain comment when it names no DoD id form', () => {
  const r = read('tests/test_a.py', ['#!/usr/bin/env python3', '# https://example.com/doc', '# AC1 / happy', PY_TEST]);
  assert.deepEqual(short(r), { tags: ['AC1/happy test_should_add_when_given_two'], bad: [] });
  assert.deepEqual(short(read('tests/a.test.mjs', ['// see https://example.com/a/b', '// AC1 / happy', JS_TEST])), { tags: ['AC1/happy should add when given two numbers'], bad: [] });
});
