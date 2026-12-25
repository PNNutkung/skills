// Tests for improve.mjs report: which result of the gate is a pass (integration, in this process; ADR 0040).
// Run: node --test tools/improve/result.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALPHA, examined, passed, readPage, refused } from './fixtures/kit.mjs';

describe('the result of the gate', () => {
  // Report / happy
  it('should judge the scores itself when the file is the posted result', () => {
    const { fx, commit, report } = examined();
    assert.equal(passed(report(fx.whole(commit), '--pr', '12')).verdict, 'pass');
    assert.equal(readPage(fx, 'slow-ci-1').data.kind, 'add');
  });

  // Report / fail
  it('should not take a pass when a part of the result is missing, wrong or of another text', () => {
    const { fx, commit, report } = examined(), good = fx.whole(commit), yes = { ok: true, kind: 'add', reasons: [] }, bad = change => { const r = structuredClone(good); change(r); return r; };
    for (const data of [{ commit, spentUsd: 1, verdict: yes }, bad(r => { r.after.commit = 'a'.repeat(40); }), bad(r => { delete r.candidates; }), bad(r => { r.after.complete = false; }), { commit, spentUsd: 1, verdict: yes, result: bad(r => { r.commit = r.after.commit = 'a'.repeat(40); }) }]) {
      assert.match(refused(report(data, '--pr', '12')), /no whole result for this commit/);
    }
    const both = change => bad(r => { for (const t of [r.before, r.after]) change(t); });
    for (const [data, why] of [
      [bad(r => { r.after.skills.alpha.hash = 'x'; }), /another text than the commit/], [bad(r => { r.before.skills.alpha.hash = 'x'; }), /another text of alpha than the one on main/],
      [both(t => { t.model = 'cheap'; }), /another model/], [both(t => { t.skills.alpha.caseHash = 'z'; }), /other cases of alpha than main/],
      [both(t => { const { practice } = t.skills.alpha, { fine, 'slow-ci': slow } = practice.cases; practice.cases = { fine, madeup: slow }; }), /other cases of alpha than main/],
    ]) assert.match(refused(report(data, '--pr', '12')), why);
    for (const spentUsd of [undefined, null, -1, '1']) assert.match(refused(report({ ...good, spentUsd }, '--pr', '12'), 2), /has no cost/);
    for (const [ok, reasons] of [[false], [false, []], [false, [1]], ['false', []]]) assert.match(refused(report({ commit, spentUsd: 1, verdict: { ok, reasons } }), 2), /says no and gives no reasons/);
    assert.ok(fx.hasRound());
  });

  // Report / fail
  it('should not take a pass when main or the branch has another text than the exam', () => {
    const first = examined();
    first.fx.edit('Three.\n');
    assert.match(refused(first.report(first.fx.whole(first.commit), '--pr', '12')), /HEAD has another text of alpha/);
    const second = examined(), whole = second.fx.whole(second.commit);
    second.fx.onMain({ [ALPHA]: 'Other.\n' });
    assert.match(refused(second.report(whole, '--pr', '12')), /merge main into the branch first/);
  });

  // Report / edge
  it('should show the higher cost when the two costs of the file are not the same', () => {
    const { fx, commit, report } = examined();
    passed(report({ commit, spentUsd: 0, result: fx.whole(commit) }, '--pr', '12'));
    assert.equal(readPage(fx, 'slow-ci-1').data.costUsd, '1.5');
  });
});
