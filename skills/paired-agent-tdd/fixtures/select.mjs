// Shared fixture of the tdd.select.*.test.mjs files (ADR 0046): a source whose lines V8 coverage can tell apart, the mutant runs the stub runner logged, copies of
// zero-trust-review and of the mutation engine that write down what tdd.mjs gives them, and one test that holds until the test under way signals a process.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { waitFor } from '../../../lib/wait-for/wait-for.mjs';
import { HERE, TDD, argvOf, envOf, put, writeRunner } from './test-fixture.mjs';
import { CALC, TW_OFF, mfx } from './mutation.mjs';

export const DIRECT_RUNNER = join(HERE, 'direct-run.mjs');
export const MODE = 'PTDD_MUTATION_SELECT_MODE', ROUNDS = 'PTDD_MUTATION_ROUNDS_MAX';
export const IMPORTS = { [MODE]: 'imports' };

// ---------------------------------------------------------------- the source: one function on lines 1-3, one on 4-6, so a test that only imports the file runs no body
export const F_LINE = 2, G_LINE = 5;
export const SPLIT = 'export function f() {\n  return 2;\n}\nexport function g() {\n  return 3;\n}\n';
export const F_TEST = 'tests/f.test.mjs', G_TEST = 'tests/g.test.mjs', TEXT_TEST = 'tests/text.test.mjs';
const testOf = body => `// test_ac1_happy\nimport * as m from '../src/calc.mjs';\n${body}\n`;
/** runs fn and fails on another value */
export const pins = (fn, want) => testOf(`if (m.${fn}() !== ${want}) process.exit(1);`);
/** runs fn and checks nothing */
export const callsOnly = fn => testOf(`m.${fn}();`);
/** never runs f or g, but fails when a character of the source changed: coverage leaves it out, only the check of the survivors finds it */
export const readsText = src => testOf(`import { readFileSync } from 'node:fs';\nif (typeof m.f !== 'function' || readFileSync('src/calc.mjs', 'utf8') !== ${JSON.stringify(src)}) process.exit(1);`);

/** a fixture whose group a has these test files over src/calc.mjs */
export const splitFx = (t, tests, { env = {}, plan = {}, files = {} } = {}) => mfx(t, { files, env: { ...TW_OFF, ...env },
  plan: { ...plan, groups: [{ id: 'a', tests, src: [CALC], dod: ['AC1'], after: [] }] } });
/** plan, the tests, RED, the source: the state GREEN and FINAL start from */
export async function ready(fx, files, src = SPLIT) {
  await fx.planOk();
  put(fx.repo, files);
  const red = await fx.go('red', ['--group', 'a']);
  assert.match(red.out, /^RED a ok=true/, `${red.out}${red.err}`);
  put(fx.repo, { [CALC]: src });
  return fx;
}
/** the runs of ONE mutant against ONE test file that the stub runner logged: [{ test, id, line }] */
export function mutantRuns(fx) {
  let log = '';
  try { log = readFileSync(join(fx.stub, 'calls.log'), 'utf8'); } catch { /* no command ran */ }
  return log.split('\n').map(l => /\( node (\S+) \).*ZT-MUTANT (X-\w+) \S+:(\d+) /.exec(l)).filter(Boolean).map(([, test, id, line]) => ({ test, id, line: Number(line) }));
}
export const pairsOf = runs => [...new Set(runs.map(r => `${r.test}:${r.line}`))].sort();
export const jsonGate = (fx, name) => JSON.parse(readFileSync(join(fx.run, 'gates', name), 'utf8'));

// ---------------------------------------------------------------- what tdd.mjs gives to the tools it calls (ZT_DIR and MUTATION_DIR are read when tdd.mjs loads: fx.cli)
/** a copy of zero-trust-review whose scripts print a canned result: scripts = { 'mutate.mjs': { out, code } }; each call's argv goes to `<script>.argv`. -> { env, argv(script) } */
export function cannedZt(fx, scripts) {
  const zt = join(fx.dir, 'zt-canned');
  cpSync(join(HERE, '..', 'zero-trust-review'), zt, { recursive: true });
  for (const [name, { out, code = 0 }] of Object.entries(scripts)) {
    writeFileSync(join(zt, name), `import { writeFileSync } from 'node:fs';\nwriteFileSync(${JSON.stringify(join(zt, `${name}.argv`))}, JSON.stringify(process.argv.slice(2)));\nprocess.stdout.write(${JSON.stringify(`${JSON.stringify(out)}\n`)});\nprocess.exitCode = ${code};\n`);
  }
  return { env: { ZT_DIR: zt }, argv: name => JSON.parse(readFileSync(join(zt, `${name}.argv`), 'utf8')) };
}
export const optionOf = (argv, name) => { const i = argv.indexOf(name); return i < 0 ? undefined : argv[i + 1]; };
/** a copy of the mutation skill whose runMutation writes its options down, then does the real work; `result`: keys laid over the real result. -> { env, options() } */
export function engineSpy(fx, result = {}) {
  const dir = join(fx.dir, 'mutation-spy'), log = join(dir, 'options.json');
  cpSync(join(HERE, '..', 'mutation'), dir, { recursive: true });
  renameSync(join(dir, 'engine.mjs'), join(dir, 'engine.real.mjs'));
  writeFileSync(join(dir, 'engine.mjs'), `import { writeFileSync } from 'node:fs';\nimport { runMutation as real } from './engine.real.mjs';\nexport * from './engine.real.mjs';\nexport async function runMutation(o) {\n  writeFileSync(${JSON.stringify(log)}, JSON.stringify(o));\n  return { ...await real(o), ...${JSON.stringify(result)} };\n}\n`);
  return { env: { MUTATION_DIR: dir }, options: () => JSON.parse(readFileSync(log, 'utf8')) };
}

