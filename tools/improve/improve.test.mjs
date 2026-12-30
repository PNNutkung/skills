// Tests for improve.mjs: next and start (integration, in this process; ADR 0040).
// Run: node --test tools/improve/improve.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hashAt } from '../exam/change.mjs';
import { ALPHA, NOW, SIGNALS, TWICE, URL, file, fixture, git, passed, put, refused, signal, table } from './fixtures/kit.mjs';

const pageText = (problem, date) => `---\ntype: experiment\nid: ${problem}-1\ndate: ${date}\nskill: alpha\nkind: none\ncase: ${problem}\ncommit: none\npr: ${URL}/pull/7\nverdict: refused\nreasons: x\npractice: x\nhidden: x\ncostUsd: 0\n---\nText.\n`;

describe('improve.mjs next', () => {
  // Pick / happy
  it('should pick the problem of main when it was seen in 2 pull requests', () => {
    const fx = fixture({ signals: TWICE }), out = passed(fx.improve('next'));
    assert.deepEqual([out.pick.problem, out.pick.skill, out.pick.times], ['slow-ci', 'alpha', 2]);
    assert.deepEqual(passed(fx.improve('next')), out);
    assert.ok(!('round' in out));
  });

  // Pick / fail
  it('should not count a line when it is only on the branch', () => {
    const fx = fixture({ signals: TWICE.slice(1) });
    put(fx.repo, SIGNALS, file(...TWICE));
    fx.commit('my own proof');
    assert.equal(passed(fx.improve('next')).pick, null);
  });

  // Pick / edge
  it('should stop and name the line when a line of main is broken', () => {
    assert.match(refused(fixture({ signals: `${file(...TWICE)}{\n` }).improve('next')), /signals\.jsonl:3 on main: it is not JSON/);
  });

  // PickNone / happy
  it('should pick nothing and change nothing when no problem counts', () => {
    const fx = fixture();
    assert.deepEqual(passed(fx.improve('next')), { ok: true, pick: null, needsCode: [], waiting: [], rankBy: 'count', fixes: [], turn: null });
    assert.equal(git(fx.repo, 'status', '--porcelain'), '');
  });

  // PickNone / fail
  it('should refuse to start when no problem counts', () => {
    const fx = fixture({ signals: TWICE.slice(1) });
    assert.match(refused(fx.improve('start')), /no problem counts/);
    assert.ok(!fx.hasRound());
  });

  // PickNone / edge
  it('should pick nothing when main has no signals file', () => {
    const fx = fixture();
    git(fx.repo, 'rm', '-q', SIGNALS);
    fx.commit('no file');
    git(fx.repo, 'push', '-q', 'origin', 'HEAD:main');
    assert.equal(passed(fx.improve('next')).pick, null);
  });

  // PickTried / happy
  it('should wait when main has the page of the problem and pick again when newer proof is there', () => {
    const files = { 'docs/wiki/experiments/slow-ci-1.md': pageText('slow-ci', '2026-02-01') };
    const out = passed(fixture({ signals: TWICE, files }).improve('next'));
    assert.deepEqual([out.pick, out.waiting[0].why], [null, 'tried, and no new proof since']);
    const more = signal({ finding: 'F8', date: '2026-02-02', proof: `${URL}/pull/8` });
    assert.equal(passed(fixture({ signals: [...TWICE, more], files }).improve('next')).pick.problem, 'slow-ci');
  });
});

describe('a page of main that cannot be read', () => {
  // PickTried / fail
  it('should stop and name the page when it has no case or no date', () => {
    for (const text of ['no front matter\n', pageText('slow-ci', 'soon'), pageText('', '2026-02-01')]) {
      assert.match(refused(fixture({ signals: TWICE, files: { 'docs/wiki/experiments/slow-ci-1.md': text } }).improve('next')), /slow-ci-1\.md on main has no case or no date/);
    }
  });
});

describe('improve.mjs start', () => {
  // CaseFirst / happy
  it('should open one round when main has a case that the skill fails', () => {
    const fx = fixture({ signals: TWICE }), out = passed(fx.improve('start'));
    assert.deepEqual([out.edit, out.case], [ALPHA, 'evals/alpha/slow-ci']);
    assert.deepEqual(out.round, { problem: 'slow-ci', skill: 'alpha', seen: TWICE.map(({ text, proof }) => ({ text, proof })), startedAt: NOW.toISOString(), candidates: [] });
    assert.equal(git(fx.repo, 'status', '--porcelain'), '');
    assert.match(refused(fx.improve('start')), /the round for slow-ci is open/);
    assert.deepEqual(passed(fx.improve('next')).round, out.round);
  });

  // CaseFirst / fail
  it('should say what the exam session must do when main has no such case', () => {
    const fx = fixture({ signals: TWICE.map(s => ({ ...s, problem: 'new-one' })) });
    assert.match(refused(fx.improve('start')), /main has no practice case evals\/alpha\/new-one\/: an exam session writes .* renews the baseline row of alpha.* Nut merges/);
    put(fx.repo, 'evals/alpha/new-one/prompt.md', 'mine');
    fx.commit('my own case');
    assert.match(refused(fx.improve('start')), /main has no practice case/);
    assert.ok(!fx.hasRound());
  });

  // CaseFirst / fail
  it('should refuse when the skill passes the case on main', () => {
    assert.match(refused(fixture({ signals: TWICE.map(s => ({ ...s, problem: 'fine' })) }).improve('start')), /alpha passes evals\/alpha\/fine\/ on main/);
  });

  // CaseFirst / edge
  it('should refuse when the baseline does not know the case of today', () => {
    const lost = fixture({ signals: TWICE.map(s => ({ ...s, problem: 'new-one' })), files: { 'evals/alpha/new-one/prompt.md': 'x' } });
    assert.match(refused(lost.improve('start')), /the baseline does not know the case evals\/alpha\/new-one\//);
    const older = fixture({ signals: TWICE, files: { 'evals/alpha/slow-ci/prompt.md': 'another text' } });
    assert.match(refused(older.improve('start')), /the baseline does not know the case evals\/alpha\/slow-ci\/ of today/);
    const noRow = fixture({ signals: TWICE, files: { 'tools/exam/baseline.json': { ...table('b', { fine: 1 }), skills: {} } } });
    assert.match(refused(noRow.improve('start')), /the baseline does not know/);
    for (const score of [null, -1, 'x']) {
      const base = table('b', { 'slow-ci': 0, fine: 1 }, { hash: hashAt(older.repo, 'HEAD', 'alpha') });
      base.skills.alpha.practice.cases['slow-ci'] = score;
      assert.match(refused(fixture({ signals: TWICE, files: { 'tools/exam/baseline.json': base } }).improve('start')), /the baseline does not know/);
    }
    assert.match(refused(fixture({ signals: TWICE, files: { 'tools/exam/baseline.json': '{' } }).improve('start'), 2), /baseline\.json on main is not JSON/);
    assert.match(refused(fixture({ signals: TWICE, files: { 'tools/exam/baseline.json': 'null' } }).improve('start')), /the baseline does not know/);
  });

  // CaseFirst / edge
  it('should refuse when the baseline has the score of an older text of the skill', () => {
    assert.match(refused(fixture({ signals: TWICE, files: { [ALPHA]: 'A better text.\n' } }).improve('start')), /the score of an older text of alpha/);
  });
});
