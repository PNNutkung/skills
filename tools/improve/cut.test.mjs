// Tests for the turn of improve.mjs: next and start (integration, in this process; ADR 0048).
// Run: node --test tools/improve/cut.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hashAt } from '../exam/change.mjs';
import { ALPHA, REFRESH, TWICE, fixture, get, git, overCap, passed, refused, table } from './fixtures/kit.mjs';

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
    const page = verdict => `---\ntype: experiment\nid: cut-alpha-1\ndate: 2026-01-01\nturn: cut\ntext: x\nskill: alpha\nkind: add\ncase: cut-alpha\ncommit: none\npr: none\nverdict: ${verdict}\nreasons: none\npractice: x\nhidden: x\ncostUsd: 0\n---\nText.\n`;
    const fx = fixture({ signals: TWICE }), text = get(fx.repo, ALPHA);
    fx.edit('A rule of the branch that main does not have.\n'.repeat(20));
    assert.equal(passed(fx.improve('next')).turn.kind, 'problem');
    fx.onMain({ [ALPHA]: text.replace('One rule.', 'One.'), 'docs/wiki/experiments/cut-alpha-1.md': page('pass') }); // the text is smaller and a score went up: the kind is add
    assert.equal(passed(fx.improve('next')).turn.kind, 'problem'); // 5 bytes smaller, and 5 bytes are free
    fx.onMain({ [ALPHA]: text.replace('One rule.', 'One rule and more.') });
    assert.deepEqual(passed(fx.improve('next')).turn.why, 'the text on main is 9 bytes over its cap');
  });

  // CutTurn / fail
  it('should keep the cap when the page of the smaller text says that the cut was refused', () => {
    const fx = fixture({ signals: TWICE }), text = get(fx.repo, ALPHA);
    fx.onMain({ [ALPHA]: text.replace('One rule.', 'One.'), 'docs/wiki/experiments/cut-alpha-1.md': `---\ntype: experiment\nid: cut-alpha-1\ndate: 2026-01-01\nskill: alpha\nkind: cut\ncase: cut-alpha\ncommit: none\npr: none\nverdict: refused\nreasons: x\npractice: x\nhidden: x\ncostUsd: 0\n---\nText.\n` });
    fx.onMain({ [ALPHA]: text });
    assert.equal(passed(fx.improve('next')).turn.kind, 'problem');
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
