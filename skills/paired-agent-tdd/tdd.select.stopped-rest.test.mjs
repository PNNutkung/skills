// ADR 0046 A6: a signal to tdd.mjs ends the whole command, not only the test run that is going: no other test starts, whatever step comes next and wherever the
// runner lives. Run: node --test tdd.select.stopped-rest.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { availableParallelism, tmpdir } from 'node:os';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { main } from './tdd.mjs';
import { CALC } from './fixtures/mutation.mjs';
import { argvOf, envOf, put } from './fixtures/test-fixture.mjs';
import { DIRECT_RUNNER, F_TEST, assertStopped, gatesOf, holdTest, pins, ready, splitFx, stopDuring } from './fixtures/select.mjs';

const lines = file => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean).length : 0);
const JOBS = Math.ceil(1.5 * availableParallelism()); // as the final gate starts mutant runs

const KILL_ON = { PTDD_TEST_QUALITY_CHECK_ENABLED: 'true', PTDD_GATE_REUSE_ENABLED: 'true' };
/** ready for final, with a test that holds when it is armed and runs in the folder of the kill stage */
async function killHolds(t) {
  const fx = splitFx(t, [F_TEST], { env: KILL_ON, plan: { cover: ': > {out}' } });
  await fx.planOk();
  put(fx.repo, { [F_TEST]: `import { test } from 'node:test';
import assert from 'node:assert/strict'; import { existsSync, writeFileSync } from 'node:fs'; import * as m from '../src/calc.mjs';
if (process.cwd().includes('tq-kill-') && existsSync(process.env.HOLD_DIR + '/armed')) { writeFileSync(process.env.HOLD_DIR + '/started', '0 ' + process.pid); await new Promise(() => { setInterval(() => {}, 1000); }); }
// AC1 / happy
test('should give 2 when f runs', () => { assert.equal(m.f(), 2); });
` });
  const red = await fx.go('red', ['--group', 'a']);
  if (!red.out.startsWith('RED a ok=true')) throw new Error(red.out + red.err);
  put(fx.repo, { [CALC]: 'export function f() {\n  return 2;\n}\n' });
  return fx;
}
const gatesAndMutants = fx => { const { 'final.mutation.json': mutants, ...rest } = gatesOf(fx); return [rest, mutants]; };

