// Integration: `workflow.mjs merge-check` in-process on a real git repo with a bare origin and fake gh and glab functions (ADR 0044):
// what a later yes covers when the reasons change after it.
// The fixture may merge; each test changes one thing and expects the one reason that names it.
// flags: defaults (no test sets a flag of this skill)
// Run: node --test skills/dev-workflow/merge.check.reason.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { TAKEN_BACK, answer, inRepo, red } from './fixtures/merge.mjs';

const passes = async (fx, choice = 'A', argv = []) => assert.deepEqual(await fx.verdict(argv), { code: 0, ok: true, commit: fx.head(), choice, reasons: [], saved: fx.head() });
/** exit 1, the reasons, and nothing in RUN/merge.json that lets the merge run */
async function refused(fx, argv = [], deps) {
  const r = await fx.verdict(argv, deps);
  assert.deepEqual([r.code, r.ok, r.saved, r.reasons?.length > 0], [1, false, null, true], JSON.stringify(r));
  return r.reasons;
}

describe('a later yes and the reasons after it', { concurrency: true }, () => {
  // AskAgain / fail
  test('should refuse the answer and name only the new reason when a reason came after the refusal', inRepo(async fx => {
    red(fx);
    await refused(fx);
    answer(fx, 'A5');
    fx.server.statuses.push({ context: 'ci/new', state: 'failure' });
    const reasons = await refused(fx, ['--answer', 'A5']);
    assert.deepEqual([reasons.length, /ci\/new/.test(reasons[0]), fx.mergeJson().asked.length], [1, true, 3], JSON.stringify(reasons));
    fx.write(fx.run, 'answers.md', 'A5: yes\ntime: 2026-01-04T00:00:00.000Z\n');
    await refused(fx, ['--answer', 'A5']); // the refusal has a new time
    answer(fx, 'A6');
    await passes(fx, 'A6', ['--answer', 'A6']);
  }));

  // AskAgain / fail
  test('should refuse an answer that passed before when a new reason came', inRepo(async fx => {
    red(fx);
    await refused(fx);
    answer(fx, 'A5');
    await passes(fx, 'A5', ['--answer', 'A5']);
    fx.server.statuses.push({ context: 'ci/new', state: 'failure' });
    assert.match((await refused(fx, ['--answer', 'A5'])).join('\n'), /ci\/new/);
  }));

  // AskAgain / fail
  test('should refuse the answer when the user took the plan back once more after it', inRepo(async fx => {
    fx.write(fx.dodRun, 'plan.json', TAKEN_BACK);
    await refused(fx);
    answer(fx, 'A5');
    await passes(fx, 'A5', ['--answer', 'A5']);
    fx.write(fx.dodRun, 'plan.json', { ...TAKEN_BACK, time: '2026-02-01T00:00:00.000Z' });
    assert.match((await refused(fx, ['--answer', 'A5'])).join('\n'), /took the approval of the plan back/);
  }));

  // AskAgain / edge
  test('should still pass on the answer when a reason went away', inRepo(async fx => {
    red(fx);
    await refused(fx);
    answer(fx, 'A5');
    fx.server.statuses.pop();
    await refused(fx);
    await passes(fx, 'A5', ['--answer', 'A5']);
    await passes(fx, 'A5', ['--answer', 'A5']);
  }));

  // AskAgain / edge
  test('should take the pass back and keep its time when the answer does not count', inRepo(async fx => {
    await passes(fx);
    const { at } = fx.mergeJson();
    await refused(fx, ['--answer', 'A9']);
    assert.deepEqual([fx.mergeJson().at, fx.mergeJson().asked], [at, []]);
  }));
});
