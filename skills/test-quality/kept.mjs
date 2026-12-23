// Which edited tests check the same as before (retro of issue #55, P2): the kill check is about what an added test proves, so an old test of the branch's base that
// still checks the same is left out of it. Only the name, the comments or the fixture it calls may differ: any other edit can weaken a test (`const want = 2` to
// `const want = total(1)`), so such a test is checked. Pure, no I/O.
import { isSourceFile } from './select.mjs';

const assertsOf = t => t.asserts.map(a => a.text).join('\n');
const keyOf = t => JSON.stringify([...t.describe, t.name]);

// the names a test file may swap in a setup call: its own helper functions, and what it imports by a relative path from a file that is no source (fixtures/)
const fixturesOf = p => new Set([...p.helpers.map(h => h.name), ...p.imports.filter(i => i.spec.startsWith('.') && !isSourceFile(i.spec)).flatMap(i => i.names.map(n => n.local))]);

// the tokens of a test, kind and text; without its name when bare is set (null: the name is no plain token, a template)
function tokensOf(parsed, t, bare = false) {
  const tokens = parsed.tokens.slice(t.range[0], t.range[1] + 1).map(({ t: kind, v }) => [kind, v]);
  if (!bare) return tokens;
  const at = tokens.findIndex(([, v]) => v === t.name);
  return at < 0 ? null : tokens.toSpliced(at, 1);
}
const same = (a, b) => a !== null && b !== null && JSON.stringify(a) === JSON.stringify(b);

// whether a and b differ only in the name of a fixture they call
function fixtureSwapped(a, b, oldFixtures, newFixtures) {
  const swapped = ([kind, v], i) => kind === 'id' && b[i][0] === 'id' && oldFixtures.has(v) && newFixtures.has(b[i][1]) && a[i + 1]?.[1] === '(' && a[i - 1]?.[1] !== '.';
  return a.length === b.length && a.every((tok, i) => same(tok, b[i]) || swapped(tok, i));
}

/**
 * before, after: parseTests of the file at the merge base (null: a new file) and now. -> the Set of the tests of after that are old and check the same:
 * the same code under the same describe and name; the same asserts and code but another fixture call; or the same code under a new name, when the old name is
 * gone. Each old test stands for one test only, so a copy of it is a new test. A test with no assert of its own (a helper holds them) is kept only as it was.
 */
export function keptTests(before, after) {
  const kept = new Set();
  if (!before) return kept;
  const free = new Set(before.tests), keys = new Set(after.tests.map(keyOf)), oldFixtures = fixturesOf(before), newFixtures = fixturesOf(after);
  const rounds = [
    (o, t) => keyOf(o) === keyOf(t) && same(tokensOf(before, o), tokensOf(after, t)),
    (o, t) => keyOf(o) === keyOf(t) && t.asserts.length && assertsOf(o) === assertsOf(t) && fixtureSwapped(tokensOf(before, o), tokensOf(after, t), oldFixtures, newFixtures),
    (o, t) => t.asserts.length && !keys.has(keyOf(o)) && same(tokensOf(before, o, true), tokensOf(after, t, true)),
  ];
  for (const matches of rounds) {
    for (const t of after.tests) {
      const old = kept.has(t) ? undefined : [...free].find(o => matches(o, t));
      if (old) { free.delete(old); kept.add(t); }
    }
  }
  return kept;
}