describe('the work that is left when tdd.mjs is stopped', () => {
  // Stopped / fail
  it('should start no further mutant when final is stopped and the runner is a process of its own', async t => {
    const many = 4 * JOBS, body = Array.from({ length: many }, (_, i) => `  n = n + ${i + 1};`).join('\n'), src = `export function f() {\n  let n = 0;\n${body}\n  return n;\n}\n`;
    const fx = await ready(splitFx(t, [F_TEST]), { [F_TEST]: pins('f', many * (many + 1) / 2) }, src), log = join(fx.dir, 'mutants.log');
    // each mutant run says that it started and then holds, so only a worker that goes on after the signal can add a line
    put(fx.repo, { [F_TEST]: `// test_ac1_happy
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'; import * as m from '../src/calc.mjs';
if (readFileSync('${CALC}', 'utf8') !== ${JSON.stringify(src)}) {
  appendFileSync(${JSON.stringify(log)}, 'x\\n');
  writeFileSync(\`\${process.env.HOLD_DIR}/started\`, \`\${process.env.RUNNER_PID} \${process.pid}\`);
  setInterval(() => {}, 1000);
} else if (m.f() !== ${many * (many + 1) / 2}) process.exit(1);
` });
    const before = gatesOf(fx), r = await stopDuring(t, fx, 'tool, own runner', 'final');
    assertStopped(r, 'final', before, gatesOf(fx));
    assert.ok(lines(log) >= 1 && lines(log) <= JOBS, `${lines(log)} mutant runs started, at most ${JOBS} at once`);
  });

  // Stopped / fail
  it('should not start the mutation probe when green runs one probe after the other and the first one is stopped', async t => {
    const file = 'tests/test_alpha.sh', fx = splitFx(t, [file], { plan: { cmd: 'sh {file}' } }), log = join(fx.dir, 'starts.log');
    await fx.planOk();
    put(fx.repo, { [file]: `echo x >> '${log}'\n${holdTest('grep -q "return 2" src/calc.mjs')}` });
    assert.match((await fx.go('red', ['--group', 'a'])).out, /^RED a ok=true/);
    put(fx.repo, { [CALC]: 'export function f() {\n  return 2;\n}\n' });
    const before = gatesOf(fx), had = lines(log), r = await stopDuring(t, fx, 'tool, own runner', 'green', ['--group', 'a'], { ZT_TEST_PROCESS_MAX: '1' });
    assertStopped(r, 'green', before, gatesOf(fx));
    assert.equal(lines(log) - had, 1, 'only the run that was stopped had started');
  });

  // Stopped / edge
  it('should end in order when nobody reads stderr at the time of the signal', async t => {
    const file = 'tests/test_alpha.sh', fx = splitFx(t, [file], { plan: { cmd: 'sh {file}' } }), log = join(fx.dir, 'starts.log');
    await fx.planOk();
    put(fx.repo, { [file]: `echo x >> '${log}'\n${holdTest('grep -q "return 2" src/calc.mjs')}` });
    await fx.go('red', ['--group', 'a']);
    put(fx.repo, { [CALC]: 'export function f() {\n  return 2;\n}\n' });
    const before = gatesOf(fx), had = lines(log), r = await stopDuring(t, fx, 'tool, own runner', 'green', ['--group', 'a'], { ZT_TEST_PROCESS_MAX: '1' }, { closed: true });
    assert.deepEqual([r.code, r.signal, r.out], [1, null, '']);
    assert.deepEqual(readdirSync(JSON.parse(readFileSync(join(fx.run, 'plan.json'), 'utf8')).scratch), [], 'it ended in order: the trees of the stopped run are gone');
    assert.equal(lines(log) - had, 1, 'only the run that was stopped had started');
    assert.deepEqual(gatesOf(fx), before);
  });

  // Stopped / fail
  it('should end the test-quality run too when the runner of a test is stopped', { timeout: 60000 }, async t => {
    const fx = splitFx(t, [F_TEST], { env: { PTDD_TEST_QUALITY_CHECK_ENABLED: 'true' }, plan: { cover: ': > {out}' } }), blank = join(fx.dir, 'hold', 'blank');
    await fx.planOk();
    // the run with the stubbed source holds; when armed, the first other run holds too and says so once both are up
    put(fx.repo, { [F_TEST]: `import { test } from 'node:test';
import assert from 'node:assert/strict'; import { existsSync, writeFileSync } from 'node:fs';
const hold = process.env.HOLD_DIR;
if (process.env.TQ_STUB_ROOT) { writeFileSync(${JSON.stringify(blank)}, ''); await new Promise(() => { setInterval(() => {}, 1000); }); }
if (hold && existsSync(hold + '/armed')) {
  let first = true;
  try { writeFileSync(hold + '/claim', '', { flag: 'wx' }); } catch { first = false; }
  if (first) { while (!existsSync(${JSON.stringify(blank)})) await new Promise(r => setImmediate(r)); writeFileSync(hold + '/started', process.env.RUNNER_PID + ' ' + process.pid); await new Promise(() => { setInterval(() => {}, 1000); }); }
}
const m = await import('../src/calc.mjs');
// AC1 / happy
test('should give 2 when f runs', () => { assert.equal(m.f(), 2); });
` });
    assert.match((await fx.go('red', ['--group', 'a'])).out, /^RED a ok=true/);
    put(fx.repo, { [CALC]: 'export function f() {\n  return 2;\n}\n' });
    const before = gatesOf(fx), r = await stopDuring(t, fx, 'runner', 'green', ['--group', 'a'], { PTDD_TEST_QUALITY_CHECK_ENABLED: 'true' });
    assertStopped(r, 'green', before, gatesOf(fx));
    assert.equal(existsSync(blank), true, 'the test-quality run was going');
    assert.deepEqual(readdirSync(JSON.parse(readFileSync(join(fx.run, 'plan.json'), 'utf8')).scratch), [], 'it ended before tdd.mjs did');
  });

  // Stopped / fail
  it('should keep the final gate and its cache of before when the kill stage is stopped', { timeout: 60000 }, async t => {
    const fx = await killHolds(t), [before] = gatesAndMutants(fx);
    const r = await stopDuring(t, fx, 'tool, own runner', 'final', [], KILL_ON), [after, mutants] = gatesAndMutants(fx);
    assertStopped(r, 'final', before, after);
    assert.equal(JSON.parse(mutants).mutants.every(m => m.result === 'killed'), true, 'the mutation run had ended, so its mutants are kept');
  });

  // Stopped / fail
  it('should write no final gate when the kill stage is stopped and the process itself goes on', { timeout: 60000 }, async t => {
    const fx = await killHolds(t), [before] = gatesAndMutants(fx), hold = join(fx.dir, 'hold'), stop = new AbortController();
    mkdirSync(hold);
    writeFileSync(join(hold, 'armed'), '');
    const run = main(argvOf({ ...fx, runner: DIRECT_RUNNER }, 'final', []), { env: envOf(fx, { ...KILL_ON, HOLD_DIR: hold }), stop: stop.signal });
    while (!existsSync(join(hold, 'started'))) await new Promise(done => setImmediate(done));
    stop.abort('SIGTERM');
    const r = await run;
    assert.equal(r.code, 1, r.stdout);
    assert.match(r.stderr, /stopped by a signal: run final again/);
    assert.deepEqual(gatesAndMutants(fx)[0], before);
  });

  // Stopped / edge
  it('should start no test-quality command when the signal came before the first one', async t => {
    const dir = mkdtempSync(join(tmpdir(), 'stopped-')), log = join(dir, 'cover.log');
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const fx = splitFx(t, [F_TEST], { env: { PTDD_TEST_QUALITY_CHECK_ENABLED: 'true' }, plan: { cover: `echo x >> '${log}'; : > {out}` } });
    await ready(fx, { [F_TEST]: pins('f', 2) }, 'export function f() {\n  return 2;\n}\n');
    const r = await main(argvOf({ ...fx, runner: DIRECT_RUNNER }, 'green', ['--group', 'a']), { env: envOf(fx, fx.env), stop: AbortSignal.abort('SIGTERM') });
    assert.match(r.stderr, /stopped by a signal/);
    assert.equal(lines(log), 0);
  });

  // Stopped / edge
  it('should run no test when the signal came before the first one', async t => {
    const fx = await ready(splitFx(t, [F_TEST]), { [F_TEST]: pins('f', 2) }, 'export function f() {\n  return 2;\n}\n'), before = gatesOf(fx);
    for (const [cmd, args] of [['red', ['--group', 'a']], ['green', ['--group', 'a']], ['final', []]]) {
      const ledger = join(fx.run, 'exec.jsonl'), had = lines(ledger);
      const r = await main(argvOf({ ...fx, runner: DIRECT_RUNNER }, cmd, args), { env: envOf(fx, fx.env), stop: AbortSignal.abort('SIGTERM') });
      assertStopped({ code: r.code, out: r.stdout, err: r.stderr }, cmd, before, gatesOf(fx));
      assert.equal(lines(ledger), had, cmd);
    }
  });
});
