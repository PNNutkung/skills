// Fixture of the ADR 0042 tests of the mutation gate: a run at the step review whose branch changes three lines of src/calc.mjs (five mutants). Not a test file.
// The sources and the logging test files are those of the mutation skill's own coverage tests.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CALC3, CLI3, SRC, importing, logged } from '../../mutation/fixtures/coverage.mjs';
import { CLI, PR, TEST_CMD, mrepo, reviewHead, toReview } from './mutation.mjs';
import { main } from '../workflow.mjs';

export { ADD, AREA, SRC, SUB, WEAK_BODY, importing, logSize, logged, mutantRuns, realTemp, unrelated } from '../../mutation/fixtures/coverage.mjs';
export { TEST_CMD, mutationJson } from './mutation.mjs';
export const WEAK = 'test/weak.test.mjs', IDLE = 'test/idle.test.mjs', STRONG = 'test/strong.test.mjs';
/** kills all five mutants */
export const STRONG_TEST = importing('strong', 'assert.equal(add(2, 1), 3);\nassert.equal(sub(2, 1), 1);\nassert.equal(area(3, 2), 7);');
// the same file before the change: only the three lines with an operator differ
const BEFORE = CALC3.replaceAll('  const r = ', '  let r = ');
const noGh = () => { throw new Error('no gh'); };
const HERE = dirname(fileURLToPath(import.meta.url));

/** a run at review. files: the tests the branch adds; base: more files of main. fx.next(argv, env) and fx.status() run main() in this process; fx.start(...args) starts the CLI */
export async function gateRun(t, files, { base = {}, source = { [SRC]: CALC3 }, before = { [SRC]: BEFORE } } = {}) {
  const fx = mrepo({ base: { 'README.md': 'x\n', 'src/cli.mjs': CLI3, ...before, ...base }, branch: { ...source, ...files } });
  t.after(fx.done);
  const tmp = join(fx.dir, 'tmp');
  mkdirSync(tmp);
  fx.log = join(fx.dir, 'runs.log');
  // the test-quality check has its own tests; these fixture tests are weak on purpose
  fx.env = { ...fx.env, RUN_LOG: fx.log, WORKFLOW_TEST_QUALITY_CHECK_ENABLED: 'false' };
  fx.call = (argv, env = {}) => main(argv, { env: { ...fx.env, ...env }, cwd: fx.repo, gh: noGh, dodMjs: '/none' });
  fx.run = (await fx.call(['open', '--slug', 'demo'])).out.run;
  toReview(fx);
  const nextArgs = ['next', '--pr', PR, '--pr-body', fx.body, '--test-cmd', TEST_CMD];
  fx.next = (more = [], env) => (reviewHead(fx), fx.call([...nextArgs, ...more], env));
  fx.status = async env => (await fx.call(['status'], env)).out;
  fx.state = () => JSON.parse(readFileSync(join(fx.run, 'state.json'), 'utf8'));
  fx.setState = more => writeFileSync(join(fx.run, 'state.json'), JSON.stringify({ ...fx.state(), ...more }, null, 2));
  fx.gateFiles = () => readdirSync(fx.run).filter(f => /^mutation\.(partial|lock)/.test(f));
  // -> { p, ended: Promise<{ code, signal, out }> }
  fx.start = (args = nextArgs) => {
    const p = spawn(process.execPath, [CLI, ...args], { cwd: fx.repo, env: { ...fx.env, TMPDIR: tmp }, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '', stderr = '';
    p.stdout.setEncoding('utf8').on('data', d => { stdout += d; });
    p.stderr.setEncoding('utf8').on('data', d => { stderr += d; });
    const ended = new Promise(done => { p.on('close', (code, signal) => done({ code, signal, stderr, out: stdout ? JSON.parse(stdout) : null })); });
    return { p, ended };
  };
  return fx;
}
/** the lines `mutation: ...` of the notes */
export const mutationNotes = r => (r.out.notes ?? []).filter(n => n.startsWith('mutation:'));

/** a weak test that waits, against a mutant of the area line, until the file `release` exists (at most 20 s) */
export const holding = release => logged('weak', `import { add, area, sub } from '../src/calc.mjs';
import { existsSync } from 'node:fs';
add(1, 1); sub(1, 1); area(1, 1);
const until = Date.now() + 20000;
while (!srcText.includes('a * b + 1;') && !existsSync(${JSON.stringify(release)}) && Date.now() < until) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);`);

/** a weak test that waits against every mutant (at most 20 s) */
export const holdingAll = logged('weak', `import { add, area, sub } from '../src/calc.mjs';
add(1, 1); sub(1, 1); area(1, 1);
if (srcText !== ${JSON.stringify(CALC3)}) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20000);`);

/** a copy of the mutation skill by re-export whose runMutation first writes its options to `out`: for MUTATION_DIR */
export function spyEngine(dir, out) {
  const real = join(HERE, '..', '..', 'mutation'), spy = join(dir, 'spy');
  mkdirSync(spy);
  for (const f of readdirSync(real).filter(n => n.endsWith('.mjs') && !n.endsWith('.test.mjs'))) writeFileSync(join(spy, basename(f)), `export * from ${JSON.stringify(pathToFileURL(join(real, f)).href)};\n`);
  writeFileSync(join(spy, 'engine.mjs'), `import { writeFileSync } from 'node:fs';
import * as real from ${JSON.stringify(pathToFileURL(join(real, 'engine.mjs')).href)};
export * from ${JSON.stringify(pathToFileURL(join(real, 'engine.mjs')).href)};
export function runMutation(o) {
  writeFileSync(${JSON.stringify(out)}, JSON.stringify({ jobs: o.jobs, select: o.select, hangLimit: o.hangLimit ?? 'fixed' }));
  return real.runMutation(o);
}
`);
  return realpathSync(spy);
}
