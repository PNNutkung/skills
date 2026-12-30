// Integration: verify.mjs run with perf entries (ADR 0014), in-process on a fixture repo with fast commands.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PERF_SLUG, TOOL_LINE, makePerfRepo, perfEntry } from './perf-fixture.mjs';
import { runPerf } from './perfrun.mjs';
import { main as cliMain } from './verify.mjs';
import { OLD_RULES } from './fixture.mjs';

const main = async (argv, deps) => {
  const r = await cliMain(argv, deps);
  assert.equal(r.out.ok, r.code === 0, `${argv.join(' ')}: ok ${r.out.ok} with exit ${r.code}`);
  return r;
};

const SESSION = 'perf-sess';
const NOTES = { limiter: 'the sleep in the command', matters: 'every caller waits for it' };

/** Opens a run on a perf fixture whose ADR lists items; -> { repo, run, log, cli, md(), lines(), ... }. */
async function opened(items, { flags = {}, repoOpts } = {}) {
  const fx = makePerfRepo(items.map(id => ({ id, text: `${id} behaves as planned` })), repoOpts);
  const env = { PATH: process.env.PATH, VERIFY_FACTS_CHECK_ENABLED: 'false', HOME: fx.base, ...OLD_RULES, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: SESSION, ...flags };
  const cli = (argv, extra = {}) => main(argv, { env: { ...env, ...extra }, cwd: fx.repo });
  const o = await cli(['open', '--slug', PERF_SLUG]);
  assert.equal(o.code, 0, JSON.stringify(o.out));
  const log = join(fx.base, 'log.txt');
  writeFileSync(log, '');
  return {
    ...fx, cli, log, run: o.out.run,
    plan: entries => writeFileSync(join(o.out.run, 'plan.json'), JSON.stringify({ items: entries })),
    md: () => readFileSync(join(fx.repo, 'docs', 'verify', `${PERF_SLUG}.md`), 'utf8'),
    lines: () => readFileSync(log, 'utf8').split('\n').filter(Boolean),
  };
}

