// ADR 0042 Save, Trust, Cut: what `workflow.mjs next` does with the saved lines of a gate that was stopped. The journal is made by hand from the result of one whole
// gate, run once for the file: a result holds blobs, keys and ids and no path, so it reads the same against each test's own copy of the repo.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lockRun, newKey, openJournal } from './journal.mjs';
import { PARTIAL } from './fixtures/journal.mjs';
import { PR, TEST_CMD, reviewHead } from './fixtures/mutation.mjs';
import { main } from './workflow.mjs';
import { ADD, AREA, SRC, SUB, WEAK, WEAK_BODY, gateRun, importing, logSize, mutantRuns, mutationJson, mutationNotes } from './fixtures/gate.mjs';

const FILES = { [WEAK]: importing('weak', WEAK_BODY) };
const label = m => `${m.id} ${m.file}:${m.line}`;
let whole;
const cleanups = [];
before(async () => {
  const fx = await gateRun({ after: f => cleanups.push(f) }, FILES), r = await fx.next();
  assert.equal(r.code, 1, JSON.stringify(r.out));
  whole = mutationJson(fx.run);
  assert.deepEqual(whole.mutants.map(m => [m.line, m.result]), [[ADD, 'survived'], [SUB, 'survived'], [AREA, 'survived'], [AREA, 'survived'], [AREA, 'survived']]);
});
after(() => { for (const f of cleanups) f(); });

/** a run at review with no result. mutants: the five; write(list, key): the journal that a stopped gate leaves; again(): next -> { r, ran: the mutated lines per run } */
async function stopped(t) {
  const fx = await gateRun(t, FILES), { mutants, blobs, testBlobs, testKeys } = whole, journalKey = newKey();
  fx.setState({ journalKey });
  const write = (list, key = journalKey) => {
    const j = openJournal(fx.run, key);
    j.start({ total: mutants.length, blobs, testBlobs, testKeys });
    for (const m of list) j.add(m);
  };
  const again = async more => {
    const from = logSize(fx.log), r = await fx.next();
    return { r, ran: mutantRuns(fx.log, { from, ...more }).map(x => Object.values(x.lines).join()).sort() };
  };
  return { fx, mutants, write, again };
}
const afters = list => list.map(m => m.after).sort();

// Save / happy
test('should run only the mutants that were not finished when the earlier gate was stopped', async t => {
  const { fx, mutants, write, again } = await stopped(t);
  write(mutants.slice(0, 3));
  const { r, ran } = await again();
  assert.deepEqual(ran, afters(mutants.slice(3)));
  assert.equal(r.code, 1);
  const m = mutationJson(fx.run);
  assert.deepEqual(m.mutants.map(x => [x.id, x.result, x.reused === true]), mutants.map((x, i) => [x.id, 'survived', i < 3]));
  assert.deepEqual(fx.gateFiles(), []);
});

// Save / fail
test('should run the finished mutants again when their source changed after the stop', async t => {
  const { fx, mutants, write, again } = await stopped(t);
  write(mutants);
  const changed = `${readFileSync(join(fx.repo, SRC), 'utf8')}// one more line\n`;
  fx.commit({ [SRC]: changed });
  const { r, ran } = await again({ source: changed });
  assert.equal(r.code, 1);
  assert.deepEqual(ran, afters(mutants));
});

// Trust / fail
test('should run every mutant again when the saved lines have another key', async t => {
  const { mutants, write, again } = await stopped(t);
  write(mutants.map(m => ({ ...m, result: 'killed', by: WEAK })), newKey());
  const { r, ran } = await again();
  assert.deepEqual(ran, afters(mutants));
  assert.equal(r.code, 1);
});

// Trust / edge
test('should run only the edited mutant again when one saved line was changed by hand', async t => {
  const { fx, mutants, write, again } = await stopped(t), file = join(fx.run, PARTIAL);
  write(mutants);
  const text = readFileSync(file, 'utf8');
  writeFileSync(file, text.replace('survived', 'killed'));
  assert.notEqual(readFileSync(file, 'utf8'), text);
  const { r, ran } = await again();
  assert.deepEqual(ran, [mutants[0].after]);
  assert.equal(r.out.errors.filter(e => e.startsWith('surviving mutant')).length, 5);
});

