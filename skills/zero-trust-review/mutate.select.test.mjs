// ADR 0046: mutate.mjs chooses the test files of a mutant by coverage (the default) or runs them all (`all`, the rule and the output of before). The runner is
// paired-agent-tdd's direct runner in this process, or a sh stub where the test reads the runner calls.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { createRunDir } from './runctx.mjs';
import { headRunDoc, runIdentity } from './probelib.mjs';
import { ADD, DIRECT_RUNNER, IDLE, LOOSE, MODE, NODE_CMD, PIN, ROUNDS, SUB, WEAK, WEAK_BODY, argvOf, covRepo, envWith, importing, loose, mutate, pin, runsOf, stubRunner, unrelated, verdictsOf, waitFor, weak } from './fixtures/select.mjs';

const OLD_KEYS = ['backend', 'available', 'mutants', 'tests', 'score', 'summary'];
const mutantCalls = stub => stub.calls().filter(a => a.at(-1).includes('ZT-MUTANT'));
const timeoutOf = argv => argv[argv.indexOf('--timeout') + 1];

// ---------------------------------------------------------------- by coverage
// PickAll / happy
test('should run a mutant only against the test file that ran its line when no option and no flag is set', async t => {
  const fx = covRepo(t, { [PIN]: pin, [IDLE]: unrelated('idle') });
  const r = await mutate(fx, ADD, [PIN, IDLE]);
  assert.equal(r.code, 0, r.stderr);
  assert.deepEqual(verdictsOf(r), [[ADD, 'killed', PIN]]);
  assert.deepEqual([runsOf(fx, 'pin'), runsOf(fx, 'idle')], [1, 0]);
  assert.deepEqual([r.out.coverage.line, r.out.coverage.none, r.out.rounds], [2, 0, { used: 1, max: 4 }]);
});

// PickAll / fail
test('should report a survivor with the test files that ran against it when none of the others finds it', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [IDLE]: unrelated('idle') });
  const r = await mutate(fx, [ADD, SUB], [WEAK, IDLE]);
  assert.deepEqual(r.out.mutants.map(m => [m.result, m.tried]), [['survived', [IDLE, WEAK]], ['survived', [IDLE, WEAK]]]);
  assert.deepEqual(r.out.sweep, { tests: 1, survivors: 2, found: 0 });
  assert.equal(runsOf(fx, 'idle'), 1, 'once for both survivors');
  assert.match(r.out.summary, /2 survived/);
});

// PickAll / edge
test('should run its own first run and say why when a saved head run is given', async t => {
  const fx = covRepo(t, { [PIN]: pin }), saved = join(fx.dir, 'head.json');
  const identity = { repo: fx.repo, head: 'HEAD', cmd: NODE_CMD, env: [`RUN_LOG=${fx.log}`], link: [], extraRo: [], timeout: 120, runner: DIRECT_RUNNER };
  writeFileSync(saved, JSON.stringify(headRunDoc(runIdentity(identity), [{ file: PIN, exit: 0, sec: 1 }])));
  const byCoverage = await mutate(fx, ADD, [PIN], { args: ['--baseline-from', saved] });
  assert.equal(byCoverage.out.baseline.reused, false);
  assert.match(byCoverage.out.baseline.reason, /coverage/);
  assert.equal(byCoverage.out.coverage.line, 1);
  const all = await mutate(fx, ADD, [PIN], { args: ['--baseline-from', saved, '--select', 'all'] });
  assert.deepEqual(all.out.baseline, { reused: true }, 'the old rule still uses it');
});

// PickAll / edge
test('should give a mutant run the short hang limit only when tests are picked by coverage', async t => {
  const fx = covRepo(t, { [PIN]: pin }), stub = stubRunner(fx);
  for (const [select, limit] of [['coverage', '30'], ['all', '120']]) { // a test of well under 4 s: 5 times that plus 10 s is below the least limit
    const from = mutantCalls(stub).length;
    await mutate(fx, ADD, [PIN], { args: ['--select', select], runner: stub.runner });
    assert.deepEqual(mutantCalls(stub).slice(from).map(timeoutOf), [limit], select);
  }
});

// PickAll / edge
test('should name the test files that gave no coverage when the first run holds none', async t => {
  const fx = covRepo(t, { [PIN]: pin }), noCover = 'env -u NODE_V8_COVERAGE ';
  const r = await mutate(fx, ADD, [PIN], { args: ['--cmd', noCover + NODE_CMD] });
  assert.deepEqual([r.out.noCoverage, r.out.coverage.none], [[PIN], 1]);
  assert.deepEqual(verdictsOf(r), [[ADD, 'killed', PIN]]);
});

