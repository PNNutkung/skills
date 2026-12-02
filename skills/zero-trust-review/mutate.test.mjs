// Offline checks for mutate.mjs: fixture git repos plus a stub runner, so no real sandbox is needed. Run: node --test mutate.test.mjs
// flags: defaults. mutate.mjs runs with the inherited env and no ZT_MUTATION_* flag in most tests; see rules/flag-defaults-e2e.md.
// Most tests call main() in-process (ADR 0003 ZtInProc); the CLI itself is spawned for usage errors, exit codes, one real run and the parity/fuzz checks.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PARALLEL, inPool, normalize, pick, processState, recordExits, rng, spawnCli, spawnCliAsync } from './cli-harness.mjs';
import { main } from './mutate.mjs';
import { copyOf, HERE, MUTATE, PY, STUB, writeExec, stubConfig, git, put, CALC, fixture, inProc, stubDir, mutateArgs, mutate, skip, FLAGS, ALL_OFF, flagEnv } from './fixtures/mutate.mjs';

// One default run (the default fixture, no args, no fake exit) shared by the tests that only read what it did (ADR 0008 A6): each of them ran this same run on its own.
// The git status before the run is taken here too, for the test that checks the repo is untouched.
const cleanups = [];
after(() => { for (const f of cleanups) f(); });
let sharedRun;
const defaultRun = () => (sharedRun ??= (async () => {
  const fx = fixture({ after: f => cleanups.push(f) });
  const before = git(fx.repo, 'status', '--porcelain');
  return { fx, before, r: await mutate(fx) };
})());

test('tests that pin the code kill its mutants; code the tests never touch survives, with a citable run id', { skip }, async t => {
  const { r } = await defaultRun();
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.out.mutants.length > 0);
  for (const m of r.out.mutants.filter(m => m.line <= 4)) assert.equal(m.result, 'killed', `${m.file}:${m.line} ${m.op}`);
  const half = r.out.mutants.filter(m => m.line === 8);
  assert.ok(half.length > 0 && half.every(m => m.result === 'survived'), JSON.stringify(half));
  assert.ok(half.every(m => /^stub-\d+$/.test(m.run)), 'a survivor names the sandbox run that decided it');
  assert.ok(r.out.mutants.filter(m => m.result === 'killed').every(m => m.by === 'tests/test_calc.py' && m.exit === 1));
  assert.match(r.out.summary, /mutation: \d+ of \d+ mutants on changed lines/);
  assert.match(r.out.summary, /survived X-[0-9a-f]{8} src\/calc\.py:8 [a-z-]+: .* -> .* \(run stub-\d+\)/);
  assert.equal(r.out.score.total, r.out.mutants.length);
  assert.equal(r.out.score.killed + r.out.score.survived, r.out.score.total);
});

test('mutants carry no full-line payload, only before/after, and every id is unique', { skip }, async t => {
  const { r } = await defaultRun();
  assert.ok(r.out.mutants.every(m => !('newLine' in m) && m.before && m.after && m.before !== m.after));
  assert.equal(new Set(r.out.mutants.map(m => m.id)).size, r.out.mutants.length);
});

test('--max samples deterministically', { skip }, async t => {
  const a = await mutate(fixture(t), ['--max', '3']), b = await mutate(fixture(t), ['--max', '3']);
  assert.equal(a.out.mutants.length, 3);
  assert.deepEqual(a.out.mutants.map(m => m.id), b.out.mutants.map(m => m.id));
  assert.ok(a.out.available > 3);
});

test('--kill-exits: a failure with another exit code is inconclusive, not a kill', { skip }, async t => {
  const fx = fixture(t, { testText: 'import sys\nsys.exit(0 if ">= 10" in open("src/calc.py").read() else 2)\n' });
  const strict = await mutate(fx, ['--kill-exits', '1']), loose = await mutate(fx);
  assert.ok(strict.out.mutants.some(m => m.result === 'inconclusive'));
  assert.ok(!strict.out.mutants.some(m => m.result === 'killed'));
  assert.ok(loose.out.mutants.some(m => m.result === 'killed' && m.exit === 2));
});

