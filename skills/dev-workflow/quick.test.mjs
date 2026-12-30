// The kept result of the quick checks (retro of issue #55, P1): what the key is tied to, and `next` using the result again. main() in-process on fixture repos.
// Run: node --test skills/dev-workflow/quick.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { envSha, quickKey, readQuick, toolsSha } from './quick.mjs';
import { main, quickChecks } from './workflow.mjs';
import { CALC, CALC_SRC, CALC_TEST, PR, STRONG, TEST_CMD, mrepo, reviewHead, testQualityJson, toTdd } from './fixtures/mutation.mjs';

const BRANCH = { [CALC]: CALC_SRC, [CALC_TEST]: STRONG };
const using = async use => { const fx = mrepo({ branch: BRANCH }); try { await use(fx); } finally { fx.done(); } };
const keyOf = (fx, more = {}) => quickKey({ root: fx.repo, base: 'main', tools: [join(fx.repo, 'src')], inputs: { testCmd: 'a' }, ...more });

// Quick / happy
test('should give the same key when nothing changed and another one when the commit, the base ref, an input or a tool changed', () => using(fx => {
  const first = keyOf(fx), tool = join(fx.dir, 'tool');
  mkdirSync(tool);
  writeFileSync(join(tool, 'a.mjs'), '1');
  assert.deepEqual(keyOf(fx), first);
  assert.equal(first.head, fx.git('rev-parse', 'HEAD'));
  const others = [keyOf(fx, { inputs: { testCmd: 'b' } }), keyOf(fx, { base: 'origin/main' }), keyOf(fx, { tools: [tool] })];
  writeFileSync(join(tool, 'a.mjs'), '2');
  others.push(keyOf(fx, { tools: [tool] }));
  fx.commit({ 'README.md': 'y\n' });
  others.push(keyOf(fx, { tools: [tool] }));
  assert.equal(new Set([first, ...others].map(k => k.key)).size, 6);
}));

// Quick / edge
// no mutation operator edits the git flags this test guards
// allow: Kill Quick
test('should give no key when a file is changed or untracked, even one the git config hides, or a tool or the base is missing', () => using(fx => {
  assert.equal(keyOf(fx, { base: 'nope' }), null);
  assert.equal(keyOf(fx, { tools: [join(fx.dir, 'nope')] }), null);
  fx.git('config', 'status.showUntrackedFiles', 'no');
  writeFileSync(join(fx.repo, 'new.txt'), 'x');
  assert.equal(keyOf(fx), null);
  fx.git('add', '-A');
  assert.equal(keyOf(fx), null);
}));

// Quick / edge
test('should give no key when git is told to hide the changes of a tracked file', () => using(fx => {
  for (const [on, off] of [['--assume-unchanged', '--no-assume-unchanged'], ['--skip-worktree', '--no-skip-worktree']]) {
    fx.git('update-index', on, CALC);
    assert.equal(keyOf(fx), null, on);
    fx.git('update-index', off, CALC);
    assert.notEqual(keyOf(fx), null, off);
  }
}));

// Quick / edge
test('should give the same hash when only the order or a shell or session variable differs', () => {
  const one = envSha({ A: '1', B: '2' });
  assert.equal(envSha({ B: '2', PWD: '/x', _: 'y', CLAUDE_CODE_SESSION_ID: 'z', TERM: 'xterm', A: '1' }), one);
  assert.notEqual(envSha({ A: '1', B: '3' }), one);
  assert.notEqual(envSha({ A: '1', B: '2', MY_PWD: '/x' }), one);
});

// Quick / edge
test('should read the scripts of a folder and a file given by its path when it hashes the tools, and no other file', () => using(fx => {
  const dir = join(fx.repo, 'src'), one = toolsSha([dir]), file = toolsSha([join(fx.repo, 'README.md')]);
  writeFileSync(join(dir, 'notes.md'), 'x');
  assert.equal(toolsSha([dir]), one);
  mkdirSync(join(dir, 'stub'));
  writeFileSync(join(dir, 'stub', 'site.py'), 'x');
  assert.notEqual(toolsSha([dir]), one);
  writeFileSync(join(fx.repo, 'README.md'), 'changed');
  assert.notEqual(toolsSha([join(fx.repo, 'README.md')]), file);
}));

// Quick / fail
test('should give nothing when there is no key, no hash or no kept file', () => using(fx => {
  const now = { key: 'k' }, text = JSON.stringify(now), sha = createHash('sha256').update(text).digest('hex');
  assert.equal(readQuick(fx.dir, sha, now), null, 'no file');
  writeFileSync(join(fx.dir, 'quick-checks.json'), text);
  assert.deepEqual([readQuick(fx.dir, sha, null), readQuick(fx.dir, undefined, now), readQuick(fx.dir, sha, { key: 'other' })], [null, null, null]);
  assert.deepEqual(readQuick(fx.dir, sha, now), now);
}));

