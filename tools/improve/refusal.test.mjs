// Tests for improve.mjs report: results of the gate that are no pass (integration, in this process; ADR 0040).
// Run: node --test tools/improve/refusal.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { examined, get, git, passed, put, readPage, refused, takeBack } from './fixtures/kit.mjs';

describe('a result that is no pass', () => {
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
    assert.match(refused(report({ ...pass, commit: 'a'.repeat(40) })), /aaaaaaaaaaaa is not a candidate of this round/);
    assert.match(refused(report({ commit, spentUsd: 1, practice: { ok: true, kind: 'add', reasons: [] } })), /after gate\.mjs final/);
    assert.match(refused(report(pass)), /give --pr N/);
    assert.match(refused(report({}), 2), /it has no commit/);
    assert.match(refused(fx.improve('report', '--result', 'no such file'), 2), /it has no commit/);
    assert.match(refused(fx.improve('report'), 2), /--result FILE or --stopped/);
    assert.match(refused(fx.improve('report', '--result', 'x', '--stopped', 'y'), 2), /--result FILE or --stopped/);
    assert.ok(fx.hasRound());
  });
});