test('a test file that already fails on HEAD is ignored; none left means unverifiable', { skip }, async t => {
  const r = await mutate(fixture(t, { testText: 'assert False\n' }));
  assert.match(r.out.summary, /unverifiable: no changed test file passes on HEAD/);
  assert.ok(r.out.mutants.every(m => m.result === 'unverifiable'));
});

test('unverifiable: runner exit 86 means no sandbox, and nothing was run as a mutant', { skip }, async t => {
  const r = await mutate(fixture(t), [], { exit: 86 });
  assert.match(r.out.summary, /unverifiable: no sandbox/);
  assert.ok(r.out.mutants.every(m => m.result === 'unverifiable'));
});

test('timeout (124) on a mutant counts as caught and is reported on its own', { skip }, async t => {
  const fx = fixture(t, { testText: 'import sys\nsys.exit(0 if ">= 10" in open("src/calc.py").read() else 124)\n' });
  const r = await mutate(fx);
  assert.ok(r.out.mutants.some(m => m.result === 'timeout'));
  assert.ok(r.out.score.timeout > 0);
});

test('--budget 0 skips every mutant', { skip }, async t => {
  const r = await mutate(fixture(t), ['--budget', '0']);
  assert.ok(r.out.mutants.every(m => m.result === 'skipped'));
});

test('python never writes bytecode into the trees: a same-size mutant must run the new code', { skip }, async t => {
  const { fx, r } = await defaultRun();
  assert.ok(r.calls.length > 0 && r.calls.every(a => a.some((x, i) => x === '--env' && a[i + 1] === 'PYTHONDONTWRITEBYTECODE=1')));
  const scratch = realpathSync(fx.scratch);
  for (const d of readdirSync(scratch)) assert.equal(existsSync(join(scratch, d, 'src', '__pycache__')), false, d);
  const sameSize = r.out.mutants.find(m => m.op === 'const-inc' && m.line === 2);
  assert.equal(sameSize.after.length, sameSize.before.length);
  assert.equal(sameSize.result, 'killed');
});

test('a survivor and a killed mutant both carry a quote that the ledger output will contain', { skip }, async t => {
  const { r } = await defaultRun();
  for (const m of r.out.mutants) assert.match(m.quote, new RegExp(`^ZT-MUTANT ${m.id} ${m.file.replace('.', '\\.')}:${m.line} ${m.op} exit=${m.result === 'survived' ? 0 : '[1-9]\\d*'}$`));
  const stamped = r.calls.filter(a => a.at(-1).includes('ZT-MUTANT X-'));
  assert.equal(stamped.length, r.out.mutants.length, 'one stamped run per mutant (one test file); the baseline run is not stamped');
  assert.ok(stamped.every(a => a.at(-1).includes('( ') && a.at(-1).includes('cat ') && a.at(-1).endsWith('exit "$zt"')));
});

const REAL_RUNNER = join(HERE, 'sandbox-run.mjs');
const realSandbox = existsSync(REAL_RUNNER) && spawnSync(process.execPath, [REAL_RUNNER, '--check'], { encoding: 'utf8' }).status === 0;

// An untrusted test can swap a source file for a symlink to anywhere. The tool must never write through it from the HOST: mutants are applied and undone by the
// sandboxed command itself, where the write is refused. (Before the fix the host-side restore overwrote the file the link points to, with the change request's own bytes.)
test('a test that swaps the mutated file for a symlink cannot make the host write outside the tree', { skip: !realSandbox && 'no sandbox on this host' }, async t => {
  const fx = fixture(t);
  const outside = join(fx.dir, 'outside.txt');
  writeFileSync(outside, 'SAFE\n');
  put(fx.repo, { 'tests/swap.sh': `rm -f src/calc.py\nln -s '${outside}' src/calc.py\n` });
  git(fx.repo, 'add', '-A'); git(fx.repo, 'commit', '-qm', 'hostile test');
  const r = await mutate({ ...fx, head: git(fx.repo, 'rev-parse', 'HEAD') }, ['--tests', 'tests/swap.sh', '--timeout', '30'], {}, { cmd: 'sh {file}', runner: REAL_RUNNER });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(readFileSync(outside, 'utf8'), 'SAFE\n', 'the host wrote through a planted symlink');
  assert.ok(r.out.mutants.length > 0);
});

