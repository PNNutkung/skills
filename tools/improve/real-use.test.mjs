// Tests for improve.mjs next with merged fixes, and for the cost on a page (integration, in this process; ADR 0049).
// Run: node --test tools/improve/real-use.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BACK, LATER, LOG, SIGNALS, TWICE, URL, examined, file, fixture, git, merged, opened, pageText, passed, put, readPage, row, signal } from './fixtures/kit.mjs';

describe('improve.mjs next with a merged fix', () => {
  // FixState / happy
  it('should print watching, solved or came back when it reads main', () => {
    const base = { problem: 'slow-ci', skill: 'alpha', pr: `${URL}/pull/7` };
    assert.deepEqual(passed(merged({ quiet: 2 }).improve('next')).fixes, [{ ...base, state: 'watching', quiet: 2, needed: 5 }]);
    assert.deepEqual(passed(merged({ quiet: 5 }).improve('next')).fixes, [{ ...base, state: 'solved', quiet: 5, needed: 5 }]);
    const fx = merged({ quiet: 1, again: true }), out = passed(fx.improve('next'));
    assert.deepEqual([out.fixes, out.pick.problem], [[{ ...base, state: 'came back', quiet: 1, needed: 5, proof: BACK }], 'slow-ci']);
    assert.equal(git(fx.repo, 'status', '--porcelain'), '');
  });

  // FixState / fail
  it('should not show a page when it is not a pass, a cut or only on the branch', () => {
    const extra = { 'docs/wiki/experiments/slow-ci-2.md': pageText('slow-ci', { verdict: 'refused' }), 'docs/wiki/experiments/cut-alpha-1.md': pageText('cut-alpha', { turn: 'cut', text: 'x' }) };
    const fx = merged({ extra });
    put(fx.repo, 'docs/wiki/experiments/fine-1.md', pageText('fine'));
    fx.commit('only here');
    assert.deepEqual(passed(fx.improve('next')).fixes.map(f => f.problem), ['slow-ci']);
  });

  // FixState / edge
  it('should count nothing after the fix when main has no retro log or an unknown first commit', () => {
    const fx = merged({ again: true });
    fx.onMain({ [SIGNALS]: file(...TWICE, { ...fx.back, base: 'b'.repeat(40), date: '2026-01-07' }), [LOG]: row('2026-01-07', 'nut/back', 1) });
    assert.equal(passed(fx.improve('next')).fixes[0].state, 'watching');
    git(fx.repo, 'rm', '-q', LOG);
    fx.commit('no log');
    git(fx.repo, 'push', '-q', '-f', 'origin', 'HEAD:main');
    assert.deepEqual([passed(fx.improve('next')).fixes[0].quiet, passed(fx.improve('next')).fixes[0].needed], [0, 5]);
  });

  // FixState / edge
  it('should not count a work when its first commit is older than the fix', () => {
    const fx = merged({ again: true }), old = git(fx.repo, 'rev-parse', `${fx.fix}^`);
    fx.onMain({ [SIGNALS]: file(...TWICE, { ...fx.back, base: old }) });
    assert.deepEqual([passed(fx.improve('next')).fixes[0].state, passed(fx.improve('next')).pick], ['watching', null]);
  });
});

describe('the cost on the page of a round', () => {
  const cost = [signal({ minutes: 12, tokens: 3400 }), signal({ date: '2026-01-05', work: 'nut/two', proof: `${URL}/pull/2` })];
  const pageOf = signals => { const fx = opened({ signals }); passed(fx.improveAt(LATER, 'report', '--stopped', 'x')); return readPage(fx, 'slow-ci-1').body; };

  // CostPage / happy
  it('should show the minutes and the tokens when a case was measured', () => {
    assert.ok(pageOf(cost.slice(0, 1).concat({ ...cost[1], minutes: 3, tokens: 100 })).includes('| lost before the round | 15 minutes, 3500 weighted tokens |'));
  });

  // CostPage / edge
  it('should say how many cases have the middle cost when only some were measured', () => {
    assert.ok(pageOf(cost).includes('| lost before the round | 24 minutes, 6800 weighted tokens (1 of 2 cases not measured) |'));
  });

  // CostPage / edge
  it('should show the cost when no round was open and no session can be read', () => {
    const fx = fixture({ signals: cost });
    passed(fx.improve('report', '--stopped', 'x'));
    const { body } = readPage(fx, 'slow-ci-1');
    assert.ok(body.includes('| lost before the round | 24 minutes, 6800 weighted tokens (1 of 2 cases not measured) |') && body.includes('| tokens of the proposer | unknown |'), body);
  });

  // CostPage / fail
  it('should say not measured when no case of the problem was measured', () => {
    assert.ok(pageOf(TWICE).includes('| lost before the round | not measured |'));
    assert.ok(pageOf([...TWICE, signal({ problem: 'other', finding: 'F9', minutes: 4, tokens: 4 })]).includes('| lost before the round | not measured |'));
  });
});

describe('a repo from before ADR 0049', () => {
  // OldSame / happy
  it('should keep the fields and the numbers of today when no line has a cost', () => {
    const { pick, waiting, needsCode, turn } = passed(fixture({ signals: TWICE }).improve('next'));
    assert.deepEqual([pick, waiting, needsCode], [{ problem: 'slow-ci', skill: 'alpha', fix: 'text', times: 2, date: '2026-01-05', seen: TWICE.map(({ text, proof }) => ({ text, proof })) }, [], []]);
    assert.equal(turn.problem, 'slow-ci');
  });

  // OldSame / edge
  it('should accept old lines next to new ones when the file is checked', () => {
    const fx = fixture({ signals: [...TWICE, signal({ finding: 'F9', minutes: 1, tokens: 2, base: 'a'.repeat(40) })] });
    assert.equal(passed(fx.signals('check')).signals, 3);
  });

  // OldSame / fail
  it('should end a round when it was opened before the new fields', () => {
    const { fx, commit, report } = examined();
    assert.equal(passed(report(fx.whole(commit), '--pr', '12')).verdict, 'pass');
    assert.ok(readPage(fx, 'slow-ci-1').body.includes('| lost before the round | not measured |'));
  });
});
