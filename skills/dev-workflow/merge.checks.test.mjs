// Unit and fuzz: judgeChecks (ADR 0044, condition 7 of merge-check): which checks of the commit are a reason to ask. Pure, no IO.
// Run: node --test skills/dev-workflow/merge.checks.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { judgeChecks } from './merge.mjs';

const green = (name = 'unit') => ({ name, state: 'green' });
const skipped = (name = 'docs only') => ({ name, state: 'skipped' });
const pending = name => ({ name, state: 'pending' });
const failed = name => ({ name, state: 'failed' });
const lost = name => ({ name, state: 'failed', noMachine: true });
const judge = (checks, choice = 'A', notCounted = []) => judgeChecks(checks, { choice, notCounted });

describe('the checks of a commit that may merge', () => {
  // MergeStrict / happy
  for (const [state, checks, choice, notCounted] of [
    ['every check is green', [green('unit'), green('lint')], 'A', []],
    ['the others are skipped', [green(), skipped()], 'A', []],
    ['the pending one is not counted', [green(), pending('exam-gate')], 'A', ['exam-gate']],
    ['two pending ones are not counted', [green(), pending('exam-gate'), pending('bot')], 'B', ['bot', 'exam-gate']],
    ['a name that is not counted is not there', [green()], 'A', ['exam-gate']],
  ]) test(`should give no reason when ${state}`, () => assert.deepEqual(judge(checks, choice, notCounted), []));

  // NoMachine / happy
  for (const [state, checks, notCounted] of [
    ['one job got no machine', [green(), lost('macos')], []],
    ['two jobs got no machine', [green(), lost('macos 22'), lost('macos 24')], []],
    ['a pending check beside it is not counted', [green(), lost('macos'), pending('exam-gate')], ['exam-gate']],
  ]) test(`should give no reason with choice B when ${state}`, () => assert.deepEqual(judge(checks, 'B', notCounted), []));
});

describe('the checks of a commit that must ask', () => {
  // MergeStrict / fail
  for (const [state, checks, notCounted, named] of [
    ['a check failed', [green(), failed('lint')], [], /lint/],
    ['a check is pending', [green(), pending('e2e')], [], /e2e/],
    ['another pending check is not counted', [green(), pending('e2e'), pending('exam-gate')], ['exam-gate'], /e2e/],
  ]) {
    test(`should give one reason that names the check when ${state}`, () => {
      for (const choice of ['A', 'B']) {
        const reasons = judge(checks, choice, notCounted);
        assert.equal(reasons.length, 1, JSON.stringify(reasons));
        assert.match(reasons[0], named);
      }
    });
  }

  // MergeStrict / edge
  for (const [state, checks] of [['the list is empty', []], ['every check is skipped', [skipped('a'), skipped('b')]]]) {
    test(`should give a reason when ${state}`, () => assert.equal(judge(checks).length, 1));
  }

  // MergeStrict / edge
  test('should give a reason when the only check is pending and not counted', () => {
    assert.equal(judge([pending('exam-gate')], 'A', ['exam-gate']).length, 1);
  });

  // MergeStrict / edge
  test('should name the check when it failed although it is not counted while pending', () => {
    assert.match(judge([green(), failed('exam-gate')], 'A', ['exam-gate']).join('\n'), /exam-gate/);
  });

  // MergeStrict / edge
  test('should name each check when several stop the merge', () => {
    const text = judge([green(), failed('lint'), pending('e2e'), failed('unit 2')]).join('\n');
    for (const name of [/lint/, /e2e/, /unit 2/]) assert.match(text, name);
  });

  // NoMachine / fail
  test('should name the job when it got no machine but the choice is A', () => {
    assert.match(judge([green(), lost('macos')], 'A').join('\n'), /macos/);
  });

  // NoMachine / fail
  test('should name the failed check when another job got no machine with choice B', () => {
    assert.match(judge([green(), lost('macos'), failed('lint')], 'B').join('\n'), /lint/);
  });

  // NoMachine / edge
  test('should give a reason when no job at all got a machine with choice B', () => {
    assert.notDeepEqual(judge([lost('macos'), lost('ubuntu'), skipped()], 'B'), []);
  });
});

// ---------------------------------------------------------------- fuzz
/** mulberry32: the same lists in each run, so a failure can be run again from its seed */
const random = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};
const NAMES = ['unit', 'lint', 'macos', 'exam-gate', 'a, b', 'unit ', '', '__proto__', 'constructor', 'ทดสอบ'];
function randomCase(seed) {
  const r = random(seed), pick = list => list[Math.floor(r() * list.length)];
  // most lists are short and mostly green: a list that may merge has to come up often too
  const checks = Array.from({ length: Math.floor(r() * 7) }, () => {
    const state = pick(['green', 'green', 'green', 'skipped', 'pending', 'failed', 'lost']);
    return state === 'lost' ? lost(pick(NAMES)) : { name: pick(NAMES), state };
  });
  return { checks, choice: pick(['A', 'B']), notCounted: NAMES.filter(() => r() < 0.3) };
}

describe('judgeChecks on random lists', () => {
  // MergeStrict / edge
  test('should never give an empty list when a check failed on a machine or is pending and counted', () => {
    let seen = 0;
    for (let seed = 1; seed <= 4000; seed++) {
      const { checks, choice, notCounted } = randomCase(seed);
      const stops = checks.some(c => (c.state === 'failed' && !c.noMachine) || (c.state === 'pending' && !notCounted.includes(c.name)));
      if (!stops) continue;
      seen++;
      assert.notDeepEqual(judge(checks, choice, notCounted), [], `seed ${seed}: ${JSON.stringify({ checks, choice, notCounted })}`);
    }
    assert.ok(seen > 500, `the generator made only ${seen} lists that must stop`);
  });

  // NoMachine / edge
  test('should give an empty list only when one check is green and nothing else stops the merge', () => {
    let passed = 0;
    for (let seed = 1; seed <= 4000; seed++) {
      const { checks, choice, notCounted } = randomCase(seed);
      const fine = c => ['green', 'skipped'].includes(c.state) || (c.state === 'pending' && notCounted.includes(c.name)) || (c.noMachine === true && choice === 'B');
      const may = checks.some(c => c.state === 'green') && checks.every(fine);
      if (may) passed++;
      assert.equal(judge(checks, choice, notCounted).length === 0, may, `seed ${seed}: ${JSON.stringify({ checks, choice, notCounted })}`);
    }
    assert.ok(passed > 300, `the generator made only ${passed} lists that may merge`);
  });
});
