// ADR 0046: sweepOver 'given' of runMutation: the sweep covers every usable test file that was given, also one that no import links to the mutated file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ADD, SUB, WEAK_BODY, covOpts, covRepo, importing, logged, mutantRuns, unrelated } from './fixtures/coverage.mjs';
import { fakeClock, manyOpts, manyRepo, tableRunner } from './fixtures/rounds.mjs';
import { runMutation } from './engine.mjs';

delete process.env.MUTATION_COVER_DIR; // the gate of this repo sets it for this file; the fixtures below ask for the one of their own run
const WEAK = 'test/weak.test.mjs', LOOSE = 'test/loose.test.mjs', BAD = 'test/bad.test.mjs';
const weak = importing('weak', WEAK_BODY);
// starts src/cli.mjs with an empty environment (no coverage) and names the mutated file nowhere, so neither coverage nor the import rule leads to it
const loose = body => logged('loose', `const cli = (...args) => Number(execFileSync('env', ['-i', process.execPath, fileURLToPath(new URL('../src/cli.mjs', import.meta.url)), ...args.map(String)], { encoding: 'utf8' }));
${body}`);
const looseRuns = fx => mutantRuns(fx.log).filter(r => r.test === 'loose').length;
const looseRepo = t => covRepo(t, { [WEAK]: weak, [LOOSE]: loose("assert.equal(cli('add', 2, 1), 3);") });

// AllGiven / happy
test('should kill a survivor when only a given test that no import links finds it', async t => {
  const fx = looseRepo(t);
  const r = await runMutation(covOpts(fx, [ADD, SUB], [WEAK, LOOSE], { sweepOver: 'given' }));
  assert.deepEqual(r.mutants.map(m => [m.line, m.result, m.by]), [[ADD, 'killed', LOOSE], [SUB, 'survived', undefined]]);
  assert.deepEqual(r.mutants[1].tried, [LOOSE, WEAK]);
  assert.deepEqual(r.sweep, { tests: 1, survivors: 2, found: 1 });
});

// AllGiven / edge
test('should sweep only over the linked test files when sweepOver is linked or not given', async t => {
  const fx = looseRepo(t);
  for (const more of [{}, { sweepOver: 'linked' }]) {
    const r = await runMutation(covOpts(fx, ADD, [WEAK, LOOSE], more));
    assert.deepEqual(r.mutants.map(m => [m.result, m.tried]), [['survived', [WEAK]]], JSON.stringify(more));
    assert.equal('sweep' in r, false);
  }
  assert.equal(looseRuns(fx), 0);
});

// AllGiven / fail
test('should leave a given test out of the sweep when it fails with no mutant', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [BAD]: loose('assert.fail("always");') });
  const r = await runMutation(covOpts(fx, ADD, [WEAK, BAD], { sweepOver: 'given' }));
  assert.deepEqual(r.mutants.map(m => [m.result, m.tried]), [['survived', [WEAK]]]);
  assert.deepEqual(r.tests, { run: [WEAK], notUsable: [BAD] });
  assert.equal(looseRuns(fx), 0);
});

// NotDecided / edge
test('should count each usable given test file in the reason when the time ends in a sweep over all of them', async t => {
  const linked = ['test/a.test.mjs'], extra = ['test/x.test.mjs', 'test/y.test.mjs', 'test/z.test.mjs'], fx = manyRepo(t, { lines: 1, linked, loose: extra });
  const runner = tableRunner(fx, fakeClock(t), { ran: file => file === linked[0], cost: c => (c.kind === 'sweep' ? 50 : 1) });
  const r = await runMutation(manyOpts(fx, runner, [...linked, ...extra], { sweepOver: 'given', budget: 10 }));
  assert.deepEqual(r.mutants.map(m => [m.result, m.reason, m.tried]), [['skipped', 'survived 1 of 4 test files, then the time ended', linked]]);
});

