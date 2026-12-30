// Integration (ADR 0052): the order and the counts of the runs, the signals, the time limit of a service, and what a flag that is off leaves out.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { goodPlan, greet, makeRepo } from './fixtures/realrun.mjs';
import { withService } from './users.mjs';

const QUICK = { VERIFY_PROFILE_ENABLED: 'false', VERIFY_CASES_CHECK_ENABLED: 'false' };
const OLD = { ...QUICK, VERIFY_REAL_RUN_ENABLED: 'false' };
const FOREVER = 'exec tail -f /dev/null';
const remote = (more = {}) => ({ id: 'AC2', env: 'mac', remote: true, approved: 'A1', run: 'tool save', exit: 0, expect: 'saved', ...more });
const twoPlaces = (t, env) => makeRepo(t, { items: ['AC1', 'AC2'], booked: '[cloud] this container; [mac] one real run', env });
const record = (fx, text, exit = '0') => {
  const file = join(fx.base, 'out.txt');
  writeFileSync(file, text);
  return fx.cli(['record', '--id', 'AC2', '--exit', exit, '--file', file, '--from', 'the mac of the user']);
};

// Service / edge
// allow: Blank Service
test('should end with 128 and the number of the signal when verify gets SIGHUP, SIGINT or SIGTERM', () => {
  const runner = JSON.stringify(new URL('./runner.mjs', import.meta.url).href);
  for (const [signal, code] of [['SIGHUP', 129], ['SIGINT', 130], ['SIGTERM', 143]]) {
    const text = `import { stopWithGroups } from ${runner};\nstopWithGroups();\nsetInterval(() => {}, 1000);\nprocess.kill(process.pid, '${signal}');`;
    assert.equal(spawnSync(process.execPath, ['--input-type=module', '-e', text], { timeout: 20000 }).status, code, signal);
  }
});

// Service / fail
test('should ask again at the limit and stop after it when the service does not get ready', async t => {
  const fx = makeRepo(t), times = [0, 1000, 1001, 5000];
  t.mock.method(Date, 'now', () => (times.length > 1 ? times.shift() : times[0]));
  const service = { run: FOREVER, ready: 'echo x >> "$HOME/asked"; exit 1' };
  await assert.rejects(withService(service, { cwd: fx.repo, env: fx.env, readySec: 1 }, () => 'ran'), /^Error: the service was not ready in 1 s: /);
  assert.equal(readFileSync(join(fx.base, 'asked'), 'utf8'), 'x\nx\nx\n'); // before the start, at 1000 ms and at 1001 ms
});

describe('the order and the counts of the runs', { concurrency: true }, () => {
  // Service / edge
  test('should run the items one after the other when each has a server', async t => {
    const fx = makeRepo(t, { items: ['AC1', 'AC2'], env: QUICK });
    const item = id => greet(id, {
      run: `echo in >> "$HOME/order"; for i in 1 2 3 4 5; do node tool.mjs greet; done; echo out >> "$HOME/order"`,
      service: { run: `echo $$ > "$HOME/${id}"; ${FOREVER}`, ready: `test -s "$HOME/${id}"` },
    });
    const r = await fx.verify(goodPlan([item('AC1'), item('AC2')]));
    assert.deepEqual(r.out.passed, ['AC1', 'AC2'], JSON.stringify(r.out));
    assert.equal(readFileSync(join(fx.base, 'order'), 'utf8'), 'in\nout\nin\nout\n');
  });

  // RealCases / edge
  test('should count a case for each item when items share one run', async t => {
    const pick = "const n = process.argv.length;\nconsole.log(n > 2 ? 'many' : 'few');\n";
    const fx = makeRepo(t, { items: ['AC1', 'AC2', 'AC3'], branch: { 'pick.mjs': pick }, env: { VERIFY_PROFILE_ENABLED: 'false' } });
    const r = await fx.verify(goodPlan(['AC1', 'AC2', 'AC3'].map(id => greet(id, { run: 'node pick.mjs a', expect: 'many' }))));
    assert.deepEqual(r.out.shared, [{ run: 'node pick.mjs a', ids: ['AC1', 'AC2', 'AC3'] }]);
    assert.match(fx.section('Cases:'), /"n > 2" true: AC1, AC2, AC3$/m);
  });

  // Off / fail
  test('should fail an item when its server does not start and the real run flag is false', async t => {
    const fx = makeRepo(t, { env: OLD });
    const r = await fx.verify({ items: [greet('AC1', { service: { run: 'echo no port; exit 1', ready: 'false' } })] });
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.failed.map(f => [f.id, f.why]), [['AC1', ['the service ended before it was ready: no port']]]);
  });
});

describe('the flags of the bug tests', { concurrency: true }, () => {
  // BugFlag / edge
  test('should exit 1 and keep no failure when the real run and bug flags are false', async t => {
    const fx = twoPlaces(t, { ...OLD, VERIFY_BUG_TESTS_ENABLED: 'false' });
    await fx.open();
    fx.answers('A1: yes, on my mac\n');
    fx.putPlan({ items: [greet(), remote()] });
    assert.equal((await record(fx, 'nothing\n')).code, 1);
    assert.equal(existsSync(join(fx.run_dir, 'history.json')), false);
    assert.equal((await fx.find('T1', '--none')).code, 1);
  });

  // BugTests / edge
  test('should name the earlier failure only in the section of a pass when another machine failed twice', async t => {
    const fx = twoPlaces(t, QUICK);
    await fx.open();
    fx.answers('A1: yes, on my mac\n');
    fx.putPlan(goodPlan([greet(), remote()]));
    for (const text of ['nothing\n', 'nothing again\n']) assert.equal((await record(fx, text)).code, 1);
    assert.doesNotMatch(fx.section('AC2'), /^failed-before:/m);
    assert.equal((await record(fx, 'saved\n')).code, 0);
    assert.match(fx.section('AC2'), /^failed-before: \w{40} /m);
  });
});
