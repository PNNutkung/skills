// Tests for improve.mjs candidate: the limits of a change (integration, in this process; ADR 0040).
// Run: node --test tools/improve/candidate.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALPHA, LATER, git, opened, passed, put, refused } from './fixtures/kit.mjs';

describe('improve.mjs candidate', () => {
  // Prop / fail
  it('should refuse when the change is over a limit of the gate or is another skill', () => {
    const try1 = make => { const fx = opened(); return refused(fx.improveAt(LATER, 'candidate', '--commit', make(fx))); };
    assert.match(try1(fx => fx.edit('x\n'.repeat(7))), /7 changed lines, the limit is 6/);
    assert.match(try1(fx => fx.edit('x'.repeat(400))), /bytes, the cap is 400/);
    assert.match(try1(fx => { fx.edit('Two.\n'); put(fx.repo, 'evals/alpha/slow-ci/prompt.md', 'easy'); return fx.commit('easy exam'); }), /evals\/alpha\/slow-ci\/prompt\.md is not part of a loop change/);
    assert.match(try1(fx => fx.edit('Two.\n', 'skills/beta/SKILL.md')), /the round is for alpha, this commit changes beta/);
    assert.match(try1(fx => { fx.onMain({ [ALPHA]: 'Other text.\n' }); return fx.edit('Two.\n'); }), /merge main into the branch first/);
  });

  // Prop / fail
  it('should refuse when main has no settings of the exam', () => {
    const fx = opened(), commit = fx.edit('Two.\n');
    git(fx.repo, 'checkout', '-q', 'main');
    git(fx.repo, 'rm', '-q', 'tools/exam/settings.json');
    fx.commit('no settings');
    git(fx.repo, 'push', '-q', 'origin', 'main');
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', commit), 2), /settings\.json is not JSON/);
  });

  // Prop / edge
  it('should refuse the 4th candidate when the round already has 3 other ones', () => {
    const fx = opened(), ask = commit => fx.improveAt(LATER, 'candidate', '--commit', commit), first = fx.edit('1\n');
    for (const [i, commit] of [first, fx.edit('2\n'), fx.edit('3\n')].entries()) assert.equal(passed(ask(commit)).candidates, i + 1);
    assert.equal(passed(ask(first)).candidates, 3);
    assert.match(refused(ask(fx.edit('4\n'))), /4 candidates, the limit is 3/);
  });
});