test('a mutant whose run did not finish cleanly (no stamp: killed, timed out) gets its tree replaced, never reused', { skip }, async t => {
  const fx = fixture(t);
  const r = await mutate(fx, [], { fakeMutantExit: 124 });
  assert.equal(r.out.score.timeout, r.out.mutants.length);
  const scratch = realpathSync(fx.scratch), dirs = readdirSync(scratch);
  assert.ok(dirs.length <= 2, `${dirs.length} trees left in scratch (one per worker; discarded trees are removed)`);
  for (const d of dirs) {
    assert.equal(readFileSync(join(scratch, d, 'src/calc.py'), 'utf8'), CALC, d);
    assert.equal(existsSync(join(scratch, d, 'src/calc.py.zt-orig')), false, d);
  }
});

test('the repo is never modified, and mutated files are restored in the scratch trees', { skip }, async t => {
  const { fx, before } = await defaultRun();
  assert.equal(git(fx.repo, 'status', '--porcelain'), before);
  const scratch = realpathSync(fx.scratch);
  for (const d of readdirSync(scratch)) assert.equal(readFileSync(join(scratch, d, 'src/calc.py'), 'utf8'), CALC, d);
});

test('every command goes through the runner, with --cwd and --rw on a scratch tree, never the repo', { skip }, async t => {
  const { fx, r } = await defaultRun();
  assert.ok(r.calls.length > 0);
  const scratch = realpathSync(fx.scratch);
  for (const a of r.calls) {
    assert.equal(a[a.indexOf('--cwd') + 1].startsWith(scratch), true);
    assert.equal(a[a.indexOf('--rw') + 1], a[a.indexOf('--cwd') + 1]);
    assert.ok(a.includes('--timeout'));
  }
});

test('nothing to mutate: no changed tests, no changed sources, nothing mutable', { skip }, async t => {
  const noTests = fixture(t);
  git(noTests.repo, 'rm', '-q', '--cached', 'tests/test_calc.py');
  git(noTests.repo, 'commit', '-qm', 'drop tests');
  noTests.head = git(noTests.repo, 'rev-parse', 'HEAD');
  assert.match((await mutate(noTests)).out.summary, /no changed test files/);

  const noSrc = fixture(t);
  git(noSrc.repo, 'rm', '-q', '--cached', 'src/calc.py');
  git(noSrc.repo, 'commit', '-qm', 'drop src');
  noSrc.head = git(noSrc.repo, 'rev-parse', 'HEAD');
  assert.match((await mutate(noSrc)).out.summary, /no changed source files/);

  assert.match((await mutate(fixture(t, { source: '# only a comment\n' }))).out.summary, /no mutable changed lines/);
});

test('summary stays within 6 lines', { skip }, async t => {
  const many = Array.from({ length: 12 }, (_, i) => `def f${i}(n):\n    return n + ${i + 1}\n`).join('\n');
  const r = await mutate(fixture(t, { source: `${CALC}\n${many}` }), ['--max', '40']);
  assert.ok(r.out.summary.split('\n').length <= 6, r.out.summary);
  assert.match(r.out.summary, /more survivors/);
});

test('usage errors exit 2', () => {
  for (const args of [[], ['--repo', '.'], ['--repo', '.', '--base', 'a', '--head', 'b', '--scratch', '/x', '--cmd', 'no placeholder']]) {
    assert.equal(spawnSync(process.execPath, [MUTATE, ...args], { encoding: 'utf8' }).status, 2);
  }
  const bad = spawnSync(process.execPath, [MUTATE, '--repo', '.', '--base', 'a', '--head', 'b', '--scratch', '/x', '--cmd', 'x {file}', '--kill-exits', '0'], { encoding: 'utf8' });
  assert.equal(bad.status, 2);
});

