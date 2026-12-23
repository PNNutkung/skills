// Which edited tests check the same as before (retro of issue #55, P2): the kill check is about what an added test proves, so an old test of the branch's base whose
// asserts did not change is left out of it. Pure, no I/O.

const assertsOf = t => t.asserts.map(a => a.text).join('\n');

// the tokens of a test without its name; null when the name is no plain token (a template)
function bodyOf(parsed, t) {
  const tokens = parsed.tokens.slice(t.range[0], t.range[1] + 1).map(k => String(k.v));
  const at = tokens.indexOf(t.name);
  return at < 0 ? null : JSON.stringify(tokens.toSpliced(at, 1));
}

/**
 * before, after: parseTests of the file at the merge base (null: a new file) and now; test: a test of after. -> true when the base has the same test with the
 * same asserts, in one of two ways: a test of the same name with the same asserts (only its setup or its comments changed), or a test whose name is gone
 * from the file and whose code is the same token for token (only the name changed). A test with no assert of its own (a helper holds them) is never kept.
 */
export function assertsKept(before, after, test) {
  if (!before || !test.asserts.length) return false;
  const now = assertsOf(test);
  if (before.tests.some(t => t.name === test.name)) return before.tests.some(t => t.name === test.name && assertsOf(t) === now);
  const body = bodyOf(after, test), names = new Set(after.tests.map(t => t.name));
  return body !== null && before.tests.some(t => !names.has(t.name) && bodyOf(before, t) === body);
}
