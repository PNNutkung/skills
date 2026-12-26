// ADR 0046, fuzz test of the values of PTDD_MUTATION_SELECT_MODE and PTDD_MUTATION_ROUNDS_MAX: a value is one the ADR lists, or it is refused with its name and the fix.
// Seeded, so a failing case can be replayed: PTDD_FUZZ_SEED=<n> node --test tdd.select.fuzz.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FlagError, mutationFlags } from './flags.mjs';
import { MODE, ROUNDS } from './fixtures/select.mjs';

const SEED = Number(process.env.PTDD_FUZZ_SEED ?? 46), CASES = 4000;
function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 2 ** 32; };
}
const pick = (rand, list) => list[Math.floor(rand() * list.length)];
const PARTS = ['coverage', 'imports', 'COVERAGE', 'Imports', 'all', 'unlimited', '0', '1', '4', '17', '-', '+', '.', 'e', ' ', '\t', ',', '٣', 'true', '\0', 'x'];
const valueOf = rand => Array.from({ length: Math.floor(rand() * 4) }, () => pick(rand, PARTS)).join('');

/** the oracle, from the ADR alone: '' keeps the default, a listed value counts, anything else is refused (undefined) */
const wantMode = v => { const s = v.trim().toLowerCase(); return s === '' ? 'coverage' : ['coverage', 'imports'].find(m => m === s); };
const wantRounds = v => { const s = v.trim(); return s === '' ? 4 : /^[0-9]+$/.test(s) && Number(s) >= 1 ? Number(s) : undefined; };

function check(name, key, value, want) {
  const msg = `seed ${SEED}: ${name}=${JSON.stringify(value)}`;
  if (want !== undefined) assert.equal(mutationFlags({ [name]: value })[key], want, msg);
  else assert.throws(() => mutationFlags({ [name]: value }), e => e instanceof FlagError && e.message.includes(name) && e.message.includes('is not valid: use '), msg);
}

// Flags / edge
test('should take a listed mode or refuse the value with the fix when the mode is any text', () => {
  const rand = rng(SEED);
  for (let i = 0; i < CASES; i++) { const v = valueOf(rand); check(MODE, 'select', v, wantMode(v)); }
});

// Rounds / edge
test('should take a whole number from 1 or refuse the value with the fix when the rounds are any text', () => {
  const rand = rng(SEED + 1);
  for (let i = 0; i < CASES; i++) { const v = valueOf(rand); check(ROUNDS, 'roundsMax', v, wantRounds(v)); }
});
