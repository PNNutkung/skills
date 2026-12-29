// ADR 0046: the two flags of mutate.mjs, ZT_MUTATION_SELECT_MODE and ZT_MUTATION_ROUNDS_MAX, and the options --select and --rounds that win over them.
// flags: each test sets the flags it checks; see rules/flag-defaults-e2e.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { FlagError, selectFlags } from './flags.mjs';
import { ADD, MODE, PIN, ROUNDS, WEAK, covRepo, mutate, pin, runsOf, weak } from './fixtures/select.mjs';

const BAD_MODES = ['imports', 'cover', 'true', '1', 'coverage,all'], BAD_ROUNDS = ['unlimited', 'UNLIMITED', '0', '-1', '1.5', '2x', 'four'];

// Flags / happy
test('should give coverage and 4 rounds when both flags are unset or empty, and the set values when they are valid', () => {
  for (const env of [{}, { [MODE]: '', [ROUNDS]: '' }]) assert.deepEqual(selectFlags(env), { select: 'coverage', roundsMax: 4 });
  assert.deepEqual(selectFlags({ [MODE]: 'all', [ROUNDS]: '1' }), { select: 'all', roundsMax: 1 });
  assert.deepEqual(selectFlags({ [MODE]: 'Coverage', [ROUNDS]: '12' }), { select: 'coverage', roundsMax: 12 });
});

// Flags / fail
test('should throw a FlagError with the fix when a flag has a value that is not valid', () => {
  for (const [name, values, fix] of [[MODE, BAD_MODES, /coverage.*all/], [ROUNDS, BAD_ROUNDS, /whole number/]]) {
    for (const v of values) assert.throws(() => selectFlags({ [name]: v }), e => e instanceof FlagError && e.message.startsWith(`${name}=${v} is not valid: `) && fix.test(e.message), `${name}=${v}`);
  }
});

// Flags / happy
test('should follow the flags when no option is given', async t => {
  const fx = covRepo(t, { [PIN]: pin });
  const r = await mutate(fx, ADD, [PIN], { flags: { [MODE]: 'coverage', [ROUNDS]: '2' } });
  assert.deepEqual([r.code, r.out.rounds, r.out.coverage.line], [0, { used: 1, max: 2 }, 1]);
});

// Flags / fail
test('should exit 2 with the fix and run nothing when a flag is not valid', async t => {
  const fx = covRepo(t, { [PIN]: pin });
  for (const [name, v] of [[MODE, 'imports'], [ROUNDS, 'unlimited'], [ROUNDS, '0'], [ROUNDS, '1.5']]) {
    const r = await mutate(fx, ADD, [PIN], { flags: { [name]: v } });
    assert.deepEqual([r.code, r.stdout], [2, ''], `${name}=${v}`);
    assert.ok(r.stderr.startsWith(`mutate: ${name}=${v} is not valid: `), r.stderr);
  }
  assert.equal(existsSync(fx.log), false);
});

// Flags / edge
test('should take the option and not read the flag when both are there', async t => {
  const fx = covRepo(t, { [WEAK]: weak });
  const byCoverage = await mutate(fx, ADD, [WEAK], { args: ['--select', 'coverage', '--rounds', '3'], flags: { [MODE]: 'all', [ROUNDS]: '2' } });
  assert.deepEqual([byCoverage.code, byCoverage.out.rounds], [0, { used: 1, max: 3 }]);
  const all = await mutate(fx, ADD, [WEAK], { args: ['--select', 'all'], flags: { [MODE]: 'coverage' } });
  assert.deepEqual([all.code, 'coverage' in all.out], [0, false]);
  const wrongFlags = await mutate(fx, ADD, [WEAK], { args: ['--select', 'coverage', '--rounds', '3'], flags: { [MODE]: 'nonsense', [ROUNDS]: 'unlimited' } });
  assert.deepEqual([wrongFlags.code, wrongFlags.out?.rounds], [0, { used: 1, max: 3 }], wrongFlags.stderr);
});

// Flags / edge
test('should exit 2 when only the other flag has an option and this one is not valid', async t => {
  const fx = covRepo(t, { [WEAK]: weak });
  for (const [args, name, v] of [[['--select', 'coverage'], ROUNDS, 'unlimited'], [['--rounds', '2'], MODE, 'imports']]) {
    const r = await mutate(fx, ADD, [WEAK], { args, flags: { [name]: v } });
    assert.equal(r.code, 2, name);
    assert.match(r.stderr, new RegExp(name));
  }
});

// Rounds / fail
test('should exit 2, name the option and run nothing when --rounds or --select is not valid', async t => {
  const fx = covRepo(t, { [WEAK]: weak });
  for (const [option, values] of [['--rounds', BAD_ROUNDS], ['--select', BAD_MODES]]) {
    for (const v of values) {
      const r = await mutate(fx, ADD, [WEAK], { args: [`${option}=${v}`] });
      assert.deepEqual([r.code, r.stdout], [2, ''], `${option} ${v}`);
      assert.match(r.stderr, new RegExp(`^mutate: .*${option}`), `${option} ${v}`);
    }
  }
  assert.equal(runsOf(fx, 'weak'), 0);
});
