// Integration (ADR 0052): the meter of one command, and the profile line that the verify command writes against the code of main.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { meter } from './meter.mjs';
import { goodPlan, greet, makeRepo } from './fixtures/realrun.mjs';

const ENV = { VERIFY_CASES_CHECK_ENABLED: 'false' };
const at = { cwd: tmpdir(), env: { PATH: process.env.PATH }, timeoutSec: 30 };
const SPIN = 'node -e "while (process.cpuUsage().user < 4e5);"';
const HOLD = 'node -e "const b = Buffer.alloc(150 * 1024 * 1024, 1); setTimeout(() => b.length, 400);"';
const IDLE = 'node -e "setTimeout(() => {}, 400);"';

describe('meter', { concurrency: true }, () => {
  // Measure / happy
  test('should report far more CPU time when the command spins than when it waits', async () => {
    const [busy, idle] = await Promise.all([meter(SPIN, at), meter(IDLE, at)]);
    assert.equal(busy.code, 0);
    assert.equal(idle.code, 0);
    assert.ok(busy.cpuMs >= 300, `busy ${busy.cpuMs}`);
    assert.ok(busy.cpuMs > idle.cpuMs + 150, `busy ${busy.cpuMs}, idle ${idle.cpuMs}`);
  });

  // Measure / edge
  test('should report a peak above 150 MB when the command holds 150 MB', async () => {
    const [big, idle] = await Promise.all([meter(HOLD, at), meter(IDLE, at)]);
    assert.ok(big.peakMb >= 150, `big ${big.peakMb}`);
    assert.ok(idle.peakMb > 0 && idle.peakMb < 120, `idle ${idle.peakMb}`);
  });

  // Measure / edge
  test('should report the memory of Node and not of the shell when the command is shorter than 50 ms', async () => {
    const seen = []; // on a busy machine one run can end between two readings
    while (seen.length < 20 && !(seen.at(-1) > 15)) seen.push((await meter('node -e 0', at)).peakMb);
    assert.ok(seen.at(-1) > 15, `${seen} MB`);
  });

  // Measure / fail
  test('should report no CPU time and the timeout when the command runs too long', async () => {
    const r = await meter('echo started; sleep 20', { ...at, timeoutSec: 0.5 });
    assert.equal(r.timedOut, true);
    assert.equal(r.cpuMs, undefined);
    assert.equal(r.output, 'started\n');
  });
});

const spin = ms => `function crunch() { const end = Date.now() + ${ms}; while (Date.now() < end); }\ncrunch();\nconsole.log('work done');\n`;
const SLOW = { files: { 'work.mjs': spin(0) }, branch: { 'work.mjs': spin(600) } };
// 3 or 4 runs a side with one slow outlier still prove a gap of 600 ms
const PROVEN = { env: { ...ENV, VERIFY_PERF_P_MAX: '0.2' } };
const work = (more = {}) => greet('AC1', { run: 'node work.mjs', expect: 'work done', ...more });
const SIDES = String.raw`cpu \d+ ms -> \d+ ms; memory \d+ MB -> \d+ MB; \d+ \+ \d+ runs`;
const BOTH = new RegExp(String.raw`^profile: time \d+ ms -> \d+ ms \((no measurable difference|faster|slower(, but within the limit)?)\); ${SIDES}$`, 'm');
const ALONE_LINE = /^profile: time \d+ ms; cpu \d+ ms; memory \d+ MB; \d+ runs$/m;

async function profiled(t, entry, opts = {}) {
  const fx = makeRepo(t, { env: ENV, ...opts });
  const r = await fx.verify(goodPlan([entry]));
  return { fx, r };
}

