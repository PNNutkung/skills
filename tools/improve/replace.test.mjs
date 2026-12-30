// Tests for improve.mjs start after a fix that came back (integration, in this process; ADR 0050).
// Run: node --test tools/improve/replace.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALPHA, CAP_RULE, LATER, SIGNALS, TWICE, URL, file, fixture, get, merged, passed, put, signal } from './fixtures/kit.mjs';

describe('the round after a fix that came back', () => {
  // Replace / happy
  it('should name the lines of the old fix and accept a text when they are gone', () => {
    const fx = merged({ again: true }), out = passed(fx.improve('start'));
    assert.deepEqual([out.replace, out.round.replace], [{ pr: `${URL}/pull/7`, lines: [CAP_RULE.trim()] }, { pr: `${URL}/pull/7`, lines: [CAP_RULE.trim()] }]);
    fx.session('s', { input_tokens: 1 });
    put(fx.repo, ALPHA, get(fx.repo, ALPHA).replace(CAP_RULE, 'Split a shard over 90 s.\n'));
    passed(fx.improveAt(LATER, 'candidate', '--commit', fx.commit('replace')));
  });

  // Replace / edge
  it('should ask for nothing when the lines are gone, were there before or have no words', () => {
    for (const rule of ['One rule.\n', '---\n', '']) {
      const out = passed(merged({ again: true, rule }).improve('start'));
      assert.ok(!('replace' in out) && !('replace' in out.round), rule);
    }
    const gone = merged({ again: true, extra: { [ALPHA]: 'Another text.\n' } });
    assert.ok(!('replace' in passed(gone.improve('start'))));
  });

  // Replace / edge
  it('should ask for nothing when the problem never had a fix', () => assert.ok(!('replace' in passed(fixture({ signals: TWICE }).improve('start')))));

  // Replace / edge
  it('should name the lines when the page came to main in a commit after the rule', () => {
    assert.deepEqual(passed(merged({ again: true, isRebase: true }).improve('start')).replace.lines, [CAP_RULE.trim()]);
  });

  // Replace / edge
  it('should ask for nothing when Nut named the problem again and no case came', () => {
    const asked = skill => signal({ date: '2099-01-01', work: 'asked', finding: '#5', skill, proof: `${URL}/issues/5`, asked: true });
    const fx = merged({ extra: { [SIGNALS]: file(...TWICE, asked('alpha')) } });
    assert.ok(!('replace' in passed(fx.improve('start'))));
  });

  // Replace / edge
  it('should ask for nothing when Nut names another skill after a fix that came back', () => {
    const asked = signal({ date: '2099-01-02', work: 'asked', finding: '#5', skill: 'beta', proof: `${URL}/issues/5`, asked: true }), fx = merged({ again: true, files: { 'skills/beta/SKILL.md': '---\nname: beta\n---\nOne rule.\nAn older good rule.\n' } });
    fx.onMain({ [SIGNALS]: file(...TWICE, fx.back, asked), 'evals/beta/slow-ci/prompt.md': 'x' });
    fx.score('alpha', 'beta');
    const out = passed(fx.improve('start'));
    assert.deepEqual([out.edit, 'replace' in out], ['skills/beta/SKILL.md', false]);
  });
});
