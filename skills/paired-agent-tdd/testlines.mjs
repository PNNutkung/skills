// The test-line patterns of the test-naming rule (rules/test-naming.md), shared by tags.mjs and rules/checks/test-names.mjs (ADR 0019 A12).
// It lives in the skill because the plugin can install a skill alone; the repo check imports it from here. Pure, no I/O.

export const JS_FILE = /\.(test|spec)\.(ts|tsx|js|jsx|mjs|cjs)$|(^|\/)__tests__\/.*\.(ts|tsx|js|jsx)$/;
export const PY_FILE = /(^|\/)(tests?|__tests__)\/.*\.py$|(^|\/)(test_[^/]*|[^/]*_test)\.py$/;
export const JS_TITLE = /^should\s+\S.*\s+when\s+\S.*$/;
export const PY_NAME = /^test_should_[a-z0-9]+(?:_[a-z0-9]+)*_when_[a-z0-9]+(?:_[a-z0-9]+)*$/;

/** Regex sources; callers add their own line start (`^\s*`, a diff `^\+\s*`). The start of a `test(`/`it(` call, up to its title's quote. */
export const JS_CALL_SRC = String.raw`(?:test|it)(?:\.(?:only|skip))?(?:\.each\(.*?\))?\(\s*`;
/** A `test(`/`it(` call with a quoted title: group 1 is the quote, group 2 the title. */
export const JS_CASE_SRC = String.raw`${JS_CALL_SRC}(['"\x60])(.*?)\1`;
/** The start of a python function definition, up to its name. */
export const PY_DEF_START_SRC = String.raw`(?:async\s+)?def\s+`;
/** A python test function: group 1 is its name. */
export const PY_DEF_SRC = String.raw`${PY_DEF_START_SRC}(test_\w*)\s*\(`;

const JS_LINE = new RegExp(`^\\s*${JS_CASE_SRC}`), PY_LINE = new RegExp(`^\\s*${PY_DEF_SRC}`);
const JS_EXT = /\.(js|mjs|cjs|jsx|ts|tsx)$/, PY_EXT = /\.py$/;

/** The language of a test file by its extension: 'js', 'py' or null. */
export const langOf = file => (JS_EXT.test(String(file)) ? 'js' : PY_EXT.test(String(file)) ? 'py' : null);

/** The name of the test a line declares in that language, or null. */
export function testName(lang, line) {
  const m = lang === 'js' ? JS_LINE.exec(String(line)) : lang === 'py' ? PY_LINE.exec(String(line)) : null;
  return m ? (lang === 'js' ? m[2] : m[1]) : null;
}
