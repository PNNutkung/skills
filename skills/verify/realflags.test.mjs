// The flags of ADR 0052: true by default, false turns the part off, another value stops with the fix.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FlagError, bugTestsEnabled, casesCheckEnabled, profileEnabled, realRunEnabled } from './flags.mjs';

const OFF = [[realRunEnabled, 'VERIFY_REAL_RUN_ENABLED'], [profileEnabled, 'VERIFY_PROFILE_ENABLED']];
const CASES = [[casesCheckEnabled, 'VERIFY_CASES_CHECK_ENABLED']];
const BUG = [[bugTestsEnabled, 'VERIFY_BUG_TESTS_ENABLED']];

function onByDefault(flags) {
  for (const [enabled, name] of flags) {
    for (const env of [{}, { [name]: '' }, { [name]: 'true' }, { [name]: 'TRUE' }]) assert.equal(enabled(env), true, `${name} ${env[name]}`);
  }
}
function offWhenFalse(flags) {
  for (const [enabled, name] of flags) for (const v of ['false', 'False', 'FALSE']) assert.equal(enabled({ [name]: v }), false, `${name}=${v}`);
}
function refused(flags) {
  for (const [enabled, name] of flags) {
    for (const v of ['maybe', '0', 'off']) {
      assert.throws(() => enabled({ [name]: v }), e => e instanceof FlagError && e.message === `${name}=${v} is not valid: use true or false`);
    }
  }
}

// Off / happy
test('should be on when the real run or profile flag is unset, empty or true', () => {
  onByDefault(OFF);
  assert.equal(realRunEnabled({}), true);
});

// Off / edge
test('should be off when the real run or profile flag is false in any case', () => {
  offWhenFalse(OFF);
  assert.equal(profileEnabled({ VERIFY_PROFILE_ENABLED: 'false' }), false);
});

// Off / fail
test('should stop with the fix when the real run or profile flag has another value', () => {
  refused(OFF);
  assert.throws(() => realRunEnabled({ VERIFY_REAL_RUN_ENABLED: 'x' }), FlagError);
});

// CaseFlags / happy
test('should be on by default and off when false when the cases check flag is read', () => {
  onByDefault(CASES);
  offWhenFalse(CASES);
  assert.equal(casesCheckEnabled({ VERIFY_CASES_CHECK_ENABLED: 'false' }), false);
});
// CaseFlags / fail
test('should stop with the fix when the cases check flag has another value', () => {
  refused(CASES);
  assert.throws(() => casesCheckEnabled({ VERIFY_CASES_CHECK_ENABLED: 'x' }), FlagError);
});

// BugFlag / happy
test('should be on by default and off when false when the bug tests flag is read', () => {
  onByDefault(BUG);
  offWhenFalse(BUG);
  assert.equal(bugTestsEnabled({ VERIFY_BUG_TESTS_ENABLED: 'false' }), false);
});
// BugFlag / fail
test('should stop with the fix when the bug tests flag has another value', () => {
  refused(BUG);
  assert.throws(() => bugTestsEnabled({ VERIFY_BUG_TESTS_ENABLED: 'x' }), FlagError);
});
