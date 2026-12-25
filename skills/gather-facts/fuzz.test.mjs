// Fuzz: random shell lines and random bodies (ADR 0041). The seed is fixed, so a failure repeats; the message holds the input.
//   node --test skills/gather-facts/fuzz.test.mjs
import { it } from 'node:test';
import assert from 'node:assert/strict';
import { PARTS, TEMPLATES, refsOf, renderMarkdown, validate } from './format.mjs';
import { newBranch, writeTargets } from './shell.mjs';

const RUNS = 4000;
function random(seed) { // mulberry32
  let a = seed;
  const next = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = n => Math.floor(next() * n);
  return { int, pick: list => list[int(list.length)], many: (max, make) => Array.from({ length: int(max + 1) }, make) };
}
const BITS = ['>', '>>', '2>&1', '|', '||', '&&', ';', '&', '(', ')', '{', '}', '$(', '`', '"', "'", '\\', '\n', ' ', '#', '<<EOF', 'EOF', '<<-"X"', '$', '=', 'cat', 'tee', 'sed', '-i', 'cp', 'mv', 'bash', '-c', 'cd', 'git', 'checkout', '-b', 'switch', 'worktree', 'add', 'src/a.js', '../x', '~', '/tmp/x', 'ก', '\u0000', 'A=1', 'env', 'sudo', '-'];

/** What f returns; a throw fails with the input in the message. */
function returned(f, input) {
  let out;
  assert.doesNotThrow(() => { out = f(); }, JSON.stringify(input));
  return out;
}

// Parser / edge
it('should give a list or a branch and never throw when a line is random', () => {
  const r = random(41);
  for (let i = 0; i < RUNS; i++) {
    const line = r.many(14, () => r.pick(BITS)).join(r.pick(['', ' ']));
    const [targets, branch] = returned(() => [writeTargets(line), newBranch(line)], line);
    assert.ok(targets.every(t => typeof t === 'string' && t !== ''), JSON.stringify([line, targets]));
    assert.ok(branch === null || typeof branch.name === 'string', JSON.stringify([line, branch]));
  }
});

// Parser / happy
it('should find the written file when commands that write nothing stand around the write', () => {
  const r = random(42);
  const NOISE = ['ls -la', 'git status', 'echo "a > b"', "grep -n 'x|y' src/b.js", 'node --test 2>&1', 'true', 'cat src/a.js', 'npm test > /dev/null'];
  const WRITES = [f => `echo x > ${f}`, f => `echo x >> "${f}"`, f => `cat src/b.js | tee ${f}`, f => `sed -i 's/a/b/' ${f}`, f => `cp src/b.js ${f}`, f => `mv src/b.js '${f}'`, f => `touch ${f}`, f => `cat > ${f} <<'EOF'\n> other.js\nEOF`, f => `bash -c "echo x > ${f}"`, f => `(echo x > ${f})`];
  for (let i = 0; i < RUNS; i++) {
    const file = `src/f${r.int(1000)}.js`, write = r.pick(WRITES)(file);
    const noise = () => r.many(3, () => `${r.pick(NOISE)}${r.pick([' && ', '; ', '\n', ' || '])}`).join('');
    const line = `${noise()}${write}\n${noise()}true`;
    assert.ok(writeTargets(line).includes(file), JSON.stringify([line, writeTargets(line)]));
    assert.ok(!writeTargets(line).includes('other.js'), JSON.stringify(line));
  }
});

// Kinds / edge
it('should give errors or a page and never throw when a body has random values', () => {
  const r = random(43);
  const REF = { at: 'src/a.js:1', quote: 'a', why: 'b' };
  const value = () => r.pick([null, 0, '', ' ', 'text', 'src/a.js:1', [], [null], [REF], {}, REF, { none: true, searched: ['a'] }, { none: false }, { text: 'a', refs: [REF] }, { command: 'a', output: 'b' }, 'feature', 'bug', ['a']]);
  let right = 0;
  for (let i = 0; i < RUNS * 5; i++) {
    const part = r.pick(PARTS), body = Object.fromEntries([...Object.keys(TEMPLATES[part]), ...r.many(1, () => 'other')].map(k => [k, value()]));
    const errors = returned(() => validate(part, body), [part, body]);
    assert.ok(errors.every(e => typeof e === 'string' && e !== ''));
    if (errors.length) continue;
    right++;
    assert.ok(refsOf(body).every(x => x.at === REF.at), JSON.stringify(body));
    assert.match(renderMarkdown({ branch: 'x', parts: { [part]: { rev: 1, savedAt: 't', cited: {}, body } }, skip: null }), /^# /);
  }
  assert.ok(right > 0, 'no random body was right: the test reads nothing');
});