const section = (md, id) => md.slice(md.indexOf(`## ${id}\n`)).split(/\n(?=## )/)[0];
/** A command that logs tag (start and end) and prints the expect line. */
const logged = (log, tag, sleepSec = 0) => `echo "start ${tag}" >> '${log}'; sleep ${sleepSec}; echo "end ${tag}" >> '${log}'; echo 'tool ran'`;
const sleeper = sec => `sleep ${sec}; echo 'tool ran'`;
/** runPerf with injected timings: every run passes and takes ms milliseconds. */
const timedPerf = (e, ms, opts = {}) => runPerf(e, {
  env: {}, timeoutSec: 10, runsMin: 5, pMax: 0.05, repo: tmpdir(), runDir: tmpdir(),
  run: async () => ({ code: 0, output: TOOL_LINE, timedOut: false, ms }), ...opts,
});
const BEFORE = 'the before command';
/** runPerf with injected timings per side: the before command takes before ms and the after command after ms, plus a 0-2 ms wiggle so not every sample ties. */
const sidedPerf = (e, { before, after }, opts = {}) => {
  let n = 0;
  const run = async cmd => ({ code: 0, output: TOOL_LINE, timedOut: false, ms: (cmd === BEFORE ? before : after) + (n++ % 3) });
  return timedPerf(e, 0, { run, ...opts });
};
const worktrees = git => git('worktree', 'list', '--porcelain').split('\n').filter(l => l.startsWith('worktree ')).length;

describe('Serial', () => {
  test('should run perf entries after every other entry ended, one at a time, with sides before, after, after, before (ABBA) when the plan mixes kinds', async () => {
    const s = await opened(['Other', 'Pa', 'Pb']);
    s.plan([
      perfEntry('Pa', { claim: 'notSlower', before: logged(s.log, 'Pa-before') }, { run: logged(s.log, 'Pa-after') }),
      { id: 'Other', env: 'cloud', run: logged(s.log, 'Other', 0.3), expect: 'tool ran' },
      perfEntry('Pb', { target: 100 }, { run: logged(s.log, 'Pb-after') }),
    ]);
    await s.cli(['run']);
    const lines = s.lines();
    assert.deepEqual(lines.slice(0, 2), ['start Other', 'end Other']);
    for (let i = 0; i < lines.length; i += 2) assert.equal(lines[i + 1], lines[i].replace('start', 'end'), `run ${i / 2} overlaps another`);
    const tags = lines.filter(l => l.startsWith('start ')).map(l => l.slice('start '.length));
    const runs = 5;
    // warm-up pair first, then each round flips which side starts, so neither side always runs second
    const pairs = Array.from({ length: runs }, (_, i) => (i % 2 === 0 ? ['Pa-before', 'Pa-after'] : ['Pa-after', 'Pa-before']));
    assert.deepEqual(tags.slice(1), ['Pa-before', 'Pa-after', ...pairs.flat(), ...Array(runs + 1).fill('Pb-after')]);
  });

  test('should run only the named perf entry when --only names it', async () => {
    const s = await opened(['Other', 'Pa']);
    s.plan([
      { id: 'Other', env: 'cloud', run: logged(s.log, 'Other'), expect: 'tool ran' },
      perfEntry('Pa', { target: 100 }, { run: logged(s.log, 'Pa') }),
    ]);
    const r = await s.cli(['run', '--only', 'Pa']);
    assert.deepEqual(r.out.ran, ['Pa']);
    assert.ok(s.lines().every(l => l.endsWith(' Pa')));
  });

  test('should keep the plan order of sections when a perf entry comes first in the plan', async () => {
    const s = await opened(['Other', 'Pa']);
    s.plan([perfEntry('Pa', { target: 100 }, { run: sleeper(0) }), { id: 'Other', env: 'cloud', run: sleeper(0), expect: 'tool ran' }]);
    const r = await s.cli(['run']);
    assert.deepEqual(r.out.ran, ['Pa', 'Other']);
    assert.ok(s.md().indexOf('## Pa\n') < s.md().indexOf('## Other\n'));
  });
});

describe('Warmup', () => {
  test('should run one uncounted warm-up per side and show warm-up: 1 when a comparison runs', async () => {
    const s = await opened(['Pa']);
    s.plan([perfEntry('Pa', { claim: 'notSlower', before: logged(s.log, 'b') }, { run: logged(s.log, 'a') })]);
    await s.cli(['run']);
    const starts = s.lines().filter(l => l.startsWith('start '));
    assert.equal(starts.filter(l => l === 'start b').length, 6);
    assert.equal(starts.filter(l => l === 'start a').length, 6);
    const sec = section(s.md(), 'Pa');
    assert.match(sec, /^before: .*runs 5, errors 0, warm-up: 1$/m);
    assert.match(sec, /^after: .*runs 5, errors 0, warm-up: 1$/m);
  });

  test('should count the runs the entry asks for plus one warm-up when runs is above the minimum', async () => {
    const s = await opened(['Pa']);
    s.plan([perfEntry('Pa', { target: 100, runs: 7 }, { run: logged(s.log, 'a') })]);
    await s.cli(['run']);
    assert.equal(s.lines().filter(l => l === 'start a').length, 8);
    assert.match(section(s.md(), 'Pa'), /^runs: .*runs 7, errors 0, warm-up: 1$/m);
  });

  test('should leave a failed warm-up out of the errors when only the first run fails', async () => {
    const s = await opened(['Pa']);
    const count = join(s.base, 'count');
    const failFirst = `n=$(cat '${count}' 2>/dev/null || echo 0); n=$((n+1)); echo $n > '${count}'; [ $n -eq 1 ] && exit 1; echo 'tool ran'`;
    s.plan([perfEntry('Pa', { target: 100 }, { run: failFirst })]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.match(section(s.md(), 'Pa'), /errors 0, warm-up: 1/);
  });
});

describe('RunErrors', () => {
  const failOn = (count, nth) => `n=$(cat '${count}' 2>/dev/null || echo 0); n=$((n+1)); echo $n > '${count}'; [ $n -eq ${nth} ] && exit 1; echo 'tool ran'`;

  test('should fail the item, count the error and leave the run out of the timings when one counted run exits 1', async () => {
    const s = await opened(['Pa']);
    s.plan([perfEntry('Pa', { target: 100 }, { run: failOn(join(s.base, 'count'), 3) })]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.failed.map(f => f.id), ['Pa']);
    const sec = section(s.md(), 'Pa');
    assert.match(sec, /^result: fail$/m);
    assert.match(sec, /^why: 1 of 5 runs failed/m);
    assert.match(sec, /^runs: .*runs 4, errors 1, warm-up: 1$/m);
  });

  test('should fail the item when a counted run prints output the expect does not match', async () => {
    const s = await opened(['Pa']);
    s.plan([perfEntry('Pa', { claim: 'notSlower', before: 'echo nothing here' }, { run: sleeper(0) })]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    assert.match(section(s.md(), 'Pa'), /^why: 5 of 10 runs failed/m);
  });

  test('should write a failed section and not crash when every counted run fails', async () => {
    const s = await opened(['Pa', 'Other']);
    s.plan([perfEntry('Pa', { claim: 'faster' }, { run: 'exit 1' }), { id: 'Other', env: 'cloud', run: sleeper(0), expect: 'tool ran' }]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.passed, ['Other']);
    const sec = section(s.md(), 'Pa');
    assert.match(sec, /^why: 10 of 10 runs failed/m);
    assert.match(sec, /^perf: not judged/m);
  });
});

describe('BaseSide', () => {
  /** A command that logs its HEAD and its folder, then runs the fixture tool. */
  const whereRun = log => `echo "$(git rev-parse HEAD) $(pwd -P)" >> '${log}'; bash tool.sh`;
  const fastTools = { repoOpts: { before: 0.01, after: 0.01 } };

  test('should run the before side in a worktree of the merge base with main in the run folder and remove it when no base is named', async () => {
    const s = await opened(['Pa'], fastTools);
    s.plan([perfEntry('Pa', { claim: 'notSlower' }, { run: whereRun(s.log) })]);
    const status = () => s.git('status', '--porcelain', '--', '.', ':!docs/verify');
    const was = status();
    await s.cli(['run']);
    const wt = join(s.run, 'perf-Pa-base');
    const seen = new Set(s.lines());
    assert.ok([...seen].some(l => l.startsWith(`${s.baseSha} `) && l.endsWith('/perf-Pa-base')), [...seen].join('\n'));
    assert.ok([...seen].some(l => l.startsWith(`${s.headSha} `) && !l.includes('perf-Pa-base')));
    assert.equal(existsSync(wt), false);
    assert.equal(worktrees(s.git), 1);
    assert.equal(s.git('rev-parse', 'HEAD'), s.headSha);
    assert.equal(status(), was);
  });

  test('should use the ref the plan names when perf.base is given', async () => {
    const s = await opened(['Pa'], fastTools);
    s.plan([perfEntry('Pa', { claim: 'notSlower', base: s.headSha }, { run: whereRun(s.log) })]);
    await s.cli(['run']);
    assert.ok(s.lines().every(l => l.startsWith(`${s.headSha} `)));
  });

  test('should take the origin/HEAD target over main as the default branch when the remote names one', async () => {
    const s = await opened(['Pa'], fastTools);
    s.git('update-ref', 'refs/remotes/origin/trunk', s.headSha);
    s.git('symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/trunk');
    s.plan([perfEntry('Pa', { claim: 'notSlower' }, { run: whereRun(s.log) })]);
    await s.cli(['run']);
    assert.ok(s.lines().every(l => l.startsWith(`${s.headSha} `)));
  });

  test('should fall back to master when there is no origin/HEAD and no main', async () => {
    const s = await opened(['Pa'], fastTools);
    s.git('branch', '-m', 'main', 'master');
    s.plan([perfEntry('Pa', { claim: 'notSlower' }, { run: whereRun(s.log) })]);
    await s.cli(['run']);
    assert.ok(s.lines().some(l => l.startsWith(`${s.baseSha} `)));
  });

  test('should run the before command in the repo root and add no worktree when the plan names one', async () => {
    const s = await opened(['Pa'], fastTools);
    s.plan([perfEntry('Pa', { claim: 'notSlower', before: `echo "before $(pwd -P)" >> '${s.log}'; bash tool.sh` }, { run: sleeper(0) })]);
    await s.cli(['run']);
    assert.ok(s.lines().every(l => l === `before ${realpathSync(s.repo)}`), s.lines().join('\n'));
    assert.equal(s.lines().length, 6);
    assert.equal(existsSync(join(s.run, 'perf-Pa-base')), false);
  });

  test('should fail the item naming the ref and leave no worktree when the base ref does not exist', async () => {
    const s = await opened(['Pa', 'Other'], fastTools);
    s.plan([perfEntry('Pa', { claim: 'faster', base: 'no-such-ref' }), { id: 'Other', env: 'cloud', run: sleeper(0), expect: 'tool ran' }]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.passed, ['Other']);
    assert.match(section(s.md(), 'Pa'), /^why: .*no-such-ref/m);
    assert.equal(worktrees(s.git), 1);
  });

  test('should remove the worktree when the before side fails', async () => {
    const s = await opened(['Pa'], fastTools);
    s.git('checkout', '-q', 'main');
    writeFileSync(join(s.repo, 'tool.sh'), 'exit 1\n');
    s.git('commit', '-qam', 'A2: broken tool');
    const broken = s.git('rev-parse', 'HEAD');
    s.git('checkout', '-q', 'feature');
    s.plan([perfEntry('Pa', { claim: 'notSlower', base: broken })]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    assert.match(section(s.md(), 'Pa'), /^why: 5 of 10 runs failed/m);
    assert.equal(existsSync(join(s.run, 'perf-Pa-base')), false);
    assert.equal(worktrees(s.git), 1);
  });

  test('should give the first line of the git error when the base ref does not exist', async () => {
    const fx = makePerfRepo([]);
    const r = await timedPerf(perfEntry('Pa', { claim: 'faster', base: 'no-such-ref' }), 10, { repo: fx.repo, runDir: fx.base });
    assert.deepEqual(r.why, ['perf base: git worktree add of no-such-ref failed: fatal: invalid reference: no-such-ref']);
  });

  test('should replace a base folder a killed run left in the run folder when the comparison starts', async () => {
    const fx = makePerfRepo([]);
    const runDir = mkdtempSync(join(fx.base, 'run-'));
    mkdirSync(join(runDir, 'perf-Pa-base'));
    writeFileSync(join(runDir, 'perf-Pa-base', 'stale.txt'), 'left over');
    const r = await timedPerf(perfEntry('Pa', { claim: 'notSlower' }), 10, { repo: fx.repo, runDir });
    assert.deepEqual(r.why, []);
    assert.equal(existsSync(join(runDir, 'perf-Pa-base')), false);
    assert.equal(worktrees(fx.git), 1);
  });
});

describe('Claim', () => {
  // Verdicts come from injected timings, never from real sleeps: on a busy macOS runner a process start adds 0.03 to 0.20 s,
  // so a real gap hides in that noise (issue #65, ADR 0021, rules/flaky-tests.md timing-verdict).
  test('should pass with a faster by line when the after side is clearly faster', async () => {
    const r = await sidedPerf(perfEntry('Pa', { claim: 'faster', before: BEFORE }), { before: 100, after: 10 });
    assert.deepEqual(r.why, []);
    assert.match(r.extra[0], /^perf: faster by 0\.09 s \(\d+\.\d %\), p = 0\.004 \(Mann-Whitney U, one-sided, 5 \+ 5 runs\)$/);
    assert.ok(r.extra.includes('limiter: the sleep in tool.sh'));
    assert.ok(r.extra.includes('matters: every caller waits for the tool'));
  });

  test('should fail with a why line when a faster claim shows no measurable difference', async () => {
    const r = await sidedPerf(perfEntry('Pa', { claim: 'faster', before: BEFORE }), { before: 20, after: 20 }, { runsMin: 7, pMax: 0.001 });
    assert.equal(r.why.length, 1);
    assert.match(r.why[0], /^no measurable difference \(p = 0\.\d{3}\) for a faster claim$/);
    assert.match(r.extra[0], /^perf: no measurable difference, p = 0\.\d{3} \(Mann-Whitney U, one-sided, 7 \+ 7 runs\)$/);
  });

  test('should fail with slower by when a notSlower claim is measurably slower', async () => {
    const r = await sidedPerf(perfEntry('Pa', { claim: 'notSlower', before: BEFORE }), { before: 10, after: 100 });
    assert.equal(r.why.length, 1);
    assert.match(r.why[0], /^slower by 0\.09 s \(p = 0\.004\) for a notSlower claim$/);
    assert.match(r.extra[0], /^perf: slower by /);
  });

  test('should pass a notSlower claim when the sides are equal', async () => {
    const r = await sidedPerf(perfEntry('Pa', { claim: 'notSlower', before: BEFORE }), { before: 20, after: 20 }, { runsMin: 7, pMax: 0.001 });
    assert.deepEqual(r.why, []);
  });

  test('should write the perf, before, after, limiter and matters lines in the section when a real claim runs through the CLI', async () => {
    // a real run: only the shape of the lines is checked, never the verdict (rules/flaky-tests.md timing-shape)
    const s = await opened(['Pa']);
    s.plan([perfEntry('Pa', { claim: 'faster', before: sleeper(0) }, { run: sleeper(0) })]);
    const r = await s.cli(['run']);
    const sec = section(s.md(), 'Pa');
    assert.match(sec, new RegExp(`^result: ${r.code === 0 ? 'pass' : 'fail'}$`, 'm'));
    assert.match(sec, /^perf: (faster by \d+\.\d+ s \([\d.]+ %\), |slower by \d+\.\d+ s \([\d.]+ %\), |no measurable difference, )p = \d\.\d{3} \(Mann-Whitney U, one-sided, 5 \+ 5 runs\)$/m);
    assert.match(sec, /^before: median \d+\.\d+ s, min \d+\.\d+ s, max \d+\.\d+ s, runs 5, errors 0, warm-up: 1$/m);
    assert.match(sec, /^after: median \d+\.\d+ s, min \d+\.\d+ s, max \d+\.\d+ s, runs 5, errors 0, warm-up: 1$/m);
    assert.match(sec, /^limiter: the sleep in tool\.sh$/m);
    assert.match(sec, /^matters: every caller waits for the tool$/m);
  });
});

describe('PerfKind', () => {
  test('should run only the after side and write target and runs lines when the entry has a target only', async () => {
    const s = await opened(['Pa']);
    s.plan([perfEntry('Pa', { target: 10 }, { run: logged(s.log, 'a') })]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.ok(s.lines().every(l => l.endsWith(' a')));
    const sec = section(s.md(), 'Pa');
    assert.match(sec, /^target: median \d+\.\d+ s <= 10 s$/m);
    assert.match(sec, /^runs: median /m);
    assert.doesNotMatch(sec, /^(before|after|perf): /m);
    assert.match(sec, /^```\ntool ran\n```$/m);
  });

  test('should fail with the median and the target when the median is above the target', async () => {
    const s = await opened(['Pa']);
    s.plan([perfEntry('Pa', { target: 0.01 }, { run: sleeper(0.05) })]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    assert.match(section(s.md(), 'Pa'), /^why: median \d+\.\d+ s above target 0\.01 s$/m);
  });

  test('should fail when the claim holds but the target is missed in an entry with both', async () => {
    const r = await sidedPerf(perfEntry('Pa', { claim: 'faster', target: 0.01, before: BEFORE }), { before: 150, after: 50 });
    assert.deepEqual(r.why, ['median 0.05 s above target 0.01 s']);
    assert.match(r.extra[0], /^perf: faster by /);
    assert.equal(r.extra[1], 'target: median 0.05 s > 0.01 s');
  });

  test('should join the claim and target reasons in one why line when a real entry with both runs through the CLI', async () => {
    // a real run: the target miss is certain (no shell command ends in 0.01 s with a 0.05 s sleep); the claim verdict is not checked
    const s = await opened(['Pa']);
    s.plan([perfEntry('Pa', { claim: 'faster', target: 0.01, before: sleeper(0) }, { run: sleeper(0.05) })]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    const sec = section(s.md(), 'Pa');
    assert.match(sec, /^why: (.+; )?median \d+\.\d+ s above target 0\.01 s$/m);
    assert.match(sec, /^target: median \d+\.\d+ s > 0\.01 s$/m);
    assert.match(sec, /^perf: /m);
  });

  test('should turn run milliseconds into seconds when the timings are given', async () => {
    const r = await timedPerf(perfEntry('Pa', { target: 2 }), 2002);
    assert.deepEqual(r.why, ['median 2.0 s above target 2 s']);
    assert.deepEqual(r.extra.slice(0, 2), ['target: median 2.0 s > 2 s', 'runs: median 2.0 s, min 2.0 s, max 2.0 s, runs 5, errors 0, warm-up: 1']);
  });

  test('should refuse to run when a perf entry has neither target nor claim', async () => {
    const s = await opened(['Pa']);
    s.plan([perfEntry('Pa', {})]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    assert.match(r.out.errors.join('\n'), /Pa/);
    assert.equal(s.lines().length, 0);
  });
});

describe('BaseSide', () => {
  test('should remove worktrees a killed run left in the run folder when the run closes', async () => {
    const s = await opened(['Pa']);
    s.git('worktree', 'add', '--detach', join(s.run, 'perf-Old-base'), 'HEAD');
    assert.equal(worktrees(s.git), 2);
    const r = await s.cli(['close']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(worktrees(s.git), 1);
    assert.equal(existsSync(join(s.run, 'perf-Old-base')), false);
  });

  test('should keep the registration of a missing worktree outside the run folder when a comparison runs', async () => {
    const fx = makePerfRepo([]);
    const mine = join(fx.base, 'my-worktree');
    fx.git('worktree', 'add', '--detach', mine, 'HEAD');
    rmSync(mine, { recursive: true, force: true });
    const runDir = mkdtempSync(join(fx.base, 'run-'));
    const r = await timedPerf(perfEntry('Pa', { claim: 'notSlower' }), 10, { repo: fx.repo, runDir });
    assert.deepEqual(r.why, []);
    assert.equal(worktrees(fx.git), 2);
  });
});
