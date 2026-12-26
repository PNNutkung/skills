// ADR 0046, the gate cache of GREEN: the select mode and the rounds are part of its key. Run: node --test tdd.select.green-cache.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { F_TEST, IMPORTS, MODE, ROUNDS, pins, ready, splitFx } from './fixtures/select.mjs';

const green = (fx, args = [], env = {}) => fx.go('green', ['--group', 'a', ...args], env);
const REUSED = /reused: test probe, mutants and coverage/;

describe('the gate cache of green', () => {
  const start = async t => {
    const fx = await ready(splitFx(t, [F_TEST]), { [F_TEST]: pins('f', 2) }, 'export function f() {\n  return 2;\n}\n');
    assert.match((await green(fx, ['--reuse'])).out, /^GREEN a ok=true/);
    return fx;
  };

  // Flags / happy
  it('should reuse the stored result when the same values are spelled another way', async t => {
    const fx = await start(t), r = await green(fx, ['--reuse'], { [MODE]: 'COVERAGE', [ROUNDS]: '4' });
    assert.match(r.out, REUSED, r.out + r.err);
  });

  // OldRule / fail
  it('should run in full when the stored result is from the other mode', async t => {
    const fx = await start(t), other = await green(fx, ['--reuse'], IMPORTS);
    assert.match(other.out, /^GREEN a ok=true/, other.out + other.err);
    assert.doesNotMatch(other.out, REUSED);
    assert.match((await green(fx, ['--reuse'], IMPORTS)).out, REUSED, 'its own result is stored under its own key');
  });

  // Rounds / edge
  it('should run in full when the stored result is from another number of rounds', async t => {
    const fx = await start(t);
    assert.doesNotMatch((await green(fx, ['--reuse'], { [ROUNDS]: '2' })).out, REUSED);
  });

  // OldRule / edge
  it('should reuse the stored result when the mode is imports and only the rounds change', async t => {
    const fx = await start(t);
    await green(fx, ['--reuse'], IMPORTS);
    const r = await green(fx, ['--reuse'], { ...IMPORTS, [ROUNDS]: '2' });
    assert.match(r.out, REUSED, 'imports has one round, whatever the flag says');
  });

  // Flags / edge
  it('should reuse the stored result when only the select and rounds flags of zero-trust-review change', async t => {
    const fx = await start(t), r = await green(fx, ['--reuse'], { ZT_MUTATION_SELECT_MODE: 'all', ZT_MUTATION_ROUNDS_MAX: '9' });
    assert.match(r.out, REUSED, r.out + r.err);
  });

  // Flags / edge
  it('should give the normal result when the select and rounds flags of zero-trust-review hold wrong values', async t => {
    const fx = await start(t), r = await green(fx, [], { ZT_MUTATION_SELECT_MODE: 'nonsense', ZT_MUTATION_ROUNDS_MAX: 'unlimited' });
    assert.match(r.out, /^GREEN a ok=true/, r.out + r.err);
  });
});