// ---------------------------------------------------------------- every given test file
// AllGiven / happy
test('should kill a survivor when only a given test that no import links finds it', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [LOOSE]: loose("assert.equal(cli('add', 2, 1), 3);") });
  const r = await mutate(fx, [ADD, SUB], [WEAK, LOOSE]);
  assert.deepEqual(verdictsOf(r), [[ADD, 'killed', LOOSE], [SUB, 'survived', undefined]]);
  assert.deepEqual(r.out.mutants[1].tried, [LOOSE, WEAK]);
});

// AllGiven / fail
test('should not use a given test in the last check when it fails with no mutant', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [LOOSE]: loose("assert.fail('always');") });
  const r = await mutate(fx, ADD, [WEAK, LOOSE]);
  assert.deepEqual(r.out.mutants.map(m => [m.result, m.tried]), [['survived', [WEAK]]]);
  assert.deepEqual(r.out.tests, { run: [WEAK], notUsable: [LOOSE] });
});

// AllGiven / edge
test('should find the same mutants as the old rule when the only killer is not linked', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [LOOSE]: loose("assert.equal(cli('add', 2, 1), 3); assert.equal(cli('sub', 2, 1), 1);") });
  for (const select of ['all', 'coverage']) assert.deepEqual(verdictsOf(await mutate(fx, [ADD, SUB], [WEAK, LOOSE], { args: ['--select', select] })), [[ADD, 'killed', LOOSE], [SUB, 'killed', LOOSE]], select);
});

// ---------------------------------------------------------------- the old rule
// captured from mutate.mjs before the two flags existed
const GOLDEN = '{"backend":"stub","available":2,"mutants":[{"id":"X-7abc40d1","file":"src/calc.mjs","line":2,"op":"add-sub","before":"const r = a + b;","after":"const r = a - b;","result":"killed","by":"test/pin.test.mjs","exit":1,"run":"stub","quote":"ZT-MUTANT X-7abc40d1 src/calc.mjs:2 add-sub exit=1"},{"id":"X-126f23de","file":"src/calc.mjs","line":7,"op":"sub-add","before":"const r = a - b;","after":"const r = a + b;","result":"survived","exit":0,"run":"stub","quote":"ZT-MUTANT X-126f23de src/calc.mjs:7 sub-add exit=0"}],"tests":{"run":["test/pin.test.mjs","test/weak.test.mjs","test/idle.test.mjs"],"notUsable":[]},"score":{"total":2,"killed":1,"survived":1,"timeout":0,"inconclusive":0,"skipped":0,"unverifiable":0},"summary":"mutation: 2 of 2 mutants on changed lines: 1 killed, 1 survived\\nsurvived X-126f23de src/calc.mjs:7 sub-add: const r = a - b; -> const r = a + b; (run stub)"}\n';

// OldRule / happy
test('should print the bytes of before when the option or the flag says all', async t => {
  const fx = covRepo(t, { [PIN]: pin, [WEAK]: weak, [IDLE]: unrelated('idle') }), stub = stubRunner(fx);
  for (const how of [{ args: ['--select', 'all'] }, { flags: { [MODE]: 'all' } }, { flags: { [MODE]: 'all', [ROUNDS]: '4' } }]) {
    const from = stub.calls().length, r = await mutate(fx, [ADD, SUB], [PIN, WEAK, IDLE], { ...how, runner: stub.runner });
    assert.deepEqual([r.code, r.stderr, r.stdout], [0, '', GOLDEN], JSON.stringify(how));
    const calls = stub.calls().slice(from);
    assert.equal(calls.filter(a => a.at(-1).includes('ZT-MUTANT X-126f23de')).length, 3, 'a survivor ran against every test file');
    assert.ok(calls.every(a => a.filter(x => x === '--rw').length === 1 && !a.some(x => /COVER/.test(x)) && timeoutOf(a) === '120'), 'the runner calls of before');
  }
});

// OldRule / fail
test('should skip every mutant with the keys of before when all is chosen and the budget is 0', async t => {
  const fx = covRepo(t, { [PIN]: pin });
  const r = await mutate(fx, [ADD, SUB], [PIN], { args: ['--select', 'all', '--budget', '0'] });
  assert.deepEqual(Object.keys(r.out), OLD_KEYS);
  assert.deepEqual(r.out.mutants.map(m => Object.keys(m).join()), Array(2).fill('id,file,line,op,before,after,result'));
  assert.equal(r.out.score.skipped, 2);
});

