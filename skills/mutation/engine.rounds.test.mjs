// ADR 0046: the rounds of runMutation, and a survivor that was not checked against all its test files when the time ended. A fake runner and a fake clock
// (fixtures/rounds.mjs) end each budget at an exact point.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { covOpts, covRepo, importing } from './fixtures/coverage.mjs';
import { attempt } from './fixtures/repo.mjs';
import { fakeClock, manyOpts, manyRepo, nth, tableRunner } from './fixtures/rounds.mjs';
import { UsageError, runMutation } from './engine.mjs';

const A = 'test/a.test.mjs', B = 'test/b.test.mjs', C = 'test/c.test.mjs';
const onlyA = file => file === A;
/** a repo, a clock and a table, and the run: -> { r, calls, fx } */
async function run(t, { lines = 2, linked = [A], loose = [], table = {}, ...opts }) {
  const fx = manyRepo(t, { lines, linked, loose }), runner = tableRunner(fx, fakeClock(t), table);
  const r = await runMutation(manyOpts(fx, runner, [...linked, ...loose], opts));
  return { r, calls: runner.calls, fx };
}
const resultsOf = r => r.mutants.map(m => m.result);
const later = calls => calls.filter(c => c.kind !== 'first');

// ---------------------------------------------------------------- the rounds
// Rounds / happy
test('should keep each finished run and repeat none when the work needs more than one round', async t => {
  const { r, calls } = await run(t, { lines: 7, budget: 10, rounds: 4, table: { cost: () => 4 } }); // 11 mutants need 44 s, 4 rounds have 40 s
  assert.deepEqual(r.rounds, { used: 4, max: 4 });
  assert.equal(calls.filter(c => c.kind === 'first').length, 1, 'the first run does not repeat');
  const ended = calls.filter(c => c.kind === 'mutant' && c.ended).map(c => c.ids[0]);
  assert.equal(new Set(ended).size, ended.length, 'a finished run is not started again');
  assert.deepEqual(r.mutants.filter(m => m.result === 'survived').map(m => m.id).sort(), [...ended].sort());
  assert.ok(ended.length > 2, 'more than one round of work was kept');
});

// Rounds / happy
test('should go on with the sweep only when the first round ended in the middle of it', async t => {
  const { r, calls } = await run(t, { lines: 1, linked: [A, B, C], budget: 10, rounds: 4, table: { ran: onlyA, cost: () => 6 } });
  assert.deepEqual(resultsOf(r), ['survived']);
  assert.deepEqual(r.mutants[0].tried, [A, B, C]);
  assert.ok(r.rounds.used > 1 && r.rounds.used <= 4, JSON.stringify(r.rounds));
  assert.equal(calls.filter(c => c.test === A && c.kind !== 'first').length, 1, 'the finished first pass is kept');
  for (const file of [B, C]) assert.equal(calls.filter(c => c.test === file && c.kind !== 'first' && c.ended).length, 1, file);
});

// Rounds / happy
test('should turn a survivor into killed when a later round runs the test that finds it', async t => {
  const { r } = await run(t, { lines: 1, linked: [A, B, C], budget: 10, rounds: 6, table: { ran: onlyA, cost: () => 6, kills: file => file === C } });
  assert.deepEqual(r.mutants.map(m => [m.result, m.by]), [['killed', C]]);
  assert.ok(r.rounds.used > 1);
  assert.equal(r.pass, true);
});

// Rounds / edge
test('should stop after the first round when all is decided in it', async t => {
  const { r } = await run(t, { lines: 2, budget: 100, rounds: 4 });
  assert.deepEqual([r.rounds, resultsOf(r)], [{ used: 1, max: 4 }, ['survived', 'survived']]);
});

// Rounds / fail
test('should start no new round when no test run ended in the last one', async t => {
  const { r, calls } = await run(t, { lines: 1, budget: 10, rounds: 4, table: { cost: () => 25 } });
  assert.deepEqual([r.rounds, resultsOf(r), r.pass], [{ used: 1, max: 4 }, ['skipped'], false]);
  assert.equal(later(calls).length, 1);
});

// Rounds / edge
test('should stop at the first round that brings nothing when an earlier one brought something', async t => {
  const { r } = await run(t, { lines: 1, linked: [A, B], budget: 10, rounds: 9, table: { ran: onlyA, cost: c => (c.test === A ? 2 : 50) } });
  assert.deepEqual(r.rounds, { used: 2, max: 9 });
  assert.deepEqual(resultsOf(r), ['skipped']);
});

// Rounds / fail
test('should leave the rest skipped when the most rounds are used', async t => {
  const { r, calls } = await run(t, { lines: 5, budget: 10, rounds: 2, table: { cost: () => 6 } });
  assert.deepEqual(r.rounds, { used: 2, max: 2 });
  const ended = calls.filter(c => c.kind === 'mutant' && c.ended).map(c => c.ids[0]);
  assert.ok(ended.length >= 2 && ended.length < r.mutants.length, `each round ended a run, and some are left: ${ended.length}`);
  assert.deepEqual(r.mutants.map(m => m.result), r.mutants.map(m => (ended.includes(m.id) ? 'survived' : 'skipped')));
});

