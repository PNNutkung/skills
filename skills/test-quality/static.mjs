// The static checks of the test-quality guard (ADR 0028 Interface): checkStatic({file, parsed, changed, sourceConsts, allow}) -> findings
// [{check, file, line, message, fix}] for Taut, Pin, Copy, NoAssert, Trivial, Skip, Swallow, SelfMock, Order, UiState and Smoke on the tests whose lines
// changed (Scope). It follows one level of local alias (const x = NUM) and of local helper function (Alias). Every finding fails the gate (A10).
// Pure, no I/O.
import { allowedAt, badTags } from './allow.mjs';
import { literalValue } from './parse.mjs';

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

const sourceEntries = sourceConsts => {
  const out = [];
  const each = (obj, fn) => (obj instanceof Map ? obj.forEach((v, k) => fn(k, v)) : obj && typeof obj === 'object' ? Object.entries(obj).forEach(([k, v]) => fn(k, v)) : null);
  each(sourceConsts, (spec, names) => each(names, (name, value) => out.push({ spec, name, value })));
  return out;
};

function checker(file, parsed) {
  const T = parsed.tokens, M = parsed.match, source = parsed.source || '';
  const py = parsed.lang === 'py';
  const text = ([lo, hi]) => (T[lo] && T[hi] ? source.slice(T[lo].pos, T[hi].endPos) : '');
  const isP = (i, v) => T[i] && T[i].t === 'p' && T[i].v === v;
  const bindings = new Map();
  for (const im of parsed.imports) {
    for (const nm of im.names) bindings.set(nm.local, { spec: im.spec, imported: nm.imported });
  }

  // an array, object, list, dict or set can change after its declaration, so it never counts as a literal value
  const mutable = d => { for (let k = d.lo; k <= d.hi; k++) if (isP(k, '[') || isP(k, '{')) return true; return false; };
  // classify the tokens of one side of an assert: {kind: lit|local|import|other, value?, name?}
  const classify = (range, scope, hops = 0) => {
    if (!range) return { kind: 'other' };
    const [lo, hi] = range;
    if (lo > hi || !T[lo] || !T[hi]) return { kind: 'other' };
    // an import binding, maybe with members: MAX, cfg.MAX
    if (T[lo].t === 'id' && !scope.locals.has(T[lo].v) && !scope.shadow?.has(T[lo].v) && bindings.has(T[lo].v)) {
      let k = lo + 1, ok = true;
      while (k <= hi) { if (isP(k, '.') && T[k + 1]?.t === 'id') k += 2; else { ok = false; break; } }
      if (ok) return { kind: 'import', name: text([lo, hi]), binding: bindings.get(T[lo].v) };
    }
    if (hi - lo === 0 && T[lo].t === 'id' && scope.param && scope.param.has(T[lo].v)) return scope.param.get(T[lo].v)();
    let local = false;
    for (let k = lo; k <= hi; k++) {
      const t = T[k];
      if (t.t === 'num' || t.t === 're' || t.t === 'tpl' || t.t === 'tplh' || t.t === 'tplm' || t.t === 'tplt') continue;
      if (t.t === 'str') { if (t.sub) return { kind: 'other' }; continue; }
      if (t.t === 'jsx' || t.t === 'nl') return { kind: 'other' };
      if (t.t === 'p') {
        if (t.v === '=>' || t.v === '=' || t.v === ':=') return { kind: 'other' };
        if ((t.v === '(' || t.v === '[') && k > lo && (T[k - 1].t === 'id' && !OP_IDS.has(T[k - 1].v) || isP(k - 1, ')') || isP(k - 1, ']')) && t.v === '(') return { kind: 'other' };
        continue;
      }
      // an id
      if (isP(k + 1, '(')) return { kind: 'other' };
      if (isP(k - 1, '.') || isP(k - 1, '?.')) continue; // a property of a literal value
      if (LIT_IDS.has(t.v) || OP_IDS.has(t.v)) continue;
      if (!py && isP(k + 1, ':') && (isP(k - 1, '{') || isP(k - 1, ','))) continue; // an object key
      if (py && isP(k + 1, '=') ) return { kind: 'other' };
      const decl = scope.locals.get(t.v) || (!scope.shadow?.has(t.v) && parsed.decls.get(t.v));
      if (!decl || hops >= 2 || mutable(decl)) return { kind: 'other' };
      const inner = classify([decl.lo, decl.hi], scope, hops + 1);
      if (inner.kind !== 'lit' && inner.kind !== 'local') return { kind: 'other' };
      local = true;
    }
    const lit = literalValue(T, lo, hi);
    let value = lit ? { v: lit.value } : undefined;
    if (!lit && lo === hi && T[lo].t === 'id') {
      const decl = scope.locals.get(T[lo].v) || parsed.decls.get(T[lo].v);
      const inner = decl && classify([decl.lo, decl.hi], scope, hops + 1);
      if (inner && inner.value) value = inner.value;
    }
    return { kind: local ? 'local' : 'lit', value };
  };

  // the subject modules of this test file, for SelfMock
  const base = file.split('/').pop().replace(/\.(test|spec|cy|e2e)\.[cm]?[jt]sx?$/i, '').replace(/\.[^.]+$/, '').replace(/^test_|_test$/g, '');
  const normJs = spec => {
    const parts = [];
    for (const seg of spec.replace(/\.(m?[jt]sx?|cjs|cts|mts)$/, '').split('/')) {
      if (seg === '.' || seg === '') { if (!parts.length) parts.push('.'); continue; }
      if (seg === '..' && parts.length && parts[parts.length - 1] !== '..' && parts[parts.length - 1] !== '.') { parts.pop(); continue; }
      parts.push(seg);
    }
    return parts.join('/').replace(/\/index$/, '');
  };
  let subjects;
  if (py) {
    const cands = [];
    for (const im of parsed.imports) {
      cands.push(im.spec);
      for (const nm of im.names) if (nm.imported !== '*') cands.push(`${im.spec}${im.spec.endsWith('.') ? '' : '.'}${nm.imported}`);
    }
    const named = cands.filter(c => c.split('.').pop() === base);
    subjects = named.length ? named : parsed.imports.filter(im => im.spec.startsWith('.')).map(im => im.spec);
  } else {
    const rel = parsed.imports.filter(im => /^\.\.?(\/|$)/.test(im.spec) && !TEST_PATH.test(im.spec.replace(/^(\.\.?\/)+/, '')));
    const named = rel.filter(im => normJs(im.spec).split('/').pop() === base);
    subjects = (named.length ? named : rel).map(im => normJs(im.spec));
  }
  const selfMock = target => {
    if (typeof target !== 'string') return null;
    if (py) return subjects.find(s => target === s || target.startsWith(`${s}.`)) || null;
    if (!/^\.\.?(\/|$)/.test(target)) return null;
    const n = normJs(target);
    return subjects.find(s => s === n) || null;
  };

  // the receiver chain of the member at token k ('.'): calls with their first string arg
  const chainCalls = k => {
    const out = [];
    let j = k - 1;
    for (let guard = 0; guard < 1000 && j >= 0; guard++) {
      if (isP(j, ')') && M[j] >= 0) {
        const open = M[j];
        if (T[open - 1]?.t === 'id') {
          const first = T[open + 1];
          out.push({ name: T[open - 1].v, arg: first && first.t === 'str' && (isP(open + 2, ')') || isP(open + 2, ',')) ? first.v : null, root: T[open - 1] });
          j = open - 2;
        } else return out;
      } else if (T[j]?.t === 'id') { out.push({ name: T[j].v, ident: true, k: j }); j -= 1; }
      else return out;
      if (isP(j, '.') || isP(j, '?.')) j--;
      else return out;
    }
    return out;
  };
  const sectionChain = (calls, scope) => {
    for (const c of calls) {
      if (c.arg === null || c.arg === undefined) {
        if (c.ident && calls[calls.length - 1] === c) {
          const d = scope.locals.get(c.name);
          if (d && T[d.hi]) {
            const end = isP(d.hi, ')') ? d.hi : d.hi;
            const inner = chainCalls(end + 1);
            if (inner.some(x => isSection(x))) return true;
          }
        }
        continue;
      }
      if (isSection(c)) return true;
    }
    return false;
  };
  const isSection = c => (c.name === 'getByRole' || c.name === 'get_by_role' ? SECTION_ROLES.has(c.arg) : SELECTOR_CALLS.has(c.name) && typeof c.arg === 'string' && SECTION_SEL.test(c.arg));
  const arrayLen = range => {
    if (!range) return 0;
    const [lo, hi] = range;
    if (!isP(lo, '[') || M[lo] !== hi) return 0;
    if (hi === lo + 1) return 0;
    let n = 1;
    for (let k = lo + 1; k < hi; k++) {
      if (T[k].t === 'p' && '([{'.includes(T[k].v) && M[k] >= 0) { k = M[k]; continue; }
      if (T[k].t === 'tplh' && M[k] >= 0) { k = M[k]; continue; }
      if (isP(k, ',') && k + 1 < hi) n++;
    }
    return n;
  };
  const viaLocal = (range, scope) => {
    if (range && range[0] === range[1] && T[range[0]].t === 'id') {
      const d = scope.locals.get(T[range[0]].v);
      if (d) return text([d.lo, d.hi]);
    }
    return range ? text(range) : '';
  };

  return { T, text, classify, selfMock, chainCalls, sectionChain, arrayLen, viaLocal, isP };
}

