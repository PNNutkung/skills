// Tests for a cut round in improve.mjs: next, start and candidate (integration, in this process; ADR 0048).
// Run: node --test tools/improve/cut.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hashAt } from '../exam/change.mjs';
import { ALPHA, LATER, REFRESH, TWICE, fixture, get, git, opened, overCap, passed, put, refused, table } from './fixtures/kit.mjs';

const CASE = ['--cut-case', 'alpha/fine'];
/** An open cut round with a session. */
function openCut() {
  const fx = overCap();
  passed(fx.improve('start'));
  fx.session('s', { input_tokens: 10, output_tokens: 0 });
  return fx;
}

describe('improve.mjs next and start in a cut round', () => {
  // CutTurn / happy
  it('should open a cut round for the largest skill when main is over the cap', () => {
    const fx = overCap(), size = Buffer.byteLength(get(fx.repo, ALPHA)), { turn, pick } = passed(fx.improve('next'));
    assert.deepEqual([turn.kind, turn.skill, turn.bytes, pick.problem], ['cut', 'alpha', size, 'slow-ci']);
    const out = passed(fx.improve('start'));
    assert.deepEqual([out.edit, out.bytesMax, out.cases], [ALPHA, Math.floor(size * 0.95), ['alpha/fine', 'alpha/slow-ci']]);
    assert.deepEqual([out.round.problem, out.round.skill, out.round.turn], ['cut-alpha', 'alpha', 'cut']);
    assert.ok(!('case' in out));
    assert.deepEqual(passed(fx.improve('next')).round, out.round);
  });

  // CutTurn / edge
  it('should use the lower cap of a merged cut and the text of main when it looks at the size', () => {
    const page = `---\ntype: experiment\nid: cut-alpha-1\ndate: 2026-01-01\nturn: cut\ntext: x\nskill: alpha\nkind: cut\ncase: cut-alpha\ncommit: none\npr: none\nverdict: pass\nreasons: none\npractice: x\nhidden: x\ncostUsd: 0\n---\nText.\n`;
    const fx = fixture({ signals: TWICE }), text = get(fx.repo, ALPHA);
    fx.edit('A rule of the branch that main does not have.\n'.repeat(20));
    assert.equal(passed(fx.improve('next')).turn.kind, 'problem');
    fx.onMain({ [ALPHA]: text.replace('One rule.', 'One.'), 'docs/wiki/experiments/cut-alpha-1.md': page });
    assert.equal(passed(fx.improve('next')).turn.kind, 'problem'); // 5 bytes smaller, and 5 bytes are free
    fx.onMain({ [ALPHA]: text.replace('One rule.', 'One rule and more.') });
    assert.deepEqual(passed(fx.improve('next')).turn.why, 'the text on main is 9 bytes over its cap');
  });

  // CutPick / edge
  it('should leave out a larger skill when a file in its exam folder is no practice case', () => {
    const fx = overCap();
    fx.onMain({ 'skills/beta/SKILL.md': `---\nname: beta\n---\n${'A long rule.\n'.repeat(90)}`, 'evals/beta/half/graders/g.md': 'ok' });
    assert.equal(passed(fx.improve('next')).turn.skill, 'alpha');
  });

  // OneTurn / happy
  it('should start the problem that next names when the turn is a problem', () => {
    const fx = fixture({ signals: TWICE });
    assert.deepEqual(passed(fx.improve('next')).turn, { kind: 'problem', why: 'the most frequent problem', skill: 'alpha', problem: 'slow-ci' });
    assert.equal(passed(fx.improve('start')).round.problem, 'slow-ci');
  });

  // OneTurn / fail
  it('should refuse to start when a refresh is due, and go on when the user said no to it', () => {
    const fx = fixture({ signals: TWICE });
    fx.onMain({ [REFRESH]: { version: 1, skills: { alpha: '2026-02-01' } } });
    const { turn } = passed(fx.improve('next'));
    assert.deepEqual([turn.kind, turn.skills.map(s => [s.skill, s.last, s.problems.map(p => p.problem)])], ['refresh', [['alpha', '2026-02-01', ['slow-ci']]]]);
    assert.match(refused(fx.improve('start')), /a refresh is due: the exam session does it.*--skip refresh/);
    assert.ok(!fx.hasRound());
    assert.match(refused(fx.improve('start', '--skip', 'cut'), 2), /--skip takes only the value refresh/);
    assert.equal(passed(fx.improve('next', '--skip', 'refresh')).turn.kind, 'problem');
    assert.equal(passed(fx.improve('start', '--skip', 'refresh')).round.problem, 'slow-ci');
  });

  // CutTurn / fail
  it('should refuse a cut round when the baseline row is of an older text', () => {
    const fx = overCap();
    fx.onMain({ [ALPHA]: `${get(fx.repo, ALPHA)}More.\n` });
    assert.match(refused(fx.improve('start')), /score of an older text of alpha/);
    assert.ok(!fx.hasRound());
    const row = { ...table('b', { fine: 1 }, { hash: hashAt(fx.repo, 'origin/main', 'alpha') }) };
    fx.onMain({ 'tools/exam/baseline.json': row });
    fx.onMain({ 'evals/alpha/fine/prompt.md': 'another text' });
    assert.match(refused(fx.improve('start')), /the cases of alpha changed after its baseline row/);
    fx.onMain({ 'tools/exam/baseline.json': { ...row, skills: {} } });
    assert.match(refused(fx.improve('start')), /the baseline has no row of alpha/);
  });

  // RefreshDue / edge
  it('should ask for a refresh when main has no refresh file, and stop when the file is broken', () => {
    const fx = fixture();
    fx.onMain({ [REFRESH]: '{' });
    assert.match(refused(fx.improve('next')), /refresh\.json on main is broken/);
    git(fx.repo, 'checkout', '-q', 'main');
    git(fx.repo, 'rm', '-q', REFRESH);
    fx.commit('no file');
    git(fx.repo, 'push', '-q', 'origin', 'main');
    assert.equal(passed(fx.improve('next')).turn.kind, 'refresh');
  });
});

