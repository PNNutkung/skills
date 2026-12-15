// Tests for flags.mjs: a flag means what it says or the run stops. Unset or empty keeps the default; any other value, or an old name, is an error.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { FlagError, TQ_FLAGS, enabled, oneOf, positiveInt, testQualityFlags } from './flags.mjs';

test('should read true and false in any case, and use the default when the flag is unset or empty', () => {
  for (const [v, d, want] of [['true', false, true], ['TRUE', false, true], [' False ', true, false], ['false', true, false], [undefined, true, true], ['', false, false]]) {
    assert.equal(enabled({ X_ENABLED: v }, 'X_ENABLED', d), want, `${v} / ${d}`);
  }
});

test('should stop with an error naming the flag when an on/off value is neither true nor false', () => {
  for (const v of ['1', '0', 'yes', 'ture', 'off']) {
    assert.throws(() => enabled({ X_ENABLED: v }, 'X_ENABLED', true), e => e instanceof FlagError && e.message === `X_ENABLED=${v} is not valid: use true or false`, v);
  }
});

test('should stop with an error naming the new flag when an old name is still set', () => {
  assert.throws(() => enabled({ X_GUARD: '1' }, 'X_GUARD_ENABLED', false, { renamedFrom: 'X_GUARD' }), { message: 'X_GUARD was renamed: use X_GUARD_ENABLED=true or X_GUARD_ENABLED=false, and unset X_GUARD' });
  assert.equal(enabled({ X_GUARD: '' }, 'X_GUARD_ENABLED', false, { renamedFrom: 'X_GUARD' }), false, 'an empty old name is unset');
});

test('should read a positive whole number, null for unlimited or unset, and stop on anything else', () => {
  assert.equal(positiveInt({ N_MAX: '12' }, 'N_MAX'), 12);
  assert.equal(positiveInt({}, 'N_MAX'), null);
  assert.equal(positiveInt({ N_MAX: 'unlimited' }, 'N_MAX'), null, 'unlimited says no limit on purpose');
  assert.equal(positiveInt({ N_MAX: 'Unlimited' }, 'N_MAX'), null);
  for (const v of ['0', '-1', '1.5', 'ten', '3x']) assert.throws(() => positiveInt({ N_MAX: v }, 'N_MAX'), { message: `N_MAX=${v} is not valid: use a whole number above 0, or unlimited` }, v);
  assert.throws(() => positiveInt({ N_CAP: '3' }, 'N_MAX', { renamedFrom: 'N_CAP' }), /N_CAP was renamed: use N_MAX=<number> or N_MAX=unlimited/);
});

test('should read one of the listed modes, the default when unset, and stop on anything else', () => {
  assert.equal(oneOf({ M_MODE: 'Docker' }, 'M_MODE', ['auto', 'docker'], 'auto'), 'docker');
  assert.equal(oneOf({}, 'M_MODE', ['auto', 'docker'], 'auto'), 'auto');
  assert.throws(() => oneOf({ M_MODE: 'podman' }, 'M_MODE', ['auto', 'docker'], 'auto'), { message: 'M_MODE=podman is not valid: use one of auto, docker' });
  assert.throws(() => oneOf({ M_FORCE: 'docker' }, 'M_MODE', ['auto', 'docker'], 'auto', { renamedFrom: 'M_FORCE' }), /M_FORCE was renamed: use M_MODE=auto\|docker/);
});

describe('the test-quality flags (ADR 0028)', () => {
  // Flags / happy
  // allow: Pin Flags
  test('should turn the check on with a 100 % branch target when neither flag is set', () => {
    assert.deepEqual(testQualityFlags({}), { enabled: true, branchMin: 100 });
    assert.deepEqual(TQ_FLAGS, { enabled: 'QA_TEST_QUALITY_CHECK_ENABLED', branchMin: 'QA_BRANCH_COVERAGE_MIN' });
  });
  // Flags / edge
  test('should read false and a whole number from 0 to 100 when the flags are set', () => {
    assert.deepEqual(testQualityFlags({ QA_TEST_QUALITY_CHECK_ENABLED: 'FALSE', QA_BRANCH_COVERAGE_MIN: '0' }), { enabled: false, branchMin: 0 });
    assert.equal(testQualityFlags({ QA_BRANCH_COVERAGE_MIN: ' 100 ' }).branchMin, 100);
  });
  // Flags / fail
  // allow: Kill A31
  test('should stop with the fix when the on/off value is not true or false', () => {
    assert.throws(() => testQualityFlags({ QA_TEST_QUALITY_CHECK_ENABLED: 'yes' }), e => e instanceof FlagError && e.message === 'QA_TEST_QUALITY_CHECK_ENABLED=yes is not valid: use true or false');
  });
  // BranchMin / fail
  test('should stop with the fix when the branch target is not a whole number from 0 to 100', () => {
    for (const v of ['101', '-1', '50.5', 'all', '1e2']) assert.throws(() => testQualityFlags({ QA_BRANCH_COVERAGE_MIN: v }), e => e instanceof FlagError && e.message === `QA_BRANCH_COVERAGE_MIN=${v} is not valid: use a whole number from 0 to 100`, v);
  });
});
