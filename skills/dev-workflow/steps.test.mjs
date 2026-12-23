// The step table and its gates (pure): advance, skip, infer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEVER_SKIP, STEPS, advance, gate, inferStep, skip } from './steps.mjs';
import { boardChoice } from './check.mjs';

const none = { facts: false, measure: false, dod: { ok: false, errors: ['no dod'] }, board: { ok: false, errors: ['no board'], choice: null }, adr: false, pr: null, review: { ok: false, errors: ['review: no round'], notes: [] }, verify: { ok: false, errors: ['no verify'], tickable: [] }, retro: false };
const all = { facts: true, measure: true, dod: { ok: true, errors: [] }, board: { ok: true, errors: [], choice: 'A' }, adr: true, pr: 'https://github.com/o/r/pull/1', review: { ok: true, errors: [], notes: [] }, verify: { ok: true, errors: [], tickable: [] }, retro: true };
const at = (step, over = {}) => ({ slug: 'demo', step, measure: false, skipped: {}, ...over });

// the order of the steps is the contract of the DoD item Step
// allow: Pin Step
test('should list the steps in the agreed order when the table is read (Order)', () => {
  assert.deepEqual(STEPS, ['intake', 'dod', 'board', 'lock', 'tdd', 'review', 'verify', 'retro', 'done']);
});

test('should move one step at a time when each gate has its evidence (Order, Gate)', () => {
  let s = at('intake');
  const seen = [];
  while (s.step !== 'done') { const r = advance(s, all); assert.equal(r.ok, true, r.errors.join('; ')); s = r.state; seen.push(s.step); }
  assert.deepEqual(seen, STEPS.slice(1));
});

// no mutation operator edits the lines this test guards
// allow: Kill Gate
test('should refuse to move on and name the missing evidence when a gate has none (Gate)', () => {
  const want = { intake: /facts\.md/, dod: /no dod/, board: /no board/, lock: /ADR/, tdd: /pull request/, review: /no round/, verify: /no verify/, retro: /retro log/ };
  for (const [step, re] of Object.entries(want)) {
    const r = advance(at(step), none);
    assert.equal(r.ok, false, step);
    assert.ok(r.errors.some(e => re.test(e)), `${step}: ${r.errors}`);
  }
  assert.equal(advance(at('done'), all).ok, false);
});

test('should need measure.md too when the run was opened for speed or size work (Facts)', () => {
  assert.equal(advance(at('intake', { measure: true }), { ...all, measure: false }).ok, false);
  assert.equal(advance(at('intake', { measure: false }), { ...all, measure: false }).ok, true);
});

test('should need the user choice on the board when the board itself is valid (Board)', () => {
  const r = advance(at('board'), { ...all, board: { ok: true, errors: [], choice: null } });
  assert.ok(r.errors.some(e => /user's choice/.test(e)));
});

test('should skip the board only when a user answer gives a reason (ShortPath, Gate)', () => {
  const answers = { A5: 'skip: one-line doc fix', A6: 'B' };
  const ok = skip(at('board'), answers, 'A5');
  assert.equal(ok.ok, true);
  assert.equal(ok.state.step, 'lock');
  assert.deepEqual(ok.state.skipped, { board: 'A5' });
  assert.ok(skip(at('board'), answers, 'A6').errors.some(e => /reason/.test(e)));
  assert.ok(skip(at('board'), answers, 'A9').errors.some(e => /A9 not in answers/.test(e)));
});

test('should never skip the DoD, verify or retro steps when asked to (ShortPath)', () => {
  assert.deepEqual(NEVER_SKIP, ['dod', 'verify', 'retro']);
  for (const step of NEVER_SKIP) assert.ok(skip(at(step), { A1: 'skip it, no time' }, 'A1').errors.some(e => /never skipped/.test(e)), step);
  assert.equal(skip(at('done'), { A1: 'skip it now' }, 'A1').ok, false);
});

test('should infer the step from repo evidence when the run folder is gone (Resume)', () => {
  assert.equal(inferStep(none), 'intake');
  assert.equal(inferStep({ ...none, adr: true }), 'tdd');
  assert.equal(inferStep({ ...none, adr: true, pr: 'x' }), 'review');
  assert.equal(inferStep({ ...none, adr: true, pr: 'x', verify: { ok: true } }), 'retro');
  assert.equal(inferStep({ ...none, adr: true, pr: 'x', verify: { ok: true }, retro: true }), 'done');
});

test('should never resume past a step whose evidence is missing when later evidence exists (Resume)', () => {
  assert.equal(inferStep({ ...none, retro: true }), 'intake');
  assert.equal(inferStep({ ...none, adr: true, pr: 'x', retro: true }), 'review', 'a retro line before verify does not reach done');
  assert.equal(inferStep({ ...none, adr: true, verify: { ok: true } }), 'tdd');
});

test('should refuse to skip any step but the board when the user answer gives a reason (ShortPath, Gate)', () => {
  for (const step of ['intake', 'lock', 'tdd']) assert.match(skip(at(step), { A9: 'no ADR needed here' }, 'A9').errors.join(), /cannot be skipped/, step);
});

test('should report the gate of each step without moving when gate is asked', () => {
  assert.deepEqual(gate('lock', all, false), []);
  assert.equal(gate('nope', all, false).length, 1);
});

test('should read the chosen variant id when the board answer starts with it (Board)', () => {
  const board = { question: 'Q24', variants: [{ id: 'A' }, { id: 'B' }] };
  assert.equal(boardChoice(board, { A24: 'B, with mermaid' }), 'B');
  assert.equal(boardChoice(board, { A24: 'C' }), null);
  assert.equal(boardChoice(board, {}), null);
  assert.equal(boardChoice({ question: 'x' }, { A24: 'A' }), null);
});

// Step / happy
test('should mark the run reviewed when it leaves the step review and only then', () => {
  assert.deepEqual(advance(at('review'), all).state, at('verify', { reviewed: true }));
  assert.equal('reviewed' in advance(at('tdd'), all).state, false);
});

// Late / fail
// no mutation operator edits the lines this test guards
// allow: Kill Late
test('should refuse to leave verify when the evidence holds a review error', () => {
  const late = { ok: false, errors: ['review: commit abc changes a.js'], notes: [] };
  assert.deepEqual(advance(at('verify'), { ...all, review: late }).errors, late.errors);
  assert.deepEqual(gate('verify', { verify: { ok: true } }, false), [], 'no review evidence: nothing to check');
});

// Quick / fail
test('should name the pull request body and the review together when both are wrong in the step review', () => {
  assert.deepEqual(gate('review', { ...none, pr: 'x', prWhy: { errors: ['PR body: no Why'] } }, false), ['PR body: no Why', 'review: no round']);
  assert.deepEqual(gate('review', { pr: 'x' }, false), ['review: no review yet']);
});

// Skip / fail
test('should name the skipped field of the record when skip is asked in the step review', () => {
  const r = skip(at('review'), { A9: 'no time for a review' }, 'A9');
  assert.equal(r.ok, false);
  assert.match(r.errors.join(), /"skipped": "A<n>"\} in RUN\/review\.json/);
});
