// The test-file reader of the test-quality check (ADR 0028 Interface): parseTests(source, lang) for JS/TS and Python test files, with its own small
// tokenizer (no npm dependency, A13). It finds the tests, their asserts, user actions, fixtures, skip marks, catch blocks and mocks, and the file's imports,
// literal constants and local helper functions. It never throws: text it cannot read gives {error: {line, message}} next to what it read so far (DoD Fuzz).
// Pure, no I/O.

const JS_LANGS = new Set(['js', 'ts', 'jsx', 'tsx', 'mjs', 'cjs', 'mts', 'cts']);
const NO_JSX = new Set(['ts', 'mts', 'cts']);
const OPEN = { '(': ')', '[': ']', '{': '}' };
const CLOSE = { ')': '(', ']': '[', '}': '{' };

/** The language family of a lang name: 'js', 'py' or null. */
export const family = lang => (JS_LANGS.has(lang) ? 'js' : lang === 'py' ? 'py' : null);

// ---------- shared token helpers ----------

function lineIndex(s) {
  const starts = [0];
  for (let i = 0; i < s.length; i++) if (s[i] === '\n') starts.push(i + 1);
  return pos => {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= pos) lo = mid; else hi = mid - 1;
    }
    return lo + 1;
  };
}

function decodeEscapes(raw) {
  return raw.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|\r?\n|[\s\S])/g, (all, e) => {
    if (e[0] === 'u' && e[1] === '{') return String.fromCodePoint(Math.min(parseInt(e.slice(2, -1), 16), 0x10ffff));
    if ((e[0] === 'u' || e[0] === 'x') && e.length > 1) return String.fromCharCode(parseInt(e.slice(1), 16));
    if (e === '\n' || e === '\r\n') return '';
    return { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0' }[e] ?? e;
  });
}

// Bracket matching over punctuation tokens (and template heads to tails); sets tok.depth; the first mismatch becomes the error.
function matchBrackets(tokens, fail) {
  const match = new Array(tokens.length).fill(-1), stack = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    t.depth = stack.length;
    if (t.t === 'tplh') { stack.push(i); continue; }
    if (t.t === 'tplt') {
      const at = stack.findLastIndex(k => tokens[k].t === 'tplh');
      if (at >= 0) { const k = stack[at]; stack.length = at; match[k] = i; match[i] = k; t.depth = stack.length; }
      continue;
    }
    if (t.t !== 'p') continue;
    if (OPEN[t.v]) { stack.push(i); continue; }
    if (!CLOSE[t.v]) continue;
    const at = stack.findLastIndex(k => tokens[k].v === CLOSE[t.v] && tokens[k].t === 'p');
    if (at < 0) { fail(t.line, `unbalanced ${t.v}: nothing opened it`); continue; }
    if (at !== stack.length - 1) fail(tokens[stack[stack.length - 1]].line, `unclosed ${tokens[stack[stack.length - 1]].v}`);
    const k = stack[at];
    stack.length = at;
    match[k] = i; match[i] = k;
    t.depth = stack.length;
  }
  if (stack.length) fail(tokens[stack[0]].line, `unclosed ${tokens[stack[0]].v || 'template'}`);
  return match;
}

// ---------- JS tokenizer ----------

