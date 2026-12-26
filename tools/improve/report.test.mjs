// Tests for improve.mjs report: the page of a round (integration, in this process; ADR 0040).
// Run: node --test tools/improve/report.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { main as wiki } from '../../skills/wiki/wiki.mjs';
import { ALPHA, LATER, TWICE, URL, examined, fixture, get, git, opened, passed, put, readPage, refused, signal, takeBack } from './fixtures/kit.mjs';

describe('the page of a round', () => {
  // Report / happy
  it('should hold the problem, the scores, the cost and the tokens when the gate said pass', () => {
    const { fx, commit, report } = examined();
    const out = passed(report({ ok: true, commit, verdict: { ok: true, kind: 'add', reasons: [] }, spentUsd: 1.5, result: fx.whole(commit) }, '--pr', '12'));
    assert.deepEqual([out.file, out.verdict, out.needsCode.map(p => p.problem)], ['docs/wiki/experiments/slow-ci-1.md', 'pass', ['bad-tool']]);
    const { data, body } = readPage(fx, 'slow-ci-1');
    assert.deepEqual(data, { type: 'experiment', date: '2026-03-04', at: LATER.toISOString(), skill: 'alpha', kind: 'add', case: 'slow-ci', commit, pr: `${URL}/pull/12`, verdict: 'pass', reasons: 'none', practice: '0.5 -> 1', hidden: '1 -> 1', costUsd: '1.5', id: 'slow-ci-1' });
    for (const part of [`- ${TWICE[0].text} ([proof](${URL}/pull/1))`, `([proof](${URL}/pull/2))`, `[${commit.slice(0, 12)}](${URL}/commit/${commit})`, '| verdict | pass |', '| candidates | 1 |', '| exam cost | $1.5 |', '| tokens of the proposer | 1000 |', '| try | round 1 for slow-ci |', `| bad-tool | none | 1 | [proof](${URL}/pull/1) |`]) assert.ok(body.includes(part), part);
    assert.match(get(fx.repo, 'docs/wiki/index.md'), /\[slow-ci-1\]\(experiments\/slow-ci-1\.md\): 2026-03-04, alpha, pass/);
    assert.equal(wiki(['check'], { cwd: fx.repo }).code, 0);
    assert.ok(!fx.hasRound());
  });

  // Report / fail
  it('should write only the page when the round did not pass and the change is taken back', () => {
    const { fx, commit, report } = examined(), bad = { ok: false, commit, practice: { ok: false, kind: null, reasons: ['alpha scores lower'] }, spentUsd: 1 };
    assert.match(refused(report(bad)), /did not pass, and this branch or folder still changes skills\/alpha\/SKILL\.md/);
    git(fx.repo, 'restore', '--source=origin/main', '--worktree', ALPHA);
    assert.match(refused(report(bad)), /still changes skills\/alpha\/SKILL\.md/);
    assert.ok(fx.hasRound());
    git(fx.repo, 'checkout', '-q', '-f', '-B', 'report/x', 'origin/main');
    put(fx.repo, 'skills/alpha/extra.md', 'x');
    put(fx.repo, '.claude-plugin/plugin.json', { name: 'tiny', version: '0.0.2' });
    assert.match(refused(report(bad)), /still changes \.claude-plugin\/plugin\.json, skills\/alpha\/extra\.md/);
    git(fx.repo, 'clean', '-fdq');
    git(fx.repo, 'checkout', '-q', '.');
    assert.deepEqual(passed(report(bad)).reasons, ['alpha scores lower']);
    const { data } = readPage(fx, 'slow-ci-1');
    assert.deepEqual([data.verdict, data.kind, data.reasons, data.practice, data.hidden, data.pr], ['refused', 'none', 'alpha scores lower', 'not measured', 'not measured', 'none']);
    assert.deepEqual(git(fx.repo, 'status', '--porcelain', '-uall').split('\n').map(l => l.trim().split(' ').at(-1)).sort(), ['docs/wiki/experiments/slow-ci-1.md', 'docs/wiki/index.md']);
  });

  // Report / edge
  it('should end the round with no exam when it was stopped', () => {
    const fx = opened();
    assert.equal(passed(fx.improveAt(LATER, 'report', '--stopped', 'the text is right already')).verdict, 'stopped');
    const { data, body } = readPage(fx, 'slow-ci-1');
    assert.deepEqual([data.reasons, data.commit, data.costUsd], ['the text is right already', 'none', '0']);
    assert.match(body, /## Change\n\nNone\.\n[^]*\| tokens of the proposer \| 1000 \|\n\n## Needs code\n\nNone\./);
    assert.match(refused(fx.improveAt(LATER, 'report', '--result', 'x')), /no round is open/);
  });

  // Report / edge
  it('should put the first problem aside when no round could start', () => {
    const fx = fixture({ signals: TWICE.map(s => ({ ...s, problem: 'fine' })) });
    assert.match(refused(fx.improve('start')), /or report --stopped puts the problem aside/);
    passed(fx.improve('report', '--stopped', 'no case can show it'));
    assert.match(refused(fx.improve('report', '--stopped', 'again')), /fine-1\.md is not on main yet/);
    assert.deepEqual([readPage(fx, 'fine-1').data.verdict, readPage(fx, 'fine-1').data.case], ['stopped', 'fine']);
    assert.match(refused(fixture().improve('report', '--stopped', 'x')), /no round is open/);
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
    assert.match(refused(fx.improveAt(LATER, 'report', '--stopped', 'x')), /the exam of 1 candidates can have a cost: give --cost/);
    assert.match(refused(fx.improveAt(LATER, 'report', '--stopped', 'x', '--cost', 'much'), 2), /give an amount in USD/);
    const out = passed(fx.improveAt(LATER, 'report', '--stopped', 'x', '--cost', '2.5'));
    assert.equal(readPage(fx, 'slow-ci-1').data.costUsd, '2.5');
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

  // Report / edge
  it('should show 5 texts when the page is as big as its limit, and 4 when it has one byte more', () => {
    const texts = Array.from({ length: 7 }, (_, i) => signal({ finding: `L${i}`, text: `${i}${'ก'.repeat(290)}`, proof: `${URL}/pull/${i + 1}` }));
    const fx = fixture({ signals: [...texts, ...Array.from({ length: 6 }, (_, i) => signal({ finding: `C${i}`, problem: `tool-${i}`, fix: 'code' }))] });
    const shown = reason => {
      const { file } = passed(fx.improve('report', '--stopped', reason)), text = get(fx.repo, file);
      git(fx.repo, 'clean', '-fdq');
      git(fx.repo, 'checkout', '-q', '.');
      return { size: Buffer.byteLength(text.replace('id: slow-ci-1\n', '')), texts: text.match(/^- \dก/gm).length };
    };
    const room = 6144 - 200 - shown('x').size;
    assert.ok(room > 0 && room < 390, `${room} bytes are free`);
    assert.deepEqual(shown('x'.repeat(room + 1)), { size: 5944, texts: 5 });
    assert.equal(shown('x'.repeat(room + 2)).texts, 4);
  });

  // Report / edge
  it('should show 5 texts, 10 code problems and 400 characters of the reason when there are no more', () => {
    const texts = Array.from({ length: 7 }, (_, i) => signal({ finding: `L${i}`, text: `text ${i}`, proof: `${URL}/pull/${i + 1}` }));
    const fx = opened({ signals: [...texts, ...Array.from({ length: 10 }, (_, i) => signal({ finding: `C${i}`, problem: `tool-${i}`, fix: 'code' }))] });
    passed(fx.improveAt(LATER, 'report', '--stopped', 'x'.repeat(400)));
    const { data, body } = readPage(fx, 'slow-ci-1');
    assert.deepEqual(body.match(/^- text \d/gm), [2, 3, 4, 5, 6].map(i => `- text ${i}`));
    assert.equal(data.reasons, 'x'.repeat(400));
    assert.match(body, /tool-9/);
    assert.doesNotMatch(body, / more \|/);
  });

  // Report / edge
  it('should name the last candidate when a round with two of them was stopped', () => {
    const { fx } = examined(), last = fx.edit('Three.\n');
    passed(fx.improveAt(LATER, 'candidate', '--commit', last));
    takeBack(fx);
    passed(fx.improveAt(LATER, 'report', '--stopped', 'x', '--cost', '1'));
    assert.equal(readPage(fx, 'slow-ci-1').data.commit, last);
  });

  // Report / fail
  it('should keep the round when main has no wiki', () => {
    const fx = opened();
    git(fx.repo, 'rm', '-rq', 'docs/wiki');
    fx.commit('no wiki');
    git(fx.repo, 'push', '-q', 'origin', 'HEAD:main');
    assert.match(refused(fx.improveAt(LATER, 'report', '--stopped', 'x')), /wiki\.mjs init/);
    assert.ok(fx.hasRound());
  });

  // Report / fail
  it('should write no page when the reason holds private text', () => {
    const fx = opened(), mail = ['some.one', 'mail.co'].join('@');
    const reasons = refused(fx.improveAt(LATER, 'report', '--stopped', `ask ${mail}`));
    assert.match(reasons, /private|email/i);
    assert.ok(!reasons.includes(mail));
    for (const start of [390, 500]) assert.match(refused(fx.improveAt(LATER, 'report', '--stopped', `${'x '.repeat(start / 2)}${mail}`)), /^the reasons hold private text/);
    assert.ok(fx.hasRound());
  });
});
