// Tests for improve.mjs report: the page of a round (integration, in this process; ADR 0040).
// Run: node --test tools/improve/report.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hashAt } from '../exam/change.mjs';
import { parsePage } from '../../skills/wiki/format.mjs';
import { main as wiki } from '../../skills/wiki/wiki.mjs';
import { ALPHA, LATER, TWICE, URL, fixture, get, git, opened, passed, refused, signal, table } from './fixtures/kit.mjs';

const CODE = [signal({ finding: 'F7', problem: 'bad-tool', skill: 'none', fix: 'code' })];
/** An open round with one candidate -> { fx, commit, report(result, ...more) } */
function examined() {
  const fx = opened({ signals: [...TWICE, ...CODE] }), commit = fx.edit('Two.\n');
  passed(fx.improveAt(LATER, 'candidate', '--commit', commit));
  return { fx, commit, report: (data, ...more) => fx.improveAt(LATER, 'report', '--result', fx.result(data), ...more) };
}
const takeBack = fx => { git(fx.repo, 'checkout', '-q', '-B', 'report/x', 'origin/main'); };
const read = (fx, name) => parsePage(get(fx.repo, `docs/wiki/experiments/${name}.md`));
const tables = commit => ({ before: table('b', { 'slow-ci': 0, fine: 1 }), after: table(commit, { 'slow-ci': 1, fine: 1 }) });

describe('the page of a round', () => {
  // Report / happy
  it('should hold the problem, the scores, the cost and the tokens when the gate said pass', () => {
    const { fx, commit, report } = examined();
    const out = passed(report({ ok: true, commit, verdict: { ok: true, kind: 'add', reasons: [] }, spentUsd: 1.5, result: tables(commit) }, '--pr', '12'));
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
    const { fx, commit, report } = examined(), posted = { version: 1, round: 1, commit, candidates: 1, spentUsd: 2, cutCase: null, ...tables(commit) };
    posted.after.skills.alpha.hash = hashAt(fx.repo, commit, 'alpha');
    assert.equal(passed(report(posted, '--pr', '12')).verdict, 'pass');
    assert.equal(read(fx, 'slow-ci-1').data.kind, 'add');
  });

  // Report / fail
  it('should write only the page when the round did not pass and the change is taken back', () => {
    const { fx, commit, report } = examined(), bad = { ok: false, commit, practice: { ok: false, kind: null, reasons: ['alpha scores lower'] }, spentUsd: 1 };
    refused(report(bad), /did not pass, and the branch still changes skills\/alpha\/SKILL\.md/);
    assert.ok(fx.hasRound());
    takeBack(fx);
    assert.deepEqual(passed(report(bad)).reasons, ['alpha scores lower']);
    const { data } = read(fx, 'slow-ci-1');
    assert.deepEqual([data.verdict, data.kind, data.reasons, data.practice, data.hidden, data.pr], ['refused', 'none', 'alpha scores lower', 'not measured', 'not measured', 'none']);
    assert.deepEqual(git(fx.repo, 'status', '--porcelain', '-uall').split('\n').map(l => l.trim().split(' ').at(-1)).sort(), ['docs/wiki/experiments/slow-ci-1.md', 'docs/wiki/index.md']);
  });

  // Report / fail
  it('should refuse when the result is not one of this round or the exam is not finished', () => {
    const { fx, commit, report } = examined(), pass = { commit, verdict: { ok: true, kind: 'add', reasons: [] } };
    refused(report({ ...pass, commit: 'a'.repeat(40) }), /aaaaaaaaaaaa is not a candidate of this round/);
    refused(report({ commit, practice: { ok: true, kind: 'add', reasons: [] } }), /run gate\.mjs final first/);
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
    assert.deepEqual(passed(fx.improveAt(LATER, 'report', '--stopped', 'x')).needsCode, [{ problem: 'bad-tool', skill: 'none', times: 1, proof: `${URL}/pull/1` }]);
  });

  // Report / fail
  it('should write no page when the reason holds private text', () => {
    const fx = opened(), mail = ['some.one', 'mail.co'].join('@');
    const reasons = refused(fx.improveAt(LATER, 'report', '--stopped', `ask ${mail}`), /private|email/i);
    assert.ok(!reasons.join().includes(mail));
    assert.ok(fx.hasRound());
  });
});
