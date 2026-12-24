// Tests for improve.mjs report: the page of a round (integration, in this process; ADR 0040).
// Run: node --test tools/improve/report.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parsePage } from '../../skills/wiki/format.mjs';
import { main as wiki } from '../../skills/wiki/wiki.mjs';
import { ALPHA, LATER, TWICE, URL, fixture, get, git, opened, passed, put, refused, signal } from './fixtures/kit.mjs';

const CODE = [signal({ finding: 'F7', problem: 'bad-tool', skill: 'none', fix: 'code' })];
/** An open round with one candidate -> { fx, commit, report(result, ...more) } */
function examined() {
  const fx = opened({ signals: [...TWICE, ...CODE] }), commit = fx.edit('Two.\n');
  passed(fx.improveAt(LATER, 'candidate', '--commit', commit));
  return { fx, commit, report: (data, ...more) => fx.improveAt(LATER, 'report', '--result', fx.result(data), ...more) };
}
const takeBack = fx => { git(fx.repo, 'checkout', '-q', '-B', 'report/x', 'origin/main'); };
const read = (fx, name) => parsePage(get(fx.repo, `docs/wiki/experiments/${name}.md`));

describe('the page of a round', () => {
  // Report / happy
  it('should hold the problem, the scores, the cost and the tokens when the gate said pass', () => {
    const { fx, commit, report } = examined();
    const out = passed(report({ ok: true, commit, verdict: { ok: true, kind: 'add', reasons: [] }, spentUsd: 1.5, result: fx.whole(commit) }, '--pr', '12'));
    assert.deepEqual([out.file, out.verdict, out.needsCode.map(p => p.problem)], ['docs/wiki/experiments/slow-ci-1.md', 'pass', ['bad-tool']]);
    const { data, body } = read(fx, 'slow-ci-1');
    assert.deepEqual(data, { type: 'experiment', date: '2026-03-04', skill: 'alpha', kind: 'add', case: 'slow-ci', commit, pr: `${URL}/pull/12`, verdict: 'pass', reasons: 'none', practice: '0.5 -> 1', hidden: '1 -> 1', costUsd: '1.5', id: 'slow-ci-1' });
    for (const part of [`- ${TWICE[0].text} ([proof](${URL}/pull/1))`, `([proof](${URL}/pull/2))`, `[${commit.slice(0, 12)}](${URL}/commit/${commit})`, '| verdict | pass |', '| candidates | 1 |', '| exam cost | $1.5 |', '| tokens of the proposer | 1000 |', '| try | round 1 for slow-ci |', `| bad-tool | none | 1 | [proof](${URL}/pull/1) |`]) assert.ok(body.includes(part), part);
    assert.match(get(fx.repo, 'docs/wiki/index.md'), /\[slow-ci-1\]\(experiments\/slow-ci-1\.md\): 2026-03-04, alpha, pass/);
    assert.equal(wiki(['check'], { cwd: fx.repo }).code, 0);
    assert.ok(!fx.hasRound());
  });

  // Report / happy
  it('should judge the scores itself when the file is the posted result', () => {
    const { fx, commit, report } = examined();
    assert.equal(passed(report(fx.whole(commit), '--pr', '12')).verdict, 'pass');
    assert.equal(read(fx, 'slow-ci-1').data.kind, 'add');
  });

  // Report / fail
  it('should not take a pass when a part of the result is missing, wrong or of another text', () => {
    const { fx, commit, report } = examined(), good = fx.whole(commit), yes = { ok: true, kind: 'add', reasons: [] }, bad = change => { const r = structuredClone(good); change(r); return r; };
    for (const data of [{ commit, spentUsd: 1, verdict: yes }, { commit, spentUsd: 1, verdict: { ...yes, ok: 'false' } }, bad(r => { r.after.commit = 'a'.repeat(40); }), bad(r => { delete r.candidates; }), bad(r => { r.after.complete = false; }), { commit, spentUsd: 1, verdict: yes, result: bad(r => { r.commit = r.after.commit = 'a'.repeat(40); }) }]) {
      refused(report(data, '--pr', '12'), /no whole result for this commit/);
    }
    refused(report(bad(r => { r.after.skills.alpha.hash = 'x'; }), '--pr', '12'), /another text than the commit/);
    for (const spentUsd of [undefined, null, -1, '1']) refused(report({ ...good, spentUsd }, '--pr', '12'), /has no cost/, 2);
    for (const reasons of [undefined, [], [1]]) refused(report({ commit, spentUsd: 1, verdict: { ok: false, reasons } }), /says no and gives no reasons/, 2);
    assert.ok(fx.hasRound());
  });

  // Report / fail
  it('should record a refusal when any part of the file says no or the scores are lower', () => {
    const { fx, commit, report } = examined(), no = { ok: false, reasons: ['alpha scores lower'] }, low = fx.whole(commit, { 'slow-ci': 1, fine: 0 });
    takeBack(fx);
    for (const data of [{ ...no, commit, spentUsd: 1, verdict: { ok: true, reasons: ['alpha scores lower'] } }, low, { commit, spentUsd: 1, verdict: { ok: true, reasons: [] }, result: low }]) {
      const round = get(fx.repo, '.git/improve-round.json'), out = passed(report(data));
      assert.equal(out.verdict, 'refused');
      assert.match(out.reasons.join(), /lower|no score is higher/);
      git(fx.repo, 'clean', '-fdq');
      put(fx.repo, '.git/improve-round.json', round);
    }
  });

  // Report / fail
  it('should write only the page when the round did not pass and the change is taken back', () => {
    const { fx, commit, report } = examined(), bad = { ok: false, commit, practice: { ok: false, kind: null, reasons: ['alpha scores lower'] }, spentUsd: 1 };
    refused(report(bad), /did not pass, and this branch or folder still changes skills\/alpha\/SKILL\.md/);
    git(fx.repo, 'restore', '--source=origin/main', '--worktree', ALPHA);
    refused(report(bad), /still changes skills\/alpha\/SKILL\.md/);
    assert.ok(fx.hasRound());
    git(fx.repo, 'checkout', '-q', '-f', '-B', 'report/x', 'origin/main');
    put(fx.repo, 'skills/alpha/extra.md', 'x');
    put(fx.repo, '.claude-plugin/plugin.json', { name: 'tiny', version: '0.0.2' });
    refused(report(bad), /still changes \.claude-plugin\/plugin\.json, skills\/alpha\/extra\.md/);
    git(fx.repo, 'clean', '-fdq');
    git(fx.repo, 'checkout', '-q', '.');
    assert.deepEqual(passed(report(bad)).reasons, ['alpha scores lower']);
    const { data } = read(fx, 'slow-ci-1');
    assert.deepEqual([data.verdict, data.kind, data.reasons, data.practice, data.hidden, data.pr], ['refused', 'none', 'alpha scores lower', 'not measured', 'not measured', 'none']);
    assert.deepEqual(git(fx.repo, 'status', '--porcelain', '-uall').split('\n').map(l => l.trim().split(' ').at(-1)).sort(), ['docs/wiki/experiments/slow-ci-1.md', 'docs/wiki/index.md']);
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

  // Report / edge
  it('should end the round with no exam when it was stopped', () => {
    const fx = opened();
    assert.equal(passed(fx.improveAt(LATER, 'report', '--stopped', 'the text is right already')).verdict, 'stopped');
    const { data, body } = read(fx, 'slow-ci-1');
    assert.deepEqual([data.reasons, data.commit, data.costUsd], ['the text is right already', 'none', '0']);
    assert.match(body, /## Change\n\nNone\.\n[^]*\| tokens of the proposer \| 1000 \|\n\n## Needs code\n\nNone\./);
    refused(fx.improveAt(LATER, 'report', '--result', 'x'), /no round is open/);
  });

  // Report / edge
  it('should put the first problem aside when no round could start', () => {
    const fx = fixture({ signals: TWICE.map(s => ({ ...s, problem: 'fine' })) });
    refused(fx.improve('start'), /or report --stopped puts the problem aside/);
    passed(fx.improve('report', '--stopped', 'no case can show it'));
    refused(fx.improve('report', '--stopped', 'again'), /fine-1\.md is not on main yet/);
    assert.deepEqual([read(fx, 'fine-1').data.verdict, read(fx, 'fine-1').data.case], ['stopped', 'fine']);
    refused(fixture().improve('report', '--stopped', 'x'), /no round is open/);
  });

  // Report / edge
  it('should take the next number when the problem has a page on main', () => {
    const fx = opened();
    passed(fx.improveAt(LATER, 'report', '--stopped', 'first'));
    const page = get(fx.repo, 'docs/wiki/experiments/slow-ci-1.md');
    git(fx.repo, 'checkout', '-q', '.');
    git(fx.repo, 'clean', '-fdq');
    fx.onMain({ 'docs/wiki/experiments/slow-ci-1.md': page.replace('2026-03-04', '2026-01-01'), [ALPHA]: get(fx.repo, ALPHA) });
    passed(fx.improve('start'));
    assert.match(passed(fx.improveAt(LATER, 'report', '--stopped', 'second')).file, /slow-ci-2\.md$/);
  });

  // PickCode / fail
  it('should list what needs code and open nothing when a round ends', () => {
    const { fx } = examined();
    takeBack(fx);
    refused(fx.improveAt(LATER, 'report', '--stopped', 'x'), /the exam of 1 candidates can have a cost: give --cost/);
    refused(fx.improveAt(LATER, 'report', '--stopped', 'x', '--cost', 'much'), /give an amount in USD/, 2);
    const out = passed(fx.improveAt(LATER, 'report', '--stopped', 'x', '--cost', '2.5'));
    assert.equal(read(fx, 'slow-ci-1').data.costUsd, '2.5');
    assert.deepEqual(out.needsCode, [{ problem: 'bad-tool', skill: 'none', times: 1, proof: `${URL}/pull/1` }]);
  });

  // Report / edge
  it('should fit the size limit of the wiki when texts, reasons and code problems are many', () => {
    const long = Array.from({ length: 10 }, (_, i) => signal({ finding: `L${i}`, text: `${i}${'ก'.repeat(280)}`, proof: `${URL}/pull/${i + 1}` }));
    const code = Array.from({ length: 60 }, (_, i) => signal({ finding: `C${i}`, problem: `bad-tool-with-a-long-name-${i}`, skill: 'none', fix: 'code' }));
    const fx = opened({ signals: [...long, ...code] });
    passed(fx.improveAt(LATER, 'report', '--stopped', 'ข'.repeat(2000)));
    const text = get(fx.repo, 'docs/wiki/experiments/slow-ci-1.md');
    assert.ok(Buffer.byteLength(text) <= 6144, `${Buffer.byteLength(text)} bytes`);
    for (const part of ['9กก', '| 50 more |']) assert.ok(text.includes(part), part);
    assert.equal(wiki(['check'], { cwd: fx.repo }).code, 0);
  });

  // Report / fail
  it('should write no page when the reason holds private text', () => {
    const fx = opened(), mail = ['some.one', 'mail.co'].join('@');
    const reasons = refused(fx.improveAt(LATER, 'report', '--stopped', `ask ${mail}`), /private|email/i);
    assert.ok(!reasons.join().includes(mail));
    assert.ok(fx.hasRound());
  });
});
