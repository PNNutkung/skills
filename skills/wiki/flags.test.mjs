// Unit tests for the three WIKI_* flags (ADR 0038).
//   node --test skills/wiki/flags.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FLAG, FlagError, enabled, readFlags } from './flags.mjs';

const allOn = { push: true, private: true, hint: true };

// Flags / happy
// allow: Pin A6
test('should name one variable for each hook when the flag table is read', () => {
  assert.deepEqual(FLAG, { push: 'WIKI_PUSH_GUARD_ENABLED', private: 'WIKI_PRIVATE_GUARD_ENABLED', hint: 'WIKI_SESSION_HINT_ENABLED' });
});

// Flags / happy
test('should read true and false when the value has any case and spaces around it', () => {
  for (const v of ['true', 'TRUE', 'True', '  true  ', '\ttrue\n']) assert.equal(enabled({ X: v }, 'X', false), true, JSON.stringify(v));
  for (const v of ['false', 'FALSE', 'False', ' false ']) assert.equal(enabled({ X: v }, 'X', true), false, JSON.stringify(v));
});

// Flags / edge
test('should give the default when the flag is unset or empty', () => {
  for (const env of [{}, { X: '' }, { X: '   ' }]) {
    assert.equal(enabled(env, 'X', true), true, JSON.stringify(env));
    assert.equal(enabled(env, 'X', false), false, JSON.stringify(env));
  }
});

// Flags / fail
test('should throw FlagError with the name, the value and the fix when the value is not true or false', () => {
  for (const v of ['yes', '1', '0', 'on', 'truex', 'xfalse', 'true false']) {
    assert.throws(() => enabled({ X_ENABLED: v }, 'X_ENABLED', true), e => {
      assert.ok(e instanceof FlagError);
      assert.ok(e instanceof Error);
      assert.equal(e.message, `X_ENABLED=${v} is not valid: use true or false`);
      return true;
    });
  }
});

// Flags / happy
test('should give all three as on when no flag is set', () => {
  assert.deepEqual(readFlags({}), allOn);
});

// Flags / happy
test('should turn off only its own hook when one flag is false', () => {
  assert.deepEqual(readFlags({ WIKI_PUSH_GUARD_ENABLED: 'false' }), { ...allOn, push: false });
  assert.deepEqual(readFlags({ WIKI_PRIVATE_GUARD_ENABLED: 'false' }), { ...allOn, private: false });
  assert.deepEqual(readFlags({ WIKI_SESSION_HINT_ENABLED: 'false' }), { ...allOn, hint: false });
});

// Flags / fail
test('should throw FlagError when any one of the three flags is not valid', () => {
  for (const name of ['WIKI_PUSH_GUARD_ENABLED', 'WIKI_PRIVATE_GUARD_ENABLED', 'WIKI_SESSION_HINT_ENABLED'])
    assert.throws(() => readFlags({ [name]: 'maybe' }), e => e instanceof FlagError && e.message.includes(`${name}=maybe`));
});
