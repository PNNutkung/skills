// Tests for a cut round in improve.mjs: next, start, candidate and report (integration, in this process; ADR 0048).
// Run: node --test tools/improve/cut.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hashAt } from '../exam/change.mjs';
import { ALPHA, LATER, REFRESH, RULES, TWICE, URL, fixture, get, git, opened, overCap, passed, put, readPage, refused, signal, table, takeBack } from './fixtures/kit.mjs';
import { main as wiki } from '../../skills/wiki/wiki.mjs';

const CASE = ['--cut-case', 'alpha/fine'];
/** An open cut round with a session. */
function openCut() {
  const fx = overCap();
  passed(fx.improve('start'));
  fx.session('s', { input_tokens: 10, output_tokens: 0 });
  return fx;
}
/** What gate.mjs final says of a cut: the same scores, less text. */
function resultOf(fx, sha) {
  const cases = { 'slow-ci': 1, fine: 1 }, side = commit => table(commit, cases, { hash: hashAt(fx.repo, commit === 'b' ? 'origin/main' : commit, 'alpha') });
  return { version: 1, round: 1, commit: sha, candidates: 1, spentUsd: 2, cutCase: 'alpha/fine', before: side('b'), after: side(sha) };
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
    fx.onMain({ 'tools/exam/baseline.json': { ...table('b', { fine: 1 }), skills: {} } });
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

  // CutCase / edge
  // CutMin / edge
  it('should ask for no case and no size when the round is for a problem', () => {
    const fx = opened(), commit = fx.edit('Two.\n');
    passed(fx.improveAt(LATER, 'candidate', '--commit', commit));
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', commit, ...CASE), 2), /--cut-case is only for a cut round/);
  });
});

describe('the page of a cut round', () => {
  // CutPage / happy
  it('should say that it was a cut and keep the rules with no case when the round passed', () => {
    const fx = openCut(), commit = fx.keep(8), untested = RULES.slice(0, 2).map(r => `- ${r}`).join(''), main = git(fx.repo, 'rev-parse', 'origin/main');
    passed(fx.improveAt(LATER, 'candidate', '--commit', commit, ...CASE));
    put(fx.repo, '.git/untested.txt', untested);
    const out = passed(fx.improveAt(LATER, 'report', '--result', fx.result({ ok: true, commit, spentUsd: 2, result: resultOf(fx, commit) }), '--pr', '9', '--untested', '.git/untested.txt'));
    assert.equal(out.file, 'docs/wiki/experiments/cut-alpha-1.md');
    const { data, body } = readPage(fx, 'cut-alpha-1');
    assert.deepEqual([data.turn, data.kind, data.verdict, data.case, data.text, data.at], ['cut', 'cut', 'pass', 'cut-alpha', hashAt(fx.repo, commit, 'alpha'), LATER.toISOString()]);
    assert.ok(body.includes(`## Rules with no case\n\n${untested.trim().replaceAll('.', '. (round 1)')}\n\n## Needs code`), body);
    assert.ok(body.includes(`bytes over its cap ([proof](${URL}/commit/${main}))`), body);
    assert.equal(wiki(['check'], { cwd: fx.repo }).code, 0);
  });

  // CutPage / fail
  it('should refuse the rules when the round is no cut, the file is missing or the text is private', () => {
    const fx = opened();
    put(fx.repo, '.git/u.txt', 'a rule\n');
    assert.match(refused(fx.improveAt(LATER, 'report', '--stopped', 'no', '--untested', '.git/u.txt'), 2), /--untested is only for a cut round/);
    const cut = openCut(), stop = file => cut.improveAt(LATER, 'report', '--stopped', 'nothing to cut', '--untested', file);
    assert.match(refused(stop('.git/none.txt'), 2), /--untested: the file cannot be read/);
    put(cut.repo, '.git/u.txt', 'ask someone@company.com\n');
    assert.match(refused(stop('.git/u.txt')), /hold private text/);
    assert.ok(cut.hasRound());
  });

  // CutPick / edge
  it('should put the skill aside when its cut round was stopped, and count no cut', () => {
    const fx = openCut();
    passed(fx.improveAt(LATER, 'report', '--stopped', 'nothing to cut'));
    const page = get(fx.repo, 'docs/wiki/experiments/cut-alpha-1.md'), { data, body } = readPage(fx, 'cut-alpha-1');
    assert.deepEqual([data.verdict, data.text], ['stopped', hashAt(fx.repo, 'origin/main', 'alpha')]);
    assert.match(body, /## Rules with no case\n\nNone\./);
    takeBack(fx);
    git(fx.repo, 'clean', '-fdq');
    fx.onMain({ 'docs/wiki/experiments/cut-alpha-1.md': page });
    assert.equal(passed(fx.improve('next')).turn.kind, 'problem');
    fx.onMain({ [ALPHA]: `${get(fx.repo, ALPHA)}More.\n` });
    assert.equal(passed(fx.improve('next')).turn.kind, 'cut');
  });

  // OldSame / happy
  it('should write no field of a cut when the round was for a problem', () => {
    const fx = opened({ signals: [...TWICE, signal({ finding: 'F9', problem: 'other' })] });
    passed(fx.improveAt(LATER, 'report', '--stopped', 'the text is right'));
    const { data, body } = readPage(fx, 'slow-ci-1');
    assert.deepEqual([data.turn, data.text, data.case, data.date], [undefined, undefined, 'slow-ci', '2026-03-04']);
    assert.doesNotMatch(body, /Rules with no case/);
    assert.ok(body.includes(`([proof](${URL}/pull/1))`));
  });

  // OldSame / edge
  it('should read the pages from before the cut rounds when they have no turn and no time', () => {
    const page = n => `---\ntype: experiment\nid: old-${n}\ndate: 2026-01-0${n}\nskill: alpha\nkind: add\ncase: old\ncommit: none\npr: none\nverdict: pass\nreasons: none\npractice: x\nhidden: x\ncostUsd: 0\n---\nText.\n`;
    const pages = Object.fromEntries([1, 2].map(n => [`docs/wiki/experiments/old-${n}.md`, page(n)])), fx = fixture({ signals: TWICE, files: pages });
    const { turn, pick } = passed(fx.improve('next'));
    assert.deepEqual([turn.kind, turn.why, turn.skill, pick.problem], ['cut', 'the last 2 rounds with an exam were not cuts', 'alpha', 'slow-ci']);
  });

  // OldSame / fail
  it('should refuse the open round when a field of its cut is missing', () => {
    const fx = openCut(), file = '.git/improve-round.json', round = JSON.parse(get(fx.repo, file));
    put(fx.repo, file, { ...round, turn: 'other' });
    assert.match(refused(fx.improve('next'), 2), /improve-round\.json in the git folder is broken/);
  });
});
