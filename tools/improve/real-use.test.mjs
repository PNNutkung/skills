// Tests for improve.mjs with merged fixes: next, start, candidate and the page (integration, in this process; ADR 0049).
// Run: node --test tools/improve/real-use.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hashAt } from '../exam/change.mjs';
import { ALPHA, LATER, LOG, SIGNALS, TWICE, URL, examined, file, fixture, get, git, opened, pageText, passed, put, readPage, refused, row, signal, table } from './fixtures/kit.mjs';

const PAGE = 'docs/wiki/experiments/slow-ci-1.md', RULE = 'Give each shard a cap.\n', PROOF = `${URL}/pull/8`;
const rows = (from, n) => Array.from({ length: n }, (_, i) => row(`${from}-${String(i + 1).padStart(2, '0')}`, `nut/${from}-${i}`, 1)).join('');
/** Main with a merged fix of slow-ci that added RULE; more: later works with the problem, quiet: later works without it. */
function merged({ again = false, quiet = 0, rule = RULE, extra = {} } = {}) {
  const fx = fixture({ signals: TWICE });
  const head = get(fx.repo, LOG) + row('2026-01-02', 'nut/one', 1) + row('2026-01-05', 'nut/two', 1);
  fx.onMain({ [PAGE]: pageText('slow-ci'), [ALPHA]: get(fx.repo, ALPHA) + rule });
  const fix = git(fx.repo, 'rev-parse', 'origin/main');
  const back = signal({ date: '2099-01-01', work: 'nut/back', proof: PROOF, base: fix });
  fx.onMain({ [LOG]: head + rows('2099-02', quiet) + (again ? row('2099-01-01', 'nut/back', 1) : ''), [SIGNALS]: file(...TWICE, ...(again ? [back] : [])), ...extra });
  fx.onMain({ 'tools/exam/baseline.json': table('b', { 'slow-ci': 0, fine: 1 }, { hash: hashAt(fx.repo, 'origin/main', 'alpha') }) });
  git(fx.repo, 'reset', '-q', '--hard', 'origin/main');
  return Object.assign(fx, { fix, back });
}

describe('improve.mjs next with a merged fix', () => {
  // FixState / happy
  it('should print watching, solved or came back when it reads main', () => {
    const base = { problem: 'slow-ci', skill: 'alpha', pr: `${URL}/pull/7` };
    assert.deepEqual(passed(merged({ quiet: 2 }).improve('next')).fixes, [{ ...base, state: 'watching', quiet: 2, needed: 5 }]);
    assert.deepEqual(passed(merged({ quiet: 5 }).improve('next')).fixes, [{ ...base, state: 'solved', quiet: 5, needed: 5 }]);
    const fx = merged({ quiet: 1, again: true }), out = passed(fx.improve('next'));
    assert.deepEqual([out.fixes, out.pick.problem], [[{ ...base, state: 'came back', quiet: 1, needed: 5, proof: PROOF }], 'slow-ci']);
    assert.equal(git(fx.repo, 'status', '--porcelain'), '');
  });

  // FixState / fail
  it('should not show a page when it is not a pass, a cut or only on the branch', () => {
    const extra = { 'docs/wiki/experiments/slow-ci-2.md': pageText('slow-ci', { verdict: 'refused' }), 'docs/wiki/experiments/cut-alpha-1.md': pageText('cut-alpha', { turn: 'cut', text: 'x' }) };
    const fx = merged({ extra });
    put(fx.repo, 'docs/wiki/experiments/fine-1.md', pageText('fine'));
    fx.commit('only here');
    assert.deepEqual(passed(fx.improve('next')).fixes.map(f => f.problem), ['slow-ci']);
  });

  // FixState / edge
  it('should count nothing after the fix when main has no retro log or an unknown first commit', () => {
    const fx = merged({ again: true });
    fx.onMain({ [SIGNALS]: file(...TWICE, { ...fx.back, base: 'b'.repeat(40), date: '2026-01-07' }), [LOG]: row('2026-01-07', 'nut/back', 1) });
    assert.equal(passed(fx.improve('next')).fixes[0].state, 'watching');
    git(fx.repo, 'rm', '-q', LOG);
    fx.commit('no log');
    git(fx.repo, 'push', '-q', '-f', 'origin', 'HEAD:main');
    assert.deepEqual([passed(fx.improve('next')).fixes[0].quiet, passed(fx.improve('next')).fixes[0].needed], [0, 5]);
  });

  // FixState / edge
  it('should not count a work when its first commit is older than the fix', () => {
    const fx = merged({ again: true }), old = git(fx.repo, 'rev-parse', `${fx.fix}^`);
    fx.onMain({ [SIGNALS]: file(...TWICE, { ...fx.back, base: old }) });
    assert.deepEqual([passed(fx.improve('next')).fixes[0].state, passed(fx.improve('next')).pick], ['watching', null]);
  });
});

