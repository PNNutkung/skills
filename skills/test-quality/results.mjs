// Per-test results for the test-quality kill check (ADR 0028 Interface): testResults(text, format) reads JUnit XML (node --test --test-reporter=junit,
// vitest --reporter=junit, pytest --junitxml) or a jest/vitest --json report into [{name, file, status}], status passed, failed or skipped.
// An unknown format or unreadable JSON throws a usage error. Pure, no I/O.

const FORMATS = ['junit', 'jest-json'];
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = s => s
  .replace(/&amp;quot;/g, '&quot;') // node --test writes a double-escaped quote in test names
  .replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (all, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENTITIES[e]));
const attrs = text => {
  const out = {};
  for (const m of text.matchAll(/([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) out[m[1]] = decode(m[2] ?? m[3]);
  return out;
};
const pathLike = s => /\/|\.[cm]?[jt]sx?$|\.py$/.test(s || '');

// text without each open ... close part (an open with no close keeps the rest); indexOf, so 50,000 unclosed opens stay linear
const strip = (text, open, close) => {
  let out = '', i = 0;
  for (;;) {
    const a = text.indexOf(open, i), b = a < 0 ? -1 : text.indexOf(close, a + open.length);
    if (b < 0) return out + text.slice(i);
    out += text.slice(i, a);
    i = b + close.length;
  }
};

function junit(text) {
  const xml = strip(strip(String(text), '<!--', '-->'), '<![CDATA[', ']]>');
  const out = [], suites = [];
  let cur = null;
  for (const m of xml.matchAll(/<(\/?)([A-Za-z_][\w:.-]*)([^>]*?)(\/?)>/g)) {
    const [, closing, tag, rest, self] = m;
    if (tag === 'testsuite') {
      if (closing) suites.pop();
      else if (!self) suites.push(attrs(rest));
      continue;
    }
    if (tag === 'testcase') {
      if (closing) { if (cur) out.push(cur); cur = null; continue; }
      const a = attrs(rest);
      const suiteFile = [...suites].reverse().find(s => s.file)?.file;
      cur = { name: a.name ?? '', file: a.file || suiteFile || (pathLike(a.classname) ? a.classname : ''), status: 'passed' };
      if (self) { out.push(cur); cur = null; }
      continue;
    }
    if (!cur || closing) continue;
    if (tag === 'failure' || tag === 'error') cur.status = 'failed';
    else if (tag === 'skipped' && cur.status !== 'failed') cur.status = 'skipped';
  }
  return out;
}

function jestJson(text) {
  let doc;
  try { doc = JSON.parse(text); } catch (e) { throw new Error(`cannot read the jest-json report: ${e.message}`); }
  const out = [];
  for (const file of Array.isArray(doc?.testResults) ? doc.testResults : []) {
    const path = file.name ?? file.testFilePath ?? '';
    for (const r of Array.isArray(file.assertionResults) ? file.assertionResults : []) {
      out.push({ name: r.title ?? r.fullName ?? '', file: path, status: r.status === 'passed' ? 'passed' : r.status === 'failed' ? 'failed' : 'skipped' });
    }
  }
  return out;
}

/** text: the report; format: junit or jest-json. -> [{name, file, status}]. Throws on an unknown format or unreadable JSON. */
export function testResults(text, format) {
  if (format === 'junit') return junit(text);
  if (format === 'jest-json') return jestJson(text);
  throw new Error(`unknown format "${format}": use ${FORMATS.join(' or ')}`);
}
