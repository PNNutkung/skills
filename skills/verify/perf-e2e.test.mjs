// e2e: the CLI as a started process on a fixture git repo whose main has a slow tool (0.30 s) and whose feature branch has a fast one (0.05 s).
// flags: defaults (the first test sets no VERIFY_ flag, the way a real run starts)
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FAST_SEC, PERF_SLUG, SLOW_SEC, makePerfRepo, perfEntry } from './perf-fixture.mjs';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'verify.mjs');
const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('VERIFY_') && k !== 'NODE_TEST_CONTEXT'));
// equal sides: a p limit this strict makes a false difference about 1 in 1000 (7 + 7 runs reach p = 1/3432)
const STRICT = { VERIFY_PERF_RUNS_MIN: '7', VERIFY_PERF_P_MAX: '0.001' };

function fixture(id, repoOpts) {
  const fx = makePerfRepo([{ id, text: `${id} holds for the tool` }], repoOpts);
  const env = { ...clean, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: `perf-e2e-${Math.random().toString(16).slice(2)}` };
  const cli = (args, extra = {}) => {
    const r = spawnSync(process.execPath, [CLI, ...args], { cwd: fx.repo, env: { ...env, ...extra }, encoding: 'utf8' });
    return { code: r.status, out: JSON.parse(r.stdout.trim().split('\n').pop() || '{}'), stderr: r.stderr };
  };
  return { ...fx, cli };
}

/** open, write the plan, run; -> { r, md }. */
function runPlan(fx, entry, extra = {}) {
  const o = fx.cli(['open', '--slug', PERF_SLUG], extra);
  assert.equal(o.code, 0, JSON.stringify(o.out));
  writeFileSync(join(o.out.run, 'plan.json'), JSON.stringify({ items: [entry] }));
  const p = fx.cli(['plan'], extra);
  assert.equal(p.code, 0, JSON.stringify(p.out));
  const r = fx.cli(['run'], extra);
  return { r, md: readFileSync(o.out.verifyFile, 'utf8') };
}

describe('Claim', () => {
  test('should pass with faster by and both sides shown when HEAD is faster than the merge base with main (flags: defaults)', () => {
    const fx = fixture('Fast');
    const { r, md } = runPlan(fx, perfEntry('Fast', { claim: 'faster' }));
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.match(md, /^result: pass$/m);
    assert.match(md, /^perf: faster by \d+\.\d+ s \(\d+\.\d %\), p = 0\.0[0-4]\d \(Mann-Whitney U, one-sided, 5 \+ 5 runs\)$/m);
    assert.match(md, /^before: median \d+\.\d+ s, min \d+\.\d+ s, max \d+\.\d+ s, runs 5, errors 0, warm-up: 1$/m);
    assert.match(md, /^after: median \d+\.\d+ s, min \d+\.\d+ s, max \d+\.\d+ s, runs 5, errors 0, warm-up: 1$/m);
    assert.equal(fx.git('worktree', 'list').split('\n').length, 1);
  });

  test('should fail with no measurable difference when both sides sleep the same', () => {
    const fx = fixture('Same', { before: FAST_SEC, after: FAST_SEC });
    const { r, md } = runPlan(fx, perfEntry('Same', { claim: 'faster' }), STRICT);
    assert.equal(r.code, 1);
    assert.match(md, /^result: fail$/m);
    assert.match(md, /^why: no measurable difference \(p = 0\.\d{3}\) for a faster claim$/m);
    assert.match(md, /^perf: no measurable difference, p = /m);
  });

  test('should fail a notSlower claim when HEAD is six times slower than the before command', () => {
    // a 50 ms gap drowned in macOS runner noise (CI, 2026-12-01); 250 ms stays clear of it
    const fx = fixture('NoSlow', { before: FAST_SEC, after: SLOW_SEC });
    const { r, md } = runPlan(fx, perfEntry('NoSlow', { claim: 'notSlower', before: `sleep ${FAST_SEC}; echo 'tool ran'` }));
    assert.equal(r.code, 1);
    assert.match(md, /^why: slower by \d+\.\d+ s \(p = 0\.\d{3}\) for a notSlower claim$/m);
  });
});

describe('PerfKind', () => {
  test('should pass and run only the after side when the target is 10 s', () => {
    const fx = fixture('Target');
    const { r, md } = runPlan(fx, perfEntry('Target', { target: 10 }));
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.match(md, /^target: median \d+\.\d+ s <= 10 s$/m);
    assert.match(md, /^runs: median \d+\.\d+ s, .*runs 5, errors 0, warm-up: 1$/m);
    assert.doesNotMatch(md, /^before: /m);
  });
});

describe('RunErrors', () => {
  test('should fail and count the error when one counted run exits 1', () => {
    const fx = fixture('Errs');
    const count = join(fx.base, 'count');
    const run = `n=$(cat '${count}' 2>/dev/null || echo 0); n=$((n+1)); echo $n > '${count}'; [ $n -eq 4 ] && exit 1; bash tool.sh`;
    const { r, md } = runPlan(fx, perfEntry('Errs', { target: 10 }, { run }));
    assert.equal(r.code, 1);
    assert.match(md, /^why: 1 of 5 runs failed/m);
    assert.match(md, /^runs: .*runs 4, errors 1, warm-up: 1$/m);
  });
});
