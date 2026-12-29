// Tests for improve.mjs and the cost on the page of a round, also with old lines (integration, in this process; ADR 0050).
// Run: node --test tools/improve/cost-page.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LATER, TWICE, URL, examined, fixture, opened, passed, readPage, signal } from './fixtures/kit.mjs';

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

  // CostPage / edge
  it('should say not measured when Nut only named the problem', () => {
    assert.ok(pageOf([signal({ problem: 'other', minutes: 4, tokens: 4 }), signal({ work: 'asked', finding: '#5', proof: `${URL}/issues/5`, asked: true })]).includes('| lost before the round | not measured |'));
  });

  // CostPage / fail
  it('should say not measured when no case of the problem was measured', () => {
    assert.ok(pageOf(TWICE).includes('| lost before the round | not measured |'));
    assert.ok(pageOf([...TWICE, signal({ problem: 'other', finding: 'F9', minutes: 4, tokens: 4 })]).includes('| lost before the round | not measured |'));
  });
});

describe('a repo from before ADR 0050', () => {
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
