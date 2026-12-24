// Tests for improve.mjs report: which result of the gate counts (integration, in this process; ADR 0040).
// Run: node --test tools/improve/result.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALPHA, examined, get, git, passed, put, readPage, refused, takeBack } from './fixtures/kit.mjs';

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
      refused(report(data, '--pr', '12'), /no whole result for this commit/);
    }
    const both = change => bad(r => { for (const t of [r.before, r.after]) change(t); });
    for (const [data, why] of [
      [bad(r => { r.after.skills.alpha.hash = 'x'; }), /another text than the commit/], [bad(r => { r.before.skills.alpha.hash = 'x'; }), /another text of alpha than the one on main/],
      [both(t => { t.model = 'cheap'; }), /another model/], [both(t => { t.skills.alpha.caseHash = 'z'; }), /other cases of alpha than main/],
      [both(t => { const { practice } = t.skills.alpha, { fine, 'slow-ci': slow } = practice.cases; practice.cases = { fine, madeup: slow }; }), /other cases of alpha than main/],
    ]) refused(report(data, '--pr', '12'), why);
    for (const spentUsd of [undefined, null, -1, '1']) refused(report({ ...good, spentUsd }, '--pr', '12'), /has no cost/, 2);
    for (const [ok, reasons] of [[false], [false, []], [false, [1]], ['false', []]]) refused(report({ commit, spentUsd: 1, verdict: { ok, reasons } }), /says no and gives no reasons/, 2);
    assert.ok(fx.hasRound());
  });

  // Report / fail
  it('should not take a pass when main or the branch has another text than the exam', () => {
    const first = examined();
    first.fx.edit('Three.\n');
    refused(first.report(first.fx.whole(first.commit), '--pr', '12'), /HEAD has another text of alpha/);
    const second = examined(), whole = second.fx.whole(second.commit);
    second.fx.onMain({ [ALPHA]: 'Other.\n' });
    refused(second.report(whole, '--pr', '12'), /merge main into the branch first/);
  });

  // Report / edge
  it('should show the higher cost when the two costs of the file are not the same', () => {
    const { fx, commit, report } = examined();
    passed(report({ commit, spentUsd: 0, result: fx.whole(commit) }, '--pr', '12'));
    assert.equal(readPage(fx, 'slow-ci-1').data.costUsd, '1.5');
  });

  // Report / fail
  it('should record a refusal when any part of the file says no or the scores are lower', () => {
    const { fx, commit, report } = examined(), no = { ok: false, reasons: ['alpha scores lower'] }, low = fx.whole(commit, { 'slow-ci': 1, fine: 0 });
    takeBack(fx);
    for (const data of [{ commit, spentUsd: 1, verdict: { ok: 'false', reasons: no.reasons }, result: fx.whole(commit) }, { ...no, commit, spentUsd: 1, verdict: { ok: true, reasons: ['alpha scores lower'] } }, low, { commit, spentUsd: 1, verdict: { ok: true, reasons: [] }, result: low }]) {
      const round = get(fx.repo, '.git/improve-round.json'), out = passed(report(data));
      assert.equal(out.verdict, 'refused');
      assert.match(out.reasons.join(), /lower|no score is higher/);
      git(fx.repo, 'clean', '-fdq');
      put(fx.repo, '.git/improve-round.json', round);
    }
  });

  // Report / edge
  it('should show no score and no cost when the exam stopped before the first table was whole', () => {
    const { fx, commit, report } = examined(), { after } = fx.whole(commit);
    takeBack(fx);
    passed(report({ ok: false, reasons: ['the exam broke'], commit, spentUsd: 0, after }));
    const { data } = readPage(fx, 'slow-ci-1');
    assert.deepEqual([data.practice, data.hidden, data.costUsd], ['not measured', 'not measured', '0']);
  });

  // Report / fail
  it('should refuse when the result is not one of this round or the exam is not finished', () => {
    const { fx, commit, report } = examined(), pass = fx.whole(commit);
    refused(report({ ...pass, commit: 'a'.repeat(40) }), /aaaaaaaaaaaa is not a candidate of this round/);
    refused(report({ commit, spentUsd: 1, practice: { ok: true, kind: 'add', reasons: [] } }), /after gate\.mjs final/);
    refused(report(pass), /give --pr N/);
    refused(report({}), /it has no commit/, 2);
    refused(fx.improve('report'), /--result FILE or --stopped/, 2);
    refused(fx.improve('report', '--result', 'x', '--stopped', 'y'), /--result FILE or --stopped/, 2);
    assert.ok(fx.hasRound());
  });
});
