// Test fixtures for the coverage choice of the mutation engine (ADR 0042). Not a test file itself.
// A small repo whose src/calc.mjs has three functions on lines of their own, and test files that write one log line per start: the test and the source text it saw.
// A log line with the text of HEAD is a run of the first run; any other line is a run against a mutant (or, in the sweep, against several at once).
import { readFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runDirect } from '../../paired-agent-tdd/direct-run.mjs';
export { runDirect };
import { DIRECT_RUNNER, NODE_CMD, commit, git } from './repo.mjs';

export const SRC = 'src/calc.mjs';
/** ADD: one mutant (a - b); SUB: one mutant (a + b); AREA: three mutants on one line */
export const ADD = 2, SUB = 7, AREA = 12;
export const CALC3 = `export function add(a, b) {
  const r = a + b;
  return r;
}

export function sub(a, b) {
  const r = a - b;
  return r;
}

export function area(a, b) {
  const r = a * b + 1;
  return r;
}
`;
export const CLI3 = `import { add, area, sub } from './calc.mjs';
const [op, a, b] = process.argv.slice(2);
process.stdout.write(String({ add, area, sub }[op](Number(a), Number(b))));
`;
/** a new temp folder with its real path, removed after the test */
export function realTemp(t, prefix = 'mutcov-') {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

// the source name is computed, so this line alone links the test to nothing under the import rule
const logLine = (name, src) => `import { appendFileSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const srcText = readFileSync(new URL(['..', ...${JSON.stringify(src.split('.'))}.join('.').split('/')].join('/'), import.meta.url), 'utf8');
appendFileSync(process.env.RUN_LOG, JSON.stringify({ test: ${JSON.stringify(name)}, text: srcText }) + '\\n');
`;
/** a test file that logs its start and then runs `body` (assert, execFileSync, fileURLToPath and srcText are there) */
export const logged = (name, body, src = SRC) => `${logLine(name, src)}${body}\n`;
/** imports the source with a plain import and runs `body` */
export const importing = (name, body) => logged(name, `import { add, area, sub } from '../src/calc.mjs';\n${body}`);
/** reaches the source through an import whose path is computed */
export const computing = (name, body) => logged(name, `const parts = ['..', 'src', 'calc' + '.mjs'];\nconst { add, area, sub } = await import(parts.join('/'));\n${body}`);
/** linked by the import rule of today through a computed import, but never loads the source */
export const unrelated = name => logged(name, "const parts = ['node', 'path'];\nconst { basename } = await import(parts.join(':'));\nassert.equal(basename('a/b'), 'b');");
/** starts src/cli.mjs, which imports the source. `bare`: through env -i, so that program has no coverage variables (Node's own spawn adds them to an empty env) */
export const spawning = (name, body, { bare = false } = {}) => logged(name, `const linkedTo = 'calc.mjs';
const [exe, ...pre] = ${bare ? "['env', '-i', process.execPath]" : '[process.execPath]'};
const cli = (...args) => Number(execFileSync(exe, [...pre, fileURLToPath(new URL('../src/cli.mjs', import.meta.url)), ...args.map(String)], { encoding: 'utf8' }));
assert.equal(linkedTo.length, 8);
${body}`);
/** runs every line of the source and asserts nothing */
export const WEAK_BODY = 'add(1, 1); sub(1, 1); area(1, 1);';

/** a git repo whose HEAD holds the source, src/cli.mjs and `files`. -> { dir, repo, log, scratch, head } */
export function covRepo(t, files, { source = CALC3 } = {}) {
  const dir = realTemp(t), repo = join(dir, 'repo');
  mkdirSync(repo);
  git(repo, 'init', '-q');
  const head = commit(repo, { [SRC]: source, 'src/cli.mjs': CLI3, ...files });
  return { dir, repo, log: join(dir, 'runs.log'), scratch: join(dir, 'scratch'), head };
}
/** runMutation options: the mutants of `lines` in the source, the coverage choice and the built-in runner in this process */
export const covOpts = (fx, lines, tests, more = {}) => ({
  repo: fx.repo, files: [lines].flat().map(n => `${SRC}:${n}-${n}`).join(','), tests, cmd: NODE_CMD, runner: DIRECT_RUNNER, inproc: runDirect, scratch: fx.scratch,
  jobs: 4, timeout: 60, select: 'coverage', env: [`RUN_LOG=${fx.log}`], ...more,
});

const readLog = f => { try { return readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)); } catch { return []; } };
/** the runs against a mutant: [{ test, lines: { <line>: <text> } }], in the order they started; `from` skips the first log lines */
export function mutantRuns(log, { source = CALC3, from = 0 } = {}) {
  const head = source.split('\n');
  return readLog(log).slice(from).map(({ test, text }) => ({ test, lines: Object.fromEntries(text.split('\n').flatMap((l, i) => (l === head[i] ? [] : [[i + 1, l.trim()]]))) }))
    .filter(r => Object.keys(r.lines).length);
}
export const logSize = log => readLog(log).length;
/** the names of the tests that ran against a mutant, sorted, one entry per run */
export const testsRun = (log, more) => mutantRuns(log, more).map(r => r.test).sort();
/** [line, result, by] of each mutant */
export const verdicts = r => r.mutants.map(m => [m.line, m.result, m.by]);
