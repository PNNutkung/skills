// The DoD tag above a test (ADR 0019): a comment line whose whole text is `<Id> / <kind>` names the (item, kind) pair of the next test line.
// Only blank lines, other comment lines and decorator lines may sit between the tag and the test. Pure, no I/O; never throws.
import { langOf, testName } from './testlines.mjs';

const KINDS = ['happy', 'fail', 'edge'];
const TAG = { js: /^\s*(?:\/\/\s*(\S+)\s*\/\s*(\S+)\s*|\/\*\s*(\S+)\s*\/\s*(\S+?)\s*\*\/\s*)$/, py: /^\s*#\s*(\S+)\s*\/\s*(\S+)\s*$/ };
const COMMENT = { js: /^\s*(\/\/|\/\*|\*)/, py: /^\s*#/ };
const DECORATOR = /^\s*@/;

/**
 * readTags(file, text, ids) -> { tags: [{dod, kind, test, file, line}], bad: [{file, line, text, why}] }; `line` is the tag's 1-based line.
 * why: 'unknown DoD id' | 'kind must be happy, fail or edge' | 'no test line under it' | 'test already stands for <Id>/<kind>' (the first tag of a test wins).
 */
export function readTags(file, text, ids) {
  const lang = langOf(file), tags = [], bad = [];
  if (!lang || typeof text !== 'string') return { tags, bad };
  const known = new Set(Array.isArray(ids) ? ids : []), lines = text.split(/\r?\n/);
  let pending = []; // tags waiting for their test line
  const orphan = () => { for (const p of pending) bad.push({ file, line: p.line, text: p.text, why: 'no test line under it' }); pending = []; };
  lines.forEach((raw, i) => {
    const m = TAG[lang].exec(raw);
    if (m) {
      const dod = m[1] ?? m[3], kind = m[2] ?? m[4], at = { file, line: i + 1, text: raw.trim() };
      if (!known.has(dod)) bad.push({ ...at, why: 'unknown DoD id' });
      else if (!KINDS.includes(kind)) bad.push({ ...at, why: 'kind must be happy, fail or edge' });
      else pending.push({ dod, kind, ...at });
      return;
    }
    const name = testName(lang, raw);
    if (name !== null) {
      const [first, ...rest] = pending;
      if (first) tags.push({ dod: first.dod, kind: first.kind, test: name, file, line: first.line });
      for (const p of rest) bad.push({ file, line: p.line, text: p.text, why: `test already stands for ${first.dod}/${first.kind}` });
      pending = [];
      return;
    }
    if (raw.trim() === '' || COMMENT[lang].test(raw) || DECORATOR.test(raw)) return;
    orphan();
  });
  orphan();
  return { tags, bad };
}