describe('improve.mjs candidate in a cut round', () => {
  // CutMin / happy
  // CutCase / happy
  it('should take a commit when it is 5% smaller and names a case of main', () => {
    const fx = openCut(), commit = fx.keep(8);
    assert.deepEqual(passed(fx.improveAt(LATER, 'candidate', '--commit', commit, ...CASE)), { ok: true, commit, candidates: 1, tokens: 10 });
  });

  // CutMin / fail
  it('should refuse a commit when the text is not 5% smaller', () => {
    const fx = openCut(), size = Buffer.byteLength(get(fx.repo, ALPHA));
    put(fx.repo, ALPHA, get(fx.repo, ALPHA).replace('Rule 9 is', 'Rule 9'));
    const commit = fx.commit('small cut');
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', commit, ...CASE)), new RegExp(`${size - 3} bytes, a cut of alpha leaves at most ${Math.floor(size * 0.95)}`));
    assert.equal(passed(fx.improve('next')).round.candidates.length, 0);
  });

  // CutCase / fail
  it('should refuse a commit when no case is named or main does not have it', () => {
    const fx = openCut(), commit = fx.keep(8), ask = (...more) => refused(fx.improveAt(LATER, 'candidate', '--commit', commit, ...more));
    assert.match(ask(), /a cut must name the practice case/);
    assert.match(ask('--cut-case', 'beta/fine'), /beta\/fine is not a practice case of alpha/);
    assert.match(ask('--cut-case', 'alpha/none'), /alpha\/none is not a practice case on main/);
  });

  // CutMin / fail
  it('should say that the commit must edit the skill when it deletes the file', () => {
    const fx = openCut();
    git(fx.repo, 'rm', '-q', ALPHA);
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', fx.commit('gone'), ...CASE)), /exactly one SKILL\.md/);
  });

  // CutCase / edge
  // CutMin / edge
  it('should ask for no case and no size when the round is for a problem', () => {
    const fx = opened(), commit = fx.edit('Two.\n');
    passed(fx.improveAt(LATER, 'candidate', '--commit', commit));
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', commit, ...CASE), 2), /--cut-case is only for a cut round/);
  });
});