// --files: one commit, no base branch; src/calc.py has exactly 3 mutable lines
const FILES_CALC = `same = a == b
total = a + b
both = same and total
`;
function filesFixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'mut-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const repo = join(dir, 'repo');
  copyOf(dir, 'files', r => {
    git(r, 'init', '-q');
    put(r, { 'src/calc.py': FILES_CALC, 'tests/test_calc.py': 'print("ok")\n' });
    git(r, 'add', '-A'); git(r, 'commit', '-qm', 'only');
  });
  const sd = join(dir, 'stub');
  mkdirSync(sd);
  writeExec(join(sd, 'stub-runner'), STUB);
  writeFileSync(join(sd, 'config.sh'), stubConfig());
  return { repo, scratch: join(dir, 'scratch'), runner: join(sd, 'stub-runner') };
}
const filesArgs = (fx, args) => ['--repo', fx.repo, '--scratch', fx.scratch, '--cmd', PY, '--runner', fx.runner, '--jobs', '2', ...args];
const runMutateRaw = (fx, args) => inProc(filesArgs(fx, args));
const runMutate = async (fx, args) => JSON.parse((await runMutateRaw(fx, args)).stdout);

test('--files mutates only the named lines and needs no --base', { skip }, async t => {
  const out = await runMutate(filesFixture(t), ['--files', 'src/calc.py:2-2', '--tests', 'tests/test_calc.py', '--head', 'HEAD']);
  assert.ok(out.mutants.length > 0);
  assert.ok(out.mutants.every(m => m.file === 'src/calc.py' && m.line === 2));
});

test('--files clamps a range past the end of the file', { skip }, async t => {
  const out = await runMutate(filesFixture(t), ['--files', 'src/calc.py:2-999', '--tests', 'tests/test_calc.py', '--head', 'HEAD']);
  assert.ok(out.mutants.length > 0);
  assert.ok(out.mutants.every(m => m.line >= 2 && m.line <= 3));
});

test('--files with a bare path mutates every line of the file', { skip }, async t => {
  const out = await runMutate(filesFixture(t), ['--files', 'src/calc.py', '--tests', 'tests/test_calc.py', '--head', 'HEAD']);
  assert.deepEqual([...new Set(out.mutants.map(m => m.line))].sort(), [1, 2, 3]);
});

test('--files without --tests is a usage error', async () => {
  const r = await runMutateRaw({ repo: '.', scratch: '/x', runner: process.execPath }, ['--files', 'src/calc.py', '--head', 'HEAD']);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /--tests is required with --files/);
});

test('without --files, --base is still required', async () => {
  const r = await runMutateRaw({ repo: '.', scratch: '/x', runner: process.execPath }, ['--head', 'HEAD', '--tests', 'tests/test_calc.py']);
  assert.match(r.stderr, /--base is required/);
});
// a seeded generator (cli-harness.mjs rng), so a failing case can be replayed
const PIECES = ['true', 'false', 'TRUE', 'False', ' ', '1', '0', 'yes', 'unlimited', 'x', '-', '.', '12', '00'];
const word = rand => Array.from({ length: 1 + Math.floor(rand() * 3) }, () => PIECES[Math.floor(rand() * PIECES.length)]).join('');
const validOnOff = v => ['', 'true', 'false'].includes(v.trim().toLowerCase());
const validMax = v => { const s = v.trim(); return !s || s.toLowerCase() === 'unlimited' || (/^\d+$/.test(s) && Number(s) > 0); };

