// Tests for the page of a cut round, and that a problem round and its page stay as they were (integration, in this process; ADR 0048).
// Run: node --test tools/improve/cut-page.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hashAt } from '../exam/change.mjs';
import { ALPHA, LATER, REFRESH, RULES, TWICE, URL, fixture, get, git, opened, overCap, passed, put, readPage, refused, signal, table, takeBack } from './fixtures/kit.mjs';
import { LIMITS } from '../../skills/wiki/format.mjs';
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

describe('the page of a cut round', () => {
  // CutPage / happy
  it('should say that it was a cut and keep the rules with no case when the round passed', () => {
    const fx = openCut(), commit = fx.keep(8), untested = RULES.slice(0, 2).map(r => `- ${r}`).join(''), main = git(fx.repo, 'rev-parse', 'origin/main');
    passed(fx.improveAt(LATER, 'candidate', '--commit', commit, ...CASE));
    put(fx.repo, '.git/untested.txt', untested);
    const out = passed(fx.improveAt(LATER, 'report', '--result', fx.result({ ok: true, commit, spentUsd: 2, result: resultOf(fx, commit) }), '--pr', '9', '--untested', '.git/untested.txt'));
    assert.equal(out.file, 'docs/wiki/experiments/cut-alpha-1.md');
    const { data, body } = readPage(fx, 'cut-alpha-1');
    assert.deepEqual([data.turn, data.kind, data.verdict, data.case, data.text, data.at], ['cut', 'cut', 'pass', 'cut-alpha', git(fx.repo, 'rev-parse', `${commit}:${ALPHA}`), LATER.toISOString()]);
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
    assert.deepEqual([data.verdict, data.text], ['stopped', git(fx.repo, 'rev-parse', `origin/main:${ALPHA}`)]);
    assert.match(body, /## Rules with no case\n\nNone\./);
    takeBack(fx);
    git(fx.repo, 'clean', '-fdq');
    fx.onMain({ 'docs/wiki/experiments/cut-alpha-1.md': page });
    assert.equal(passed(fx.improve('next')).turn.kind, 'problem');
    fx.onMain({ 'rules/r.md': 'Another rule.\n' });
    assert.equal(passed(fx.improve('next')).turn.kind, 'problem'); // only the SKILL.md counts
    fx.onMain({ [ALPHA]: `${get(fx.repo, ALPHA)}More.\n` });
    assert.equal(passed(fx.improve('next')).turn.kind, 'cut');
  });

  // CutPage / edge
  it('should fit the size limit of the wiki when the rules, the reason and the list of code problems are the largest', () => {
    const code = Array.from({ length: 15 }, (_, i) => signal({ finding: `C${i}`, problem: `code-${i}-`.padEnd(40, 'x'), skill: 'none', fix: 'code', proof: `${URL}/pull/${'9'.repeat(40)}` })), fx = overCap({ signals: [...TWICE, ...code] });
    passed(fx.improve('start'));
    put(fx.repo, '.git/u.txt', `${'r'.repeat(160)}\n`.repeat(10));
    assert.match(refused(fx.improveAt(LATER, 'report', '--stopped', '\u0001'.repeat(400), '--untested', '.git/u.txt')), /bytes, the limit is 6144/);
    assert.ok(fx.hasRound());
    passed(fx.improveAt(LATER, 'report', '--stopped', '\u{1F600}'.repeat(400), '--untested', '.git/u.txt'));
    assert.ok(Buffer.byteLength(get(fx.repo, 'docs/wiki/experiments/cut-alpha-1.md')) <= LIMITS.page);
  });

  // CutPick / edge
  it('should mark the text of the start as tried when main got another text during the round', () => {
    const fx = openCut(), text = git(fx.repo, 'rev-parse', `origin/main:${ALPHA}`);
    fx.onMain({ [ALPHA]: `${get(fx.repo, ALPHA)}More.\n` });
    passed(fx.improveAt(LATER, 'report', '--stopped', 'main changed'));
    assert.equal(readPage(fx, 'cut-alpha-1').data.text, text);
  });

  // OneTurn / edge
  it('should put aside the turn that next names when report stops it and no round is open', () => {
    const fx = overCap();
    fx.onMain({ [ALPHA]: `${get(fx.repo, ALPHA)}More.\n` }); // the row is old now, so start refuses
    takeBack(fx);
    refused(fx.improve('start'));
    assert.equal(passed(fx.improve('report', '--stopped', 'the user said no')).file, 'docs/wiki/experiments/cut-alpha-1.md');
    assert.equal(readPage(fx, 'cut-alpha-1').data.text, git(fx.repo, 'rev-parse', `origin/main:${ALPHA}`));
    const due = fixture({ signals: TWICE });
    due.onMain({ [REFRESH]: { version: 1, skills: {} } });
    takeBack(due);
    assert.match(refused(due.improve('report', '--stopped', 'the user said no')), /a refresh is due and has no page/);
    assert.equal(passed(due.improve('report', '--stopped', 'no', '--skip', 'refresh')).file, 'docs/wiki/experiments/slow-ci-1.md');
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
    put(fx.repo, file, { ...round, text: undefined });
    assert.match(refused(fx.improve('next'), 2), /improve-round\.json in the git folder is broken/);
  });
});