// AllGiven / edge
test('should run a survivor once with the fastest test file when no test ran its line', async t => {
  const [slow, quick] = ['test/a-slow.test.mjs', 'test/b-quick.test.mjs'], fx = manyRepo(t, { lines: 1, linked: [slow, quick] });
  const runner = tableRunner(fx, fakeClock(t), { ran: () => false, first: c => (c.test === slow ? 9 : 1) });
  const r = await runMutation(manyOpts(fx, runner, [slow, quick], { sweepOver: 'given' })), [m] = r.mutants;
  assert.deepEqual([m.result, m.exit, m.reason], ['survived', 0, 'no test file ran this line']);
  assert.match(m.quote, new RegExp(`^ZT-MUTANT ${m.id} .*exit=0$`));
  assert.deepEqual(m.tried.toSorted(), [slow, quick]);
  assert.deepEqual(runner.calls.filter(c => c.ids.length).map(c => [c.kind, c.test]), [['mutant', quick], ['sweep', slow]], 'the first run is the proof, the last check runs only the other one');
});

// AllGiven / edge
test('should go on with the next test that ran the line when the first one fails without a mutant', async t => {
  const [bad, good, quick] = ['test/a-bad.test.mjs', 'test/b-good.test.mjs', 'test/c-quick.test.mjs'], fx = manyRepo(t, { lines: 1, linked: [bad, good, quick] });
  const runner = tableRunner(fx, fakeClock(t), { ran: file => file !== quick, broken: file => file === bad, kills: file => file === good, first: c => ({ [bad]: 1, [good]: 9, [quick]: 0 })[c.test] });
  const r = await runMutation(manyOpts(fx, runner, [bad, good, quick], { sweepOver: 'given' }));
  assert.deepEqual(r.mutants.map(m => [m.result, m.by]), [['killed', good]]);
  assert.deepEqual(runner.calls.filter(c => c.ids.length).map(c => [c.kind, c.test]), [['mutant', bad], ['mutant', good]], 'a test that never ran the line takes no turn');
});

const ONLY_COVERED = importing('covered', 'if (!process.env.MUTATION_COVER_DIR) process.exit(1);\nadd(1, 1);'); // passes only while its coverage is recorded: it proves nothing

// AllGiven / edge
test('should take the proof of a survivor from another test when the one that ran the line fails without a mutant', async t => {
  const fx = covRepo(t, { [BAD]: ONLY_COVERED, [WEAK]: unrelated('other') });
  const r = await runMutation(covOpts(fx, ADD, [BAD, WEAK], { sweepOver: 'given' })), [m] = r.mutants;
  assert.deepEqual([m.result, m.exit, m.tried], ['survived', 0, [WEAK]]);
  assert.match(m.quote, / exit=0$/);
  assert.deepEqual(r.tests, { run: [WEAK], notUsable: [BAD] });
});

// AllGiven / fail
test('should say that the tests prove nothing when no other test can give the proof', async t => {
  const fx = covRepo(t, { [BAD]: ONLY_COVERED });
  const { mutants: [m] } = await runMutation(covOpts(fx, ADD, [BAD], { sweepOver: 'given' }));
  assert.deepEqual([m.result, m.run, m.reason], ['survived', undefined, 'the test files that ran this line fail without a mutant too']);
});

// NotDecided / fail
test('should call a mutant inconclusive when a test of the last check ends with an exit that is no kill', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [LOOSE]: loose("if (cli('add', 2, 1) !== 3) process.exit(2);") });
  const r = await runMutation(covOpts(fx, [ADD, SUB], [WEAK, LOOSE], { sweepOver: 'given', killExits: [1] })), [add, sub] = r.mutants;
  assert.deepEqual([add.result, add.by, add.exit, 'tried' in add], ['inconclusive', LOOSE, 2, false]);
  assert.match(add.quote, / exit=2$/);
  assert.equal(sub.result, 'survived', 'the other mutant passed each test');
});

// NotDecided / fail
test('should keep the verdict unverifiable and name no time when a test of the last check finds no sandbox', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [LOOSE]: loose("if (cli('add', 2, 1) !== 3) process.exit(86);") });
  const { mutants: [m] } = await runMutation(covOpts(fx, ADD, [WEAK, LOOSE], { sweepOver: 'given' }));
  assert.deepEqual([m.result, m.reason, 'tried' in m], ['unverifiable', 'no sandbox', false]);
});
