// Tests for VERIFY_PRESET_TAG_ENABLED (ADR 0024).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FLAG, FlagError, presetTagEnabled } from './flags.mjs';

describe('preset tag flag', () => {
  // Flag / happy
  it('should turn tags on when VERIFY_PRESET_TAG_ENABLED is unset, empty or true in any case', () => {
    assert.equal(FLAG.presetTag, 'VERIFY_PRESET_TAG_ENABLED');
    for (const v of [undefined, '', '  ', 'true', 'TRUE', ' True ']) assert.equal(presetTagEnabled({ [FLAG.presetTag]: v }), true, String(v));
  });

  // Flag / happy
  it('should turn tags off when VERIFY_PRESET_TAG_ENABLED is false in any case', () => {
    for (const v of ['false', 'FALSE', ' False']) assert.equal(presetTagEnabled({ [FLAG.presetTag]: v }), false, v);
  });

  // Flag / fail
  it('should throw a FlagError naming the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid', () => {
    for (const v of ['maybe', '0', '1', 'yes', 'off']) {
      assert.throws(() => presetTagEnabled({ [FLAG.presetTag]: v }), e => e instanceof FlagError && e.message === `VERIFY_PRESET_TAG_ENABLED=${v} is not valid: use true or false`, v);
    }
  });

  // Flag / edge
  it('should read process.env when no env is passed', () => {
    const old = process.env[FLAG.presetTag];
    try {
      process.env[FLAG.presetTag] = 'false';
      assert.equal(presetTagEnabled(), false);
    } finally {
      if (old === undefined) delete process.env[FLAG.presetTag]; else process.env[FLAG.presetTag] = old;
    }
  });
});
