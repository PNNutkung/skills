// ADR 0042 Sweep: the survivors run once more, all in one copy of the code, against each linked test file that coverage left out. A program started with an
// empty environment writes no coverage, so its test is left out and only the sweep can find its kill.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ADD, AREA, SUB, WEAK_BODY, covOpts, covRepo, importing, mutantRuns, spawning, unrelated } from './fixtures/coverage.mjs';
import { runMutation } from './engine.mjs';

const WEAK = 'test/weak.test.mjs', LEFT = 'test/left.test.mjs', IDLE = 'test/idle.test.mjs';
const weak = importing('weak', WEAK_BODY);
const hidden = body => spawning('left', body, { bare: true });
const runsOf = (fx, name) => mutantRuns(fx.log).filter(r => r.test === name).map(r => r.lines);
const byLine = r => Object.fromEntries(r.mutants.map(m => [m.line, m]));

// Sweep / happy
test('should turn a survivor into killed when a test that coverage left out finds it', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [LEFT]: hidden("assert.equal(cli('add', 2, 1), 3);") });
  const seen = [];
  const r = await runMutation(covOpts(fx, ADD, [WEAK, LEFT], { onProgress: p => seen.push([p.done, p.total, p.mutant.result, p.mutant.by, p.sweep]) }));
  const [m] = r.mutants;
  assert.deepEqual([m.result, m.by, m.exit], ['killed', LEFT, 1]);
  assert.equal(m.quote, `ZT-MUTANT ${m.id} ${m.file}:${m.line} ${m.op} exit=1`);
  assert.deepEqual(r.sweep, { tests: 1, survivors: 1, found: 1 });
  assert.equal(r.pass, true);
  assert.equal(r.score.value, 100);
  assert.deepEqual(seen[0].slice(0, 3), [1, 1, 'survived']);
  assert.deepEqual(seen.at(-1), [1, 1, 'killed', LEFT, true]);
});

// Sweep / happy
test('should run a left-out test once with all survivors when it passes', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [IDLE]: unrelated('idle') });
  const r = await runMutation(covOpts(fx, [ADD, SUB], [WEAK, IDLE]));
  assert.deepEqual(r.mutants.map(m => [m.result, m.tried]), [['survived', [IDLE, WEAK]], ['survived', [IDLE, WEAK]]]);
  assert.deepEqual(runsOf(fx, 'idle'), [{ [ADD]: 'const r = a - b;', [SUB]: 'const r = a + b;' }]);
  assert.deepEqual(r.sweep, { tests: 1, survivors: 2, found: 0 });
});

// Sweep / edge
test('should keep the other survivor when a left-out test finds only one of two', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [LEFT]: hidden("assert.equal(cli('add', 2, 1), 3);") });
  const r = await runMutation(covOpts(fx, [ADD, SUB], [WEAK, LEFT]));
  const m = byLine(r);
  assert.deepEqual([m[ADD].result, m[ADD].by], ['killed', LEFT]);
  assert.deepEqual([m[SUB].result, m[SUB].tried], ['survived', [LEFT, WEAK]]);
  assert.deepEqual(r.sweep, { tests: 1, survivors: 2, found: 1 });
  const [together, ...single] = runsOf(fx, 'left');
  assert.deepEqual(together, { [ADD]: 'const r = a - b;', [SUB]: 'const r = a + b;' });
  assert.deepEqual(single.sort((x, y) => Number(Object.keys(x)[0]) - Number(Object.keys(y)[0])), [{ [ADD]: 'const r = a - b;' }, { [SUB]: 'const r = a + b;' }]);
});

