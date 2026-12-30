// Unit and integration (ADR 0052): the paths of a real run that only a broken or rare input reaches.
import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { applyReasons, caseRuns, casesSection, openCases } from './cases.mjs';
import { ciAll, testsSection } from './ci.mjs';
import { memoryWatch } from './meter.mjs';
import { hotFunctions, runProfile, slower } from './profile.mjs';
import { errorWhy, stackTrace } from './real.mjs';
import { caseTools, ciSection, countedIds, freshCi, historyLines, isVerdictLine, measure, noteFailures, openThings, readHistory, runTries } from './realrun.mjs';
import { capOutput, fieldOf, rebuild } from './section.mjs';
import { VERDICT, openTries, trySection, withVerdict } from './tries.mjs';
import { runUsers, withService } from './users.mjs';

const base = mkdtempSync(join(tmpdir(), 'verify-edge-'));
after(() => rmSync(base, { recursive: true, force: true }));
let n = 0;
const folder = () => { const d = join(base, `d${n++}`); mkdirSync(d); return d; };
const ENV = { PATH: process.env.PATH, HOME: base };
const tq = await caseTools(url => import(url)); // the real modules of the skill next to this one
const git = (cwd, ...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { cwd, encoding: 'utf8', stdio: 'pipe' }).trim();
/** A repository with main and a branch that changes the files. */
function repoOf(before, now) {
  const repo = folder(), put = files => { for (const [f, text] of Object.entries(files)) writeFileSync(join(repo, f), text); git(repo, 'add', '-A'); git(repo, 'commit', '-qm', 'step', '--allow-empty'); };
  git(repo, 'init', '-q', '-b', 'main');
  put(before);
  git(repo, 'checkout', '-qb', 'feat');
  put(now);
  return repo;
}
const TRY = { id: 'T1', kind: 'wrong', run: 'echo hi', want: 'a clear message' };
const tried = (more = {}) => trySection(TRY, { env: 'cloud', run: TRY.run, commit: 'abc1234', output: 'hi\n', code: 0, ...more });
const broken = text => text.replace('want: a clear message', 'want: another message');

