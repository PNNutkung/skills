// Test fixtures for the rounds of the mutation engine (ADR 0046). Not a test file itself.
// Nothing runs for real: a fake in-process runner answers from a table, writes the coverage that the first run asks for, and moves a clock that the test owns.
// So a budget ends at an exact point, with no wait and no real time in any test.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { generateMutants } from '../mutants.mjs';
import { realTemp } from './coverage.mjs';
import { DIRECT_RUNNER, commit, git } from './repo.mjs';

export const SOURCE = 'src/many.mjs';
/** a source with `n` lines of code, each below a comment (the engine counts a line as run when the last char before it ran); code line i (from 1) is line 2 * i and
 * has one mutant, each third one has three */
export const nth = line => line / 2;
export const manyLines = n => Array.from({ length: n }, (_, i) => `// ${i}\nexport const f${i} = (a, b) => ${(i + 1) % 3 ? 'a + b' : 'a * b + 1'};\n`).join('');

/**
 * A repo with the source and one file for each name in `linked` (imports the source) and `loose` (no import leads to it). -> { repo, scratch, source, mutants, dir }
 * mutants: what the engine will plant: [{ id, line, newLine }]
 */
export function manyRepo(t, { lines = 4, linked = [], loose = [] } = {}) {
  const dir = realTemp(t, 'mutrounds-'), repo = join(dir, 'repo'), source = manyLines(lines);
  mkdirSync(repo);
  git(repo, 'init', '-q');
  const files = Object.fromEntries([...linked.map(f => [f, "import '../src/many.mjs';\n"]), ...loose.map(f => [f, 'export {};\n'])]);
  commit(repo, { [SOURCE]: source, ...files });
  return { dir, repo, scratch: join(dir, 'scratch'), source, mutants: generateMutants(SOURCE, source, Array.from({ length: 2 * lines }, (_, i) => i + 1)) };
}

/** A clock that only `advance` moves: performance.now() and setTimeout follow it. */
export function fakeClock(t) {
  let now = 5000;
  t.mock.method(performance, 'now', () => now);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  /** moves the clock by `sec`, a second at a time, and stops early when the signal aborts; -> false when it was stopped */
  const advance = async (sec, signal) => {
    for (let i = 0; i < sec && !signal.aborted; i++) {
      now += 1000.001; // a real timer never fires before its time, so the clock is a little past it
      t.mock.timers.tick(1000);
      await null;
    }
    return !signal.aborted;
  };
  return { advance };
}

const entry = (env, name) => env.findLast(e => e.startsWith(`${name}=`))?.slice(name.length + 1);
// a V8 document that says which lines of the source ran: each line is a range of its own
function writeCover(env, source, ranLine) {
  let at = 0;
  const parts = source.split('\n').map((text, i) => { const r = { startOffset: at, endOffset: at + text.length, count: ranLine(i + 1) ? 1 : 0 }; at += text.length + 1; return r; }).filter(r => r.endOffset > r.startOffset);
  const functions = [{ ranges: [{ startOffset: 0, endOffset: source.length, count: 0 }] }, ...parts.map(r => ({ ranges: [r] }))];
  writeFileSync(join(entry(env, 'MUTATION_COVER_DIR'), 'coverage-1-1-0.json'), JSON.stringify({ result: [{ url: pathToFileURL(join(entry(env, 'MUTATION_COVER_ROOT'), SOURCE)).href, functions }] }));
}

/**
 * The fake runner. ran(test, i): the test runs code line i in the first run; kills(test, mutant): the test fails with this mutant planted; cost(call): its seconds on the
 * clock; stops(call): the runner says that a signal ended it; broken(test): the test
 * passes only in the first run. A call is { test, ids: [mutant ids planted], kind: 'first' | 'plain' | 'mutant' | 'sweep', ended }.
 * The first run costs nothing unless first(call) gives its seconds: its time is not part of the budget.
 */
export function tableRunner(fx, clock, { ran = () => true, kills = () => false, cost = () => 1, first = () => 0, stops = () => false, broken = () => false } = {}) {
  const calls = [], byId = new Map(fx.mutants.map(m => [m.id, m])), head = fx.source.split('\n');
  const inproc = async ({ cwd, cmd, env, signal, onData }) => {
    const test = /([\w./-]+\.test\.mjs)/.exec(cmd[2])[1], id = /ZT-MUTANT (X-[0-9a-f]+)/.exec(cmd[2])?.[1], cover = entry(env, 'MUTATION_COVER_DIR');
    const text = readFileSync(join(cwd, SOURCE), 'utf8').split('\n');
    const planted = id ? [byId.get(id)] : fx.mutants.filter(m => text[m.line - 1] !== head[m.line - 1] && text[m.line - 1] === m.newLine);
    const kind = id ? 'mutant' : cover ? 'first' : planted.length ? 'sweep' : 'plain', call = { test, ids: planted.map(m => m.id), kind, ended: false };
    calls.push(call);
    if (stops(call)) return { exit: 143, aborted: true };
    if (kind === 'first') writeCover(env, fx.source, line => line % 2 === 0 && ran(test, nth(line)));
    if (!await clock.advance(kind === 'first' ? first(call) : cost(call), signal)) return { exit: 143 };
    call.ended = true;
    const exit = planted.some(m => kills(test, m)) || (broken(test) && kind !== 'first') ? 1 : 0;
    onData(`ZT-RUN fake-${calls.length} exit=${exit}\n${id ? `ZT-MUTANT ${id} fake exit=${exit}\n` : ''}`);
    return { exit };
  };
  return { calls, inproc };
}

/** runMutation options for a manyRepo with the coverage choice */
export const manyOpts = (fx, runner, tests, more = {}) => ({ repo: fx.repo, files: SOURCE, tests, cmd: 'run {file}', runner: DIRECT_RUNNER, inproc: runner.inproc, scratch: fx.scratch,
  jobs: 1, timeout: 600, select: 'coverage', ...more });