// OldRule / edge
test('should have one round when all is chosen and more rounds are asked for', async t => {
  const fx = covRepo(t, { [PIN]: pin });
  const r = await mutate(fx, ADD, [PIN], { args: ['--select', 'all', '--rounds', '3'] });
  assert.deepEqual([r.code, Object.keys(r.out)], [0, OLD_KEYS]);
});

// ---------------------------------------------------------------- the time ends
/** holds back the timer of a budget of BUDGET seconds. expire(): the clock jumps past the end of the budget and the timer fires. */
const BUDGET = 100_000; // no other timer of a run is near it
function heldBudget(t) {
  const now = performance.now.bind(performance), real = globalThis.setTimeout;
  let ahead = 0, held = null, ended = 0;
  t.mock.method(performance, 'now', () => now() + ahead);
  t.mock.method(globalThis, 'setTimeout', (fn, ms, ...rest) => {
    if (!(ms > BUDGET * 500 && ms <= BUDGET * 1000)) return real(fn, ms, ...rest);
    held = fn;
    return { unref() {} };
  });
  return { ended: () => ended, expire() { const fn = held; held = null; if (!fn) return; ended++; ahead += BUDGET * 1000 + 1000; fn(); } };
}
/** a test file that the last check starts and that never ends with a mutant in the source */
const HANGS = unrelated('idle') + "if (!srcText.includes('const r = a + b;')) await new Promise(r => setInterval(r, 10_000));\n";
/** the run of a survivor whose last check hangs, with the budget ended again and again until the tool stops */
async function hangingSweep(t, more) {
  const fx = covRepo(t, { [WEAK]: weak, [IDLE]: HANGS }), budget = heldBudget(t);
  let done = false;
  const pending = mutate(fx, ADD, [WEAK, IDLE], { ...more, args: ['--budget', String(BUDGET), ...(more?.args ?? [])] }).finally(() => { done = true; });
  await waitFor(() => done || runsOf(fx, 'idle'), 'the last check');
  while (!done) { budget.expire(); await delay(20); }
  return { r: await pending, fx, ended: budget.ended() };
}

// NotDecided / fail
test('should report a survivor as skipped with the reason when the time ends in the last check', async t => {
  const { r } = await hangingSweep(t, { args: ['--rounds', '1'] });
  assert.equal(r.code, 0, r.stderr);
  assert.deepEqual(r.out.mutants.map(m => [m.result, m.reason, m.tried]), [['skipped', 'survived 1 of 2 test files, then the time ended', [WEAK]]]);
  assert.deepEqual([r.out.score.survived, r.out.score.skipped], [0, 1]);
  assert.match(r.out.summary, /0 survived, 1 skipped/);
});

// NotDecided / happy
test('should report a survivor as survived when each given test file ran against it in time', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [IDLE]: unrelated('idle') });
  const r = await mutate(fx, ADD, [WEAK, IDLE], { args: ['--budget', '600'] });
  assert.deepEqual(r.out.mutants.map(m => [m.result, 'reason' in m]), [['survived', false]]);
});

// NotDecided / edge
test('should skip every mutant and start none when the budget is 0', async t => {
  const fx = covRepo(t, { [WEAK]: weak });
  const r = await mutate(fx, [ADD, SUB], [WEAK], { args: ['--budget', '0'] });
  assert.deepEqual(r.out.mutants.map(m => m.result), ['skipped', 'skipped']);
  assert.deepEqual(r.out.rounds, { used: 1, max: 4 }, 'the first round brought nothing');
});

// Rounds / happy
test('should start one more round and stop there when that round brings nothing', async t => {
  const { r, fx } = await hangingSweep(t);
  assert.deepEqual(r.out.rounds, { used: 2, max: 4 });
  assert.deepEqual(r.out.mutants.map(m => m.result), ['skipped']);
  assert.equal(runsOf(fx, 'weak'), 1, 'the finished run does not repeat');
});

// Rounds / edge
test('should stop after one round when the flag allows only one', async t => {
  const { r, fx } = await hangingSweep(t, { flags: { [ROUNDS]: '1' } });
  assert.deepEqual(r.out.mutants.map(m => m.result), ['skipped']);
  assert.equal(runsOf(fx, 'idle'), 1);
});