describe('profile', { concurrency: true }, () => {
  // Measure / happy
  test('should pass and show both sides when the command is as fast as on main', async t => {
    const { fx, r } = await profiled(t, greet(), { env: { ...ENV, VERIFY_PERF_P_MAX: '' } });
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.section('AC1'), BOTH);
    assert.match(fx.section('AC1'), /; 4 \+ 4 runs$/m);
    assert.doesNotMatch(fx.section('AC1'), /^(before|slow functions|slower accepted):/m);
  });

  // Function / happy
  test('should fail the item and name the slow function when the branch made it slower', async t => {
    const { fx, r } = await profiled(t, work(), { ...SLOW, ...PROVEN });
    assert.equal(r.code, 1);
    assert.equal(r.out.failed[0].id, 'AC1');
    const [, before, after] = /slower: (\d+) ms before, (\d+) ms now/.exec(r.out.failed[0].why.join('; '));
    assert.ok(Number(after) - Number(before) > 400, `${before} -> ${after}`);
    assert.match(fx.section('AC1'), /^result: fail$/m);
    assert.match(fx.section('AC1'), /^slow functions: before .+; after crunch \d+ ms/m);
  });

  // Slower / edge
  test('should pass when the command was slower only while the first round ran', async t => {
    // the run of the item, the warm-up and 4 timed runs are slow; then the machine is free again
    const busy = `import { existsSync, readFileSync, writeFileSync } from 'node:fs';\nconst f = '.git/runs', n = existsSync(f) ? Number(readFileSync(f, 'utf8')) : 0;\nwriteFileSync(f, String(n + 1));\nif (n < 6) { const end = Date.now() + 600; while (Date.now() < end); }\nconsole.log('work done');\n`;
    const { fx, r } = await profiled(t, work(), { files: SLOW.files, branch: { 'work.mjs': busy }, env: { ...ENV, VERIFY_PERF_P_MAX: '' } });
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.equal(readFileSync(join(fx.repo, '.git', 'runs'), 'utf8'), '10');
  });

  // Slower / fail
  test('should say how many runs failed when the command fails only in the second round', async t => {
    // slow in the first round, so that there is a second one; its first run on this code is the 7th
    const late = `import { existsSync, readFileSync, writeFileSync } from 'node:fs';\nconst f = '.git/runs', n = existsSync(f) ? Number(readFileSync(f, 'utf8')) : 0;\nwriteFileSync(f, String(n + 1));\nif (n === 6) { console.error('Error: no more room'); process.exit(3); }\nif (n < 6) { const end = Date.now() + 600; while (Date.now() < end); }\nconsole.log('work done');\n`;
    const { r } = await profiled(t, work(), { files: SLOW.files, branch: { 'work.mjs': late }, env: { ...ENV, VERIFY_PERF_P_MAX: '' } });
    assert.match(r.out.failed[0].why.join('; '), /the command fails when it runs again: Error: no more room \(1 of 9 runs\)/);
  });

  // Accept / happy
  test('should pass and say that it was accepted when the user accepted the slower time', async t => {
    // a profile that was cut off must not stop the check
    const cut = "import { writeFileSync } from 'node:fs';\nconst dir = /--cpu-prof-dir=(\"[^\"]*\")/.exec(process.env.NODE_OPTIONS ?? '');\nif (dir) writeFileSync(JSON.parse(dir[1]) + '/cut.cpuprofile', '{');\n";
    const fx = makeRepo(t, { ...SLOW, files: { ...SLOW.files, 'cut.mjs': cut }, ...PROVEN });
    await fx.open();
    fx.answers('A7: the slower time is fine\n');
    fx.putPlan(goodPlan([work({ run: 'node cut.mjs && node work.mjs', accept: { slower: 'A7' } })]));
    const r = await fx.run();
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.section('AC1'), /^slower accepted: A7$/m);
    assert.match(fx.section('AC1'), /^slow functions: before .+; after crunch \d+ ms/m);
    assert.match(fx.section('AC1'), /^result: pass$/m);
  });

  // Accept / fail
  test('should refuse the plan when the accepted answer id is not in the answers', async t => {
    const fx = makeRepo(t, { env: ENV });
    await fx.open();
    const r = await fx.plan(goodPlan([greet('AC1', { accept: { slower: 'A7' } })]));
    assert.deepEqual(r.out.errors, ['AC1: accept.slower A7 is not in answers.md']);
  });

  // Function / edge
  test('should say that no function can be named when the slower command is not Node', async t => {
    const { fx, r } = await profiled(t, work({ run: 'sh work.sh' }), { files: { 'work.sh': 'echo work done\n' }, branch: { 'work.sh': 'sleep 0.6; echo work done\n' }, ...PROVEN });
    assert.match(r.out.failed[0].why.join('; '), /slower: \d+ ms before, \d+ ms now/);
    assert.match(fx.section('AC1'), /slow functions: none can be named: only a Node command writes them/);
  });

  // Once / happy
  test('should run the command one time and show the reason when the profile says once', async t => {
    const entry = greet('AC1', { run: 'echo x >> "$HOME/sent"; node tool.mjs greet', profile: { once: 'it sends a real mail' } });
    const { fx, r } = await profiled(t, entry);
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.section('AC1'), /^profile: ran once: it sends a real mail$/m);
    assert.equal(readFileSync(join(fx.base, 'sent'), 'utf8'), 'x\n');
  });

  // Measure / edge
  test('should measure the command alone and say why when the old code cannot run it', async t => {
    const entry = work({ run: 'test -f work.mjs || { echo "no work.mjs here"; exit 1; }; node work.mjs' });
    const { fx, r } = await profiled(t, entry, { branch: { 'work.mjs': spin(0) } });
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.section('AC1'), ALONE_LINE);
    assert.match(fx.section('AC1'), /^before: none \(no work\.mjs here\)$/m);
  });

  // Measure / edge
  test('should name the error and not the place in Node when the old code has no such file', async t => {
    const { fx } = await profiled(t, work(), { branch: { 'work.mjs': spin(0) } });
    assert.match(fx.section('AC1'), /^before: none \(Error: Cannot find module .*work\.mjs'\)$/m);
  });

  // Measure / edge
  test('should say that the message differs when the old code fails in another way than the check wants', async t => {
    const say = text => `console.log(${JSON.stringify(text)});\nprocess.exitCode = 1;\n`;
    const entry = work({ exit: 1, expect: 'choose a folder', next: 'choose a folder' });
    const { fx } = await profiled(t, entry, { files: { 'work.mjs': say('cannot write') }, branch: { 'work.mjs': say('cannot write: choose a folder') } });
    assert.match(fx.section('AC1'), /^before: none \(output does not contain "choose a folder"\)$/m);
  });

  // Measure / edge
  test('should compare with the before command when the old code has another form', async t => {
    const entry = work({ profile: { before: 'node old.mjs' } });
    const { fx, r } = await profiled(t, entry, { files: { 'old.mjs': spin(0) }, branch: { 'work.mjs': spin(0), 'old.mjs': 'process.exit(1);\n' } }); // the old form works only in the old tree
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.section('AC1'), BOTH);
    assert.doesNotMatch(fx.section('AC1'), /^before:/m);
  });

  // Measure / edge
  test('should run prepare in the old tree first when the profile names it', async t => {
    const needs = "import { readFileSync } from 'node:fs';\nconsole.log(readFileSync('seed.txt', 'utf8').trim());\n";
    const entry = work({ run: 'node needs.mjs', expect: 'seeded', profile: { prepare: 'echo seeded > seed.txt' } });
    const { fx, r } = await profiled(t, entry, { files: { 'needs.mjs': needs }, branch: { 'seed.txt': 'seeded\n' } });
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.section('AC1'), BOTH);
    assert.doesNotMatch(fx.section('AC1'), /^before:/m);
  });
});
