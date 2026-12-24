// End-to-end tests of gate.mjs try: which score of main a candidate is compared with (ADR 0036). Git is real; `claude` and `gh` are fakes.
// Run: node --test tools/exam/gate-old-text.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { ADD, CUT, FULL_USD, PRACTICE_USD, near, opened, refused } from './fixtures/gate-testkit.mjs';
import { SECRET, TESTS_AT_ONCE, dirOf, expectCode, git, json, putCase } from './fixtures/testkit.mjs';

const PRACTICE_OF_ALPHA = ['alpha/four', 'alpha/one', 'alpha/two'].map(c => dirOf('practice', c));

describe('the scores of main in a round', { concurrency: TESTS_AT_ONCE }, () => {
  // OldText / happy
  it('should run main one time for the one skill when its text is not the one of the baseline', async () => {
    const fx = await opened();
    fx.onMain({ [fx.alpha]: t => `${t}New on main.\n` });
    const { sha } = fx.pull('loop/add', { [fx.alpha]: ADD }), from = fx.calls().length;
    const r = await fx.gate('try', '--commit', sha);
    expectCode(r, 0);
    assert.deepEqual(fx.asked(from).sort(), [dirOf('hidden', 'alpha/velvet-alpha'), ...PRACTICE_OF_ALPHA, ...PRACTICE_OF_ALPHA].sort());
    near(r.out.spentUsd, FULL_USD + PRACTICE_USD);
    near(fx.reserved('exam of alpha on main'), 2 * FULL_USD);
    rmSync(fx.cache, { recursive: true });
    const next = fx.pull('loop/next', { [fx.alpha]: t => ADD(CUT(t)) }), before = fx.calls().length;
    expectCode(await fx.gate('try', '--commit', next.sha), 0);
    assert.deepEqual(fx.asked(before).sort(), PRACTICE_OF_ALPHA, 'the scores of main are in the round');
  });

  // OldText / fail
  it('should refuse a candidate when main changed the same skill after its branch started', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD }), rule = fx.pull('loop/rule', { 'skills/beta/SKILL.md': t => `${t}More.\n` });
    fx.onMain({ [fx.alpha]: t => `New on main.\n${t}` });
    refused(await fx.gate('try', '--commit', sha), /main changed alpha after this branch started/);
    expectCode(await fx.gate('try', '--commit', rule.sha), 1);
    assert.equal(fx.round(1).candidates.length, 1, 'a change of another skill is no reason');
  });

  // OldText / edge
  it('should run main again when the model is not the one of the baseline or the skill has no baseline row', async () => {
    const settings = 'tools/exam/settings.json', file = 'tools/exam/baseline.json';
    const setups = [fx => ({ [settings]: { ...json(join(fx.repo, settings)), model: 'fake-model-2' } }), fx => ({ [file]: { ...fx.table, skills: { beta: fx.table.skills.beta } } })];
    for (const setup of setups) {
      const fx = await opened();
      fx.onMainAndHere(setup(fx));
      const { sha } = fx.pull('loop/add', { [fx.alpha]: ADD }), from = fx.calls().length;
      expectCode(await fx.gate('try', '--commit', sha), 0);
      assert.equal(fx.asked(from).filter(d => d === dirOf('practice', 'alpha/one')).length, 2);
    }
  });

  // OldText / fail
  it('should refuse with no model call when the cases are newer than the baseline row or main has no such skill', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD }), from = fx.calls().length;
    putCase(join(fx.hidden, 'cases'), 'alpha', 'velvet-more', 'alpha-three', 'WALRUS two. ');
    git(fx.hidden, 'add', '-A');
    git(fx.hidden, 'commit', '-q', '-m', 'case');
    const r = await fx.gate('try', '--commit', sha);
    refused(r, /renew its baseline row first/);
    assert.doesNotMatch(r.all, SECRET);
    git(fx.dev, 'checkout', '-q', '-B', 'main', 'origin/main');
    git(fx.dev, 'rm', '-q', '-r', 'skills/alpha');
    git(fx.dev, 'commit', '-q', '-m', 'no alpha');
    git(fx.dev, 'push', '-q', 'origin', 'main');
    refused(await fx.gate('try', '--commit', sha), /main has no skills\/alpha\/SKILL\.md/);
    assert.equal(fx.calls().length, from);
  });
});