/** a run at tdd whose test-quality skill is a stub that writes one line per call to `calls`; findings: what its first stages report */
async function counted(use) {
  await using(async fx => {
    const dir = join(fx.dir, 'tq'), calls = join(fx.dir, 'calls'), bad = join(fx.dir, 'bad');
    mkdirSync(dir);
    writeFileSync(join(dir, 'cli.mjs'), [
      "import { appendFileSync, existsSync } from 'node:fs';",
      'export const main = async argv => {',
      `  const kill = argv.includes('kill'), bad = !kill && existsSync(${JSON.stringify(bad)});`,
      `  appendFileSync(${JSON.stringify(calls)}, kill ? 'kill\\n' : 'quick\\n');`,
      "  return { code: bad ? 1 : 0, out: { ok: !bad, findings: bad ? ['x'] : [], skipped: [], notChecked: [], notes: [], branch: { pct: 100, min: 100 } }, lines: bad ? ['TQ Taut a:1 x'] : [] };",
      '};',
    ].join('\n'));
    const call = (argv, env = {}) => main(argv, { env: { ...fx.env, TEST_QUALITY_DIR: dir, ...env }, cwd: fx.repo, gh: () => { throw new Error('no gh'); }, dodMjs: '/none' });
    fx.run = (await call(['open', '--slug', 'demo'])).out.run;
    toTdd(fx.run);
    fx.bad = bad;
    fx.next = env => call(['next', '--pr', PR, '--pr-body', fx.body, '--test-cmd', TEST_CMD], env);
    fx.calls = () => (existsSync(calls) ? readFileSync(calls, 'utf8').trim().split('\n') : []);
    await use(fx);
  });
}
const REUSED = /^quick checks: used the result of \d{4}-\S+ again \(the same commit [0-9a-f]{7}, no changed file\)$/;
const reused = r => (r.out.notes ?? []).some(n => REUSED.test(n));

// Quick / happy
test('should use the result of tdd again out of review when no file changed, and still run the mutation gate and kill', () => counted(async fx => {
  const first = await fx.next();
  assert.deepEqual([first.out.step, reused(first)], ['review', false], JSON.stringify(first.out));
  const waits = await fx.next();
  assert.deepEqual([waits.code, reused(waits)], [1, true], 'no review yet');
  reviewHead(fx);
  const second = await fx.next();
  assert.deepEqual([second.out.step, reused(second)], ['verify', true], JSON.stringify(second.out));
  assert.deepEqual(fx.calls(), ['quick', 'kill']);
  const report = testQualityJson(fx.run);
  assert.deepEqual([report.stages, report.ok, report.notes], [['static', 'branch', 'condition', 'blank', 'kill'], true, []]);
}));

// Quick / fail
test('should run the checks again when a commit was added, a file is not committed, or a flag or a variable changed', () => counted(async fx => {
  await fx.next();
  fx.commit({ 'docs/a.md': 'x\n' });
  assert.equal(reused(await fx.next()), false);
  assert.equal(reused(await fx.next({ WORKFLOW_BRANCH_COVERAGE_MIN: '50' })), false);
  assert.equal(reused(await fx.next({ WORKFLOW_BRANCH_COVERAGE_MIN: '50', NODE_OPTIONS: '--no-warnings' })), false);
  writeFileSync(join(fx.repo, 'docs/a.md'), 'y\n');
  assert.equal(reused(await fx.next({ WORKFLOW_BRANCH_COVERAGE_MIN: '50' })), false);
  assert.deepEqual(fx.calls(), ['quick', 'quick', 'quick', 'quick', 'quick']);
}));

// Quick / fail
test('should run the checks again when the earlier result had a finding', () => counted(async fx => {
  writeFileSync(fx.bad, '');
  assert.equal((await fx.next()).code, 1);
  assert.equal(existsSync(join(fx.run, 'quick-checks.json')), false);
  assert.equal(reused(await fx.next()), false);
  assert.deepEqual(fx.calls(), ['quick', 'quick']);
}));

// Quick / fail
test('should run the checks again when the kept file is not the one next wrote', () => counted(async fx => {
  await fx.next();
  const f = join(fx.run, 'quick-checks.json'), kept = JSON.parse(readFileSync(f, 'utf8'));
  writeFileSync(f, JSON.stringify({ ...kept, notes: ['mine'] }));
  assert.equal(reused(await fx.next()), false);
}));

// Quick / edge
test('should use the result again with the off note when the test-quality check is off', () => counted(async fx => {
  const env = { WORKFLOW_TEST_QUALITY_CHECK_ENABLED: 'false', WORKFLOW_MUTATION_CHECK_ENABLED: 'false' };
  assert.equal((await fx.next(env)).out.step, 'review');
  reviewHead(fx);
  const r = await fx.next(env);
  assert.deepEqual([r.out.step, reused(r), r.out.notes.at(-2)], ['verify', true, 'test-quality: off (WORKFLOW_TEST_QUALITY_CHECK_ENABLED=false)']);
  assert.deepEqual([fx.calls(), testQualityJson(fx.run)], [[], null]);
}));

// Quick / edge
test('should keep a result that says the time was not checked when the skill is installed alone', () => counted(async fx => {
  const ask = quickSha => quickChecks({ env: fx.env, root: fx.repo, run: fx.run, state: { testCmd: TEST_CMD, quickSha }, flags: { testQuality: false }, tt: null });
  const first = await ask();
  assert.match(first.notes[0], /^test time: not checked/);
  assert.deepEqual((await ask(first.quickSha)).notes.slice(0, 2), first.notes);
}));

// Quick / edge
test('should keep no result when a file changes while the checks run', () => counted(async fx => {
  fx.commit({ [CALC_TEST]: `${STRONG}import { writeFileSync } from 'node:fs';\nwriteFileSync('made-by-a-test.txt', 'x');\n` });
  await fx.next();
  assert.equal(existsSync(join(fx.run, 'quick-checks.json')), false);
}));
