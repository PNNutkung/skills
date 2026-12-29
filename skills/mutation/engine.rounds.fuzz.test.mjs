// ADR 0046: a fuzz test of the rounds. Whatever the budget, the costs and the outcomes are: a survivor was checked against each of its test files, the rounds stay
// below their limit, and no finished run is thrown away. Seeded, so a failing case can be replayed (MUTATION_FUZZ_SEED).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pick, rng } from './fixtures/repo.mjs';
import { fakeClock, manyOpts, manyRepo, nth, tableRunner } from './fixtures/rounds.mjs';
import { runMutation } from './engine.mjs';

const SEED = Number(process.env.MUTATION_FUZZ_SEED ?? 46), CASES = 16, LINES = 9;
const LINKED = Array.from({ length: 6 }, (_, i) => `test/l${i}.test.mjs`), LOOSE = ['test/x0.test.mjs', 'test/x1.test.mjs'];
const GIVEN = [...LINKED, ...LOOSE].sort();

// Rounds / edge
test('should never call an unfinished survivor survived when budgets, costs and outcomes are random', async t => {
  const rand = rng(SEED), fx = manyRepo(t, { lines: LINES, linked: LINKED, loose: LOOSE }), clock = fakeClock(t), seen = { survived: 0, open: 0, killed: 0, more: 0 };
  for (let n = 0; n < CASES; n++) {
    const max = pick(rand, [2, 3, 4, 7]), sweepOver = pick(rand, ['linked', 'given']), budget = pick(rand, [0, 5, 20, 60, 200, 1000]), budgetStrict = rand() < 0.7, jobs = pick(rand, [1, 2, 4]);
    const share = pick(rand, [0.02, 0.1, 0.4]), slow = pick(rand, [3, 8, 30]);
    const table = new Map();
    const fixed = (key, make) => { if (!table.has(key)) table.set(key, make()); return table.get(key); }; // one answer for each question of a case
    const ran = (file, i) => fixed(`ran ${file} ${i}`, () => rand() < 0.4), kills = (file, m) => fixed(`kills ${file} ${m.id}`, () => rand() < share);
    const runner = tableRunner(fx, clock, { ran, kills, cost: c => fixed(`cost ${c.test}`, () => 1 + Math.floor(rand() * slow)) });
    const r = await runMutation(manyOpts(fx, runner, GIVEN, { budget, budgetStrict, jobs, rounds: max, sweepOver }));
    const why = `seed ${SEED} case ${n}: ${JSON.stringify({ max, sweepOver, budget, budgetStrict, jobs })}`;
    assert.ok(r.rounds.used >= 1 && r.rounds.used <= max && r.rounds.max === max, `${why} ${JSON.stringify(r.rounds)}`);
    assert.equal(r.mutants.length, fx.mutants.length, why);
    if (r.rounds.used > 1) seen.more++;
    for (const m of r.mutants) {
      const own = fx.mutants.find(x => x.id === m.id), at = `${why} ${m.id} ${m.result} ${JSON.stringify(m.tried)}`;
      const passed = new Set(runner.calls.filter(c => c.ended && c.ids.includes(m.id) && !kills(c.test, own)).map(c => c.test));
      const wanted = sweepOver === 'given' ? GIVEN : GIVEN.filter(f => LINKED.includes(f) || ran(f, nth(m.line)));
      assert.ok(['survived', 'killed', 'skipped'].includes(m.result), at);
      for (const f of m.tried ?? []) assert.ok(passed.has(f), `${at}: ${f} never passed with it`);
      if (m.result === 'survived') { seen.survived++; assert.deepEqual(m.tried, wanted, at); }
      if (m.result === 'killed') { seen.killed++; assert.ok(kills(m.by, own), at); }
      if (m.tried && m.result === 'skipped') {
        seen.open++;
        assert.equal(m.reason, `survived ${m.tried.length} of ${wanted.length} test files, then the time ended`, at);
      }
    }
    assert.deepEqual(runner.calls.filter(c => c.kind === 'first').map(c => c.test).sort(), GIVEN, `${why}: the first run ran once`);
  }
  assert.ok(Object.values(seen).every(Boolean), `each kind of end was seen: ${JSON.stringify(seen)}`);
});
