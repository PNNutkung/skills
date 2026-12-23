// Which edited tests check the same as before (retro of issue #55, P2): the kill check is about what an added test proves, so an old test of the branch's base that
// still checks the same is left out of it. Only the name, the comments, the layout or the call that sets up its fixture may differ: any other edit can weaken a test
// (`const want = 2` to `const want = total(1)`), so such a test is checked. Pure, no I/O.

const keyOf = t => JSON.stringify([...t.describe, t.name]);

// the names a setup call may swap: the file's own helper functions, and what it imports by a relative path from a fixtures/ folder
const fixturesOf = p => new Set([...p.helpers.map(h => h.name), ...p.imports.filter(i => /^\.(.*\/)?fixtures\//.test(i.spec)).flatMap(i => i.names.map(n => n.local))]);

// the source text of each token on the lines of a test (a loop header on its first line too); in Python the first one of a line carries its indent, which is code
function codeOf(parsed, t) {
  const tokens = parsed.tokens.filter(k => k.line >= t.start && k.line <= t.end), { source, lang } = parsed, lines = source.split('\n');
  const first = new Map(tokens.toReversed().map(k => [k.line, k]));
  return tokens.map(k => {
    const indent = lang === 'py' && k.t !== 'nl' && first.get(k.line) === k ? /^\s*/.exec(lines[k.line - 1]) : '';
    return indent + source.slice(k.pos, k.endPos);
  });
}

// the code of a test without its name; null when the name is no plain token (a template)
function namelessOf(parsed, t) {
  const code = codeOf(parsed, t), at = code.findIndex(c => c === t.name || c.slice(1, -1) === t.name);
  return code[at] === undefined ? null : code.filter((_, i) => i !== at);
}
const same = (a, b) => a !== null && b !== null && JSON.stringify(a) === JSON.stringify(b);

/** Whether a and b differ only in the fixture call of `const fx = [await] fixture(...)`, where the test uses fx only as a handle (`fx.run`), never as a value. */
function fixtureSwapped(a, b, oldFixtures, newFixtures) {
  const handleAt = i => { // the name that takes the result of the call at i, or null
    const eq = a[i - 1] === 'await' ? i - 2 : i - 1;
    return a[i + 1] === '(' && a[eq] === '=' && a[eq - 2] === 'const' ? eq - 1 : null;
  };
  const swapped = i => {
    const at = oldFixtures.has(a[i]) && newFixtures.has(b[i]) ? handleAt(i) : null;
    return at !== null && a.every((c, j) => c !== a[at] || j === at || a[j + 1] === '.');
  };
  return a.length === b.length && a.every((c, i) => c === b[i] || swapped(i));
}

/** fn(parsed, test), worked out once per test: a renamed describe compares every old test with every new one */
function once(fn) {
  const known = new Map();
  return (parsed, t) => {
    if (!known.has(t)) known.set(t, fn(parsed, t));
    return known.get(t);
  };
}

/**
 * before, after: parseTests of the file at the merge base (null: a new file) and now. -> the Set of the tests of after that are old and check the same:
 * the same code under the same describe and name; the same code but another fixture call; or the same code under a new name, when the old name is
 * gone. Each old test stands for one test only, so a copy of it is a new test. A test with no assert of its own (a helper holds them) is kept only as it was.
 */
export function keptTests(before, after) {
  const kept = new Set();
  if (!before) return kept;
  const free = new Set(before.tests), keys = new Set(after.tests.map(keyOf)), oldFixtures = fixturesOf(before), newFixtures = fixturesOf(after);
  const code = once(codeOf), nameless = once(namelessOf);
  const rounds = [
    (o, t) => keyOf(o) === keyOf(t) && same(code(before, o), code(after, t)),
    (o, t) => keyOf(o) === keyOf(t) && t.asserts.length && fixtureSwapped(code(before, o), code(after, t), oldFixtures, newFixtures),
    (o, t) => t.asserts.length && !keys.has(keyOf(o)) && same(nameless(before, o), nameless(after, t)),
  ];
  for (const matches of rounds) {
    for (const t of after.tests) {
      const old = kept.has(t) ? undefined : [...free].find(o => matches(o, t));
      if (old) { free.delete(old); kept.add(t); }
    }
  }
  return kept;
}