// Cut / happy
test('should run only the last mutant again when its saved line is cut off', async t => {
  const { fx, mutants, write, again } = await stopped(t), file = join(fx.run, PARTIAL);
  write(mutants);
  const bytes = readFileSync(file);
  writeFileSync(file, bytes.subarray(0, bytes.length - 20));
  const { ran } = await again();
  assert.deepEqual(ran, [mutants[4].after]);
});

// Limit / happy
test('should name the mutant and its test in a note when a mutant hung', async t => {
  const { mutants, write, again } = await stopped(t);
  // a real hang takes the shortest limit of 30 s; the saved result of a stopped gate gives the same verdicts
  const hung = mutants.map((m, i) => { if (i > 1) return m; const { tried, ...rest } = m; return { ...rest, result: 'timeout', by: tried[0], exit: 124, limit: 30 }; });
  write(hung);
  const { r, ran } = await again();
  assert.deepEqual(ran, []);
  assert.deepEqual(mutationNotes(r).filter(n => n.includes('hung')), [`mutation: 2 mutant(s) hung and count as caught: ${label(mutants[0])} (${WEAK}), ${label(mutants[1])} (${WEAK})`]);
  assert.equal(r.out.errors.filter(e => e.startsWith('surviving mutant')).length, 3);
});

// Lock / fail
test('should start no mutant when another gate takes the lock while the quick checks run', async t => {
  const { fx, mutants, write } = await stopped(t);
  write(mutants.slice(0, 2));
  reviewHead(fx);
  let lock;
  const gh = () => { lock ??= lockRun(fx.run); return readFileSync(fx.body, 'utf8'); }; // next reads the pull request after its first look at the lock
  const r = await main(['next', '--pr', PR, '--test-cmd', TEST_CMD], { env: fx.env, cwd: fx.repo, gh, dodMjs: '/none' });
  assert.deepEqual([r.code, r.out.ok, r.out.errors.length], [1, false, 1], JSON.stringify(r.out));
  assert.match(r.out.errors[0], new RegExp(`already running \\(pid ${process.pid}, started \\S+, 2 of 5 done\\)`));
  assert.deepEqual(mutantRuns(fx.log), []);
  lock.release();
});

// Lock / fail
test('should start no gate when another next finished while the quick checks ran', async t => {
  const { fx } = await stopped(t);
  reviewHead(fx);
  const gh = () => { fx.setState({ step: 'verify' }); return readFileSync(fx.body, 'utf8'); };
  const r = await main(['next', '--pr', PR, '--test-cmd', TEST_CMD], { env: fx.env, cwd: fx.repo, gh, dodMjs: '/none' });
  assert.deepEqual([r.code, r.out.ok, r.out.step, r.out.errors.length], [1, false, 'verify', 1]);
  assert.match(r.out.errors[0], /another next changed this run.*run next again/);
  assert.equal(fx.state().step, 'verify', 'the step of the other one stays');
  assert.deepEqual([mutantRuns(fx.log), fx.gateFiles()], [[], []]);
});

// Reuse / happy
test('should say how to run old survivors again when their tests did not run now', async t => {
  const { fx, mutants, write, again } = await stopped(t);
  write(mutants);
  const notes = mutationNotes((await again()).r);
  assert.deepEqual(notes, [`mutation: 5 survivor(s) were not run again, since their tests and the files that these load did not change. To run them all again, delete ${join(fx.run, 'mutation.json')}`]);
});

// Lock / fail
test('should refuse at once and run no check when another gate already runs', async t => {
  const { fx } = await stopped(t), lock = lockRun(fx.run), r = await fx.next();
  lock.release();
  assert.equal(r.code, 1);
  assert.equal(r.out.errors.length, 1);
  assert.match(r.out.errors[0], new RegExp(`already running \\(pid ${process.pid}, started \\S+, no result yet\\)`));
  assert.equal(logSize(fx.log), 0);
});