// Rounds / edge
test('should have one round and no rounds in the result when the option is not given', async t => {
  const { r, calls } = await run(t, { lines: 5, budget: 10, table: { cost: () => 6 } });
  assert.equal('rounds' in r, false);
  assert.equal(later(calls).filter(c => c.ended).length, 1);
});

// Rounds / edge
test('should have one round with no end when the budget is none', async t => {
  const { r } = await run(t, { lines: 5, budget: 'none', rounds: 3, table: { cost: () => 100 } });
  assert.deepEqual(r.rounds, { used: 1, max: 3 });
  assert.ok(resultsOf(r).every(x => x === 'survived'));
});

// Rounds / edge
test('should tell the progress of each mutant once when it is decided in a later round', async t => {
  const seen = [];
  const { r } = await run(t, { lines: 4, budget: 10, rounds: 9, table: { cost: () => 6 }, onProgress: p => { if (!p.sweep) seen.push([p.done, p.mutant.id]); } });
  assert.ok(resultsOf(r).every(x => x === 'survived'));
  assert.deepEqual(seen.map(([done]) => done), r.mutants.map((_, i) => i + 1));
  assert.equal(new Set(seen.map(([, id]) => id)).size, r.mutants.length);
});

// Rounds / fail
test('should throw a UsageError that names the option when rounds or sweepOver is not valid', async t => {
  const fx = covRepo(t, { [A]: importing('a', 'add(1, 1);') });
  for (const [name, value] of [['rounds', 0], ['rounds', -1], ['rounds', 1.5], ['rounds', '2'], ['rounds', 'unlimited'], ['rounds', Infinity], ['rounds', NaN], ['sweepOver', 'all'], ['sweepOver', ''], ['sweepOver', true]]) {
    const r = await attempt(() => runMutation(covOpts(fx, 2, [A], { [name]: value })));
    assert.equal(r.ok, false, `${name}=${String(value)}`);
    assert.ok(r.error instanceof UsageError, `${name}=${String(value)}: ${r.error}`);
    assert.match(r.error.message, new RegExp(`\\b${name}\\b`));
  }
});

// ---------------------------------------------------------------- not decided
// NotDecided / happy
test('should say survived only when each test file of the sweep ran against the mutant in time', async t => {
  const { r } = await run(t, { lines: 1, linked: [A, B, C], budget: 100, table: { ran: onlyA } });
  assert.deepEqual(r.mutants.map(m => [m.result, m.tried, m.reason]), [['survived', [A, B, C], undefined]]);
});

// NotDecided / fail
test('should skip a survivor with the reason and its tried files when the time ends in the sweep', async t => {
  const { r } = await run(t, { lines: 1, linked: [A, B, C], budget: 10, table: { ran: onlyA, cost: () => 4 } }); // a ends at 4 s, one more at 8 s, the last never
  const [m] = r.mutants;
  assert.equal(m.result, 'skipped');
  assert.equal(m.reason, 'survived 2 of 3 test files, then the time ended');
  assert.equal(m.tried.length, 2);
  assert.ok(m.tried.includes(A));
  assert.equal(r.pass, false);
});

// NotDecided / edge
test('should skip a survivor when the time ends before the sweep starts', async t => {
  const { r, calls } = await run(t, { lines: 1, linked: [A, B, C], budget: 10, budgetStrict: false, table: { ran: onlyA, cost: () => 11 } });
  assert.deepEqual(r.mutants.map(m => [m.result, m.reason, m.tried]), [['skipped', 'survived 1 of 3 test files, then the time ended', [A]]]);
  assert.deepEqual(later(calls).map(c => c.test), [A]);
});

// NotDecided / edge
test('should skip a mutant whose line no test ran when the time ends before the sweep', async t => {
  const table = { ran: (file, i) => file === A && i === 1, cost: () => 11 };
  const { r } = await run(t, { lines: 2, linked: [A, B], budget: 10, budgetStrict: false, table });
  assert.ok(resultsOf(r).every(x => x === 'skipped'), JSON.stringify(r.mutants));
});

// NotDecided / edge
test('should keep a survivor when it has no test file left and the time ends for another one', async t => {
  // both tests ran the first line of code, only a ran the second one
  const table = { ran: (file, i) => file === A || i === 1, cost: c => (c.kind === 'sweep' ? 50 : 1) };
  const { r } = await run(t, { lines: 2, linked: [A, B], budget: 10, table });
  assert.deepEqual(r.mutants.map(m => [nth(m.line), m.result, m.tried]), [[1, 'survived', [A, B]], [2, 'skipped', [A]]]);
});

// NotDecided / edge
test('should keep a survivor equivalent when a judge marked it and the time ends in the sweep', async t => {
  const fx = manyRepo(t, { lines: 2, linked: [A, B] }), equivalent = join(fx.dir, 'equivalent.json');
  const [marked] = fx.mutants;
  writeFileSync(equivalent, JSON.stringify({ schema: 1, marks: [{ id: marked.id, file: 'src/many.mjs', line: marked.line, reason: 'no input can tell this edit from the original line', judge: 'judge-1' }] }));
  const runner = tableRunner(fx, fakeClock(t), { ran: onlyA, cost: c => (c.kind === 'sweep' ? 50 : 1) });
  const r = await runMutation(manyOpts(fx, runner, [A, B], { budget: 10, equivalent }));
  assert.deepEqual(resultsOf(r), ['equivalent', 'skipped']);
});