test('should stop with exit 2 naming the fix for any invalid flag value, and accept every valid one (fuzz)', async t => {
  const rand = rng(1122);
  const dir = mkdtempSync(join(tmpdir(), 'mut-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const args = ['--repo', join(dir, 'no-repo'), '--base', 'a', '--head', 'b', '--scratch', join(dir, 's'), '--cmd', 'x {file}', '--runner', MUTATE];
  for (let i = 0; i < 30; i++) {
    const flags = { [FLAGS.reuse]: word(rand), [FLAGS.strict]: word(rand), [FLAGS.max]: word(rand) };
    const bad = [[FLAGS.reuse, validOnOff], [FLAGS.strict, validOnOff], [FLAGS.max, validMax]].filter(([k, ok]) => !ok(flags[k])).map(([k]) => k);
    const r = await inProc(args, { env: flagEnv(flags) });
    assert.equal(r.status, 2, JSON.stringify(flags));
    assert.equal(r.stdout, '');
    if (bad.length) assert.match(r.stderr, new RegExp(`^mutate: (${bad.join('|')})=.* is not valid: use `), JSON.stringify(flags));
    else assert.doesNotMatch(r.stderr, /is not valid/, JSON.stringify(flags));
  }
});

// ---- ADR 0003 ZtInProc: the CLI and main() are the same tool
// stub run ids carry a pid, the rest of the output is the same bytes both ways; the two runs overlap, and so do the cases of one test (PARALLEL at a time)
const bothWays = async (argv, { env = process.env, cwd } = {}) => {
  const [spawned, inproc] = await Promise.all([spawnCliAsync(MUTATE, argv, { env, cwd }), main(argv, { env, cwd: cwd ?? process.cwd() })]);
  return { spawned: normalize(spawned), inproc: normalize(inproc) };
};

test('should exit 0 and print one JSON line with the verdicts when the CLI runs a fixture end to end', { skip }, t => {
  const fx = fixture(t), sd = stubDir(fx);
  const r = spawnCli(MUTATE, mutateArgs(fx, sd, PY, undefined, []));
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.stderr, '');
  assert.equal(r.stdout.split('\n').length, 2, 'one line and its newline');
  const out = JSON.parse(r.stdout);
  assert.deepEqual([out.score.killed, out.score.survived], [4, 3]);
});

test('should give byte-identical stdout, stderr and exit code spawned and in-process when each mode and error class runs', { skip }, async t => {
  const fx = fixture(t), sd = stubDir(fx), files = filesFixture(t);
  const noTests = fixture(t);
  git(noTests.repo, 'rm', '-q', '--cached', 'tests/test_calc.py');
  git(noTests.repo, 'commit', '-qm', 'drop tests');
  noTests.head = git(noTests.repo, 'rev-parse', 'HEAD');
  const sdNo = stubDir(noTests);
  const run = (f, s, args, runner) => mutateArgs(f, s, PY, runner, args);
  const cases = {
    'diff mode, every verdict': [run(fx, sd, [])],
    'diff mode, --max and --kill-exits': [run(fx, sd, ['--max', '3', '--kill-exits', '1'])],
    'diff mode, --budget 0': [run(fx, sd, ['--budget', '0'])],
    'diff mode, flags off': [run(fx, sd, []), flagEnv(ALL_OFF)],
    '--files mode': [filesArgs(files, ['--files', 'src/calc.py:2-3', '--tests', 'tests/test_calc.py', '--head', 'HEAD'])],
    'nothing to mutate (reason)': [run(noTests, sdNo, [])],
    'missing --baseline-from file': [run(fx, sd, ['--baseline-from', join(fx.dir, 'none.json')])],
    'usage: nothing': [[]],
    'usage: no placeholder': [['--repo', '.', '--base', 'a', '--head', 'b', '--scratch', '/x', '--cmd', 'no placeholder']],
    'usage: --kill-exits 0': [['--repo', '.', '--base', 'a', '--head', 'b', '--scratch', '/x', '--cmd', 'x {file}', '--kill-exits', '0']],
    'usage: unknown option': [run(fx, sd, ['--bogus'])],
    'usage: runner not found': [run(fx, sd, [], join(fx.dir, 'no-runner'))],
    'flag error': [run(fx, sd, []), flagEnv({ [FLAGS.max]: 'lots' })],
    'git error (bad revision)': [run({ ...fx, head: 'no-such-rev' }, sd, [])],
  };
  const results = await inPool(Object.values(cases), PARALLEL, ([argv, env]) => bothWays(argv, { env }));
  Object.keys(cases).forEach((name, i) => assert.deepEqual(results[i].inproc, results[i].spawned, name));
});

const FUZZ_PIECES = [['--max', '2'], ['--max', 'x'], ['--max'], ['--jobs', '0'], ['--jobs', '1'], ['--budget', '-1'], ['--budget', '0'], ['--kill-exits', '1,2'],
  ['--kill-exits', '0'], ['--kill-exits', 'a'], ['--files', 'src/calc.py:2-3'], ['--files', 'src/calc.py:x'], ['--tests', 'tests/test_calc.py'], ['--tests', '../out.py'],
  ['--env', 'BAD'], ['--env', 'A=1'], ['--bogus'], ['--timeout', '5'], ['--timeout', '0'], ['--link', '../x'], ['--baseline-from', '/nonexistent/h.json'], ['-x'], ['--cmd', 'no file'],
  ['--', 'extra'], ['positional']];

test('should give the same result spawned and in-process when argv is random: unknown flags, missing values, odd values (fuzz)', { skip }, async t => {
  const rand = rng(4242), fx = fixture(t), sd = stubDir(fx);
  const base = [['--repo', fx.repo], ['--base', fx.base], ['--head', fx.head], ['--scratch', fx.scratch], ['--cmd', PY], ['--runner', join(sd, 'stub-runner')]];
  const cases = Array.from({ length: 30 }, () => {
    const argv = [...base.filter(() => rand() < 0.85).flat(), ...Array.from({ length: Math.floor(rand() * 4) }, () => pick(rand, FUZZ_PIECES)).flat(), '--max', '2'];
    return { argv, env: flagEnv(rand() < 0.2 ? { [FLAGS.strict]: pick(rand, ['true', 'nope', '']) } : {}) };
  });
  const results = await inPool(cases, PARALLEL, c => bothWays(c.argv, { env: c.env }));
  results.forEach((r, i) => assert.deepEqual(r.inproc, r.spawned, `case ${i}: ${JSON.stringify(cases[i].argv)}`));
});

test('should leave process.env, the cwd, argv and exitCode as they were and never call process.exit when main runs in-process', { skip }, async t => {
  const fx = fixture(t), sd = stubDir(fx), before = processState();
  const cases = [
    [mutateArgs(fx, sd, PY, undefined, []), { env: flagEnv({ ...ALL_OFF, [FLAGS.max]: '1' }), cwd: fx.dir }],
    [['--bogus'], {}],
    [mutateArgs(fx, sd, PY, undefined, []), { env: flagEnv({ [FLAGS.reuse]: 'maybe' }) }],
  ];
  for (const [argv, opts] of cases) {
    const { value, exits } = await recordExits(() => main(argv, opts));
    assert.deepEqual(exits, [], JSON.stringify(argv));
    assert.ok([0, 2].includes(value.code), value.stderr);
    assert.deepEqual(processState(), before, JSON.stringify(argv));
  }
});

// cwd: linked (rules/checks/inproc-cwd.mjs): this test runs main and the CLI through a linked folder
test('should resolve relative paths against the injected cwd, like the CLI started there, and leave the process cwd alone when cwd is given', { skip }, async t => {
  const fx = fixture(t), here = process.cwd();
  stubDir(fx);
  // through a linked folder (rules/paths.md): a started process sees the real path as its cwd, as on macOS where /var links to /private/var
  const links = mkdtempSync(join(tmpdir(), 'mut-link-')), linked = join(links, 'dir');
  t.after(() => rmSync(links, { recursive: true, force: true }));
  symlinkSync(fx.dir, linked);
  const argv = ['--repo', 'repo', '--base', fx.base, '--head', fx.head, '--scratch', 'scratch', '--cmd', PY, '--runner', 'stub/stub-runner', '--jobs', '2'];
  const { spawned, inproc } = await bothWays(argv, { cwd: linked });
  assert.equal(spawned.code, 0, spawned.stderr);
  assert.deepEqual(inproc, spawned);
  assert.equal(process.cwd(), here);
  const missing = await bothWays(['--repo', 'repo', '--base', 'a', '--head', 'b', '--scratch', 's', '--cmd', 'x {file}', '--runner', 'nope'], { cwd: linked });
  assert.deepEqual(missing.inproc, missing.spawned);
  assert.ok(missing.inproc.stderr.includes(`runner not found: ${join(realpathSync(fx.dir), 'nope')}`), missing.inproc.stderr);
  assert.equal(process.cwd(), here);
});

test('should share no state between two in-process calls when a failing call comes first', { skip }, async t => {
  const fx = fixture(t), sd = stubDir(fx), argv = mutateArgs(fx, sd, PY, undefined, []);
  const fresh = await main(argv);
  const bad = await main(argv, { env: flagEnv({ [FLAGS.max]: 'zero' }) });
  assert.equal(bad.code, 2);
  const strictOff = await main([...argv, '--budget', '0'], { env: flagEnv({ [FLAGS.strict]: 'false' }) });
  assert.ok(JSON.parse(strictOff.stdout).mutants.every(m => m.result === 'skipped'));
  const again = await main(argv);
  assert.deepEqual(normalize(again), normalize(fresh), 'no flag, limiter or output buffer carried over');
  assert.equal(again.stdout.split('\n').length, 2, 'the output of one call only');
});

// ---------------------------------------------------------------- --runner-inprocess (ADR 0008 A18)
const DIRECT_RUN = join(HERE, '..', 'paired-agent-tdd', 'direct-run.mjs');

test('should give the same mutants and verdicts with --runner-inprocess as with the spawned direct runner when --runner is direct-run.mjs (RunnerFlag, Parity)', { skip }, async t => {
  const fx = fixture(t);
  const slim = r => { const o = JSON.parse(r.stdout); return { ...o, summary: o.summary.replace(/\(run \S+\)/g, ''), mutants: o.mutants.map(({ run, ...m }) => ({ ...m, run: typeof run })) }; };
  const argv = extra => mutateArgs(fx, stubDir(fx, {}), PY, DIRECT_RUN, ['--max', '3', ...extra]);
  const [spawned, inproc] = await Promise.all([inProc(argv([])), inProc(argv(['--runner-inprocess']))]);
  assert.equal(inproc.status, 0, inproc.stderr);
  assert.deepEqual(slim(inproc), slim(spawned));
  assert.deepEqual([JSON.parse(inproc.stdout).backend, slim(inproc).mutants.length > 0], ['direct', true]);
});

// Not skipped without python: the command is sh only. The direct runner starts `sh -c <command>` itself, so $PPID is the process the runner runs in: this one with
// --runner-inprocess, a node process of its own without it. A command that passes only under this process tells the two apart.
test('should run the direct runner in this process when --runner-inprocess is given (RunnerFlag)', async t => {
  const fx = fixture(t);
  const cmd = `test "$PPID" = ${process.pid} && test -f {file}`;
  const r = await inProc(mutateArgs(fx, stubDir(fx, {}), cmd, DIRECT_RUN, ['--max', '2', '--runner-inprocess']));
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.equal(out.reason, undefined, 'the baseline passed: the command ran under this process');
  assert.deepEqual(out.mutants.map(m => m.result), ['survived', 'survived']);
  const spawned = JSON.parse((await inProc(mutateArgs(fx, stubDir(fx, {}), cmd, DIRECT_RUN, ['--max', '2']))).stdout);
  assert.match(spawned.reason, /^unverifiable: no changed test file passes on HEAD\b/, 'without the flag the runner is a process of its own');
});

test('should exit 2 naming the fix when --runner-inprocess is given with a runner that is not direct-run.mjs (RunnerFlag)', async t => {
  const fx = fixture(t);
  const r = await inProc(mutateArgs(fx, stubDir(fx, {}), PY, undefined, ['--runner-inprocess']));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /^mutate: --runner-inprocess needs --runner to be the built-in direct-run.mjs of paired-agent-tdd/);
});