/**
 * The static findings of one parsed test file.
 *   file: repo path, used in findings and for the subject of SelfMock; parsed: parseTests output; changed: Set of changed line numbers, or null for all;
 *   sourceConsts: {spec: {NAME: value}} (or Maps) of the imported source modules; allow: the valid allow ids (Set or array) from validIds.
 */
export function checkStatic({ file, parsed, changed = null, sourceConsts = {}, allow } = {}) {
  if (!parsed || !Array.isArray(parsed.tests)) return [];
  const valid = allow instanceof Set ? allow : new Set(Array.isArray(allow) ? allow : []);
  if (parsed.error) return [{ check: 'Parse', file, line: parsed.error.line, message: `cannot read the test file: ${parsed.error.message}`, fix: FIX.Parse }];
  const C = checker(file, parsed);
  const { T, classify } = C;
  const consts = sourceEntries(sourceConsts);
  const findings = [];
  const seen = new Set();
  const add = (check, line, message, test, fix = FIX[check]) => {
    const key = `${check}@${line}`;
    if (seen.has(key)) return;
    if ((test && allowedAt(parsed, test.start, check, valid)) || allowedAt(parsed, line, check, valid)) return;
    seen.add(key);
    findings.push({ check, file, line, message, fix });
  };
  const inScope = (lo, hi) => changed === null || changed === undefined || [...changed].some(l => l >= lo && l <= hi);
  const helpers = new Map(parsed.helpers.map(h => [h.name, h]));

  for (const test of parsed.tests) {
    const scoped = inScope(test.start, test.end);
    const label = `test "${test.name}"`;
    // Skip: marks count when the test changed or the mark's own line changed
    for (const s of test.skips) {
      if (scoped || (changed && changed.has(s.line))) add('Skip', s.line, `${label} has a ${s.kind} mark`, test);
    }
    if (!scoped) continue;
    const scope = { locals: test.locals };
    // own asserts and actions, then one level of helper calls
    const items = test.asserts.map(a => ({ a, pos: a.k, scope }));
    const acts = test.actions.map(x => ({ x, pos: x.k }));
    for (const site of test.callSites) {
      const h = helpers.get(site.name);
      if (!h) continue;
      const param = new Map();
      (h.params || []).forEach((p, i) => { if (p && site.args[i]) param.set(p, () => classify(site.args[i], scope)); });
      const hscope = { locals: h.locals, param, shadow: new Set((h.params || []).filter(Boolean)) };
      const span = Math.max(1, h.range[1] - h.range[0] + 2);
      for (const a of h.asserts) items.push({ a, pos: site.k + (a.k - h.range[0] + 1) / span, scope: hscope, via: h.name });
      for (const x of h.actions) acts.push({ x, pos: site.k + (x.k - h.range[0] + 1) / span, via: h.name });
    }
    // NoAssert
    if (!items.length && test.hasBody) add('NoAssert', test.line, `${label} has no assert`, test);
    // value checks per assert
    const flagged = new Set();
    for (const { a, scope: sc, via } of items) {
      if (a.matcher === 'fail') continue;
      const where = via ? ` (in helper ${via})` : '';
      const ca = classify(a.a, sc), ce = a.e ? classify(a.e, sc) : null;
      const litLike = c => c && (c.kind === 'lit' || c.kind === 'local');
      if (a.a && litLike(ca) && (!ce || litLike(ce))) {
        const check = ca.kind === 'local' || ce?.kind === 'local' ? 'Taut' : 'Trivial';
        add(check, a.line, check === 'Taut'
          ? `${label}${where} asserts ${a.actual} built only from test-local literals or constants`
          : `${label}${where} asserts on literals only: ${a.text}`, test);
        flagged.add(a);
        continue;
      }
      if (ca.kind === 'import' && litLike(ce)) {
        add('Pin', a.line, `${label}${where} pins the imported constant ${ca.name} to ${a.expected}`, test);
        flagged.add(a);
        continue;
      }
      for (const [lit, other] of [[ce, ca], [ca, ce]]) {
        if (!litLike(lit) || !lit.value || CONST_SKIP.has(lit.value.v) || !other || other.kind === 'import' || litLike(other)) continue;
        const hit = consts.find(c => c.value === lit.value.v && typeof c.value === typeof lit.value.v);
        if (!hit) continue;
        add('Copy', a.line, `${label}${where} expects ${JSON.stringify(lit.value.v)}, the value of ${hit.name} in ${hit.spec}`, test,
          `use ${hit.name} from ${hit.spec} instead of the literal, so the test follows the constant`);
        flagged.add(a);
        break;
      }
    }
    // Swallow
    const guarded = test.guarded;
    for (const c of test.catches) {
      if ((c.catchAsserts > 0 && !c.tryFails && !guarded) || (c.tryAsserts > 0 && !c.rethrows)) {
        add('Swallow', c.line, c.tryAsserts > 0 && !c.rethrows
          ? `${label} asserts inside a try whose catch does not rethrow, so a failing assert passes`
          : `${label} asserts only inside a catch; when nothing throws, the assert never runs`, test);
      }
    }
    // SelfMock (in-test mocks)
    for (const m of test.mocks) {
      const s = C.selfMock(m.target);
      if (s) add('SelfMock', m.line, `${label} mocks ${m.target}, the module under test (${s})`, test);
    }
    // Order
    for (const { a, scope: sc } of items) {
      const m = a.matcher;
      const listExpected = C.arrayLen(a.e);
      const isEq = EQUAL_MATCHERS.has(m) || (a.kind === 'assert' && m === 'assert' && /^\s*\S[\s\S]*==/.test(a.text) && !/!=/.test(a.text));
      if (isEq && listExpected >= 2 && TEXT_LIST.test(C.viaLocal(a.a, sc))) add('Order', a.line, `${label} compares the texts of many elements as an ordered list`, test);
      else if (HAVE_TEXT.has(m) && listExpected >= 2) add('Order', a.line, `${label} asserts the texts of many elements in order with ${m}([...])`, test);
      else if (SNAPSHOT.has(m) && WHOLE_PAGE.test(C.viaLocal(a.a, sc).trim())) add('Order', a.line, `${label} snapshots the whole page, which pins the order of its sections`, test);
    }
    const [lo, hi] = test.range;
    for (let k = lo; k <= hi; k++) {
      const t = T[k];
      if ((t.t === 'str' || t.t === 'tpl' || t.t === 'tplh') && NTH_SEL.test(t.v)) add('Order', t.line, `${label} picks an element by position with a selector (${t.v.trim()})`, test);
      if (t.t === 'id' && POSITION.has(t.v) && (C.isP(k - 1, '.') || C.isP(k - 1, '?.'))) {
        const call = C.isP(k + 1, '(');
        if (!call && t.v !== 'first' && t.v !== 'last') continue;
        if (C.sectionChain(C.chainCalls(k - 1), scope)) add('Order', t.line, `${label} picks a section or heading by position with ${t.v}`, test);
      }
    }
    // UiState and Smoke
    const ui = test.fixtures.some(f => UI.has(f));
    if (ui && !test.httpOnly) {
      if (!acts.length) add('UiState', test.line, `${label} drives a page but does no user action (click, fill, press, check, select, goto)`, test);
      else {
        const last = Math.max(...acts.map(x => x.pos));
        if (!items.some(i => i.pos > last)) add('UiState', test.line, `${label} has no state assert after the last action`, test);
      }
    }
    if (test.httpOnly) {
      const all = items.map(i => i.a);
      const sideText = x => `${x.actual || ''} ${x.expected || ''}`;
      const status = all.some(x => (/status/i.test(sideText(x)) && /\b200\b/.test(sideText(x))) || /\.ok\b|\bok\(\)/.test(x.actual || '') || /^to_?be_?ok$/i.test(x.matcher || ''));
      const html = all.some(x => /content-type/i.test(x.text) && /html/i.test(x.text));
      const landmark = all.some(x => LANDMARK.test(x.text));
      const missing = [!status && 'status 200 (or ok)', !html && 'an html content-type', !landmark && 'the page title or landmark in the body'].filter(Boolean);
      if (missing.length) add('Smoke', test.line, `${label} requests the page over HTTP but does not assert ${missing.join(', ')}`, test);
    }
  }
  // file-level mocks
  for (const m of parsed.mocks) {
    if (changed && !changed.has(m.line)) continue;
    const s = C.selfMock(m.target);
    if (s) add('SelfMock', m.line, `the file mocks ${m.target}, the module under test (${s})`, null);
  }
  findings.push(...badTags({ file, parsed, valid, changed }));
  return findings.sort((x, y) => x.line - y.line || (x.check < y.check ? -1 : x.check > y.check ? 1 : 0));
}
