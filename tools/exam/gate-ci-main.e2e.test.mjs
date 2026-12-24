// End-to-end tests of `gate.mjs ci` when main is not as it was at the exam: its cases, baseline, settings, cap and base (ADR 0036). `gh` is a fake.
// Run: node --test tools/exam/gate-ci-main.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { ADD, ciFixture, red } from './fixtures/gate-testkit.mjs';
import { TESTS_AT_ONCE, expectCode, git, json, put, putCase } from './fixtures/testkit.mjs';
import { hashAt, textBytes } from './change.mjs';
import { renderComment } from './verdict.mjs';

describe('the check exam-gate and the state of main', { concurrency: TESTS_AT_ONCE }, () => {
  // Status / fail
  it('should be red when the cases or the model of main are not the ones of the posted result', async () => {
    const setups = [[fx => putCase(join(fx.dev, 'evals'), 'alpha', 'five', 'alpha-five'), {}, /practice cases of alpha are not the ones on main/],
      [() => {}, { 'tools/exam/baseline.json': t => t.replace(/"caseHash": "\w+"/, '"caseHash": "other"') }, /renew its baseline row first/], [() => {}, { 'tools/exam/settings.json': t => t.replace('fake-model-1', 'fake-model-2') }, /the exam used fake-model-1, main names fake-model-2/]];
    for (const [prepare, files, reason] of setups) {
      const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
      fx.say(number, renderComment(fx.result(sha)));
      assert.equal((await fx.check(number))[0], 'success');
      git(fx.dev, 'checkout', '-q', '-B', 'main', 'origin/main');
      prepare(fx);
      fx.onMain(files);
      git(fx.repo, 'pull', '-q', '--ff-only', 'origin', 'main');
      red(await fx.check(number), reason);
    }
  });

  // Status / fail
  it('should be red when main has a baseline of another Claude Code or a practice case with other words', async () => {
    const setups = [[{ 'tools/exam/baseline.json': t => t.replace(/"claudeVersion": "2\.1\.\d+"/, '"claudeVersion": "2.2.0"') }, /the baseline of main is newer \(Claude Code 2\.2\.0/],
      [{ 'evals/alpha/one/prompt.md': t => `${t}Other words.\n` }, /a practice case of alpha changed on main after the baseline/]];
    const otherRow = t => { const b = JSON.parse(t); b.skills.beta.commit = 'other'; return b; };
    for (const [files, reason] of setups) {
      const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
      fx.say(number, renderComment(fx.result(sha)));
      assert.equal((await fx.check(number))[0], 'success');
      fx.onMain(files);
      git(fx.repo, 'pull', '-q', '--ff-only', 'origin', 'main');
      red(await fx.check(number), reason);
      fx.onMain({ 'tools/exam/baseline.json': otherRow });
      git(fx.repo, 'pull', '-q', '--ff-only', 'origin', 'main');
      red(await fx.check(number), reason, 'a new row of another skill changes nothing');
    }
  });

  // Status / edge
  it('should be green when the exam used a newer Claude Code or another model than an old baseline', async () => {
    for (const files of [{ 'tools/exam/baseline.json': t => t.replace(/"claudeVersion": "2\.1\.\d+"/, '"claudeVersion": "2.0.9"') }, { 'tools/exam/baseline.json': t => t.replace('"model": "fake-model-1"', '"model": "fake-model-0"') }]) {
      const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
      fx.say(number, renderComment(fx.result(sha)));
      fx.onMain(files);
      git(fx.repo, 'pull', '-q', '--ff-only', 'origin', 'main');
      assert.equal((await fx.check(number))[0], 'success');
    }
  });

  // Status / edge
  it('should be red and still count as open when the base of a loop pull request is not main', async () => {
    const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
    fx.say(number, renderComment(fx.result(sha)));
    fx.gh(s => { s.pulls[number - 1].base.ref = 'topic'; });
    red(await fx.check(number), /^the base is not main/);
    assert.equal((await fx.gate('ci', '--all')).out.checks.length, 1);
    git(fx.repo, 'checkout', '-q', 'exam/work');
    const r = await fx.gate('start');
    expectCode(r, 1);
    assert.match(r.out.reasons[0], new RegExp(`#${number} is still open`));
  });

  // Status / edge
  it('should accept other old scores when the text of main is not the one of the baseline', async () => {
    const fx = await ciFixture();
    fx.onMain({ [fx.alpha]: t => `First.\n${t}` });
    const { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD }), result = fx.result(sha);
    result.before.skills.alpha = { ...result.before.skills.alpha, hash: hashAt(fx.dev, 'origin/main', 'alpha') };
    fx.say(number, renderComment(result));
    assert.equal((await fx.check(number))[0], 'success');
  });

  // Cap / fail
  it('should be red when the text goes over the cap that a merged cut made lower', async () => {
    const roomy = await ciFixture(), size = textBytes(roomy.repo, 'HEAD');
    const fx = await ciFixture({ settings: { textCapBytes: size + 20 } }), first = fx.pull('loop/add', { [fx.alpha]: ADD });
    fx.say(first.number, renderComment(fx.result(first.sha)));
    assert.equal((await fx.check(first.number))[0], 'success');
    fx.merge(fx.pull('loop/cut', { 'skills/beta/SKILL.md': t => t.replace('Say beta-one.\n', '') }).number);
    const next = fx.pull('loop/next', { [fx.alpha]: ADD });
    fx.say(next.number, renderComment(fx.result(next.sha)));
    red(await fx.check(next.number), /the cap is \d+/);
  });

  // Status / edge
  it('should take the limits of main when the pull request changes the settings, and exit 3 when GitHub fails', async () => {
    const fx = await ciFixture(), settings = json(join(fx.repo, 'tools', 'exam', 'settings.json'));
    const { sha, number } = fx.pull('loop/wide', { [fx.alpha]: ADD, 'tools/exam/settings.json': { ...settings, loop: { linesMax: 9999, candidatesMax: 99, costMaxUsd: 999 } } });
    fx.say(number, renderComment(fx.result(sha, { candidates: 9 })));
    const r = await fx.gate('ci', '--pr', String(number));
    red([r.out.checks[0].state, r.out.checks[0].description], /settings\.json is not part of a loop change/);
    fx.gh(s => { s.fail = 'statuses'; });
    expectCode(await fx.gate('ci', '--pr', String(number)), 3);
    expectCode(await fx.gate('ci', '--pr', '99'), 3);
    fx.gh(s => { delete s.fail; s.pulls[0].head.sha = 'f'.repeat(40); });
    const late = await fx.gate('ci', '--pr', String(number));
    expectCode(late, 3);
    assert.match(late.out.reason, /new commit just now/);
    put(join(fx.repo, 'tools', 'exam', 'settings.json'), '{');
    expectCode(await fx.gate('ci', '--all'), 2);
  });
});