// ---------------------------------------------------------------- one test run that waits for a signal
/** a sh test: when armed, exactly one run (the claim is O_EXCL) says that it started and then stays until it is killed; every other run does `check` */
export const holdTest = check => `# test_ac1_happy\nif [ -f "$HOLD_DIR/armed" ] && ( set -C; : > "$HOLD_DIR/claim" ) 2>/dev/null; then\n  echo "\${RUNNER_PID:-0} $$" > "$HOLD_DIR/started.part"; mv "$HOLD_DIR/started.part" "$HOLD_DIR/started"\n  exec sleep 300\nfi\n${check}\n`;
/** the gate files, the head-run file and the caches, byte for byte. Not `*.head.prev.json`: green's own working copy of the head-run file, made before the tests start */
export const gatesOf = fx => { const dir = join(fx.run, 'gates'); return Object.fromEntries(readdirSync(dir).filter(f => !f.endsWith('.head.prev.json')).sort().map(f => [f, readFileSync(join(dir, f), 'utf8')])); };
/** a runner that is direct-run.mjs in a process of its own and tells the test its pid (exec keeps the pid) */
const pidRunner = fx => writeRunner(join(fx.dir, 'pid-runner'), `#!/bin/sh\nRUNNER_PID=$$; export RUNNER_PID\nexec "${process.execPath}" "${DIRECT_RUNNER}" "$@"\n`);

/**
 * Runs one command through the real CLI and stops it while a test runs: to 'tool' sends SIGTERM to tdd.mjs (the commands run in its process), to 'runner' sends it to
 * the process of the runner (PTDD_INPROCESS_RUNNER_ENABLED=false); 'tool, own runner' sends it to tdd.mjs while the runner is such a process. env: more of its environment.
 * closed: nobody reads its stderr any more when the signal comes. -> { code, signal, out, err }
 */
export async function stopDuring(t, fx, to, cmd, args = [], env = {}, { closed = false } = {}) {
  const hold = join(fx.dir, 'hold');
  mkdirSync(hold);
  writeFileSync(join(hold, 'armed'), '');
  const own = to !== 'tool', argv = argvOf({ ...fx, runner: own ? pidRunner(fx) : DIRECT_RUNNER }, cmd, args);
  const p = spawn(process.execPath, [TDD, ...argv], { stdio: ['ignore', 'pipe', 'pipe'], env: envOf(fx, { HOLD_DIR: hold, PTDD_INPROCESS_RUNNER_ENABLED: String(!own), ...env }) });
  let out = '', err = '', over = false;
  p.stdout.on('data', d => { out += d; });
  p.stderr.on('data', d => { err += d; });
  const ended = new Promise(done => p.on('close', (code, signal) => { over = true; done({ code, signal, out, err }); }));
  const started = join(hold, 'started');
  t.after(() => {
    p.kill('SIGKILL');
    if (existsSync(started)) { try { process.kill(Number(readFileSync(started, 'utf8').split(' ')[1]), 'SIGKILL'); } catch { /* it is gone, as it must be */ } }
  });
  const seen = await waitFor({ file: started, timeout: 60, every: 0.02, delay: ms => { assert.equal(over, false, `${cmd} ended before a test started: ${out}${err}`); return pause(ms); } });
  assert.equal(seen.ok, true, seen.why);
  if (closed) { const gone = new Promise(done => p.stderr.once('close', done)); p.stderr.destroy(); await gone; }
  if (to === 'runner') process.kill(Number(readFileSync(started, 'utf8').split(' ')[0]), 'SIGTERM'); else p.kill('SIGTERM');
  return ended;
}
/** the stop is said on stderr, is no success, and changed no gate file, head-run file or cache */
export function assertStopped(r, cmd, before, after) {
  assert.match(r.err, new RegExp(`stopped by a signal: run .*\\b${cmd}\\b.* again`), `code ${r.code}, signal ${r.signal}: ${r.out}${r.err}`);
  assert.notEqual(r.code, 0, r.out);
  assert.deepEqual(after, before);
}
