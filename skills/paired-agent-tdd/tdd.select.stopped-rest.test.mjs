// ADR 0046 A6: a signal to tdd.mjs ends the whole command, not only the test run that is going: no other test starts, whatever step comes next and wherever the
// runner lives. Run: node --test tdd.select.stopped-rest.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { availableParallelism } from 'node:os';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { main } from './tdd.mjs';
import { CALC } from './fixtures/mutation.mjs';
import { argvOf, envOf, put } from './fixtures/test-fixture.mjs';
import { DIRECT_RUNNER, F_TEST, assertStopped, gatesOf, holdTest, pins, ready, splitFx, stopDuring } from './fixtures/select.mjs';

const lines = file => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean).length : 0);
const JOBS = Math.ceil(1.5 * availableParallelism()); // as the final gate starts mutant runs

describe('the work that is left when tdd.mjs is stopped', () => {
  // Stopped / fail
  it('should start no further mutant when final is stopped and the runner is a process of its own', async t => {
    const many = 4 * JOBS, body = Array.from({ length: many }, (_, i) => `  n = n + ${i + 1};`).join('\n'), src = `export function f() {\n  let n = 0;\n${body}\n  return n;\n}\n`;
    const fx = await ready(splitFx(t, [F_TEST]), { [F_TEST]: pins('f', many * (many + 1) / 2) }, src), log = join(fx.dir, 'mutants.log');
    // each mutant run says that it started and then holds, so only a worker that goes on after the signal can add a line
    put(fx.repo, { [F_TEST]: `// test_ac1_happy
import * as m from '../src/calc.mjs';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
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