describe('the Cases section', () => {
  const PICK = "export const pick = n => (n > 0 ? 'plus' : 'minus');\nconsole.log(pick(Number(process.argv[2])));\n";
  const run = (repo, env, arg) => execFileSync('node', ['pick.mjs', arg], { cwd: repo, env });

  // RealCases / edge
  test('should share the counts of one run and add the ones of more runs when items ask for it', () => {
    const repo = repoOf({ 'a.txt': 'x' }, { 'pick.mjs': PICK }), c = caseRuns({ repo, runDir: folder(), tq });
    run(repo, c.env(ENV, 'AC1'), '1');
    c.copy('AC1', 'AC2');
    c.copy('AC9', 'AC3'); // AC9 never ran
    run(repo, c.more(ENV, 'AC1'), '-1');
    const md = c.section({ ids: ['AC1', 'AC2', 'AC3'], commit: 'abc', plan: {} });
    assert.match(md, /"n > 0" true: AC1, AC2$/m);
    assert.match(md, /"n > 0" false: AC1$/m);
    run(repo, c.env(ENV, 'AC1'), '-1'); // a new run of the item drops its old counts
    assert.match(c.section({ ids: ['AC1'], commit: 'abc', plan: {} }), /"n > 0" true: no real run and no reason$/m);
  });

  // Unreached / edge
  test('should leave the environment as it is and find no case when nothing changed', () => {
    const repo = repoOf({ 'pick.mjs': PICK }, {}), c = caseRuns({ repo, runDir: folder(), tq });
    assert.equal(c.env(ENV, 'AC1'), ENV);
    assert.equal(c.more(ENV, 'AC1'), ENV);
    assert.match(c.section({ ids: ['AC1'], commit: 'abc', plan: {} }), /^result: pass\ncommit: abc\n```\nno new condition on the changed lines$/m);
  });

  // Unreached / edge
  test('should say that a loop cannot be told when its counts do not show it', () => {
    const repo = repoOf({ 'a.txt': 'x' }, { 'loop.mjs': 'for (const list = [1, 2]; list.length;) list.pop();\n' }), c = caseRuns({ repo, runDir: folder(), tq });
    execFileSync('node', ['loop.mjs'], { cwd: repo, env: c.env(ENV, 'AC1') });
    const md = c.section({ ids: ['AC1'], commit: 'abc', plan: {} });
    assert.match(md, /"list\.length" no round: cannot be told$/m);
    assert.match(md, /^result: pass$/m);
  });

  // Langs / edge
  test('should list only the branch records on changed lines when a Python file has an lcov file', () => {
    const lcov = 'SF:a.py\nBRDA:1,0,0,1\nBRDA:2,0,0,3\nBRDA:2,0,1,0\nend_of_record\n';
    const repo = repoOf({ 'a.py': 'x = 1\ny = 2\n', '.gitignore': '*.info\n' }, { 'a.py': 'x = 1\ny = 3 if x else 4\n' }), c = caseRuns({ repo, runDir: folder(), tq });
    const text = () => c.section({ ids: [], commit: 'abc', plan: { cover: 'cov.info' } });
    assert.match(text(), /no new condition on the changed lines/);
    writeFileSync(join(repo, 'cov.info'), lcov);
    const lines = text().split('\n').filter(l => l.startsWith('a.py:') && l.includes('branch'));
    assert.deepEqual(lines.map(l => /^a\.py:(\d+) .* ran: (.*)$/.exec(l).slice(1)), [['2', 'cov.info'], ['2', 'no real run and no reason']]);
  });

  // Langs / fail
  test('should say what is missing and not block when the skill or the main branch is not there', () => {
    const none = caseRuns({ repo: base, runDir: folder(), tq: null });
    assert.match(none.section({ ids: [], commit: 'abc', plan: {} }), /^result: not checked\ncommit: abc\nnote: the test-quality skill is not next to verify/m);
    const lone = folder();
    git(lone, 'init', '-q', '-b', 'work');
    git(lone, 'commit', '-q', '--allow-empty', '-m', 'init');
    const c = caseRuns({ repo: lone, runDir: folder(), tq });
    assert.match(c.section({ ids: [], commit: 'abc', plan: {} }), /^result: not checked\ncommit: abc\nnote: no code to compare with: no origin\/HEAD, main or master to take the merge base with$/m);
    assert.match(c.section({ ids: [], commit: 'abc', plan: { cases: [{ at: 'a.mjs:1', case: 'true', why: 'no user can do it' }] } }), /^result: fail\n.*\n.*\ncases: a\.mjs:1 true is not a case of this change$/m);
  });

  // Unreached / fail
  test('should ask for a new run when the section was edited by hand', () => {
    const md = casesSection([], {});
    assert.doesNotMatch(md, /^commit:/m);
    assert.deepEqual(openCases(md.replace('no new condition', 'a new condition')), ['Cases: the section was edited by hand: run verify again']);
    assert.deepEqual(applyReasons([], [null]).errors, ['cases: undefined undefined is not a case of this change']);
  });

  // Langs / edge
  test('should give no tools when one module of the other skill cannot be loaded', async () => {
    assert.equal(await caseTools(async url => (url.endsWith('branch.mjs') ? null : {})), null);
    assert.equal(typeof (await caseTools(url => import(url))).conditionsOf, 'function');
  });
});

describe('the CI jobs', () => {
  const job = (name, state) => ({ name, status: state, target_url: `https://x/${name}` });

  // Tests / edge
  test('should read each page and the word of GitLab when there are 100 jobs or more', () => {
    const pages = [Array.from({ length: 100 }, (_, i) => job(`j${i}`, 'success')), [job('deploy', 'manual'), job('slow', 'running')]], asked = [];
    const r = ciAll({ sha: 'abc1234f', cwd: base, gitlab: true, gh: args => { asked.push(args[1]); return JSON.stringify(pages[asked.length - 1]); }, notCounted: { deploy: 'a person starts it' } });
    assert.deepEqual(asked.map(a => /page=(\d+)$/.exec(a)[1]), ['1', '2']);
    assert.deepEqual([r.jobs.length, r.open, r.none], [102, ['slow: running'], false]);
    assert.match(testsSection(r, { sha: 'abc1234f', notCounted: { deploy: 'a person starts it' } }), /^deploy: action_required \(not counted: a person starts it\)$/m);
  });

  // Tests / fail
  test('should say that CI cannot be read when the answer has no jobs, and stay quiet when the repository has no CI', () => {
    const gh = () => '{"message":"Not Found"}';
    assert.deepEqual(ciAll({ sha: 'abc1234f', cwd: base, gh, hasCi: true }).open, ['CI cannot be read: no check_runs in the answer']);
    assert.deepEqual(ciAll({ sha: 'abc1234f', cwd: base, gh, hasCi: false }), { jobs: [], open: [], none: true });
  });

  // Tests / edge
  test('should read the jobs again when the section is missing, edited or not a pass, and keep a pass', () => {
    const repo = repoOf({ 'a.txt': 'x' }, {}), head = git(repo, 'rev-parse', 'HEAD');
    mkdirSync(join(repo, '.github', 'workflows'), { recursive: true });
    writeFileSync(join(repo, '.github', 'workflows', 'a.yml'), 'on: push\n');
    const shas = [], gh = args => { shas.push(/commits\/(\w+)\//.exec(args[1])[1]); return JSON.stringify({ total_count: 1, check_runs: [{ name: 'deploy', status: 'waiting' }] }); };
    const plan = { ci: { notCounted: { deploy: 'a person starts it' } } };
    const pass = ciSection(plan, { repo, gh });
    assert.match(pass, /^result: pass$/m);
    assert.equal(freshCi(pass, plan, { repo, gh }), null);
    assert.match(freshCi('', null, { repo, gh }), /^result: fail$/m);
    const old = testsSection({ jobs: [], open: ['x: failure'], none: false }, { sha: 'abcdef1' });
    freshCi(old, plan, { repo, gh });
    freshCi(pass.replace('waiting', 'success'), plan, { repo, gh });
    freshCi('## Tests:\n<!-- none -->\nresult: fail\n', plan, { repo, gh });
    assert.equal(freshCi(pass.replace(head, 'abcdef1'), plan, { repo, gh }).includes(`commit: ${head}`), true);
    assert.deepEqual(shas, Array(6).fill(head));
  });
});

describe('the profile', () => {
  const opts = (repo, more = {}) => ({ repo, runDir: folder(), env: ENV, timeoutSec: 20, runsMin: 3, pMax: 0.2, ...more });
  const entry = (run, more = {}) => ({ id: 'AC1', kind: 'run', run, expect: 'ok', ...more });

  // Slower / edge
  test('should say no direction when both sides are the same or the limit allows any p', () => {
    assert.deepEqual([slower([5, 5, 5], [5, 5, 5], 2).direction, slower([1, 2, 3], [9, 8, 7], 2).direction, slower([9, 8, 7], [1, 2, 3], 2).direction], [null, 'slower', 'faster']);
  });

  // Function / edge
  test('should leave out a sample when its node is not in the profile', () => {
    assert.deepEqual(hotFunctions([{ nodes: [{ id: 1, callFrame: { functionName: 'work', url: 'a' } }], samples: [1, 9], timeDeltas: [2000, 5000] }]), [{ name: 'work', ms: 2 }]);
  });

  // Measure / fail
  test('should fail with the way out when the command does not run a second time', async () => {
    const repo = repoOf({ 'a.txt': 'x' }, {});
    const r = await runProfile(entry('test ! -e "$HOME/did" && touch "$HOME/did" && echo ok', { profile: { before: 'echo ok' } }), opts(repo));
    assert.equal(r.pass, false);
    assert.match(r.why[0], /^the command fails when it runs again: .+ \(3 of 4 runs\): profile: \{ "once"/);
    const said = await runProfile(entry('echo "row is there"; exit 1', { profile: { before: 'echo ok' } }), opts(repo));
    assert.match(said.why[0], /^the command fails when it runs again: row is there \(4 of 4 runs\)/);
  });

  // Measure / edge
  test('should measure only this code when the old side stops working in the middle or prepare fails', async () => {
    const repo = repoOf({ 'a.txt': 'x' }, {});
    const half = await runProfile(entry('echo ok', { profile: { before: 'echo x >> "$HOME/half"; test $(wc -l < "$HOME/half") -lt 3 && echo ok || { echo full; exit 1; }' } }), opts(repo));
    assert.deepEqual([half.pass, half.extra[1]], [true, 'before: none (full)']);
    const prep = await runProfile(entry('echo ok', { profile: { prepare: 'echo no packages; exit 3' } }), opts(repo));
    assert.deepEqual([prep.pass, prep.extra[1]], [true, 'before: none (prepare failed: no packages)']);
    assert.match(prep.extra[0], /; 3 runs$/);
  });

  /** A meter with set times. times: { old, now }, one for each run (the last one stays); a text is a failed run. -> { read, used }. */
  const clock = (repo, times) => {
    const used = { old: 0, now: 0 };
    return { used, read: async (_, { cwd }) => {
      const side = cwd === repo ? 'now' : 'old', t = times[side][Math.min(used[side]++, times[side].length - 1)];
      return typeof t === 'string' ? { code: 1, output: t } : { code: 0, output: 'ok', ms: t, cpuMs: t, peakMb: t };
    } };
  };
  const timed = async times => {
    const repo = repoOf({ 'a.txt': 'x' }, {}), c = clock(repo, times);
    return { r: await runProfile(entry('echo ok'), { ...opts(repo), runsMin: 4, pMax: 0.05, read: c.read }), used: c.used };
  };

  // Slower / edge
  test('should pass and show the first round when the command was slower only in that round', async () => {
    const { r, used } = await timed({ old: [100], now: [700, 700, 700, 700, 700, 110] });
    assert.deepEqual(r, { pass: true, why: [], extra: ['profile: time 100 ms -> 110 ms (slower, but within the limit); cpu 100 ms -> 110 ms; memory 100 MB -> 110 MB; 4 + 4 runs', 'first round: slower: 100 ms before, 700 ms now'] });
    assert.deepEqual(used, { old: 9, now: 9 });
  });

  // Slower / happy
  test('should fail with the times of the second round when both rounds are slower', async () => {
    const { r } = await timed({ old: [100, 100, 100, 100, 100, 200], now: [700, 700, 700, 700, 700, 900] });
    assert.deepEqual([r.pass, r.why], [false, ['slower: 200 ms before, 900 ms now']]);
    assert.match(r.extra[0], /^profile: time 200 ms -> 900 ms \(slower\); cpu 200 ms -> 900 ms; memory 200 MB -> 900 MB; 4 \+ 4 runs$/);
    assert.equal(r.extra[1], 'first round: slower: 100 ms before, 700 ms now');
  });

  // Slower / edge
  test('should run one round when the first round is not slower', async () => {
    const { r, used } = await timed({ old: [100], now: [100] });
    assert.deepEqual([r.pass, r.extra.length, used], [true, 1, { old: 5, now: 5 }]);
  });

  // Slower / fail
  test('should fail with the first round when the old code fails in the second round', async () => {
    const { r } = await timed({ old: [100, 100, 100, 100, 100, 101, 'Error: port in use', 100], now: [700, 700, 700, 700, 700, 710] });
    assert.deepEqual([r.pass, r.why], [false, ['slower: 100 ms before, 700 ms now']]);
    assert.match(r.extra[0], /^profile: time 100 ms -> 700 ms \(slower\); cpu 100 ms -> 700 ms; memory 100 MB -> 700 MB; 4 \+ 4 runs$/);
    assert.deepEqual(r.extra.slice(1, 3), ['first round: slower: 100 ms before, 700 ms now', 'second round: not measured, so the first one counts: Error: port in use']);
  });

  // Slower / fail
  test('should run no second round when a side fails in the first round', async () => {
    const now = await timed({ old: [100], now: [700, 700, 700, 700, 'Error: disk full', 700] });
    assert.deepEqual([now.r.pass, now.used], [false, { old: 5, now: 5 }]);
    assert.match(now.r.why[0], /Error: disk full \(1 of 5 runs\)/);
    const old = await timed({ old: [100, 100, 100, 100, 'Error: disk full'], now: [700] });
    assert.deepEqual([old.r.pass, old.r.extra.at(-1), old.used], [true, 'before: none (Error: disk full)', { old: 5, now: 5 }]);
  });

  // Slower / fail
  test('should count the runs of both rounds when this code fails in the second round', async () => {
    const { r } = await timed({ old: [100], now: [700, 700, 700, 700, 700, 'Error: no more room', 700] });
    assert.match(r.why[0], /the command fails when it runs again: Error: no more room \(1 of 9 runs\)/);
  });

  // Function / edge
  test('should keep the Node options of the user when it looks for the slow function', async () => {
    const repo = repoOf({ 'a.txt': 'x' }, { 'slow.mjs': "function spin() { const end = performance.now() + 250; while (performance.now() < end); }\nspin();\nconsole.log(process.execArgv.length === 0 && process.env.NODE_OPTIONS.includes('--no-warnings') ? 'ok' : 'lost');\n" });
    const r = await runProfile(entry('node slow.mjs', { profile: { before: 'echo ok' } }), opts(repo, { env: { ...ENV, NODE_OPTIONS: '--no-warnings' } }));
    assert.match(r.why[0], /^slower: /);
    assert.match(r.extra.at(-1), /^slow functions: before none; after .*spin \d+ ms/);
  });

  // Measure / fail
  test('should fail when the baseline of a number cannot be read any more', async () => {
    const number = { from: '/rows: (\\d+)/', baseline: { run: 'exit 1' }, dropMaxPercent: 5, why: 'one row may go' };
    const r = await runProfile(entry('echo ok rows: 3', { number }), opts(repoOf({ 'a.txt': 'x' }, {})));
    assert.equal(r.pass, false);
    assert.match(r.why[0], /^the command fails when it runs again: /);
  });

  // Measure / edge
  test('should leave out an item when it failed or has a flag or a perf entry', async () => {
    const e = { id: 'AC1', kind: 'run', run: 'exit 9', profile: { once: 'it sends a real mail' } };
    const list = [{ e, pass: true, why: [] }, { e: { ...e, flag: {} }, pass: true, why: [] }, { e: { ...e, perf: {} }, pass: true, why: [] }, { e, pass: false, why: ['x'] }, { e: { ...e, kind: 'ci' }, pass: true, why: [] }, null];
    await measure(list, { ...opts(base), cov: null });
    assert.deepEqual(list.map(x => x?.extra), [['profile: ran once: it sends a real mail'], undefined, undefined, undefined, undefined, undefined]);
  });
});

describe('many users', () => {
  const users = (more = {}, e = {}) => ({ id: 'AC1', kind: 'run', run: 'echo ok', expect: 'ok', users: { levels: [1, 2], check: 'true', ...more }, ...e });
  const go = (e, env = ENV) => runUsers(e, { cwd: base, env, timeoutSec: 20 });

  // Users / fail
  test('should name what failed when reset, alive, check or the command stops the level', async () => {
    const why = async e => { const r = await go(e); assert.equal(r.pass, false); return r.why; };
    assert.deepEqual(await why(users({ reset: 'echo no disk; exit 1' })), ['1 users: users.reset failed: no disk']);
    assert.deepEqual((await go(users({ reset: 'exit 1' }))).extra, ['users: 1: not run']);
    assert.deepEqual(await why(users({ alive: 'exit 4' })), ['1 users: the system does not answer after the run: exit 4']);
    assert.deepEqual(await why(users({ alive: 'echo down; exit 4' })), ['1 users: the system does not answer after the run: down']);
    assert.deepEqual(await why(users({ check: 'exit 5' })), ['1 users: the data is wrong: exit 5']);
    assert.deepEqual(await why(users({ check: 'echo 1 row lost; exit 5' })), ['1 users: the data is wrong: 1 row lost']);
    assert.match((await why(users({}, { run: 'exit 6' })))[0], /^1 users: 1 of 1 got an error: exit 6/);
  });

  // RealCases / happy
  test('should add the counts of the users to the item when the cases are counted', async () => {
    const repo = repoOf({ 'a.txt': 'x' }, { 'who.mjs': "console.log(process.env.VERIFY_USER === '2' ? 'ok 2' : 'ok');\n" }), cov = caseRuns({ repo, runDir: folder(), tq });
    const e = users({}, { run: 'node who.mjs', profile: { once: 'it sends a real mail' } });
    execFileSync('node', ['who.mjs'], { cwd: repo, env: cov.env(ENV, 'AC1') });
    const list = [{ e, pass: true, why: [], extra: ['number: 1'] }];
    await measure(list, { repo, runDir: folder(), env: ENV, timeoutSec: 20, runsMin: 3, pMax: 0.05, cov });
    assert.deepEqual([list[0].pass, list[0].extra[0], list[0].extra.length], [true, 'number: 1', 3]);
    assert.match(cov.section({ ids: ['AC1'], commit: 'abc', plan: {} }), /=== '2'" true: AC1$/m);
  });

  // Service / fail
  test('should say that the service was not ready when it never answers', async () => {
    const wait = withService({ run: 'exec tail -f /dev/null', ready: 'exit 1' }, { cwd: base, env: ENV, readySec: 0.3 }, () => 'ran');
    await assert.rejects(wait, { message: 'the service was not ready in 0.3 s: exit 1' });
  });

  // RealCases / edge
  test('should let the server write its counts but not the ready check when the cases are counted', async () => {
    const dir = folder(), env = { ...ENV, NODE_V8_COVERAGE: dir, NODE_OPTIONS: '--no-warnings' };
    const print = f => `node -e "require('fs').writeFileSync('${f}', JSON.stringify([process.env.NODE_V8_COVERAGE, process.env.NODE_OPTIONS]))"`;
    const [a, b] = [join(folder(), 'server'), join(folder(), 'ready')];
    assert.equal(await withService({ run: `${print(a)}; exec tail -f /dev/null`, ready: `test -s ${a} && ${print(b)}` }, { cwd: base, env }, () => 'ran'), 'ran');
    const [server, ready] = [a, b].map(f => JSON.parse(readFileSync(f, 'utf8')));
    assert.equal(server[0], dir);
    assert.match(server[1], /^--no-warnings --import=file:.*flush\.mjs$/);
    assert.deepEqual(ready, [null, '--no-warnings']);
  });

  // Service / edge
  test('should end the server by force when it does not stop on its own', async () => {
    const t0 = performance.now(), up = join(folder(), 'up');
    assert.equal(await withService({ run: `trap '' TERM; touch ${up}; while :; do read -t 60 < <(tail -f /dev/null); done`, ready: `test -e ${up}` }, { cwd: base, env: ENV }, () => 'ran'), 'ran');
    assert.ok(performance.now() - t0 >= 4900);
  });

  // Users / edge
  test('should read no memory when ps is not on the machine', async () => {
    const old = process.env.PATH;
    process.env.PATH = folder();
    try { const w = memoryWatch(); w.groups.add(process.pid); assert.equal(await w.stop(), 0); } finally { process.env.PATH = old; }
  });
});

describe('the tries and the history', () => {
  // Tries / edge
  test('should show the timeout and wait again when a try with a verdict takes too long', async () => {
    const plan = { tries: [{ ...TRY, run: 'echo hi; exec tail -f /dev/null' }] };
    const [md] = await runTries(plan, null, { md: withVerdict(tried(), { verdict: VERDICT.none }), repo: base, env: ENV, timeoutSec: 0.3, cov: null, commit: 'abc', envName: 'cloud' });
    assert.match(md, /^exit: timeout$/m);
    assert.match(md, /^result: waiting$/m);
  });

  // Tries / fail
  test('should show why when the server of a try does not start', async () => {
    const [md] = await runTries({ tries: [{ ...TRY, service: { run: 'echo no port; exit 1', ready: 'exit 1' } }] }, ['T1'], { md: '', repo: base, env: ENV, timeoutSec: 5, cov: null, commit: 'abc', envName: 'cloud' });
    assert.match(md, /^exit: none$/m);
    assert.match(md, /^the service ended before it was ready: no port$/m);
  });

  // Finds / edge
  test('should ask for the verdict again when the section was edited by hand', async () => {
    const said = withVerdict(tried(), { verdict: VERDICT.none }), again = md => runTries({ tries: [TRY] }, null, { md, repo: base, env: ENV, timeoutSec: 5, cov: null, commit: 'abc1234', envName: 'cloud' });
    assert.match((await again(said))[0], /^result: nothing found$/m);
    assert.match((await again(said.replace('result: nothing found', 'result: bug')))[0], /^result: waiting$/m);
    assert.deepEqual(openTries(broken(said), ['T1']), [{ id: 'T1', why: 'T1: the section was edited by hand: run --only T1 again' }]);
    assert.deepEqual(countedIds([{ id: 'AC1', kind: 'run' }, { id: 'AC2', kind: 'ci' }], { tries: 'none' }), ['AC1']);
  });

  // BugTests / edge
  test('should remember a failure only when it is a real run on a known commit and more than a slower time', () => {
    const dir = folder(), x = (e, why) => ({ e: { id: 'AC1', kind: 'run', ...e }, why });
    noteFailures(dir, [x({}, ['exit 1'])], null);
    noteFailures(dir, [x({ perf: {} }, ['exit 1']), x({ kind: 'ci' }, ['exit 1']), x({}, ['slower: 1 ms before, 90 ms now'])], 'abc1234');
    assert.deepEqual(readHistory(dir), {});
    noteFailures(dir, [x({}, ['slower: 1 ms before, 90 ms now', 'exit 1'])], 'abc1234 (with uncommitted changes)');
    assert.deepEqual([historyLines(dir, 'AC1'), historyLines(dir, 'AC2')], [['failed-before: abc1234 exit 1'], []]);
    assert.deepEqual(['bug: x', 'plan-mistake: x', 'test: unit x', 'env: x'].map(isVerdictLine), [true, true, true, false]);
  });

  // Tests / fail
  test('should name an edited Tests section when the run is about to close', () => {
    const repo = repoOf({ 'a.txt': 'x' }, {}), sha = git(repo, 'rev-parse', 'HEAD');
    const md = testsSection({ jobs: [], open: ['x: failure'], none: false }, { sha }), on = { real: true };
    assert.deepEqual(openThings(md, {}, on, repo), ['Tests: x: failure']);
    assert.ok(openThings(md.replace(/x: failure/g, 'x: fine'), {}, on, repo).includes('Tests: the section was edited by hand: run verify again'));
  });

  // Errors / edge
  test('should judge an empty output when a command printed nothing', () => {
    assert.equal(stackTrace(undefined), null);
    assert.deepEqual(errorWhy({ exit: 1, next: 'choose a folder' }, undefined), ['the message does not tell the user what to do: "choose a folder" is not in the output']);
    assert.deepEqual([capOutput(undefined), fieldOf(undefined, 'result')], ['', null]);
    assert.equal(rebuild('no section', head => head), null);
    assert.equal(existsSync(join(base, 'did')), true);
  });
});