// OldRule / edge
test('should stop at the end of the first budget when all is chosen and more rounds are asked for', async t => {
  const { r, ended } = await hangingSweep(t, { args: ['--select', 'all', '--rounds', '3'] });
  assert.deepEqual([ended, r.out.mutants.map(m => m.result)], [1, ['skipped']]);
});

// AllGiven / edge
test('should give each survivor a run in the ledger that a review can cite when no test ran the line', async t => {
  const fx = covRepo(t, { [IDLE]: unrelated('idle') }), run = createRunDir(`cite-${randomUUID()}`);
  t.after(() => rmSync(run, { recursive: true, force: true }));
  const r = await mutate(fx, [ADD, SUB], [IDLE], { flags: { ZT_RUN_DIR: run } });
  const ledger = new Map(readFileSync(join(run, 'exec.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)).map(e => [e.id, e]));
  assert.deepEqual(r.out.mutants.map(m => m.result), ['survived', 'survived']);
  for (const m of r.out.mutants) {
    assert.ok(ledger.get(m.run).out.includes(m.quote), m.quote);
    assert.ok(r.out.summary.includes(`(run ${m.run})`), r.out.summary);
  }
});

// ---------------------------------------------------------------- a signal
/** the command writes the pid of its runner ($PPID) into a file, then runs the test */
const pidCmd = file => `echo $PPID > ${file}.part; mv ${file}.part ${file}; ${NODE_CMD}`;
const HANG = 'await new Promise(r => setInterval(r, 10_000));';
/** starts mutate.mjs with a runner process of its own, waits for the run that `ready` sees, and sends SIGTERM to that runner */
async function stopRunner(t, body, ready, args = []) {
  const fx = covRepo(t, { [PIN]: importing('pin', body) }), pid = join(fx.dir, 'pid');
  const pending = mutate(fx, [ADD, SUB], [PIN], { args: ['--jobs', '1', '--cmd', pidCmd(pid), ...args], runner: ['--runner', DIRECT_RUNNER] });
  await waitFor(() => ready(fx), 'the run to stop');
  process.kill(Number(readFileSync(pid, 'utf8')), 'SIGTERM');
  return pending;
}
const inMutant = fx => runsOf(fx, 'pin') > 0;
const hangsWithMutant = `${WEAK_BODY}\nif (add(2, 1) !== 3) ${HANG}`;

// Stopped / happy
test('should say interrupted and exit with an error when a signal ends the runner of a mutant', async t => {
  for (const args of [[], ['--select', 'all']]) {
    const r = await stopRunner(t, hangsWithMutant, inMutant, args);
    assert.equal(r.code, 1, args.join(' '));
    assert.equal(r.out.interrupted, true);
    assert.deepEqual(r.out.mutants.map(m => m.result), ['skipped', 'skipped']);
  }
});

// Stopped / fail
test('should decide nothing when a signal ends the runner in the first run', async t => {
  const r = await stopRunner(t, HANG, fx => existsSync(fx.log));
  assert.equal(r.code, 1);
  assert.equal(r.out.interrupted, true);
  assert.deepEqual([r.out.score.killed, r.out.score.timeout, r.out.score.survived, r.out.score.skipped], [0, 0, 0, 2]);
});

// Stopped / edge
for (const [name, runner] of [['in this process', undefined], ['in a process of its own', ['--runner', DIRECT_RUNNER]]]) test(`should print the result as interrupted when the tool itself gets the signal and the runner is ${name}`, async t => {
  const fx = covRepo(t, { [PIN]: importing('pin', hangsWithMutant) });
  const p = spawn(process.execPath, [join(import.meta.dirname, 'mutate.mjs'), ...argvOf(fx, [ADD, SUB], [PIN], ['--jobs', '1'], runner)], { env: envWith(), stdio: ['ignore', 'pipe', 'inherit'] });
  let stdout = '';
  p.stdout.setEncoding('utf8').on('data', d => { stdout += d; });
  const ended = new Promise(done => p.on('close', (code, signal) => done({ code, signal })));
  await waitFor(() => inMutant(fx), 'the mutant');
  p.kill('SIGTERM');
  const end = await ended;
  assert.equal(end.code, 1, JSON.stringify(end));
  const out = JSON.parse(stdout);
  assert.equal(out.interrupted, true);
  assert.deepEqual(out.mutants.map(m => m.result), ['skipped', 'skipped']);
  assert.equal(runsOf(fx, 'pin'), 1, 'the second mutant never ran');
});
