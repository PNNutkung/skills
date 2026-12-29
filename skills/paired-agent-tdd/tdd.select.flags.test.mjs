// ADR 0046, the flags PTDD_MUTATION_SELECT_MODE and PTDD_MUTATION_ROUNDS_MAX: their values, their defaults, and that each command that reads them stops with the fix.
// tdd.mjs runs in-process. Run: node --test tdd.select.flags.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { FlagError, mutationFlags } from './flags.mjs';
import { F_TEST, MODE, ROUNDS, pins, ready, splitFx } from './fixtures/select.mjs';

const read = env => { const { select, roundsMax } = mutationFlags(env); return { select, roundsMax }; };
const BAD = [[MODE, 'all'], [MODE, 'fast'], [ROUNDS, 'unlimited'], [ROUNDS, '0'], [ROUNDS, '1.5']];
/** the command stops with exit 2, names the flag, its value and the fix, and never offers `unlimited` for the rounds */
function assertRefused(r, name, value) {
  assert.equal(r.status, 2, `${name}=${value}: ${r.out}${r.err}`);
  assert.ok(r.err.includes(`${name}=${value} is not valid: use `), r.err);
  assert.match(r.err, name === MODE ? /coverage.*imports/ : /whole number/);
  assert.doesNotMatch(r.err, /or unlimited/);
}

describe('reading the two flags', () => {
  // Flags / happy
  it('should choose coverage and 4 rounds when the flags are unset or empty', () => {
    for (const env of [{}, { [MODE]: '', [ROUNDS]: ' ' }]) assert.deepEqual(read(env), { select: 'coverage', roundsMax: 4 });
  });

  // Flags / happy
  it('should take each listed mode and a whole number from 1 when the flags are set', () => {
    assert.deepEqual(read({ [MODE]: 'imports', [ROUNDS]: '1' }), { select: 'imports', roundsMax: 1 });
    assert.deepEqual(read({ [MODE]: 'coverage', [ROUNDS]: '12' }), { select: 'coverage', roundsMax: 12 });
  });

  // no mutant changes what this checks (#138); it fails when that code is broken by hand
  // allow: Kill Flags
  // Flags / fail
  it('should throw a FlagError naming the fix when the mode is not coverage or imports', () => {
    for (const v of ['all', 'true', 'import', 'coverage,imports']) {
      assert.throws(() => mutationFlags({ [MODE]: v }), e => e instanceof FlagError && e.message.includes(`${MODE}=${v} is not valid`) && /coverage.*imports/.test(e.message), v);
    }
  });

  // Rounds / fail
  it('should throw a FlagError naming the fix when the rounds are unlimited, 0, a fraction or no number', () => {
    for (const v of ['unlimited', 'Unlimited', '0', '-1', '1.5', '1e1', 'four']) {
      assert.throws(() => mutationFlags({ [ROUNDS]: v }), e => e instanceof FlagError && e.message.includes(`${ROUNDS}=${v} is not valid`) && /whole number/.test(e.message) && !/or unlimited/.test(e.message), v);
    }
  });

  // Flags / edge
  it('should read the mode in any case and with blanks around it when the value is a listed mode', () => {
    assert.deepEqual(read({ [MODE]: ' Imports ', [ROUNDS]: ' 2 ' }), { select: 'imports', roundsMax: 2 });
  });

  // Flags / edge
  it('should keep its own defaults when only the flags of zero-trust-review are set', () => {
    assert.deepEqual(read({ ZT_MUTATION_SELECT_MODE: 'all', ZT_MUTATION_ROUNDS_MAX: '9' }), { select: 'coverage', roundsMax: 4 });
  });
});

describe('a wrong value at a command', () => {
  // Flags / fail
  it('should stop plan with exit 2 and make no run folder when a flag value is wrong', async t => {
    const fx = splitFx(t, [F_TEST]);
    for (const [name, value] of BAD) assertRefused(await fx.planRaw(['--skip-preflight'], { [name]: value }), name, value);
    assert.equal(existsSync(join(fx.tmp, `zt-review-${process.getuid()}`)), false);
  });

  // Flags / fail
  it('should stop preflight, red, green, final and verify with exit 2 when a flag value is wrong', async t => {
    const fx = splitFx(t, [F_TEST]);
    await ready(fx, { [F_TEST]: pins('f', 2) });
    const commands = [['preflight'], ['red', ['--group', 'a']], ['green', ['--group', 'a']], ['final'], ['verify', ['--ret', join(fx.dir, 'no-return.json')]]];
    for (const [cmd, args] of commands) for (const [name, value] of BAD) assertRefused(await fx.go(cmd, args, { [name]: value }), name, value);
    assert.equal(existsSync(join(fx.run, 'gates', 'a.green.json')), false, 'no gate result was written');
  });
});
