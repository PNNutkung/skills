// The static checks of the test-quality guard (ADR 0028 Interface): checkStatic({file, parsed, changed, sourceConsts, allow}) -> findings
// [{check, file, line, message, fix}] for Taut, Pin, Copy, NoAssert, Trivial, Skip, Swallow, SelfMock, Order, UiState and Smoke on the tests whose lines
// changed (Scope). It follows one level of local alias (const x = NUM) and of local helper function (Alias). Every finding fails the gate (A10).
// Pure, no I/O.
import { allowedAt, badTags } from './allow.mjs';
import { posix } from 'node:path';
import { argsOf, literalValue } from './parse.mjs';

const FIX = {
  Taut: 'assert on what the code under test returns or changes, not on a test-local literal or constant',
  Trivial: 'assert on a value the code under test returns; a literal compared with a literal always passes',
  Pin: 'assert on behavior that uses the constant; when the value is a contract, add `// allow: Pin <DoD id>` above the test',
  NoAssert: 'add an assert on the result or the state the test changes',
  Skip: 'remove the mark and make the test pass, or remove the test with its entry in rules/checks/test-merges.json',
  Swallow: 'use assert.throws/assert.rejects, expect(...).toThrow/rejects or pytest.raises; never assert inside a catch, and rethrow what a catch does not expect',
  SelfMock: 'mock the dependencies of the module under test, never the module itself',
  Order: 'find each section by its role and name and assert it on its own; when a DoD item asks for the order, add `// allow: Order <DoD id>`',
  UiState: 'do a user action (click, fill, press, check, select, goto) and then assert the state it changes (text, value, checked, visible, URL, count)',
  Smoke: 'assert status 200 (or ok), an html content-type, and the page title or a landmark (<title>, <main>, <h1>) in the body',
  Parse: 'fix the syntax at this line; the test-quality check reads only files it can parse',
};
const CONST_SKIP = new Set([0, 1, -1, true, false, '', null]);
const OP_IDS = new Set(['typeof', 'void', 'in', 'instanceof', 'not', 'and', 'or', 'is', 'delete']);
const LIT_IDS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity', 'True', 'False', 'None']);
const EQUAL_MATCHERS = new Set(['toEqual', 'toStrictEqual', 'deepEqual', 'deepStrictEqual', 'equal', 'strictEqual', 'eql', 'assertEqual', 'assertListEqual', 'assertSequenceEqual']);
const TEXT_LIST = /\b(allTextContents|allInnerTexts|all_text_contents|all_inner_texts|textContent|innerText|inner_text|text_content)\b/;
const SNAPSHOT = new Set(['toMatchSnapshot', 'toMatchAriaSnapshot', 'toHaveScreenshot', 'toMatchInlineSnapshot', 'to_match_aria_snapshot', 'to_have_screenshot', 'assert_snapshot']);
const HAVE_TEXT = new Set(['toHaveText', 'toContainText', 'to_have_text', 'to_contain_text']);
const POSITION = new Set(['nth', 'first', 'last', 'eq']);
const SELECTOR_CALLS = new Set(['locator', '$', '$$', 'get', 'find', 'querySelector', 'querySelectorAll', 'locate']);
const SECTION_SEL = /(^|[\s,>+~(])(section|article|h[1-6])(?![\w-])|\[data-section/i;
const SECTION_ROLES = new Set(['heading', 'region', 'article']);
const NTH_SEL = /:(nth-child|nth-last-child|nth-of-type|nth-last-of-type|first-child|last-child|first-of-type|last-of-type)\b|>>\s*nth=/;
const WHOLE_PAGE = /^(await\s+)?(page|document\.body|document\.documentElement|document)(\.content\(\))?$|(locator|\$|get)\(\s*['"`](body|main|html)['"`]\s*\)$/;
const LANDMARK = /<\s*(title|main|h1|header|nav|footer|body|html)\b|<!doctype html|role=["']?(main|banner|navigation)/i;
const UI = new Set(['page', 'cy', 'browser', 'context']);
const TEST_PATH = /(^|\/)(tests?|__tests__|specs?|e2e|cypress|playwright|fixtures|helpers?)\/|(^|\/)(test_|conftest)[^/]*$|[_.](test|spec)\.\w+$/i;

const OTHER = Object.freeze({ kind: 'other' });
const pairs = obj => (obj instanceof Map ? [...obj] : Object.entries(obj ?? {}));
const sourceEntries = sourceConsts => pairs(sourceConsts).flatMap(([spec, names]) => pairs(names).map(([name, value]) => ({ spec, name, value })));
const IMPORT_SIG = /^i( \. i)*$/;

function checker(file, parsed) {
  const T = parsed.tokens, M = parsed.match, source = parsed.source;
  const py = parsed.lang === 'py';
  const text = ([lo, hi]) => source.slice(T[lo].pos, T[hi].endPos);
  const isP = (i, v) => T[i]?.t === 'p' && T[i].v === v;
  const isDot = i => isP(i, '.') || isP(i, '?.');
  const bindings = new Set(parsed.imports.flatMap(im => im.names.map(nm => nm.local)));
  const sig = (lo, hi) => T.slice(lo, hi + 1).map(t => (t.t === 'id' ? 'i' : t.v)).join(' ');

  // an array, object, list, dict or set can change after its declaration, so it never counts as a literal value
  const mutable = d => T.slice(d.lo, d.hi).some(t => t.t === 'p' && (t.v === '[' || t.v === '{'));
  // One side of an assert: {kind: lit|local|import|other, value?, name?}. A local const (or a module constant) is followed up to two hops: the name, then
  // one alias (const x = NUM). Any call, unknown name or deeper alias makes it 'other'.
  const classify = (range, scope, hops = 0) => {
    if (!range) return OTHER;
    const [lo, hi] = range;
    const head = T[lo].v;
    if (IMPORT_SIG.test(sig(lo, hi)) && bindings.has(head) && !scope.locals.has(head) && !scope.shadow?.has(head)) return { kind: 'import', name: text(range) };
    if (lo === hi && scope.param?.has(head)) return scope.param.get(head)();
    let local = false;
    let value = literalValue(T, lo, hi);
    for (let k = lo; k <= hi; k++) {
      const t = T[k];
      if (t.t !== 'id') { if (t.t === 'str' && t.sub) return OTHER; continue; }
      if (isP(k + 1, '(')) return OTHER;
      if (isDot(k - 1) || LIT_IDS.has(t.v) || OP_IDS.has(t.v)) continue; // a property of a literal value, a literal name or an operator word
      if (!py && isP(k + 1, ':') && (isP(k - 1, '{') || isP(k - 1, ','))) continue; // an object key
      const decl = scope.locals.get(t.v) || (!scope.shadow?.has(t.v) && parsed.decls.get(t.v));
      if (!decl || hops >= 2 || mutable(decl)) return OTHER;
      const inner = classify([decl.lo, decl.hi], scope, hops + 1);
      if (inner.kind !== 'lit' && inner.kind !== 'local') return OTHER;
      local = true;
      if (lo === hi) value = inner.value;
    }
    return { kind: local ? 'local' : 'lit', value };
  };

  // the subject modules of this test file, for SelfMock: the import whose name matches the file name, else every relative source import
  const base = file.split('/').pop().replace(/\.(test|spec|cy|e2e)\.[cm]?[jt]sx?$/i, '').replace(/\.[^.]+$/, '').replace(/^test_|_test$/g, '');
  const normJs = spec => posix.normalize(spec).replace(/\.([cm]?[jt]sx?)$/, '').replace(/\/index$/, '');
  const relJs = spec => /^\.\.?(\/|$)/.test(spec);
  let subjects;
  if (py) {
    const cands = parsed.imports.flatMap(im => [im.spec, ...im.names.filter(nm => nm.imported !== '*').map(nm => `${im.spec}${im.spec.endsWith('.') ? '' : '.'}${nm.imported}`)]);
    const named = cands.filter(c => c.split('.').pop() === base);
    subjects = named.length ? named : parsed.imports.filter(im => im.spec.startsWith('.')).map(im => im.spec);
  } else {
    const rel = parsed.imports.filter(im => relJs(im.spec) && !TEST_PATH.test(posix.normalize(im.spec)));
    const named = rel.filter(im => normJs(im.spec).split('/').pop() === base);
    subjects = (named.length ? named : rel).map(im => normJs(im.spec));
  }
  const selfMock = target => {
    if (typeof target !== 'string') return undefined;
    if (py) return subjects.find(s => target === s || target.startsWith(`${s}.`));
    return relJs(target) ? subjects.find(s => s === normJs(target)) : undefined;
  };

  // The calls of the receiver chain before the member at token n (nth, first, last, eq): [{name, arg}], nearest first; a root name with a local
  // const adds the calls of its value (one level).
  const chainCalls = (n, scope) => {
    const out = [];
    let j = n - 2;
    for (;;) {
      if (isP(j, ')') && T[M[j] - 1]?.t === 'id') {
        const open = M[j];
        out.push({ name: T[open - 1].v, arg: T[open + 1].t === 'str' ? T[open + 1].v : null });
        j = open - 2;
      } else if (T[j]?.t === 'id' && isDot(j - 1)) j--;
      else {
        const d = T[j]?.t === 'id' && scope.locals.get(T[j].v);
        if (d) out.push(...chainCalls(d.hi + 2, { locals: new Map() }));
        return out;
      }
      if (!isDot(j)) return out;
      j--;
    }
  };
  const isSection = c => (c.name === 'getByRole' || c.name === 'get_by_role' ? SECTION_ROLES.has(c.arg) : SELECTOR_CALLS.has(c.name) && SECTION_SEL.test(c.arg ?? ''));
  const arrayLen = range => (range && isP(range[0], '[') ? argsOf(T, M, range[0]).length : 0);
  // the text of an assert side, and of the value of its root name when that is a local const
  const sideTexts = (range, scope) => {
    if (!range) return [];
    const d = T[range[0]].t === 'id' && scope.locals.get(T[range[0]].v);
    return d ? [text(range), text([d.lo, d.hi])] : [text(range)];
  };

  return { T, classify, selfMock, chainCalls, isSection, arrayLen, sideTexts, isDot, isP };
}

/**
 * The static findings of one parsed test file.
 *   file: repo path, used in findings and for the subject of SelfMock; parsed: parseTests output; changed: Set of changed line numbers, or null for all;
 *   sourceConsts: {spec: {NAME: value}} (or Maps) of the imported source modules; allow: the valid allow ids (Set or array) from validIds.
 */
export function checkStatic({ file, parsed, changed = null, sourceConsts = {}, allow } = {}) {
  if (!Array.isArray(parsed?.tests)) return [];
  const valid = new Set(allow);
  if (parsed.error) return [{ check: 'Parse', file, line: parsed.error.line, message: `cannot read the test file: ${parsed.error.message}`, fix: FIX.Parse }];
  const C = checker(file, parsed);
  const { T, classify } = C;
  const consts = sourceEntries(sourceConsts);
  const findings = [];
  const seen = new Set();
  const add = (check, line, message, test, fix = FIX[check]) => {
    const key = `${check}@${line}`;
    if (seen.has(key) || (test && allowedAt(parsed, test.start, check, valid)) || allowedAt(parsed, line, check, valid)) return;
    seen.add(key);
    findings.push({ check, file, line, message, fix });
  };
  const inScope = (lo, hi) => !changed || [...changed].some(l => l >= lo && l <= hi);
  const helpers = new Map(parsed.helpers.map(h => [h.name, h]));
  const litLike = c => c?.kind === 'lit' || c?.kind === 'local';

  for (const test of parsed.tests) {
    const scoped = inScope(test.start, test.end);
    const label = `test "${test.name}"`;
    // Skip: a mark counts when the test changed or the mark's own line changed
    for (const s of test.skips) if (scoped || changed.has(s.line)) add('Skip', s.line, `${label} has a ${s.kind} mark`, test);
    if (!scoped) continue;
    const scope = { locals: test.locals };
    // own asserts and actions in token order, then one level of helper calls (a helper's items sit between its call and the next token)
    const items = test.asserts.map(a => ({ a, pos: a.k, scope }));
    const acts = test.actions.map(x => x.k);
    for (const site of test.callSites) {
      const h = helpers.get(site.name);
      if (!h) continue;
      const param = new Map(h.params.flatMap((p, i) => (p ? [[p, () => classify(site.args[i], scope)]] : [])));
      const hscope = { locals: h.locals, param, shadow: new Set(h.params) };
      for (const a of h.asserts) items.push({ a, pos: site.k + a.k / T.length, scope: hscope, via: h.name });
      for (const x of h.actions) acts.push(site.k + x.k / T.length);
    }
    if (!items.length && test.hasBody) add('NoAssert', test.line, `${label} has no assert`, test);
    // Taut, Trivial, Pin, Copy per assert
    for (const { a, scope: sc, via } of items) {
      if (a.matcher === 'fail') continue;
      const where = via ? ` (in helper ${via})` : '';
      const ca = classify(a.a, sc), ce = a.e ? classify(a.e, sc) : null;
      if (litLike(ca) && (!ce || litLike(ce))) {
        if (ca.kind === 'local' || ce?.kind === 'local') add('Taut', a.line, `${label}${where} asserts ${a.actual}, built only from test-local literals or constants`, test);
        else add('Trivial', a.line, `${label}${where} asserts on literals only: ${a.text}`, test);
        continue;
      }
      if (ca.kind === 'import' && litLike(ce)) {
        add('Pin', a.line, `${label}${where} pins the imported constant ${ca.name} to ${a.expected}`, test);
        continue;
      }
      const lit = litLike(ce) ? ce : litLike(ca) ? ca : null;
      const other = lit === ce ? ca : ce;
      if (!lit?.value || CONST_SKIP.has(lit.value.value) || other?.kind !== 'other') continue;
      const hit = consts.find(c => c.value === lit.value.value);
      if (hit) {
        add('Copy', a.line, `${label}${where} expects ${JSON.stringify(hit.value)}, the value of ${hit.name} in ${hit.spec}`, test,
          `use ${hit.name} from ${hit.spec} instead of the literal, so the test follows the constant`);
      }
    }
    // Swallow
    for (const c of test.catches) {
      if (c.tryAsserts > 0 && !c.rethrows) add('Swallow', c.line, `${label} asserts inside a try whose catch does not rethrow, so a failing assert passes`, test);
      else if (c.catchAsserts > 0 && !c.tryFails && !test.guarded) add('Swallow', c.line, `${label} asserts only inside a catch; when nothing throws, the assert never runs`, test);
    }
    // SelfMock (in-test mocks)
    for (const m of test.mocks) {
      const s = C.selfMock(m.target);
      if (s) add('SelfMock', m.line, `${label} mocks ${m.target}, the module under test (${s})`, test);
    }
    // Order: list compares, list text matchers, whole-page snapshots
    for (const { a, scope: sc } of items) {
      const m = a.matcher, n = C.arrayLen(a.e);
      const sides = C.sideTexts(a.a, sc);
      if ((EQUAL_MATCHERS.has(m) || a.op === '==') && n >= 2 && sides.some(x => TEXT_LIST.test(x))) add('Order', a.line, `${label} compares the texts of many elements as an ordered list`, test);
      else if (HAVE_TEXT.has(m) && n >= 2) add('Order', a.line, `${label} asserts the texts of many elements in order with ${m}([...])`, test);
      else if (SNAPSHOT.has(m) && sides.some(x => WHOLE_PAGE.test(x))) add('Order', a.line, `${label} snapshots the whole page, which pins the order of its sections`, test);
    }
    // Order: position selectors and positional picks of a section
    const [lo, hi] = test.range;
    T.slice(lo, hi + 1).forEach((t, i) => {
      const k = lo + i;
      if (t.t !== 'id' && NTH_SEL.test(t.v)) add('Order', t.line, `${label} picks an element by position with a selector (${t.v.trim()})`, test);
      if (t.t === 'id' && POSITION.has(t.v) && C.isDot(k - 1) && (C.isP(k + 1, '(') || t.v === 'first' || t.v === 'last') && C.chainCalls(k, scope).some(C.isSection)) {
        add('Order', t.line, `${label} picks a section or heading by position with ${t.v}`, test);
      }
    });
    // UiState and Smoke
    if (test.fixtures.some(f => UI.has(f)) && !test.httpOnly) {
      const events = [...items.map(i => [i.pos, 'assert']), ...acts.map(p => [p, 'action'])].sort((x, y) => x[0] - y[0]);
      if (!acts.length) add('UiState', test.line, `${label} drives a page but does no user action (click, fill, press, check, select, goto)`, test);
      else if (events[events.length - 1][1] !== 'assert') add('UiState', test.line, `${label} has no state assert after the last action`, test);
    }
    if (test.httpOnly) {
      const all = items.map(i => i.a);
      const status = all.some(x => {
        const sides = `${x.actual} ${x.expected}`;
        return (/status/i.test(sides) && /\b200\b/.test(sides)) || /\.ok\b|\bok\(\)/.test(x.actual) || /^to_?be_?ok$/i.test(x.matcher);
      });
      const html = all.some(x => /content-type/i.test(x.text) && /html/i.test(x.text));
      const landmark = all.some(x => LANDMARK.test(x.text));
      const missing = [!status && 'status 200 (or ok)', !html && 'an html content-type', !landmark && 'the page title or landmark in the body'].filter(Boolean);
      if (missing.length) add('Smoke', test.line, `${label} requests the page over HTTP but does not assert ${missing.join(', ')}`, test);
    }
  }
  // file-level mocks
  for (const m of parsed.mocks) {
    const s = inScope(m.line, m.line) && C.selfMock(m.target);
    if (s) add('SelfMock', m.line, `the file mocks ${m.target}, the module under test (${s})`, null);
  }
  findings.push(...badTags({ file, parsed, valid, changed }));
  return findings.sort((x, y) => x.line - y.line || x.check.localeCompare(y.check));
}
