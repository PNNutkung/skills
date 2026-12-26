// Integration: `workflow.mjs merge-check` in-process on a real git repo with a bare origin and fake gh and glab functions (ADR 0044):
// the later yes of the user.
// The fixture may merge; each test changes one thing and expects the one reason that names it.
// flags: defaults (no test sets a flag of this skill)
// Run: node --test skills/dev-workflow/merge.check.ask.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { answer, inRepo, red } from './fixtures/merge.mjs';

const passes = async (fx, choice = 'A', argv = []) => assert.deepEqual(await fx.verdict(argv), { code: 0, ok: true, commit: fx.head(), choice, reasons: [], saved: fx.head() });
/** exit 1, the reasons, and nothing in RUN/merge.json that lets the merge run */
async function refused(fx, argv = [], deps) {
  const r = await fx.verdict(argv, deps);
  assert.deepEqual([r.code, r.ok, r.saved, r.reasons?.length > 0], [1, false, null, true], JSON.stringify(r));
  return r.reasons;
}

describe('the later yes of the user', { concurrency: true }, () => {
  // AskAgain / happy
  test('should pass for this commit when the user said yes after the reasons', inRepo(async fx => {
    red(fx);
    const reasons = (await refused(fx)).join('\n');
    for (const name of [/ci\/old\b/, /ci\/older/]) assert.match(reasons, name);
    assert.deepEqual([fx.mergeJson().ok, fx.mergeJson().commit], [false, fx.head()]);
    answer(fx, 'A5');
    await passes(fx, 'A5', ['--answer', 'A5']);
    assert.deepEqual(fx.mergeJson().answers, { A5: fx.head() });
  }));

  // AskAgain / happy
  test('should pass when the user chose to be asked and then said yes', inRepo(async fx => {
    await refused(fx);
    answer(fx, 'A5');
    await passes(fx, 'A5', ['--answer', 'A5']);
  }, { merge: 'C' }));

  // AskAgain / fail
  test('should refuse the answer when it was given for another commit', inRepo(async fx => {
    red(fx);
    await refused(fx);
    answer(fx, 'A5');
    await passes(fx, 'A5', ['--answer', 'A5']);
    const first = fx.head();
    fx.commit({ 'docs/notes.md': 'one more\n' });
    await refused(fx);
    answer(fx, 'A5'); // the same id with a new time: it still belongs to the first commit
    assert.match((await refused(fx, ['--answer', 'A5'])).join('\n'), /\bA5\b/);
    assert.equal(fx.mergeJson().answers.A5, first);
    fx.write(fx.run, 'answers.md', `A6: yes, this one too\ntime: ${new Date().toISOString()}\n`);
    await passes(fx, 'A6', ['--answer', 'A6']);
  }));

  // AskAgain / fail
  for (const [state, prepare] of [
    ['is not in the answers of the run', fx => answer(fx, 'A9')],
    ['is older than the refusal', fx => answer(fx, 'A5', '2026-01-04T00:00:00.000Z')],
    ['is 2 seconds older than the refusal', fx => answer(fx, 'A5', new Date(Date.parse(fx.mergeJson().at) - 2000).toISOString())],
    ['has no time', fx => answer(fx, 'A5', null)],
  ]) {
    test(`should refuse when the answer ${state}`, inRepo(async fx => {
      red(fx);
      await refused(fx);
      prepare(fx);
      assert.match((await refused(fx, ['--answer', 'A5'])).join('\n'), /\bA5\b/);
    }));
  }

  // AskAgain / fail
  test('should refuse the answer when this commit was never refused', inRepo(async fx => {
    red(fx);
    answer(fx, 'A5');
    await refused(fx, ['--answer', 'A5']);
  }));

  // AskAgain / fail
  test('should refuse the answer when the pull request holds another commit than HEAD', inRepo(async fx => {
    red(fx);
    await refused(fx);
    answer(fx, 'A5');
    fx.server.pr.sha = fx.codeSha;
    assert.match((await refused(fx, ['--answer', 'A5'])).join('\n'), new RegExp(fx.codeSha.slice(0, 7)));
  }));

  // AskAgain / edge
  test('should pass when the answer has two lines and its time is the second of the refusal', inRepo(async fx => {
    red(fx);
    await refused(fx);
    fx.write(fx.run, 'answers.md', `A5: merge it anyway\nthe broken check is old\ntime: ${fx.mergeJson().at.replace(/\.\d+Z$/, 'Z')}\n`);
    await passes(fx, 'A5', ['--answer', 'A5']);
  }));

  // AskAgain / edge
  test('should pass when merge-check refused again between the first refusal and the answer', inRepo(async fx => {
    red(fx);
    await refused(fx);
    answer(fx, 'A5');
    await refused(fx);
    await passes(fx, 'A5', ['--answer', 'A5']);
  }));
});