describe('the round after a fix that came back', () => {
  // Replace / happy
  it('should name the lines of the old fix and accept a text when they are gone', () => {
    const fx = merged({ again: true }), out = passed(fx.improve('start'));
    assert.deepEqual([out.replace, out.round.replace], [{ pr: `${URL}/pull/7`, lines: [RULE.trim()] }, { pr: `${URL}/pull/7`, lines: [RULE.trim()] }]);
    fx.session('s', { input_tokens: 1 });
    put(fx.repo, ALPHA, get(fx.repo, ALPHA).replace(RULE, 'Split a shard over 90 s.\n'));
    passed(fx.improveAt(LATER, 'candidate', '--commit', fx.commit('replace')));
  });

  // Replace / fail
  it('should refuse a candidate when it only adds one more rule', () => {
    const fx = merged({ again: true });
    passed(fx.improve('start'));
    fx.session('s', { input_tokens: 1 });
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', fx.edit('Two.\n'))), /^the text still has 1 line of the fix that came back \(https:\S+\/pull\/7\): replace it, do not add one more rule: "Give each shard a cap\."$/m);
    put(fx.repo, ALPHA, get(fx.repo, ALPHA).replace(RULE, `  ${RULE}`));
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', fx.commit('only moved'))), /still has 1 line/);
  });

  // Replace / edge
  it('should ask for nothing when the lines are gone, were there before or have no words', () => {
    for (const rule of ['One rule.\n', '---\n', '']) {
      const out = passed(merged({ again: true, rule }).improve('start'));
      assert.ok(!('replace' in out) && !('replace' in out.round), rule);
    }
    const gone = merged({ again: true, extra: { [ALPHA]: 'Another text.\n' } });
    assert.ok(!('replace' in passed(gone.improve('start'))));
  });

  // Replace / edge
  it('should ask for nothing when the problem never had a fix', () => assert.ok(!('replace' in passed(fixture({ signals: TWICE }).improve('start')))));

  // TwoFails / fail
  it('should open no round when 2 merged fixes came back', () => {
    const fx = merged({ again: true });
    fx.onMain({ 'docs/wiki/experiments/slow-ci-2.md': pageText('slow-ci', { id: 'slow-ci-2' }) });
    const base = git(fx.repo, 'rev-parse', 'origin/main');
    fx.onMain({ [SIGNALS]: file(...TWICE, { ...fx.back, base }) });
    const out = passed(fx.improve('next'));
    assert.deepEqual([out.fixes.map(f => f.state), out.pick, out.needsCode.map(p => p.why)], [['came back', 'came back'], null, ['2 merged fixes came back: Nut decides what comes next']]);
    assert.equal(passed(fx.improve('start')).round.problem, 'cut-alpha', 'after 2 rounds a cut is due');
  });
});

describe('the cost on the page of a round', () => {
  const cost = [signal({ minutes: 12, tokens: 3400 }), signal({ date: '2026-01-05', work: 'nut/two', proof: `${URL}/pull/2` })];
  const pageOf = signals => { const fx = opened({ signals }); passed(fx.improveAt(LATER, 'report', '--stopped', 'x')); return readPage(fx, 'slow-ci-1').body; };

  // CostPage / happy
  it('should show the minutes and the tokens when a case was measured', () => {
    assert.ok(pageOf(cost.slice(0, 1).concat({ ...cost[1], minutes: 3, tokens: 100 })).includes('| lost before the round | 15 minutes, 3500 weighted tokens |'));
  });

  // CostPage / edge
  it('should say how many cases have the middle cost when only some were measured', () => {
    assert.ok(pageOf(cost).includes('| lost before the round | 24 minutes, 6800 weighted tokens (1 of 2 cases not measured) |'));
  });

  // CostPage / fail
  it('should say not measured when no case of the problem was measured', () => {
    assert.ok(pageOf(TWICE).includes('| lost before the round | not measured |'));
    assert.ok(pageOf([...TWICE, signal({ problem: 'other', finding: 'F9', minutes: 4, tokens: 4 })]).includes('| lost before the round | not measured |'));
  });
});

describe('a repo from before ADR 0049', () => {
  // OldSame / happy
  it('should keep the fields and the numbers of today when no line has a cost', () => {
    const { pick, waiting, needsCode, turn } = passed(fixture({ signals: TWICE }).improve('next'));
    assert.deepEqual([pick, waiting, needsCode], [{ problem: 'slow-ci', skill: 'alpha', fix: 'text', times: 2, date: '2026-01-05', seen: TWICE.map(({ text, proof }) => ({ text, proof })) }, [], []]);
    assert.equal(turn.problem, 'slow-ci');
  });

  // OldSame / edge
  it('should accept old lines next to new ones when the file is checked', () => {
    const fx = fixture({ signals: [...TWICE, signal({ finding: 'F9', minutes: 1, tokens: 2, base: 'a'.repeat(40) })] });
    assert.equal(passed(fx.signals('check')).signals, 3);
  });

  // OldSame / fail
  it('should end a round when it was opened before the new fields', () => {
    const { fx, commit, report } = examined();
    assert.equal(passed(report(fx.whole(commit), '--pr', '12')).verdict, 'pass');
    assert.ok(readPage(fx, 'slow-ci-1').body.includes('| lost before the round | not measured |'));
  });
});
