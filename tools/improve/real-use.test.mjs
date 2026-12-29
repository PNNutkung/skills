// Tests for improve.mjs next with merged fixes (integration, in this process; ADR 0050).
// Run: node --test tools/improve/real-use.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { BACK, LOG, SIGNALS, TWICE, URL, file, get, git, merged, pageText, passed, put, row } from './fixtures/kit.mjs';

describe('improve.mjs next with a merged fix', () => {
  // FixState / happy
  it('should print watching, solved or came back when it reads main', () => {
    const base = { problem: 'slow-ci', skill: 'alpha', pr: `${URL}/pull/7` };
    assert.deepEqual(passed(merged({ quiet: 2 }).improve('next')).fixes, [{ ...base, state: 'watching', quiet: 2, needed: 5 }]);
    assert.deepEqual(passed(merged({ quiet: 5 }).improve('next')).fixes, [{ ...base, state: 'solved', quiet: 5, needed: 5 }]);
    const fx = merged({ quiet: 1, again: true }), out = passed(fx.improve('next'));
    assert.deepEqual([out.fixes, out.pick.problem], [[{ ...base, state: 'came back', quiet: 1, needed: 5, proof: BACK }], 'slow-ci']);
    assert.equal(git(fx.repo, 'status', '--porcelain'), '');
  });

  // FixState / fail
  it('should not show a page when it is not a pass, a cut or only on the branch', () => {
    const extra = { 'docs/wiki/experiments/slow-ci-2.md': pageText('slow-ci', { verdict: 'refused' }), 'docs/wiki/experiments/cut-alpha-1.md': pageText('cut-alpha', { turn: 'cut', text: 'x' }) };
    const fx = merged({ extra });
    put(fx.repo, 'docs/wiki/experiments/fine-1.md', pageText('fine'));
    put(fx.repo, LOG, get(fx.repo, LOG) + row('2099-05-05', 'nut/here', 1));
    fx.commit('only here');
    assert.deepEqual(passed(fx.improve('next')).fixes.map(f => f.problem), ['slow-ci']);
    assert.equal(passed(fx.improve('next')).fixes[0].quiet, 0);
  });

  // FixState / edge
  it('should give the same states when the clone is shallow or the page came to main again', () => {
    const fx = merged({ again: true }), page = 'docs/wiki/experiments/slow-ci-1.md', date = '2026-01-07';
    fx.onMain({ [SIGNALS]: file(...TWICE, { ...fx.back, date }), [LOG]: row(date, 'nut/back', 1) }); // only the commit tells that this work had the fix
    const before = passed(fx.improve('next')).fixes, text = get(fx.repo, page);
    assert.equal(before[0].state, 'came back');
    git(fx.repo, 'checkout', '-q', 'main');
    git(fx.repo, 'rm', '-q', page);
    fx.commit('gone');
    fx.onMain({ [page]: text });
    git(fx.repo, 'fetch', '-q', '--depth', '1', pathToFileURL(git(fx.repo, 'remote', 'get-url', 'origin')).href, 'main:refs/remotes/origin/main', '--update-shallow');
    assert.equal(git(fx.repo, 'rev-parse', '--is-shallow-repository'), 'true');
    git(fx.repo, 'remote', 'set-url', 'origin', pathToFileURL(git(fx.repo, 'remote', 'get-url', 'origin')).href);
    assert.deepEqual(passed(fx.improve('next')).fixes, before);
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
