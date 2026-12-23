// E2E for the dev-workflow test-quality check (ADR 0028): the real workflow.mjs CLI as a child process on a fixture git repo whose run sits at review, with
// WORKFLOW_TEST_QUALITY_CHECK_ENABLED and WORKFLOW_BRANCH_COVERAGE_MIN unset, off and invalid.
// flags: defaults: the first test sets no WORKFLOW_ flag, so the check runs as a fresh install has it (on, branch target 100).
// Run: node --test skills/dev-workflow/workflow.tq.e2e.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CALC, CALC_SRC, CALC_TEST, CLI, COVER_CMD, PR, STRONG, TAUT, TEST_CMD, mrepo, testQualityJson, toReview } from './fixtures/mutation.mjs';

/** a fixture repo whose run is at review (with no cover command kept yet) and cli(...args) spawning workflow.mjs with fx.env plus `more` */
function atReview(branch, more = {}) {
  const fx = mrepo({ branch });
  const cli = env => (...a) => {
    const r = spawnSync(process.execPath, [CLI, ...a], { cwd: fx.repo, env, encoding: 'utf8' });
    let out = null;
    try { out = JSON.parse(r.stdout); } catch { out = { raw: r.stdout }; }
    return { code: r.status, out, err: r.stderr };
  };
  fx.cli = cli({ ...fx.env, ...more });
  fx.run = cli(fx.env)('open', '--slug', 'demo').out.run; // opened with the fixture env only: a bad flag stops every command
  toReview(fx);
  const f = join(fx.run, 'state.json'), { coverCmd, ...state } = JSON.parse(readFileSync(f, 'utf8'));
  writeFileSync(f, JSON.stringify(state));
  return fx;
}

// Where / happy, Fail / fail
test('should block next from review on a tautology and pass once the test is clean when the flags are unset', () => {
  const fx = atReview({ [CALC]: CALC_SRC, [CALC_TEST]: TAUT });
  try {
    const shut = fx.cli('next', '--pr', PR, '--pr-body', fx.body, '--test-cmd', TEST_CMD, '--cover-cmd', COVER_CMD);
    assert.equal(shut.code, 1, JSON.stringify(shut.out));
    assert.ok(shut.out.errors.some(e => /^TQ Taut test\/calc\.test\.mjs:10 .*; fix: /.test(e)), JSON.stringify(shut.out));
    assert.equal(testQualityJson(fx.run).ok, false);
    fx.commit({ [CALC_TEST]: STRONG });
    const open = fx.cli('next');
    assert.equal(open.code, 0, JSON.stringify(open.out));
    assert.equal(open.out.step, 'verify');
    assert.equal(testQualityJson(fx.run).ok, true);
  } finally { fx.done(); }
});

// Lcov / fail
test('should exit 2 naming --cover-cmd when the flags are unset and no cover command was given', () => {
  const fx = atReview({ [CALC]: CALC_SRC, [CALC_TEST]: STRONG });
  try {
    const r = fx.cli('next', '--pr', PR, '--pr-body', fx.body, '--test-cmd', TEST_CMD);
    assert.equal(r.code, 2, JSON.stringify(r.out));
    assert.match(r.out.errors[0], /next --cover-cmd/);
  } finally { fx.done(); }
});

// Flags / edge
test('should print that the check is off and write no result when WORKFLOW_TEST_QUALITY_CHECK_ENABLED is false', () => {
  const fx = atReview({ [CALC]: CALC_SRC, [CALC_TEST]: TAUT }, { WORKFLOW_TEST_QUALITY_CHECK_ENABLED: 'false' });
  try {
    const r = fx.cli('next', '--pr', PR, '--pr-body', fx.body, '--test-cmd', TEST_CMD);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.match(r.err, /^test-quality: off \(WORKFLOW_TEST_QUALITY_CHECK_ENABLED=false\)$/m);
    assert.equal(testQualityJson(fx.run), null);
  } finally { fx.done(); }
});

// Flags / fail
// allow: Kill A31
test('should exit 2 with the fix when a test-quality flag value is not valid', () => {
  for (const [name, value, fix] of [['WORKFLOW_TEST_QUALITY_CHECK_ENABLED', 'yes', /use true or false/], ['WORKFLOW_BRANCH_COVERAGE_MIN', '-5', /use a whole number from 0 to 100/]]) {
    const fx = atReview({ [CALC]: CALC_SRC, [CALC_TEST]: STRONG }, { [name]: value });
    try {
      const r = fx.cli('next', '--pr', PR, '--pr-body', fx.body, '--test-cmd', TEST_CMD, '--cover-cmd', COVER_CMD);
      assert.equal(r.code, 2, `${name}=${value}: ${JSON.stringify(r.out)}`);
      assert.match(r.out.errors[0], new RegExp(`${name}=${value} is not valid`));
      assert.match(r.out.errors[0], fix);
      assert.equal(testQualityJson(fx.run), null);
    } finally { fx.done(); }
  }
});