// Sweep / fail
test('should keep both survivors when a left-out test fails only with the two together', async t => {
  const both = "if (cli('add', 1, 1) === 0 && cli('sub', 1, 1) === 2) process.exit(1);";
  const fx = covRepo(t, { [WEAK]: weak, [LEFT]: hidden(both) });
  const r = await runMutation(covOpts(fx, [ADD, SUB], [WEAK, LEFT]));
  assert.deepEqual(r.mutants.map(m => [m.result, m.tried]), [['survived', [LEFT, WEAK]], ['survived', [LEFT, WEAK]]]);
  assert.deepEqual(r.sweep, { tests: 1, survivors: 2, found: 0 });
  assert.equal(runsOf(fx, 'left').length, 3, 'once together, then each one alone');
  assert.equal(r.pass, false);
});

// Sweep / edge
test('should plant survivors of one line in separate rounds when a line has more than one', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [IDLE]: unrelated('idle') });
  const r = await runMutation(covOpts(fx, [ADD, AREA], [WEAK, IDLE]));
  assert.deepEqual(r.mutants.map(m => m.result), ['survived', 'survived', 'survived', 'survived']);
  const runs = runsOf(fx, 'idle');
  assert.equal(runs.length, 3, 'as many rounds as the line has survivors');
  assert.deepEqual(runs.flatMap(l => Object.values(l)).sort(), r.mutants.map(m => m.after).sort());
  assert.deepEqual(r.sweep, { tests: 1, survivors: 4, found: 0 });
});

// Sweep / edge
test('should find the right one when one of the survivors of a line fails a left-out test', async t => {
  // 3 * 1 + 1 = 4; -1 -> 2, / -> 4, + 2 -> 5: this test finds the first and the last, never the division
  const fx = covRepo(t, { [WEAK]: weak, [LEFT]: hidden("assert.equal(cli('area', 3, 1), 4);") });
  const r = await runMutation(covOpts(fx, AREA, [WEAK, LEFT]));
  assert.deepEqual(Object.fromEntries(r.mutants.map(m => [m.op, m.result])), { 'add-sub': 'killed', 'const-inc': 'killed', 'mul-div': 'survived' });
  assert.deepEqual(r.sweep, { tests: 1, survivors: 3, found: 2 });
});

// Sweep / edge
test('should run no sweep when every survivor is marked equivalent', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [IDLE]: unrelated('idle') });
  const { mutants } = await runMutation(covOpts(fx, ADD, [WEAK]));
  const equivalent = join(fx.dir, 'equivalent.json');
  writeFileSync(equivalent, JSON.stringify({ schema: 1, marks: mutants.map(m => ({ id: m.id, file: m.file, line: m.line, reason: 'no input can tell this edit from the original line', judge: 'judge-1' })) }));
  const r = await runMutation(covOpts(fx, ADD, [WEAK, IDLE], { equivalent }));
  assert.deepEqual(r.mutants.map(m => [m.result, m.tried]), [['equivalent', [WEAK]]]);
  assert.deepEqual(runsOf(fx, 'idle'), []);
  assert.equal('sweep' in r, false);
});

// Sweep / edge
test('should run no sweep when no linked test was left out', async t => {
  const fx = covRepo(t, { [WEAK]: weak });
  const r = await runMutation(covOpts(fx, ADD, [WEAK]));
  assert.deepEqual(r.mutants.map(m => m.result), ['survived']);
  assert.equal('sweep' in r, false);
});

// Save / happy
test('should tell onSwept which survivors passed each left-out test when that test ends', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [IDLE]: unrelated('idle'), [LEFT]: hidden("assert.equal(cli('add', 2, 1), 3);") }), seen = [];
  const r = await runMutation(covOpts(fx, [ADD, SUB], [WEAK, IDLE, LEFT], { onSwept: s => seen.push([s.test, s.ids.toSorted()]) })), id = Object.fromEntries(r.mutants.map(m => [m.line, m.id]));
  const got = Object.fromEntries(seen);
  assert.deepEqual(got[LEFT], [id[SUB]]);
  assert.ok(got[IDLE].includes(id[SUB]), 'the other one can be found before this test starts');
});
