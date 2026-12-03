// The DoD tag above a test (ADR 0019): a comment line whose whole text is `<Id> / <kind>` names the (item, kind) pair of the next test line.
// Only blank lines, other comment lines and decorator lines may sit between the tag and the test. Pure, no I/O; never throws.
import { JS_CALL_SRC, langOf, testName } from './testlines.mjs';

const KINDS = ['happy', 'fail', 'edge'];
const ID = /^[A-Za-z][A-Za-z0-9]{0,11}$/, WORD = /^[A-Za-z]+$/; // the DoD id form (definition-of-done) and a one-word kind: anything else is a plain comment (a url, a path)
const TAG = { js: /^\s*(?:\/\/\s*(\S+)\s*\/\s*(\S+)\s*|\/\*\s*(\S+)\s*\/\s*(\S+?)\s*\*\/\s*)$/, py: /^\s*#\s*(\S+)\s*\/\s*(\S+)\s*$/ };
const COMMENT = { js: /^\s*(\/\/|\/\*|\*)/, py: /^\s*#/ };
const DECORATOR = /^\s*@/;
const CALL_OPEN = new RegExp(`^\\s*${JS_CALL_SRC}$`), TITLE = /^\s*(['"\x60])(.*?)\1/; // `test(` alone, its title on the next line
const depth = line => [...line].reduce((d, c) => d + ('([{'.includes(c) ? 1 : ')]}'.includes(c) ? -1 : 0), 0);

/**
 * readTags(file, text, ids) -> { tags: [{dod, kind, test, file, line}], bad: [{file, line, text, why}] }; `line` is the tag's 1-based line.
 * why: 'unknown DoD id' | 'kind must be happy, fail or edge' | 'no test line under it' | 'test already stands for <Id>/<kind>' (the first tag of a test wins).
 * Between a tag and its test: blank lines, comments (a block comment may span lines; a test line inside one is no test) and decorators (one may span lines).
 */
export function readTags(file, text, ids) {
  const lang = langOf(file), tags = [], bad = [];
  if (!lang || typeof text !== 'string') return { tags, bad };
  const known = new Set(Array.isArray(ids) ? ids : []), lines = text.split(/\r?\n/);
  let pending = [], block = false, deco = 0, open = false; // tags waiting for their test line; inside a /* */ comment; open brackets of a decorator; a `test(` waiting for its title
  const orphan = () => { for (const p of pending) bad.push({ file, line: p.line, text: p.text, why: 'no test line under it' }); pending = []; };
  const take = name => {
    const [first, ...rest] = pending;
    if (first) tags.push({ dod: first.dod, kind: first.kind, test: name, file, line: first.line });
    for (const p of rest) bad.push({ file, line: p.line, text: p.text, why: `test already stands for ${first.dod}/${first.kind}` });
    pending = [];
  };
  lines.forEach((raw, i) => {
    if (block) { if (raw.includes('*/')) block = false; return; }
    if (deco > 0) { deco += depth(raw); return; }
    if (open) { open = false; const t = TITLE.exec(raw); if (t) return take(t[2]); orphan(); }
    const m = TAG[lang].exec(raw), dod = m && (m[1] ?? m[3]), kind = m && (m[2] ?? m[4]);
    if (m && ID.test(dod) && WORD.test(kind)) {
      const at = { file, line: i + 1, text: raw.trim() };
      if (!known.has(dod)) bad.push({ ...at, why: 'unknown DoD id' });
      else if (!KINDS.includes(kind)) bad.push({ ...at, why: 'kind must be happy, fail or edge' });
      else pending.push({ dod, kind, ...at });
      return;
    }
    const name = testName(lang, raw);
    if (name !== null) return take(name);
    if (lang === 'js' && CALL_OPEN.test(raw)) { open = true; return; }
    if (lang === 'js' && /^\s*\/\*/.test(raw) && !raw.includes('*/')) { block = true; return; }
    if (DECORATOR.test(raw)) { deco = Math.max(0, depth(raw)); return; }
    if (raw.trim() === '' || COMMENT[lang].test(raw)) return;
    orphan();
  });
  orphan();
  return { tags, bad };
}
