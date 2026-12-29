// Tests for improve.mjs after a fix that came back (integration, in this process; ADR 0049).
// Run: node --test tools/improve/replace.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALPHA, CAP_RULE, LATER, SIGNALS, TWICE, URL, file, fixture, get, git, merged, pageText, passed, put, refused } from './fixtures/kit.mjs';

describe('the round after a fix that came back', () => {
  // Replace / happy
  it('should name the lines of the old fix and accept a text when they are gone', () => {
    const fx = merged({ again: true }), out = passed(fx.improve('start'));
    assert.deepEqual([out.replace, out.round.replace], [{ pr: `${URL}/pull/7`, lines: [CAP_RULE.trim()] }, { pr: `${URL}/pull/7`, lines: [CAP_RULE.trim()] }]);
    fx.session('s', { input_tokens: 1 });
    put(fx.repo, ALPHA, get(fx.repo, ALPHA).replace(CAP_RULE, 'Split a shard over 90 s.\n'));
    passed(fx.improveAt(LATER, 'candidate', '--commit', fx.commit('replace')));
  });

  // Replace / fail
  it('should refuse a candidate when it only adds one more rule', () => {
    const fx = merged({ again: true });
    passed(fx.improve('start'));
    fx.session('s', { input_tokens: 1 });
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', fx.edit('Two.\n'))), /^the text still has 1 line of the fix that came back \(https:\S+\/pull\/7\): replace it, do not add one more rule: "Give each shard a cap\."$/m);
    put(fx.repo, ALPHA, get(fx.repo, ALPHA).replace(CAP_RULE, `  ${CAP_RULE}`));
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', fx.commit('only moved'))), /still has 1 line/);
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

  // TwoFails / fail
  it('should open no round when 2 merged fixes came back', () => {
    const fx = merged({ again: true });
    fx.onMain({ 'docs/wiki/experiments/slow-ci-2.md': pageText('slow-ci', { id: 'slow-ci-2' }) });
    const base = git(fx.repo, 'rev-parse', 'origin/main');
    fx.onMain({ [SIGNALS]: file(...TWICE, { ...fx.back, base }) });
    const out = passed(fx.improve('next'));
    assert.deepEqual([out.fixes.map(f => f.state), out.pick, out.needsCode.map(p => p.why)], [['came back', 'came back'], null, ['2 merged fixes came back: Nut decides what comes next']]);
    assert.equal(passed(fx.improve('start')).round.problem, 'cut-alpha', 'after 2 rounds a cut is due');
  });
});
