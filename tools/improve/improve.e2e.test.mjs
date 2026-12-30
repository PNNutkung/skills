// End-to-end tests of tools/improve: the real programs, one whole round, and 3 bad signals (ADR 0040). No model is called.
// Run: node --test tools/improve/improve.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOG, SIGNALS, TWICE, URL, fixture, get, git, put, row, signal } from './fixtures/kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const start = (fx, program, ...args) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [join(HERE, program), ...args], { cwd: fx.repo, env: fx.env, encoding: 'utf8' });
  return { code: status, out: JSON.parse(stdout), stderr };
};
const ONCE = signal({ finding: 'F5', problem: 'once-only' });
const CODE = ['1', '2'].map(n => signal({ finding: `C${n}`, problem: 'needs-code', fix: 'code', proof: `${URL}/pull/${n}` }));
const PAGE = `---\ntype: experiment\nid: slow-ci-1\ndate: 2026-02-01\nskill: alpha\nkind: none\ncase: slow-ci\ncommit: none\npr: ${URL}/pull/7\nverdict: refused\nreasons: x\npractice: x\nhidden: x\ncostUsd: 0\n---\nSee [proof](${URL}/pull/7).\n`;
const bad = signals => fixture({ signals, files: { 'docs/wiki/experiments/slow-ci-1.md': PAGE } });

describe('one whole round', () => {
  // Report / happy
  it('should go from a retro to a page when each program does its part', () => {
    const fx = fixture({ signals: TWICE.slice(0, 1) });
    put(fx.repo, LOG, get(fx.repo, LOG) + row('2026-02-01', 'nut/new', 1));
    const run = fx.run({ findings: [{ id: 'F1', title: 'the shard is slow again' }], entries: [{ finding: 'F1', skill: 'alpha', problem: 'slow-ci', fix: 'text', lost: 'unknown' }] });
    assert.equal(start(fx, 'signals.mjs', 'add', '--run', run, '--pr', '9').code, 0);
    assert.equal(start(fx, 'signals.mjs', 'check', '--base', 'origin/main').code, 0);
    fx.onMain({ [SIGNALS]: get(fx.repo, SIGNALS), [LOG]: get(fx.repo, LOG) });
    git(fx.repo, 'checkout', '-q', '-B', 'loop/slow-ci', 'origin/main');
    const began = start(fx, 'improve.mjs', 'start', '--skip', 'refresh'); // the clock is the real one, so a refresh is due
    assert.equal(began.code, 0, began.stderr);
    fx.session('s', { input_tokens: 7 }, { at: new Date().toISOString() });
    const commit = fx.edit('Two.\n');
    assert.equal(start(fx, 'improve.mjs', 'candidate', '--commit', commit).out.tokens, 7);
    const file = fx.result({ commit, verdict: { ok: true, kind: 'add', reasons: [] }, spentUsd: 1, result: fx.whole(commit) });
    const done = start(fx, 'improve.mjs', 'report', '--result', file, '--pr', '12');
    assert.deepEqual([done.code, done.out.file, done.out.verdict], [0, 'docs/wiki/experiments/slow-ci-1.md', 'pass']);
  });
});

describe('3 bad signals', () => {
  // Refuse3 / happy
  it('should pick none of them when one was seen once, one needs code and one was tried', () => {
    const fx = bad([ONCE, ...CODE, ...TWICE]), { code, out } = start(fx, 'improve.mjs', 'next');
    assert.deepEqual([code, out.pick, out.needsCode.map(p => p.problem), out.waiting.map(p => [p.problem, p.why])], [0, null, ['needs-code'], [['slow-ci', 'tried, and no new proof since'], ['once-only', 'seen in one pull request']]]);
  });

  // Refuse3 / fail
  it('should exit with 1 and open no round when start gets only bad signals', () => {
    const fx = bad([ONCE, ...CODE, ...TWICE]), { code, out, stderr } = start(fx, 'improve.mjs', 'start', '--skip', 'refresh'); // the clock is the real one, so a refresh is due
    assert.deepEqual([code, out.ok, fx.hasRound()], [1, false, false]);
    assert.match(stderr, /no problem counts/);
  });

  // Refuse3 / edge
  it('should pick the good one when it stands between the bad ones', () => {
    const good = TWICE.map(s => ({ ...s, finding: 'G1', problem: 'fine' }));
    assert.equal(start(bad([ONCE, good[0], ...CODE, good[1], ...TWICE]), 'improve.mjs', 'next').out.pick.problem, 'fine');
  });
});

describe('the exit code', () => {
  // CiFree / edge
  it('should be 2 when the command is not known or not given', () => {
    const fx = fixture();
    for (const program of ['signals.mjs', 'improve.mjs']) for (const args of [['merge'], []]) assert.equal(start(fx, program, ...args).code, 2);
  });
});