const JS_PUNCT = ['>>>=', '...', '===', '!==', '**=', '<<=', '>>=', '>>>', '&&=', '||=', '??=', '=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '++', '--',
  '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '**', '<<', '>>'];
const REGEX_AFTER = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);
const ID_START = /[A-Za-z_$#\u0080-￿]/, ID_PART = /[\w$\u0080-￿]/;
const NUM = /(?:0[xXbBoO][\da-fA-F_]+n?|\d[\d_]*\.?[\d_]*(?:[eE][+-]?\d+)?n?|\.\d[\d_]*(?:[eE][+-]?\d+)?)/y;

function exprStart(prev) {
  if (!prev) return true;
  if (prev.t === 'p') return ![')', ']', '}'].includes(prev.v);
  if (prev.t === 'id') return REGEX_AFTER.has(prev.v);
  return prev.t === 'tplh' || prev.t === 'tplm';
}

function lexJs(s, start, jsx, stopAtBrace, out, fail) {
  const { tokens, comments } = out;
  const braces = [];
  let i = start;
  const n = s.length;
  const push = (t, v, pos, end, more) => tokens.push({ t, v, pos, endPos: end, ...more });
  const prevTok = () => tokens[tokens.length - 1];
  const tplScan = (from, first) => { // from: first char after ` or }
    let j = from;
    while (j < n) {
      if (s[j] === '\\') { j += 2; continue; }
      if (s[j] === '`') { push(first ? 'tpl' : 'tplt', s.slice(from, j), first ? from - 1 : from - 1, j + 1); return j + 1; }
      if (s[j] === '$' && s[j + 1] === '{') { push(first ? 'tplh' : 'tplm', s.slice(from, j), from - 1, j + 2); braces.push('tpl'); return j + 2; }
      j++;
    }
    fail(from - 1, 'unterminated template literal');
    push(first ? 'tpl' : 'tplt', s.slice(from), from - 1, n);
    return n;
  };
  if (start === 0 && s.startsWith('#!')) i = s.indexOf('\n') < 0 ? n : s.indexOf('\n');
  while (i < n) {
    const c = s[i];
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r' || c === '\f' || c === '\v' || c === ' ' || c === '﻿' || c === ' ' || c === ' ') { i++; continue; }
    if (c === '/' && s[i + 1] === '/') {
      let e = s.indexOf('\n', i);
      if (e < 0) e = n;
      comments.push({ pos: i, text: s.slice(i + 2, e), block: false });
      i = e;
      continue;
    }
    if (c === '/' && s[i + 1] === '*') {
      let e = s.indexOf('*/', i + 2);
      if (e < 0) { fail(i, 'unterminated comment'); e = n; }
      comments.push({ pos: i, text: s.slice(i + 2, e), block: true });
      i = Math.min(n, e + 2);
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      for (; j < n && s[j] !== c; j++) {
        if (s[j] === '\\') { j++; continue; }
        if (s[j] === '\n') break;
      }
      if (j >= n || s[j] !== c) { fail(i, 'unterminated string'); push('str', s.slice(i + 1, j), i, j, { q: c }); i = j; continue; }
      push('str', s.slice(i + 1, j), i, j + 1, { q: c });
      i = j + 1;
      continue;
    }
    if (c === '`') { i = tplScan(i + 1, true); continue; }
    if (c === '{') { braces.push('{'); push('p', c, i, i + 1); i++; continue; }
    if (c === '}') {
      const top = braces.pop();
      if (top === 'tpl') { i = tplScan(i + 1, false); continue; }
      if (top === undefined && stopAtBrace) return i + 1;
      push('p', c, i, i + 1);
      i++;
      continue;
    }
    if (c === '/' && exprStart(prevTok())) {
      let j = i + 1, cls = false, ok = false;
      for (; j < n; j++) {
        const d = s[j];
        if (d === '\n') break;
        if (d === '\\') { j++; continue; }
        if (d === '[') cls = true;
        else if (d === ']') cls = false;
        else if (d === '/' && !cls) { ok = true; break; }
      }
      if (ok) {
        j++;
        while (j < n && /[a-z]/i.test(s[j])) j++;
        push('re', s.slice(i, j), i, j);
        i = j;
        continue;
      }
    }
    if (c === '<' && jsx && exprStart(prevTok()) && /[A-Za-z>]/.test(s[i + 1] || '')) {
      const e = jsxElement(s, i, out, fail);
      push('jsx', s.slice(i, e), i, e);
      i = e;
      continue;
    }
    if (/\d/.test(c) || (c === '.' && /\d/.test(s[i + 1] || ''))) {
      NUM.lastIndex = i;
      const m = NUM.exec(s);
      const e = m && m[0].length ? i + m[0].length : i + 1;
      push('num', s.slice(i, e), i, e);
      i = e;
      continue;
    }
    if (ID_START.test(c)) {
      let j = i + 1;
      while (j < n && ID_PART.test(s[j])) j++;
      push('id', s.slice(i, j), i, j);
      i = j;
      continue;
    }
    const p = JS_PUNCT.find(x => s.startsWith(x, i)) || c;
    push('p', p, i, i + p.length);
    i += p.length;
  }
  if (stopAtBrace) { fail(start, 'unterminated JSX expression'); return n; }
  return n;
}

// A JSX element from its '<' to just past its end; {expressions} inside are read by lexJs and dropped.
function jsxElement(s, i, out, fail) {
  const n = s.length;
  const inner = p => lexJs(s, p, true, true, { tokens: [], comments: out.comments }, fail);
  let p = i + 1;
  if (s[p] === '>') p++;
  else {
    while (p < n && /[\w$.:-]/.test(s[p])) p++;
    for (;;) {
      if (p >= n) { fail(i, 'unterminated JSX element'); return n; }
      const c = s[p];
      if (c === '/' && s[p + 1] === '>') return p + 2;
      if (c === '>') { p++; break; }
      if (c === '{') { p = inner(p + 1); continue; }
      if (c === '"' || c === "'") { const e = s.indexOf(c, p + 1); p = e < 0 ? n : e + 1; continue; }
      p++;
    }
  }
  for (;;) {
    if (p >= n) { fail(i, 'unterminated JSX element'); return n; }
    const c = s[p];
    if (c === '<' && s[p + 1] === '/') { const e = s.indexOf('>', p); return e < 0 ? n : e + 1; }
    if (c === '<') { p = jsxElement(s, p, out, fail); continue; }
    if (c === '{') { p = inner(p + 1); continue; }
    p++;
  }
}

// ---------- Python tokenizer ----------

const PY_PUNCT = ['**=', '//=', '>>=', '<<=', '...', '==', '!=', '<=', '>=', '->', ':=', '**', '//', '<<', '>>', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '@='];

// One Python string from its prefix start; returns its end and whether it is an f-string with a {substitution}.
function pyString(s, i, fail) {
  const n = s.length;
  let p = i;
  while (p < n && /[rRbBuUfF]/.test(s[p])) p++;
  const f = /[fF]/.test(s.slice(i, p));
  const q = s[p];
  const triple = s[p + 1] === q && s[p + 2] === q;
  const close = triple ? q.repeat(3) : q;
  let j = p + close.length, sub = false;
  while (j < n) {
    if (s[j] === '\\') { j += 2; continue; }
    if (s.startsWith(close, j)) return { end: j + close.length, bodyFrom: p + close.length, bodyTo: j, sub };
    if (!triple && s[j] === '\n') break;
    if (f && s[j] === '{') {
      if (s[j + 1] === '{') { j += 2; continue; }
      sub = true;
      let depth = 1;
      j++;
      while (j < n && depth > 0) {
        const c = s[j];
        if (/['"]/.test(c) || (/[rRbBuUfF]/.test(c) && /^[rRbBuUfF]{1,2}['"]/.test(s.slice(j, j + 3)) && !/[\w]/.test(s[j - 1]))) { j = pyString(s, j, fail).end; continue; }
        if (c === '\n' && !triple) break;
        if (c === '{' || c === '[' || c === '(') depth++;
        else if (c === '}' || c === ']' || c === ')') depth--;
        j++;
      }
      continue;
    }
    j++;
  }
  fail(i, 'unterminated string');
  return { end: j >= n ? n : j, bodyFrom: p + close.length, bodyTo: Math.min(j, n), sub };
}

function lexPy(s, out, fail) {
  const { tokens, comments, lines } = out;
  const n = s.length;
  let i = 0, depth = 0, bol = true, cur = null;
  const push = (t, v, pos, end, more) => {
    if (!cur) { cur = { indent: out.indent, first: tokens.length }; lines.push(cur); }
    tokens.push({ t, v, pos, endPos: end, ...more });
  };
  const endLine = pos => { if (cur) { cur.last = tokens.length - 1; tokens.push({ t: 'nl', v: '', pos, endPos: pos }); cur = null; } };
  while (i < n) {
    if (bol && depth === 0) {
      let col = 0, j = i;
      while (j < n && (s[j] === ' ' || s[j] === '\t' || s[j] === '\f' || s[j] === '\r')) { col = s[j] === '\t' ? (col - (col % 8)) + 8 : col + 1; j++; }
      out.indent = col;
      bol = false;
      i = j;
      continue;
    }
    const c = s[i];
    if (c === '\n') { if (depth === 0) { endLine(i); bol = true; } i++; continue; }
    if (c === '\\' && (s[i + 1] === '\n' || (s[i + 1] === '\r' && s[i + 2] === '\n'))) { i += s[i + 1] === '\n' ? 2 : 3; continue; }
    if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '﻿') { i++; continue; }
    if (c === '#') {
      let e = s.indexOf('\n', i);
      if (e < 0) e = n;
      comments.push({ pos: i, text: s.slice(i + 1, e), block: false });
      i = e;
      continue;
    }
    if (c === '"' || c === "'" || (/[rRbBuUfF]/.test(c) && /^[rRbBuUfF]{1,2}['"]/.test(s.slice(i, i + 3)))) {
      const r = pyString(s, i, fail);
      push('str', s.slice(r.bodyFrom, r.bodyTo), i, r.end, { sub: r.sub, raw: /[rR]/.test(s.slice(i, r.bodyFrom - 1)) });
      i = r.end;
      continue;
    }
    if (/\d/.test(c) || (c === '.' && /\d/.test(s[i + 1] || ''))) {
      const m = /(?:0[xXbBoO][\da-fA-F_]+|\d[\d_]*\.?[\d_]*(?:[eE][+-]?\d+)?|\.\d[\d_]*(?:[eE][+-]?\d+)?)[jJlL]?/y;
      m.lastIndex = i;
      const r = m.exec(s);
      const e = r && r[0].length ? i + r[0].length : i + 1;
      push('num', s.slice(i, e), i, e);
      i = e;
      continue;
    }
    if (/[A-Za-z_\u0080-￿]/.test(c)) {
      let j = i + 1;
      while (j < n && /[\w\u0080-￿]/.test(s[j])) j++;
      push('id', s.slice(i, j), i, j);
      i = j;
      continue;
    }
    const p = PY_PUNCT.find(x => s.startsWith(x, i)) || c;
    if (OPEN[p]) depth++;
    else if (CLOSE[p]) depth = Math.max(0, depth - 1);
    push('p', p, i, i + p.length);
    i += p.length;
  }
  endLine(n);
}

/** Tokens and comments of a source text: {tokens, comments, match, lines?, error?}. Each token and comment carries its line. Never throws. */
export function tokenize(source, lang) {
  const s = typeof source === 'string' ? source : '';
  const fam = family(lang);
  const lineAt = lineIndex(s);
  const out = { tokens: [], comments: [], lines: [], indent: 0 };
  let error;
  const failPos = (pos, message) => { if (!error) error = { line: lineAt(Math.max(0, Math.min(pos, s.length))), message }; };
  try {
    if (fam === 'js') lexJs(s, 0, !NO_JSX.has(lang), false, out, failPos);
    else if (fam === 'py') lexPy(s, out, failPos);
    else error = { line: 1, message: `unsupported language: ${lang} (want js, ts, jsx, tsx, mjs, cjs or py)` };
  } catch (e) {
    failPos(s.length, `could not read the file: ${e.message}`);
  }
  for (const t of out.tokens) { t.line = lineAt(t.pos); t.endLine = lineAt(Math.max(t.pos, t.endPos - 1)); }
  for (const c of out.comments) { c.line = lineAt(c.pos); }
  out.comments.sort((a, b) => a.pos - b.pos);
  const match = matchBrackets(out.tokens, (line, message) => { if (!error) error = { line, message }; });
  for (const l of out.lines) { if (l.last === undefined) l.last = out.tokens.length - 1; l.line = out.tokens[l.first]?.line; l.endLine = out.tokens[l.last]?.endLine; }
  const res = { tokens: out.tokens, comments: out.comments, match };
  if (fam === 'py') res.lines = out.lines.filter(l => l.last >= l.first);
  if (error) res.error = error;
  return res;
}

// ---------- the reader ----------

const LIT_IDS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity', 'True', 'False', 'None']);
const KEYWORDS = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'typeof', 'new', 'await', 'async', 'yield', 'void', 'delete', 'in', 'of',
  'instanceof', 'super', 'import', 'class', 'with', 'elif', 'not', 'and', 'or', 'is', 'lambda', 'print', 'def', 'assert', 'del', 'raise', 'except', 'else', 'do']);
const JS_ACTIONS = new Set(['click', 'dblclick', 'fill', 'press', 'pressSequentially', 'check', 'uncheck', 'setChecked', 'selectOption', 'setInputFiles', 'goto',
  'reload', 'goBack', 'goForward', 'type', 'hover', 'tap', 'dragTo', 'dragAndDrop', 'visit', 'clear', 'select', 'trigger', 'submit', 'rightclick']);
const PY_ACTIONS = new Set(['click', 'dblclick', 'fill', 'press', 'press_sequentially', 'check', 'uncheck', 'set_checked', 'select_option', 'set_input_files',
  'goto', 'reload', 'go_back', 'go_forward', 'type', 'hover', 'tap', 'drag_to', 'drag_and_drop']);
const UI_FIXTURES = new Set(['page', 'cy', 'browser', 'context']);
const ASSERT_MODULES = new Set(['assert', 'node:assert', 'assert/strict', 'node:assert/strict']);
const UNARY_ASSERTS = new Set(['', 'ok', 'isTrue', 'isFalse', 'isOk', 'isNotOk', 'isNull', 'isNotNull', 'isUndefined', 'isDefined', 'exists', 'notExists', 'ifError',
  'fail', 'throws', 'rejects', 'doesNotThrow', 'doesNotReject', 'isEmpty', 'isNotEmpty', 'assertTrue', 'assertFalse', 'assertIsNone', 'assertIsNotNone',
  'assertRaises', 'assertRaisesRegex', 'assertWarns', 'assertLogs', 'raises', 'warns']);
const CHAI_TERMINAL = new Set(['ok', 'true', 'false', 'null', 'undefined', 'exist', 'empty', 'NaN', 'finite']);
const TEST_FNS = new Set(['test', 'it', 'specify', 'xit', 'xtest', 'fit', 'xspecify']);
const DESCRIBE_FNS = new Set(['describe', 'context', 'suite', 'xdescribe', 'fdescribe', 'xcontext']);
const MARKS = new Set(['skip', 'only', 'todo', 'fixme', 'fail']);
const NOT_TESTS = new Set(['step', 'use', 'beforeEach', 'afterEach', 'beforeAll', 'afterAll', 'before', 'after', 'extend', 'info', 'setTimeout', 'slow', 'expect']);

function reader(source, toks) {
  const T = toks.tokens, M = toks.match;
  const at = i => T[i];
  const isP = (i, v) => T[i] !== undefined && T[i].t === 'p' && T[i].v === v;
  const isId = (i, v) => T[i] !== undefined && T[i].t === 'id' && (v === undefined || T[i].v === v);
  const isDot = i => isP(i, '.') || isP(i, '?.');
  const text = (lo, hi) => (lo > hi || !T[lo] || !T[hi] ? '' : source.slice(T[lo].pos, T[hi].endPos));
  const close = i => (M[i] >= 0 ? M[i] : T.length - 1);
  const args = i => argsOf(T, M, i);
  // Names of the member chain that ends at token i (an id): ['t', 'mock', 'module'].
  const chainBack = i => {
    const names = [T[i].v];
    let k = i;
    while (isDot(k - 1) && isId(k - 2)) { names.unshift(T[k - 2].v); k -= 2; }
    return { names, start: k };
  };
  // The start token of the receiver expression that ends at token i (walks back over calls, indexes and member access).
  const receiverStart = i => {
    let k = i;
    for (;;) {
      if (T[k] && T[k].t === 'p' && CLOSE[T[k].v] && M[k] >= 0) { k = M[k]; if (isId(k - 1) || isP(k - 1, ')') || isP(k - 1, ']')) { k--; continue; } return k; }
      if (T[k] && (T[k].t === 'id' || T[k].t === 'str' || T[k].t === 'num') && isDot(k - 1)) { k -= 2; continue; }
      if (isP(k, ']') || isP(k, ')')) return k;
      return k;
    }
  };
  return { T, M, at, isP, isId, isDot, text, close, args, chainBack, receiverStart };
}

/** The items inside the bracket at token `open` ('(' or '['): [[lo, hi], ...] token ranges split on top-level commas (an empty item is dropped). */
export function argsOf(T, M, open) {
  const end = M[open] >= 0 ? M[open] : T.length;
  const out = [];
  let lo = open + 1;
  for (let k = open + 1; k < end; k++) {
    if ((T[k].t === 'p' && OPEN[T[k].v]) || T[k].t === 'tplh') { k = Math.max(k, M[k] >= 0 ? M[k] : end); continue; }
    if (T[k].t === 'p' && T[k].v === ',') { if (k > lo) out.push([lo, k - 1]); lo = k + 1; }
  }
  if (end > lo) out.push([lo, end - 1]);
  return out;
}

const strValue = t => (t.t === 'str' && !t.sub ? (t.raw ? t.v : decodeEscapes(t.v)) : t.t === 'tpl' ? decodeEscapes(t.v) : undefined);

/** The literal value of tokens [lo, hi]: {value} for a single number, string, boolean, null or a negative number; null when it is not one. */
export function literalValue(T, lo, hi) {
  let neg = false;
  if (T[lo] && T[lo].t === 'p' && (T[lo].v === '-' || T[lo].v === '+') && hi === lo + 1) { neg = T[lo].v === '-'; lo++; }
  if (lo !== hi || !T[lo]) return null;
  const t = T[lo];
  if (t.t === 'num') {
    if (/[njJ]$/.test(t.v)) return null;
    const v = Number(t.v.replace(/_/g, '').replace(/[lL]$/, ''));
    return Number.isFinite(v) ? { value: neg ? -v : v } : null;
  }
  if (neg) return null;
  const sv = strValue(t);
  if (sv !== undefined) return { value: sv };
  if (t.t === 'id' && (t.v === 'true' || t.v === 'True')) return { value: true };
  if (t.t === 'id' && (t.v === 'false' || t.v === 'False')) return { value: false };
  if (t.t === 'id' && (t.v === 'null' || t.v === 'None')) return { value: null };
  return null;
}

// ---------- JS reading ----------

function readJs(source, toks) {
  const R = reader(source, toks);
  const { T, isP, isId, isDot, text, close, args, chainBack, receiverStart } = R;
  const result = { tests: [], imports: [], consts: [], helpers: [], mocks: [], decls: new Map() };
  const assertNames = new Set();

  // imports and requires
  for (let i = 0; i < T.length; i++) {
    if (!isId(i, 'import') || isDot(i - 1) || isId(i - 1, 'export')) {
      if (isId(i, 'require') && isP(i + 1, '(') && T[i + 2]?.t === 'str' && isP(i + 3, ')') && !isDot(i - 1)) {
        const names = [];
        if (isP(i - 1, '=') && isId(i - 2) && /^(const|let|var)$/.test(T[i - 3]?.v || '')) names.push({ local: T[i - 2].v, imported: 'default' });
        else if (isP(i - 1, '=') && isP(i - 2, '}') && R.M[i - 2] >= 0) {
          for (let k = R.M[i - 2] + 1; k < i - 2; k++) {
            if (!isId(k) || isP(k - 1, ':')) continue;
            if (isP(k + 1, ':') && isId(k + 2)) names.push({ local: T[k + 2].v, imported: T[k].v });
            else names.push({ local: T[k].v, imported: T[k].v });
          }
        }
        result.imports.push({ spec: strValue(T[i + 2]), names, line: T[i].line, pos: T[i].pos });
      }
      continue;
    }
    if (isP(i + 1, '(')) {
      if (T[i + 2]?.t === 'str') result.imports.push({ spec: strValue(T[i + 2]), names: [], line: T[i].line, pos: T[i].pos, dynamic: true });
      continue;
    }
    if (isP(i + 1, '.')) continue; // import.meta
    let k = i + 1;
    if (T[k]?.t === 'str') { result.imports.push({ spec: strValue(T[k]), names: [], line: T[i].line, pos: T[i].pos }); continue; }
    if (isId(k, 'type') && !isId(k + 1, 'from') && !isP(k + 1, ',')) k++;
    const names = [];
    let guard = 0;
    while (k < T.length && !isId(k, 'from') && guard++ < 10000) {
      if (isP(k, '*') && isId(k + 1, 'as') && isId(k + 2)) { names.push({ local: T[k + 2].v, imported: '*' }); k += 3; continue; }
      if (isP(k, '{')) {
        const end = close(k);
        for (let j = k + 1; j < end; j++) {
          if (!isId(j) || isId(j, 'type') && isId(j + 1)) continue;
          if (isId(j + 1, 'as') && (isId(j + 2) || T[j + 2]?.t === 'str')) { names.push({ local: T[j + 2].v, imported: T[j].v }); j += 2; }
          else names.push({ local: T[j].v, imported: T[j].v });
        }
        k = end + 1;
        continue;
      }
      if (isId(k)) { names.push({ local: T[k].v, imported: 'default' }); k++; continue; }
      if (isP(k, ',')) { k++; continue; }
      break;
    }
    if (isId(k, 'from') && T[k + 1]?.t === 'str') result.imports.push({ spec: strValue(T[k + 1]), names, line: T[i].line, pos: T[i].pos });
  }
  result.imports.sort((a, b) => a.pos - b.pos);
  for (const im of result.imports) {
    delete im.pos;
    if (ASSERT_MODULES.has(im.spec)) for (const nm of im.names) if (nm.imported !== 'default' && nm.imported !== '*') assertNames.add(nm.local);
  }

  // A declaration's init ends at a top-level ',' or ';', a closer, or a line break where no operator carries the expression on.
  const CONT = new Set(['.', '?.', '+', '-', '*', '/', '%', '&&', '||', '??', '?', ':', '==', '===', '!=', '!==', '<', '>', '<=', '>=', '|', '&', '^', '**', '=>', '=', ',', '(', '[', '{']);
  const exprEnd = (lo, limit) => {
    for (let k = lo; k <= limit; k++) {
      const t = T[k];
      if (k > lo && t.line > T[k - 1].endLine) {
        const prev = T[k - 1];
        const prevCont = prev.t === 'p' && CONT.has(prev.v) || prev.t === 'tplh' || prev.t === 'tplm' || prev.t === 'id' && REGEX_AFTER.has(prev.v);
        const nextCont = t.t === 'p' && CONT.has(t.v) && t.v !== '(' && t.v !== '[' && t.v !== '{';
        if (!prevCont && !nextCont) return k - 1;
      }
      if ((t.t === 'p' && OPEN[t.v]) || t.t === 'tplh') { if (R.M[k] < 0) return limit; k = R.M[k]; continue; }
      if (t.t === 'p' && (t.v === ',' || t.v === ';' || CLOSE[t.v])) return k - 1;
    }
    return limit;
  };
  // const declarators from the 'const' token at i: [{name, lo, hi}] (destructuring skipped).
  const declarators = (i, limit) => {
    const out = [];
    let k = i + 1;
    for (let guard = 0; guard < 10000 && k <= limit; guard++) {
      if (isId(k) && isP(k + 1, '=')) {
        const hi = exprEnd(k + 2, limit);
        if (hi >= k + 2) out.push({ name: T[k].v, lo: k + 2, hi, line: T[k].line });
        k = hi + 1;
      } else if (isId(k) && isP(k + 1, ':')) { // TS type annotation
        let j = k + 2;
        while (j <= limit && !isP(j, '=') && !isP(j, ';') && !isP(j, ',')) j = (T[j].t === 'p' && OPEN[T[j].v] && R.M[j] > 0) ? R.M[j] + 1 : j + 1;
        if (!isP(j, '=')) break;
        const hi = exprEnd(j + 1, limit);
        if (hi > j) out.push({ name: T[k].v, lo: j + 1, hi, line: T[k].line });
        k = hi + 1;
      } else if (T[k]?.t === 'p' && OPEN[T[k].v] && R.M[k] > 0) {
        k = R.M[k] + 1;
        if (isP(k, '=')) k = exprEnd(k + 1, limit) + 1;
      } else break;
      if (!isP(k, ',')) break;
      k++;
    }
    return out;
  };
  for (let i = 0; i < T.length; i++) {
    if (T[i].depth !== 0 || !isId(i, 'const') || isDot(i - 1)) continue;
    for (const d of declarators(i, T.length - 1)) {
      result.decls.set(d.name, { lo: d.lo, hi: d.hi, line: d.line });
      const lit = literalValue(T, d.lo, d.hi);
      if (lit) result.consts.push({ name: d.name, value: lit.value, line: d.line });
    }
  }

  // mocks anywhere; assigned to tests by range later
  const bindingSpec = new Map();
  for (const im of result.imports) for (const nm of im.names) bindingSpec.set(nm.local, im.spec);
  const allMocks = [];
  for (let i = 1; i < T.length; i++) {
    if (!isP(i, '(') || !isId(i - 1)) continue;
    const { names } = chainBack(i - 1);
    const last = names[names.length - 1], prev = names[names.length - 2];
    const a = args(i);
    const first = a[0] && a[0][0] === a[0][1] ? T[a[0][0]] : null;
    let target, kind;
    if ((prev === 'jest' || prev === 'vi') && /^(mock|doMock|unstable_mockModule)$/.test(last)) kind = 'module';
    else if (prev === 'mock' && last === 'module') kind = 'module';
    else if (last === 'spyOn' || (prev === 'mock' && last === 'method') || (prev === 'sinon' && /^(stub|replace)$/.test(last)) || (prev === 'td' && last === 'replace')) kind = 'spy';
    else continue;
    if (kind === 'module') { if (!first || first.t !== 'str') continue; target = strValue(first); }
    else target = first && first.t === 'id' ? (bindingSpec.get(first.v) ?? null) : first && first.t === 'str' ? strValue(first) : null;
    allMocks.push({ line: T[i].line, target, kind, k: i });
  }

  // body analysis of a test or helper over tokens [lo, hi]
  const analyze = (lo, hi, params, ctxParam) => {
    const rec = { asserts: [], actions: [], catches: [], skips: [], calls: [], callSites: [], locals: new Map(), fixtures: [...params], usesFetch: false, guarded: false };
    const callSeen = new Set();
    const pushAssert = (k, kind, matcher, actual, expected, negated, endTok) => {
      rec.asserts.push({ line: T[k].line, kind, matcher, negated, actual: actual ? text(...actual) : null, expected: expected ? text(...expected) : null, a: actual, e: expected, k, text: text(k, endTok) });
    };
    for (let k = lo; k <= hi; k++) {
      const t = T[k];
      if (t.t !== 'id') continue;
      const member = isDot(k - 1);
      // expect(...).chain
      if (t.v === 'expect' && !member) {
        let j = k + 1;
        if (isP(j, '.') && isId(j + 1) && /^(soft|poll)$/.test(T[j + 1].v)) j += 2;
        if (isP(j, '(')) {
          const actual = args(j)[0] || null;
          let m = close(j) + 1;
          const chain = [];
          while (isDot(m) && isId(m + 1)) {
            const name = T[m + 1].v;
            m += 2;
            if (isP(m, '(')) { chain.push({ name, call: m }); m = close(m) + 1; } else chain.push({ name });
          }
          const calls = chain.filter(c => c.call !== undefined);
          const lastName = chain.length ? chain[chain.length - 1].name : null;
          const matcher = calls.length ? calls[calls.length - 1].name : CHAI_TERMINAL.has(lastName) ? lastName : null;
          if (matcher) {
            const mc = calls.length ? calls[calls.length - 1] : null;
            const expected = mc ? args(mc.call)[0] || null : null;
            pushAssert(k, 'expect', matcher, actual, expected, chain.some(c => c.name === 'not') || /^not_/.test(matcher), m - 1);
          }
          continue;
        }
      }
      if (t.v === 'expect' && isP(k + 1, '.') && /^(assertions|hasAssertions)$/.test(T[k + 2]?.v || '')) rec.guarded = true;
      if (ctxParam && t.v === ctxParam && isP(k + 1, '.') && isId(k + 2, 'plan')) rec.guarded = true;
      // assert(...), assert.x(...), t.assert.x(...), named node:assert imports
      if (t.v === 'assert' || (assertNames.has(t.v) && !member)) {
        let j = k + 1, fn = t.v === 'assert' ? '' : t.v;
        while (isP(j, '.') && isId(j + 1)) { fn = T[j + 1].v; j += 2; }
        if (fn === 'strict') fn = '';
        if (isP(j, '(')) {
          const a = args(j);
          pushAssert(k, 'assert', fn, a[0] || null, UNARY_ASSERTS.has(fn) ? null : a[1] || null, /^(not|doesNot|isNot)/.test(fn), close(j));
          k = j;
          continue;
        }
      }
      // .should(...) (Cypress) and x.should.equal(...) (chai)
      if (t.v === 'should' && member) {
        const start = receiverStart(k - 2);
        if (isP(k + 1, '(')) {
          const a = args(k + 1);
          pushAssert(k, 'should', 'should', [start, k - 2], a[1] || null, /^not\./.test(strValue(T[a[0]?.[0]] || {}) || ''), close(k + 1));
        } else {
          let m = k + 1, last = null;
          while (isDot(m) && isId(m + 1)) { last = { name: T[m + 1].v }; m += 2; if (isP(m, '(')) { last.call = m; m = close(m) + 1; } }
          if (last) pushAssert(k, 'should', last.name, [start, k - 2], last.call !== undefined ? args(last.call)[0] || null : null, false, m - 1);
        }
        continue;
      }
      // marks inside the body
      if ((TEST_FNS.has(t.v) && !member && isP(k + 1, '.') && MARKS.has(T[k + 2]?.v || '') && isP(k + 3, '(')) ||
          ((t.v === ctxParam || t.v === 'this') && !member && isP(k + 1, '.') && /^(skip|todo)$/.test(T[k + 2]?.v || '') && isP(k + 3, '('))) {
        rec.skips.push({ kind: T[k + 2].v, line: t.line });
        k += 2;
        continue;
      }
      if (t.v === 'cy' && !member && !rec.fixtures.includes('cy')) rec.fixtures.push('cy');
      if (t.v === 'fetch' && isP(k + 1, '(') && (!member || isId(k - 2, 'globalThis') || isId(k - 2, 'window'))) rec.usesFetch = true;
      if (isP(k + 1, '(')) {
        if (member && JS_ACTIONS.has(t.v)) rec.actions.push({ line: t.line, name: t.v, k });
        if (!member && !KEYWORDS.has(t.v) && t.v !== 'expect' && t.v !== 'assert') {
          if (!callSeen.has(t.v)) { callSeen.add(t.v); rec.calls.push(t.v); }
          rec.callSites.push({ name: t.v, k, args: args(k + 1) });
        }
      }
      if (t.v === 'const' && !member) for (const d of declarators(k, hi)) rec.locals.set(d.name, { lo: d.lo, hi: d.hi, line: d.line });
      if (t.v === 'try' && isP(k + 1, '{')) {
        const tryEnd = close(k + 1);
        let c = tryEnd + 1;
        if (!isId(c, 'catch')) continue;
        c++;
        if (isP(c, '(')) c = close(c) + 1;
        if (!isP(c, '{')) continue;
        const catchEnd = close(c);
        rec.catches.push({ tryLo: k + 1, tryHi: tryEnd, catchLo: c, catchHi: catchEnd, line: t.line, end: T[catchEnd].line });
      }
    }
    for (const c of rec.catches) {
      const inRange = (x, a, b) => x > a && x < b;
      c.tryAsserts = rec.asserts.filter(a => inRange(a.k, c.tryLo, c.tryHi)).length;
      c.catchAsserts = rec.asserts.filter(a => inRange(a.k, c.catchLo, c.catchHi)).length;
      c.rethrows = T.slice(c.catchLo, c.catchHi).some(x => x.t === 'id' && x.v === 'throw');
      c.tryFails = T.slice(c.tryLo, c.tryHi).some((x, j) => x.t === 'id' && (x.v === 'throw' || (x.v === 'fail' && isP(c.tryLo + j + 1, '('))));
    }
    rec.catches = rec.catches.map(({ line, end, tryAsserts, catchAsserts, rethrows, tryFails }) => ({ line, end, tryAsserts, catchAsserts, rethrows, tryFails }));
    rec.mocks = allMocks.filter(m => m.k >= lo && m.k <= hi).map(({ line, target, kind }) => ({ line, target, kind }));
    const ui = rec.fixtures.some(f => UI_FIXTURES.has(f));
    rec.httpOnly = !ui && (rec.fixtures.includes('request') || rec.usesFetch);
    return rec;
  };

  // Params of the function at token f ('async', 'function', '(' or an id before '=>'): {names, ctx, bodyLo, bodyHi} or null.
  const fnAt = (lo, hi) => {
    let f = lo;
    if (isId(f, 'async')) f++;
    let pOpen = -1;
    if (isId(f, 'function')) { f++; if (isP(f, '*')) f++; if (isId(f)) f++; pOpen = f; }
    else if (isP(f, '(')) pOpen = f;
    else if (isId(f) && isP(f + 1, '=>')) {
      const body = f + 2;
      return { names: [], simple: [T[f].v], ctx: T[f].v, bodyLo: body, bodyHi: isP(body, '{') ? close(body) : hi };
    } else return null;
    if (!isP(pOpen, '(')) return null;
    const pClose = close(pOpen);
    let b = pClose + 1;
    if (isP(b, ':')) { while (b <= hi && !isP(b, '{') && !isP(b, '=>')) b++; } // TS return type
    if (isP(b, '=>')) b++;
    else if (!isP(b, '{')) return null;
    const names = [], simple = [];
    for (const [alo, ahi] of args(pOpen)) {
      if (isP(alo, '{')) {
        for (let k = alo + 1; k < close(alo); k++) if (isId(k) && !isP(k - 1, ':') && (isP(k - 1, '{') || isP(k - 1, ','))) names.push(T[k].v);
        simple.push(null);
      } else simple.push(isId(alo) ? T[alo].v : null);
      void ahi;
    }
    return { names, simple, ctx: simple[0] || null, bodyLo: b, bodyHi: isP(b, '{') ? close(b) : hi };
  };

  const isFnStart = (lo, hi) => fnAt(lo, hi) !== null;
  const titleOf = range => {
    if (!range) return '';
    const [lo, hi] = range;
    if (lo === hi && (T[lo].t === 'str' || T[lo].t === 'tpl')) return strValue(T[lo]);
    if (T[lo].t === 'tplh' && R.M[lo] === hi) return source.slice(T[lo].pos + 1, T[hi].endPos - 1);
    return text(lo, hi);
  };

  const scan = (lo, hi, describe, inherited) => {
    const made = [], scopeMarks = [];
    for (let i = lo; i <= hi; i++) {
      const t = T[i];
      if (t.t !== 'id' || isDot(i - 1)) continue;
      // helpers
      if (t.v === 'function' && isId(i + 1) && isP(i + 2, '(')) {
        const f = fnAt(i, hi);
        if (f) result.helpers.push({ name: T[i + 1].v, line: t.line, end: T[f.bodyHi].line, params: f.simple, ...analyze(f.bodyLo, f.bodyHi, [], null), range: [i, f.bodyHi] });
        continue;
      }
      if (/^(const|let|var)$/.test(t.v) && isId(i + 1) && isP(i + 2, '=') && isFnStart(i + 3, hi)) {
        const f = fnAt(i + 3, hi);
        const end = isP(f.bodyLo, '{') ? f.bodyHi : exprEnd(f.bodyLo, hi);
        result.helpers.push({ name: T[i + 1].v, line: t.line, end: T[end].line, params: f.simple, ...analyze(f.bodyLo, end, [], null), range: [i, end] });
        continue;
      }
      const isTest = TEST_FNS.has(t.v), isDesc = DESCRIBE_FNS.has(t.v);
      if (!isTest && !isDesc) continue;
      const names = [t.v];
      let j = i + 1;
      while (isP(j, '.') && isId(j + 1)) {
        names.push(T[j + 1].v);
        j += 2;
        if (T[j - 1].v === 'each' && isP(j, '(')) j = close(j) + 1;
        else if (T[j - 1].v === 'each' && (T[j]?.t === 'tpl' || T[j]?.t === 'tplh')) j = T[j].t === 'tpl' ? j + 1 : R.M[j] + 1;
      }
      if (!isP(j, '(')) continue;
      const mods = names.slice(1);
      if (isTest && mods.some(m => NOT_TESTS.has(m))) continue;
      const a = args(j);
      const describeCall = isDesc || mods.includes('describe');
      const ownMarks = mods.filter(m => MARKS.has(m)).map(kind => ({ kind, line: t.line }));
      if (t.v[0] === 'x') ownMarks.push({ kind: 'skip', line: t.line });
      if (t.v[0] === 'f') ownMarks.push({ kind: 'only', line: t.line });
      const fnArg = [...a].reverse().find(([alo, ahi]) => isFnStart(alo, ahi));
      const titled = a[0] && (T[a[0][0]].t === 'str' || T[a[0][0]].t === 'tpl' || T[a[0][0]].t === 'tplh');
      if (isTest && !describeCall && mods.some(m => MARKS.has(m)) && !(titled && (fnArg || mods.includes('todo')))) {
        scopeMarks.push(...mods.filter(m => MARKS.has(m)).map(kind => ({ kind, line: t.line }))); // test.skip(cond) at describe or file level
        i = close(j);
        continue;
      }
      if (describeCall) {
        const title = titleOf(a[0]);
        if (fnArg) {
          const f = fnAt(fnArg[0], fnArg[1]);
          made.push(...scan(f.bodyLo, f.bodyHi, [...describe, title], [...inherited, ...ownMarks]));
        }
        i = close(j);
        continue;
      }
      // a test declaration
      for (const [alo, ahi] of a.slice(1)) {
        if (!isP(alo, '{') || R.M[alo] !== ahi) continue;
        for (let k = alo + 1; k < ahi; k++) {
          if (!isId(k) || !/^(skip|todo|only)$/.test(T[k].v) || !isP(k + 1, ':') || T[k].depth !== T[alo].depth + 1) continue;
          const v = literalValue(T, k + 2, exprEnd(k + 2, ahi - 1));
          if (v && (v.value === false || v.value === 0 || v.value === '' || v.value === null)) continue;
          if (isId(k + 2, 'undefined')) continue;
          ownMarks.push({ kind: T[k].v, line: T[k].line });
        }
      }
      const f = fnArg ? fnAt(fnArg[0], fnArg[1]) : null;
      const end = close(j);
      const body = analyze(j, end, f ? f.names : [], f ? f.ctx : null);
      const test = { name: titleOf(a[0]), line: t.line, start: t.line, end: T[end].line, describe, ...body, skips: [...inherited, ...ownMarks, ...body.skips], range: [i, end], hasBody: !!f };
      made.push(test);
      i = end;
    }
    for (const m of scopeMarks) for (const tt of made) tt.skips.push(m);
    return made;
  };
  result.tests = scan(0, T.length - 1, [], []);
  const inTest = k => result.tests.some(t => k >= t.range[0] && k <= t.range[1]);
  result.mocks = allMocks.filter(m => !inTest(m.k)).map(({ line, target, kind }) => ({ line, target, kind }));
  return result;
}

// ---------- Python reading ----------

const PY_UNARY = new Set(['assertTrue', 'assertFalse', 'assertIsNone', 'assertIsNotNone', 'assertRaises', 'assertRaisesRegex', 'assertWarns', 'assertLogs', 'fail']);
const PY_CMP = new Set(['==', '!=', '<', '>', '<=', '>=']);

function readPy(source, toks) {
  const R = reader(source, toks);
  const { T, isP, isId, isDot, text, close, args, chainBack, receiverStart } = R;
  const L = toks.lines;
  const result = { tests: [], imports: [], consts: [], helpers: [], mocks: [], decls: new Map() };
  const first = l => T[l.first], tokAt = (l, n) => T[l.first + n];
  const blockEnd = idx => { let e = idx; while (e + 1 < L.length && L[e + 1].indent > L[idx].indent) e++; return e; };

  // imports
  for (const l of L) {
    if (first(l).v === 'import' && first(l).t === 'id') {
      for (const [lo, hi] of splitTop(l.first + 1, l.last)) {
        let k = lo, spec = '';
        while (k <= hi && (isId(k) || isP(k, '.')) && !isId(k, 'as')) { spec += T[k].v; k++; }
        const local = isId(k, 'as') && isId(k + 1) ? T[k + 1].v : spec.split('.')[0];
        if (spec) result.imports.push({ spec, names: [{ local, imported: '*' }], line: l.line });
      }
    } else if (first(l).v === 'from' && first(l).t === 'id') {
      let k = l.first + 1, spec = '';
      while (k <= l.last && (isId(k) || isP(k, '.') || isP(k, '...')) && !isId(k, 'import')) { spec += T[k].v; k++; }
      if (!isId(k, 'import')) continue;
      const names = [];
      let lo = k + 1, hi = l.last;
      if (isP(lo, '(')) { hi = close(lo) - 1; lo++; }
      for (const [a, b] of splitTop(lo, hi)) {
        if (!isId(a)) continue;
        names.push({ local: isId(a + 1, 'as') && isId(a + 2) ? T[a + 2].v : T[a].v, imported: T[a].v });
        void b;
      }
      result.imports.push({ spec, names, line: l.line });
    }
  }
  function splitTop(lo, hi) {
    const out = [];
    let s = lo;
    for (let k = lo; k <= hi; k++) {
      if (T[k].t === 'p' && OPEN[T[k].v] && R.M[k] >= 0) { k = R.M[k]; continue; }
      if (isP(k, ',')) { if (k > s) out.push([s, k - 1]); s = k + 1; }
    }
    if (hi >= s) out.push([s, hi]);
    return out;
  }
  const bindingSpec = new Map();
  for (const im of result.imports) {
    for (const nm of im.names) bindingSpec.set(nm.local, nm.imported === '*' ? im.spec : `${im.spec}${im.spec.endsWith('.') ? '' : '.'}${nm.imported}`);
  }

  // assignments at one indent level: name -> count, and the single-assignment inits
  const assigns = (lineIdxs) => {
    const count = new Map(), init = new Map();
    for (const idx of lineIdxs) {
      const l = L[idx];
      const f = first(l);
      if (f.t === 'id' && T[l.first + 1]?.t === 'p' && /^([-+*/%&|^@]|\*\*|\/\/|>>|<<)?=$/.test(T[l.first + 1].v) && !KEYWORDS.has(f.v)) {
        count.set(f.v, (count.get(f.v) || 0) + 1);
        if (T[l.first + 1].v === '=' && l.last >= l.first + 2) init.set(f.v, { lo: l.first + 2, hi: l.last, line: l.line });
      }
      for (let k = l.first; k <= l.last; k++) {
        if ((isId(k, 'for') || isId(k, 'as')) && isId(k + 1)) count.set(T[k + 1].v, (count.get(T[k + 1].v) || 0) + 2);
      }
    }
    const out = new Map();
    for (const [name, c] of count) if (c === 1 && init.has(name)) out.set(name, init.get(name));
    return out;
  };
  const topIdx = L.map((l, i) => i).filter(i => L[i].indent === 0);
  result.decls = assigns(topIdx);
  for (const [name, d] of result.decls) {
    const lit = literalValue(T, d.lo, d.hi);
    if (lit) result.consts.push({ name, value: lit.value, line: d.line });
  }
  result.consts.sort((a, b) => a.line - b.line);

  // mocks anywhere
  const allMocks = [];
  for (let i = 1; i < T.length; i++) {
    if (!isP(i, '(') || !isId(i - 1)) continue;
    const { names } = chainBack(i - 1);
    const last = names[names.length - 1], prev = names[names.length - 2];
    const a = args(i);
    const f0 = a[0] && a[0][0] === a[0][1] ? T[a[0][0]] : null;
    let target;
    if (last === 'patch' && f0 && f0.t === 'str') target = strValue(f0);
    else if ((prev === 'patch' && last === 'object') || (prev === 'monkeypatch' && /^(setattr|delattr)$/.test(last))) {
      if (f0 && f0.t === 'str') target = strValue(f0);
      else if (f0 && f0.t === 'id') target = bindingSpec.get(f0.v) ?? null;
      else if (a[0]) target = null;
      else continue;
    } else continue;
    allMocks.push({ line: T[i].line, target, kind: 'patch', k: i });
  }

  const marksOf = (lo, hi) => {
    const out = [];
    for (let k = lo; k <= hi; k++) {
      if (!isId(k)) continue;
      const v = T[k].v;
      if (isId(k - 2, 'mark') && isDot(k - 1) && /^(skip|skipif|xfail)$/.test(v)) out.push({ kind: v === 'xfail' ? 'xfail' : 'skip', line: T[k].line });
      else if (isId(k - 2, 'unittest') && isDot(k - 1) && /^(skip|skipIf|skipUnless|expectedFailure)$/.test(v)) out.push({ kind: v === 'expectedFailure' ? 'xfail' : 'skip', line: T[k].line });
    }
    return out;
  };

  const analyze = (lo, hi, params, lineIdxs) => {
    const rec = { asserts: [], actions: [], catches: [], skips: [], calls: [], callSites: [], locals: new Map(), fixtures: params.filter(p => p !== 'self' && p !== 'cls'), usesHttp: false, guarded: false };
    const callSeen = new Set();
    const stmtEnd = k => { let e = k; while (e + 1 <= hi && T[e + 1].t !== 'nl' && !isP(e + 1, ';')) { e++; if (T[e].t === 'p' && OPEN[T[e].v] && R.M[e] >= 0) e = R.M[e]; } return e; };
    const pushAssert = (k, kind, matcher, actual, expected, negated, endTok) => {
      rec.asserts.push({ line: T[k].line, kind, matcher, negated, actual: actual ? text(...actual) : null, expected: expected ? text(...expected) : null, a: actual, e: expected, k, text: text(k, endTok) });
    };
    for (let k = lo; k <= hi; k++) {
      const t = T[k];
      if (t.t !== 'id') continue;
      const member = isDot(k - 1);
      if (t.v === 'assert' && !member) {
        const end = stmtEnd(k);
        const parts = [];
        let s = k + 1;
        for (let j = k + 1; j <= end; j++) {
          if (T[j].t === 'p' && OPEN[T[j].v] && R.M[j] >= 0) { j = R.M[j]; continue; }
          if (isP(j, ',')) { parts.push([s, j - 1]); s = j + 1; break; }
        }
        const expr = parts.length ? parts[0] : [s, end];
        let actual = expr, expected = null, negated = false, op = null;
        for (let j = expr[0]; j <= expr[1]; j++) {
          if (T[j].t === 'p' && OPEN[T[j].v] && R.M[j] >= 0) { j = R.M[j]; continue; }
          const cmp = (T[j].t === 'p' && PY_CMP.has(T[j].v)) || isId(j, 'in') || isId(j, 'is') || (isId(j, 'not') && isId(j + 1, 'in'));
          if (!cmp || j === expr[0]) continue;
          let e = j + 1;
          if (isId(j, 'not') || (isId(j, 'is') && isId(j + 1, 'not'))) { e = j + 2; negated = true; }
          if (T[j].v === '!=') negated = true;
          op = T[j].v;
          actual = [expr[0], j - 1];
          expected = e <= expr[1] ? [e, expr[1]] : null;
          break;
        }
        pushAssert(k, 'assert', 'assert', actual, expected, negated, end);
        rec.asserts[rec.asserts.length - 1].op = op;
        k = end;
        continue;
      }
      if (t.v === 'expect' && !member && isP(k + 1, '(')) {
        const actual = args(k + 1)[0] || null;
        let m = close(k + 1) + 1, lastCall = null;
        while (isDot(m) && isId(m + 1)) { const name = T[m + 1].v; m += 2; if (isP(m, '(')) { lastCall = { name, call: m }; m = close(m) + 1; } }
        if (lastCall) pushAssert(k, 'expect', lastCall.name, actual, args(lastCall.call)[0] || null, /^not_/.test(lastCall.name), m - 1);
        continue;
      }
      if (isP(k + 1, '(') && ((t.v.startsWith('assert') && t.v !== 'assert') || (t.v === 'fail' && isId(k - 2, 'self')))) {
        const a = args(k + 1);
        if (member && isId(k - 2, 'self')) pushAssert(k, 'assert', t.v, a[0] || null, PY_UNARY.has(t.v) ? null : a[1] || null, /Not|False/.test(t.v), close(k + 1));
        else if (member) pushAssert(k, 'assert', t.v, [receiverStart(k - 2), k - 2], a[0] || null, false, close(k + 1));
        else pushAssert(k, 'assert', t.v, a[0] || null, a[1] || null, false, close(k + 1));
        k = close(k + 1);
        continue;
      }
      if ((t.v === 'raises' || t.v === 'warns') && isId(k - 2, 'pytest') && member && isP(k + 1, '(')) {
        pushAssert(k, 'assert', t.v, args(k + 1)[0] || null, null, false, close(k + 1));
        continue;
      }
      if (member && isP(k + 1, '(') && ((isId(k - 2, 'pytest') && /^(skip|xfail|importorskip)$/.test(t.v)) || (isId(k - 2, 'self') && t.v === 'skipTest'))) {
        rec.skips.push({ kind: t.v === 'xfail' ? 'xfail' : 'skip', line: t.line });
        continue;
      }
      if (!member && (t.v === 'requests' || t.v === 'httpx') && isDot(k + 1)) rec.usesHttp = true;
      if (t.v === 'urlopen' || t.v === 'api_request_context') rec.usesHttp = true;
      if (isP(k + 1, '(')) {
        if (member && PY_ACTIONS.has(t.v)) rec.actions.push({ line: t.line, name: t.v, k });
        const selfCall = member && isId(k - 2, 'self') && !isDot(k - 3);
        if ((!member || selfCall) && !KEYWORDS.has(t.v)) {
          if (!callSeen.has(t.v)) { callSeen.add(t.v); rec.calls.push(t.v); }
          rec.callSites.push({ name: t.v, k, args: args(k + 1) });
        }
      }
    }
    // locals, try/except
    for (const [name, d] of assigns(lineIdxs)) rec.locals.set(name, d);
    for (const idx of lineIdxs) {
      const l = L[idx];
      if (!isId(l.first, 'try') || !isP(l.first + 1, ':')) continue;
      const tryEnd = blockEnd(idx);
      const c = { line: l.line, tryLo: l.first, tryHi: L[tryEnd].last, ex: [] };
      let s = tryEnd + 1;
      while (s < L.length && L[s].indent === l.indent && /^(except|else|finally)$/.test(first(L[s]).v)) {
        const e = blockEnd(s);
        if (first(L[s]).v === 'except') c.ex.push([L[s].first, L[e].last]);
        c.end = L[e].endLine;
        s = e + 1;
      }
      if (!c.ex.length) continue;
      const inR = (x, a, b) => x > a && x <= b;
      const inEx = x => c.ex.some(([a, b]) => inR(x, a, b));
      const rangeHas = (a, b, pred) => { for (let x = a; x <= b; x++) if (pred(x)) return true; return false; };
      rec.catches.push({
        line: c.line, end: c.end,
        tryAsserts: rec.asserts.filter(a => inR(a.k, c.tryLo, c.tryHi)).length,
        catchAsserts: rec.asserts.filter(a => inEx(a.k)).length,
        rethrows: c.ex.some(([a, b]) => rangeHas(a, b, x => isId(x, 'raise'))),
        tryFails: rangeHas(c.tryLo, c.tryHi, x => isId(x, 'raise') || (isId(x, 'fail') && isP(x + 1, '('))),
      });
    }
    rec.mocks = allMocks.filter(m => m.k >= lo && m.k <= hi).map(({ line, target, kind }) => ({ line, target, kind }));
    const ui = rec.fixtures.some(f => UI_FIXTURES.has(f));
    rec.httpOnly = !ui && rec.usesHttp;
    return rec;
  };

  const defHeader = l => {
    let k = l.first;
    if (isId(k, 'async')) k++;
    if (!isId(k, 'def') || !isId(k + 1) || !isP(k + 2, '(')) return null;
    const name = T[k + 1].v, pOpen = k + 2, pClose = close(pOpen);
    const params = [];
    for (const [a] of splitTop(pOpen + 1, pClose - 1)) {
      let p = a;
      while (isP(p, '*') || isP(p, '**')) p++;
      if (isId(p)) params.push(T[p].v);
    }
    let colon = pClose + 1;
    while (colon <= l.last && !isP(colon, ':')) colon = (T[colon].t === 'p' && OPEN[T[colon].v] && R.M[colon] >= 0) ? R.M[colon] + 1 : colon + 1;
    return { name, params, colon, simple: params.filter(p => p !== 'self' && p !== 'cls') };
  };

  const handleDef = (idx, decos, cls, inheritedMarks) => {
    const l = L[idx];
    const h = defHeader(l);
    if (!h) return;
    const e = blockEnd(idx);
    const startTok = decos.length ? L[decos[0]].first : l.first;
    const bodyLo = h.colon + 1, bodyHi = L[e].last;
    const lineIdxs = [];
    for (let x = idx + 1; x <= e; x++) lineIdxs.push(x);
    const isTest = h.name.startsWith('test') && (!cls || cls.name.startsWith('Test') || /TestCase/.test(cls.bases));
    const body = analyze(startTok, bodyHi, h.params, lineIdxs);
    void bodyLo;
    const end = L[e].endLine;
    if (isTest) {
      const decoMarks = decos.flatMap(d => marksOf(L[d].first, L[d].last));
      result.tests.push({ name: h.name, line: l.line, start: decos.length ? L[decos[0]].line : l.line, end, describe: cls ? [cls.name] : [], ...body,
        skips: [...inheritedMarks, ...decoMarks, ...body.skips], range: [startTok, bodyHi], hasBody: true });
    } else {
      result.helpers.push({ name: h.name, line: l.line, end, params: h.simple, ...body, range: [startTok, bodyHi] });
    }
  };

  const pytestmark = idx => (isId(L[idx].first, 'pytestmark') && isP(L[idx].first + 1, '=') ? marksOf(L[idx].first, L[idx].last) : null);
  const moduleMarks = [];
  for (const idx of topIdx) { const m = pytestmark(idx); if (m) moduleMarks.push(...m); }
  let decos = [];
  for (let idx = 0; idx < L.length; idx++) {
    const l = L[idx];
    if (l.indent !== 0) continue;
    if (isP(l.first, '@')) { decos.push(idx); continue; }
    if (isId(l.first, 'class') && isId(l.first + 1)) {
      const cls = { name: T[l.first + 1].v, bases: text(l.first + 2, l.last) };
      const classMarks = decos.flatMap(d => marksOf(L[d].first, L[d].last));
      decos = [];
      const e = blockEnd(idx);
      if (e === idx) continue;
      const bodyIndent = L[idx + 1].indent;
      for (let k = idx + 1; k <= e; k++) { if (L[k].indent === bodyIndent) { const m = pytestmark(k); if (m) classMarks.push(...m); } }
      let inner = [];
      for (let k = idx + 1; k <= e; k++) {
        if (L[k].indent !== bodyIndent) continue;
        if (isP(L[k].first, '@')) { inner.push(k); continue; }
        if (defHeader(L[k])) handleDef(k, inner, cls, [...moduleMarks, ...classMarks]);
        inner = [];
      }
      idx = e;
      continue;
    }
    if (defHeader(l)) { handleDef(idx, decos, null, moduleMarks); idx = blockEnd(idx); }
    decos = [];
  }
  const inTest = k => result.tests.some(t => k >= t.range[0] && k <= t.range[1]);
  result.mocks = allMocks.filter(m => !inTest(m.k)).map(({ line, target, kind }) => ({ line, target, kind }));
  return result;
}

/**
 * Read a test file. lang: js, ts, jsx, tsx, mjs, cjs or py.
 * -> {lang, tests: [{name, line, start, end, describe, asserts, actions, fixtures, httpOnly, skips, catches, mocks, calls, callSites, locals, guarded, range}],
 *     imports: [{spec, names: [{local, imported}], line}], consts: [{name, value, line}], helpers, mocks (file level), comments, tokens, match, decls, error?}
 * Never throws.
 */
export function parseTests(source, lang) {
  const fam = family(lang);
  const empty = { lang: fam, tests: [], imports: [], consts: [], helpers: [], mocks: [], comments: [], tokens: [], match: [], decls: new Map(), source: '' };
  try {
    const s = typeof source === 'string' ? source : '';
    const toks = tokenize(s, lang);
    if (!fam) return { ...empty, error: toks.error };
    let res;
    try {
      res = fam === 'js' ? readJs(s, toks) : readPy(s, toks);
    } catch (e) {
      return { ...empty, comments: toks.comments, tokens: toks.tokens, match: toks.match, source: s, error: toks.error || { line: 1, message: `could not read the file: ${e.message}` } };
    }
    const out = { lang: fam, ...res, comments: toks.comments, tokens: toks.tokens, match: toks.match, source: s };
    if (toks.error) out.error = toks.error;
    return out;
  } catch (e) {
    return { ...empty, error: { line: 1, message: `could not read the file: ${e && e.message}` } };
  }
}
