// e2e: the CLI as a started process on a fixture git repo with a tool on main and on a feature branch. Only the shape of the perf lines is checked here.
// flags: defaults (the first test sets no VERIFY_ flag, the way a real run starts)
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FAST_SEC, PERF_SLUG, makePerfRepo, perfEntry } from './perf-fixture.mjs';
import { OLD_RULES } from './fixture.mjs';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'verify.mjs');
const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('VERIFY_') && k !== 'NODE_TEST_CONTEXT'));
clean.REVIEW_PAGE_LANGUAGE = 'en'; // pages in English: this file is not about the page language (ADR 0026)
// 7 + 7 runs with a strict p limit, to see that the flags reach a started process
const STRICT = { VERIFY_PERF_RUNS_MIN: '7', VERIFY_PERF_P_MAX: '0.001' };

function fixture(id, repoOpts) {
  const fx = makePerfRepo([{ id, text: `${id} holds for the tool` }], repoOpts);
  const env = { ...clean, VERIFY_FACTS_CHECK_ENABLED: 'false', ...OLD_RULES, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: `perf-e2e-${Math.random().toString(16).slice(2)}` };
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

// The verdict (faster, slower, no difference) is never checked here: real process starts on a busy macOS runner add 0.03 to 0.20 s,
// which can hide any small gap (issue #65, ADR 0021). perf-run.test.mjs checks the verdicts with injected timings.
const PERF_LINE = /^perf: (faster by \d+\.\d+ s \([\d.]+ %\), |slower by \d+\.\d+ s \([\d.]+ %\), |no measurable difference, )p = \d\.\d{3} \(Mann-Whitney U, one-sided, (\d+) \+ \2 runs\)$/m;
// both sides sleep the same short time: the verdict is not checked, so a slow side only costs CI time
const SAME = { before: FAST_SEC, after: FAST_SEC };
const resultOf = r => (r.code === 0 ? 'pass' : 'fail');

describe('Claim', () => {
  test('should write perf, before and after lines and remove the base worktree when HEAD is compared with the merge base with main (flags: defaults)', () => {
    const fx = fixture('Fast', SAME);
    const { r, md } = runPlan(fx, perfEntry('Fast', { claim: 'faster' }));
    assert.ok([0, 1].includes(r.code), JSON.stringify(r.out));
    assert.match(md, new RegExp(`^result: ${resultOf(r)}$`, 'm'));
    assert.equal(md.match(PERF_LINE)?.[2], '5');
    assert.match(md, /^before: median \d+\.\d+ s, min \d+\.\d+ s, max \d+\.\d+ s, runs 5, errors 0, warm-up: 1$/m);
    assert.match(md, /^after: median \d+\.\d+ s, min \d+\.\d+ s, max \d+\.\d+ s, runs 5, errors 0, warm-up: 1$/m);
    assert.equal(fx.git('worktree', 'list').split('\n').length, 1);
  });

  test('should count 7 + 7 runs when the started process gets VERIFY_PERF_RUNS_MIN 7', () => {
    const fx = fixture('Same', SAME);
    const { r, md } = runPlan(fx, perfEntry('Same', { claim: 'faster' }), STRICT);
    assert.match(md, new RegExp(`^result: ${resultOf(r)}$`, 'm'));
    assert.equal(md.match(PERF_LINE)?.[2], '7');
  });

  test('should run the before command in place of a base worktree when a notSlower entry names one', () => {
    const fx = fixture('NoSlow', SAME);
    const { r, md } = runPlan(fx, perfEntry('NoSlow', { claim: 'notSlower', before: `sleep ${FAST_SEC}; echo 'tool ran'` }));
    assert.match(md, new RegExp(`^result: ${resultOf(r)}$`, 'm'));
    assert.equal(md.match(PERF_LINE)?.[2], '5');
    assert.equal(fx.git('worktree', 'list').split('\n').length, 1);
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
