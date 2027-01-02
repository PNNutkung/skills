// The condition check of the test-quality guard (ADR 0052): each condition on a changed line must run as true and as false. The branch records of lcov miss this:
// Node writes none for the path that skips an `if`, so an `if` that was only ever true counts as 100%. This file works both sides out of the run counts that Node
// writes (NODE_V8_COVERAGE): how often the condition was reached minus how often its block ran.
// V8 counts only at the places where the flow splits or joins, and its range for the code after a `return` ends too early (at the next || or ?). So this file
// finds these places in the source and reads the count there; the code between two of them takes the count of the place before it.
// conditionsOf(source, lines) finds the cases, caseCounts(cases, reports) says how often each ran, conditionFindings(...) makes the findings. Only readReports does I/O.
import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { family, tokenize } from './parse.mjs';

const TEXT_MAX = 60;
const FIX = 'add a test that runs this case and asserts its result';
const LOGICAL = new Set(['&&', '||', '??']);
const CLOSERS = new Set([')', ']', '}']);
// a token that ends an expression on its left: an operator that binds weaker than || and ??, or a word that starts a statement or a value
const STOP = new Set([',', ';', '=>', '?', ':', '...', '=', '+=', '-=', '*=', '/=', '%=', '**=', '<<=', '>>=', '>>>=', '&=', '|=', '^=', '&&=', '||=', '??=']);
const STOP_WORDS = new Set(['return', 'throw', 'case', 'default', 'else', 'do', 'yield']);
const JOIN_WORDS = new Set(['typeof', 'void', 'delete', 'await', 'new', 'in', 'instanceof', 'as', 'satisfies', 'extends', 'keyof', 'infer']); // words inside an expression or a type
const LITERAL_WORDS = new Set(['true', 'false', 'null']);
const JUMPS = new Set(['break', 'continue', 'return', 'throw']);
const ENDS_AT_LINE = new Set(['break', 'continue', 'return']); // no value or label of theirs stands on the next line
const LOOPS = new Set(['for', 'while', 'do']);
const HEADS = new Set(['if', 'for', 'while', 'with', 'switch', 'catch', 'await']); // the words before a ( ) that no value follows
const PREFIX_WORDS = new Set(['typeof', 'void', 'delete', 'await', 'new']);
const ASSIGNS = { '??=': 'nullish', '||=': 'truth', '&&=': 'truth' };
const MEMBER_WORDS = new Set(['static', 'get', 'set', 'async', 'accessor', 'public', 'private', 'protected', 'readonly', 'override']); // what can stand before the name of a member; Node takes members with declare or abstract out, so their names never run
const PATTERN_AFTER = ['(', ',', '[', ':', '...'], DECLARES = ['const', 'let', 'var']; // what stands before the { of a pattern
const SPLIT_FROM = 60; // a chain of more operators than this is cut in the middle, so that a very long one does not fill the stack

/** The conditions of a source text on `lines` (a Set, or null for all) as [{line, text, case, kind, count(at)}]; at: one report, see counter(). Never throws. */
export function conditionsOf(source, lines, lang = 'js') {
  if (family(lang) !== 'js') return [];
  const src = String(source ?? '').replace(/^\uFEFF/, ''), { tokens: T, match: M } = tokenize(src, lang); // Node drops the byte order mark too: its offsets start after it
  const found = [], used = new Set(); // used: the logical operators that a condition around them judged already
  const is = (i, v) => T[i]?.t === 'p' && T[i].v === v;
  const isTs = /ts/.test(lang);
  const dead = []; // for a token after a jump in the same block: the index of the jump
  const word = (i, v) => T[i]?.t === 'id' && T[i].v === v && !is(i - 1, '.') && !is(i - 1, '?.');
  const closeOf = i => (M[i] > i ? M[i] : -1);
  const next = i => Math.max(i, closeOf(i)) + 1;
  const raw = i => at => at(T[i].pos);

  // ---- a quantity is {lo(at), est(at), hi(at)}: V8 has no counter after a call that throws, so "how often it was reached" can be too high. lo and hi are
  // the limits that hold in any case, est is the best guess: the number when nothing threw
  const q = (est, lo = est, hi = est) => ({ lo, est, hi });
  const UNKNOWN = () => NaN; // no guess: only the limits count
  const between = (n, lo, hi) => Math.min(Math.max(n, lo), hi);
  const minus = (a, b) => q(at => a.est(at) - b.est(at), at => a.lo(at) - b.hi(at), at => a.hi(at) - b.lo(at));
  const most = (n, a) => { const d = minus(n, a); return q(d.est, () => 0, d.hi); }; // the rest of n: some of it can have thrown
  const plus = (a, b) => q(at => a.est(at) + b.est(at), at => a.lo(at) + b.lo(at), at => a.hi(at) + b.hi(at));
  function meet(a, b) {
    const lo = at => Math.max(a.lo(at), b.lo(at)), hi = at => Math.max(lo(at), Math.min(a.hi(at), b.hi(at)));
    return q(at => between(Math.min(a.est(at), b.est(at)), lo(at), hi(at)), lo, hi);
  }
  const rawQ = i => q(raw(i));
  const add = (lo, hi, kind, name, counted) => {
    const count = dead[lo] === undefined ? counted : at => (at.same(T[lo].pos, T[dead[lo]].pos) ? 0 : counted(at));
    const from = T[lo].line, to = T[hi - 1].line;
    if (lines && !Array.from({ length: to - from + 1 }, (_, k) => from + k).some(l => lines.has(l))) return;
    const text = src.slice(T[lo].pos, T[hi - 1].endPos).replace(/\s+/g, ' ');
    found.push({ line: from, text: text.length > TEXT_MAX ? `${text.slice(0, TEXT_MAX)}...` : text, case: name, kind, count, pos: T[lo].pos });
  };
  const told = x => at => { const n = x.est(at), hi = x.hi(at); return hi <= 0 ? 0 : n > 0 ? n : x.lo(at) > 0 ? x.lo(at) : null; };
  const pair = (lo, hi, kind, names, first, second) => { add(lo, hi, kind, names[0], told(first)); add(lo, hi, kind, names[1], told(second)); };
  const literal = (lo, hi) => hi - lo === 1 && (T[lo].t === 'num' || T[lo].t === 'str' || (T[lo].t === 'id' && LITERAL_WORDS.has(T[lo].v)));

  // ---- the logical tree of the tokens lo..hi-1
  const topLevel = (lo, hi) => { const out = []; for (let i = lo; i < hi; i = next(i)) out.push(i); return out; };
  function tree(lo, hi) {
    if (is(lo, '(') && closeOf(lo) === hi - 1) {
      const inner = tree(lo + 1, hi - 1);
      return inner.weak ? { lo, hi } : inner;
    }
    const top = topLevel(lo, hi);
    if (top.some(i => T[i].t === 'p' && STOP.has(T[i].v))) return { lo, hi, weak: true }; // a ternary, an assignment, a comma or an arrow: one part
    const loose = top.filter(i => is(i, '||') || is(i, '??')), ops = loose.length ? loose : top.filter(i => is(i, '&&'));
    const at = ops.length > SPLIT_FROM ? ops[ops.length >> 1] : ops.at(-1);
    if (at !== undefined && at > lo && at < hi - 1) { used.add(at); return { lo, hi, op: T[at].v, left: tree(lo, at), right: tree(at + 1, hi), at }; }
    if (is(lo, '!') && hi - lo > 1) return { lo, hi, op: '!', child: tree(lo + 1, hi) };
    return { lo, hi };
  }
  /** Reached n times, when both sides have counters of their own: the sum of them is right also when something threw before. */
  function sure(n, t, f) { const lo = at => t.lo(at) + f.lo(at); return q(lo, lo, at => Math.max(lo(at), n.hi(at))); }
  /** Both sides of every part of a node that was reached n times, true t times and false f times. */
  function truth(node, n, t, f) {
    if (node.op === '!') return truth(node.child, n, f, t);
    if (node.op === '&&' || node.op === '||') {
      // the node can throw too: then fewer runs came to an end than were reached
      const right = rawQ(node.at), skipped = minus(q(n.est, at => Math.min(n.lo(at), t.lo(at) + f.lo(at)), n.hi), right);
      if (node.op === '&&') { truth(node.left, n, right, skipped); return truth(node.right, right, t, meet(most(right, t), minus(f, skipped))); }
      truth(node.left, n, skipped, right);
      return truth(node.right, right, meet(most(right, f), minus(t, skipped)), f);
    }
    if (node.op) value(node, n);
    if (!literal(node.lo, node.hi)) pair(node.lo, node.hi, 'truth', ['true', 'false'], t, f);
  }
  /** The parts of a node whose own result nobody reads as true or false here: only a left side decides something. */
  function value(node, n) {
    if (node.op === '!') return value(node.child, n);
    if (!node.op) return;
    const right = rawQ(node.at), skipped = minus(n, right);
    if (node.op === '??') { value(node.left, n); if (!literal(node.left.lo, node.left.hi)) pair(node.left.lo, node.left.hi, 'nullish', ['null', 'not null'], right, skipped); } else if (node.op === '&&') truth(node.left, n, right, skipped); else truth(node.left, n, skipped, right);
    value(node.right, right);
  }

  // ---- where the expression around an operator starts and ends
  const joined = i => T[i - 1]?.endPos === T[i].pos;
  const endsValue = i => (T[i].t === 'p' ? CLOSERS.has(T[i].v) || nonNull(i) : T[i].t !== 'id' || !JOIN_WORDS.has(T[i].v));
  const nonNull = i => is(i, '!') && isTs && i > 0 && joined(i) && endsValue(i - 1); // x! of TypeScript
  const startsValue = i => (T[i].t === 'id' ? !JOIN_WORDS.has(T[i].v) || PREFIX_WORDS.has(T[i].v) : ['num', 'str', 're', 'jsx'].includes(T[i].t) || (is(i, '!') && !nonNull(i)) || is(i, '~'));
  const newStatement = (a, b) => endsValue(a) && (startsValue(b) || (is(a, '}') && (is(b, '(') || is(b, '[')))); // two values side by side: no operator joins them
  const stops = i => (T[i].t === 'p' ? STOP.has(T[i].v) || (is(i, '>') && is(i - 1, '>=') && joined(i)) : T[i].t === 'tplm' || (T[i].t === 'id' && STOP_WORDS.has(T[i].v) && !is(i - 1, '.')));
  function startOf(k) {
    let lo = k;
    for (let i = k - 1; i >= 0; i--) {
      if (closeOf(i) > i || stops(i) || (lo < k && newStatement(i, lo))) break;
      if (M[i] < i) { if (is(i, '}') && lo === k) { lo = M[i]; break; } i = M[i]; }
      lo = i;
    }
    return lo;
  }
  function endOf(k, until = () => false) {
    let i = k + 1, last = k;
    while (i < T.length && !(M[i] < i) && !stops(i) && !until(i) && !(last > k && newStatement(last, i))) { last = Math.max(i, closeOf(i)); i = last + 1; }
    return last + 1;
  }

  // ---- statements
  const kindOf = i => (T[i]?.t === 'id' && !is(i - 1, '.') && !is(i - 1, '?.') && !is(i + 1, ':') ? T[i].v : null);
  /** The condition brackets and the body of `if (..) x`, `for (..) x`, `while (..) x`: {open, close, body}, or null. */
  function head(i) {
    const open = kindOf(i) === 'for' && word(i + 1, 'await') ? i + 2 : i + 1, close = is(open, '(') ? closeOf(open) : -1;
    return close > 0 ? { open, close, body: close + 1 } : null;
  }
  const labelled = i => T[i + 1]?.t === 'id' && !newLine(i + 1); // break x, continue x
  const newLine = i => i < 1 || src.slice(T[i - 1].endPos, T[i].pos).includes('\n');
  /** The index after the last token of the statement that starts at i. */
  function stmtEnd(i) {
    for (;;) { // a chain of else if is a loop here, not a recursion
      const kind = kindOf(i), h = head(i);
      if (!T[i]) return i;
      if (is(i, '{')) return next(i);
      if (ENDS_AT_LINE.has(kind) && T[i + 1] && newLine(i + 1)) return i + 1;
      if (h && kind === 'if') { const e = stmtEnd(h.body); if (!word(e, 'else')) return e; i = e + 1; continue; }
      if (h && (kind === 'for' || kind === 'while' || kind === 'switch' || kind === 'with')) { i = h.body; continue; }
      if (kind === 'do') { const e = stmtEnd(i + 1), w = word(e, 'while') ? next(e + 1) : e; return is(w, ';') ? w + 1 : w; }
      if (kind === 'try') { let e = next(i + 1); if (word(e, 'catch')) e = next(is(e + 1, '(') ? next(e + 1) : e + 1); return word(e, 'finally') ? next(e + 1) : e; }
      if (T[i].t === 'id' && is(i + 1, ':')) { i += 2; continue; }
      break;
    }
    let j = i;
    while (j < T.length && !(M[j] < j)) {
      if (is(j, ';')) return j + 1;
      if (j > i && newLine(j) && (endsValue(j - 1) || is(j - 1, '++') || is(j - 1, '--')) && (startsValue(j) || is(j, '{'))) return j;
      j = next(j);
    }
    return j;
  }
  const direct = new Set(); // the start of each statement that is a body: nothing of the block follows it
  const conts = new Map(); // the start of a statement -> the offset after it, where V8 counts how often it ended
  T.forEach((_, i) => {
    const h = ['if', 'for', 'while'].includes(kindOf(i)) ? head(i) : null;
    if (h) { direct.add(h.body); if (kindOf(i) === 'if') { const e = stmtEnd(h.body); if (word(e, 'else')) direct.add(e + 1); } } else if (word(i, 'do')) direct.add(i + 1);
  });
  /** How often the statement at i, that started n times, came to its end: null when the counts do not say it. */
  function done(i, n) {
    const e = stmtEnd(i), kind = kindOf(i), h = head(i);
    if (JUMPS.has(kind)) return q(() => 0);
    if (is(i, '{')) {
      let last = i + 1;
      if (last >= closeOf(i)) return n;
      for (let k = stmtEnd(last); k < closeOf(i); k = stmtEnd(last)) {
        if (JUMPS.has(kindOf(last))) return q(() => 0);
        last = Math.max(k, last + 1);
      }
      return done(last, flow(last));
    }
    if (kind === 'if' && h) {
      const t = rawQ(h.body), then = done(h.body, t), el = stmtEnd(h.body);
      const other = word(el, 'else') ? done(el + 1, rawQ(el + 1)) : minus(n, t);
      return then && other && plus(then, other);
    }
    for (let k = i; k < e; k = is(k, '{') && isFunction(k) ? next(k) : k + 1) if (JUMPS.has(kindOf(k))) return null;
    return n;
  }
  const ends = new Map();
  /** The end of the whole value after the operator at k, with each assignment, arrow, ternary and yield in it: `a = b ? c : d`. */
  function valueEnd(k) {
    const ops = []; // each operator of a chain ends at the same place: a long chain is read once
    let op = k, end = ends.get(k);
    while (end === undefined) {
      ops.push(op);
      const e = endOf(op), colon = is(e, '?') ? colonOf(e) : -1;
      if (colon > 0) op = colon;
      else if (T[e]?.t === 'p' && (is(e, '=>') || /^[^=!<>]+=$|^(?:=|<<=|>>=|>>>=)$/.test(T[e].v)) || (e === op + 1 && word(e, 'yield'))) op = e;
      else end = e;
    }
    for (const o of ops) ends.set(o, end);
    return end;
  }
  const isFunction = i => is(i - 1, '=>') || (is(i - 1, ')') && !HEADS.has(T[M[i - 1] - 1]?.v));
  /** How often the condition after the body of a loop was read: each round that ended or came to a `continue` of this loop. */
  function again(body) {
    let sum = done(body, rawQ(body));
    const end = stmtEnd(body);
    for (let k = body; sum && k < end;) {
      if (LOOPS.has(kindOf(k))) {
        const e = stmtEnd(k);
        for (let m = k; m < e; m++) if (kindOf(m) === 'continue' && labelled(m)) return null; // it can go on with this loop or an outer one
        k = e;
      } else if (is(k, '{') && isFunction(k)) k = next(k);
      else {
        if (kindOf(k) === 'continue') { if (labelled(k)) return null; sum = plus(sum, flow(k)); }
        k++;
      }
    }
    return sum;
  }
  /** true: a `break` in the body can leave this loop (or an outer one, by its label). */
  function breaks(body) {
    for (let k = body, end = stmtEnd(body); k < end;) {
      const own = LOOPS.has(kindOf(k)) || kindOf(k) === 'switch';
      if (own) { const e = stmtEnd(k); for (let m = k; m < e; m++) if (kindOf(m) === 'break' && labelled(m)) return true; k = e; continue; }
      if (kindOf(k) === 'break') return true;
      k = is(k, '{') && isFunction(k) ? next(k) : k + 1;
    }
    return false;
  }
  function loop(start, lo, hi, body) {
    if (lo >= hi || !T[body] || literal(lo, hi)) return;
    const entries = flow(start), rounds = rawQ(body), node = tree(lo, hi);
    add(lo, hi, 'loop', 'some rounds', rounds.hi);
    add(lo, hi, 'loop', 'no round', at => { const e = entries.hi(at), r = rounds.hi(at); return r < e ? e - r : e > 0 ? null : 0; });
    if (!node.op) return;
    const more = again(body), n = q(more ? plus(entries, more).est : UNKNOWN, rounds.est, plus(entries, more ?? rounds).hi);
    if (node.op === '??') return value(node, n);
    const after = conts.get(start);
    if (after === undefined || breaks(body)) return truth(node, n, rounds, minus(n, rounds));
    const f = q(at => at(after)); // nothing leaves the loop to the code after it but its condition
    truth(node, sure(n, rounds, f), rounds, f);
  }
  /** The index of the { of the class whose word is at i, or -1. */
  function classBody(i) {
    for (let k = i + 1; k < T.length && !(M[k] < k) && !is(k, ';');) {
      if (is(k, '{')) return k;
      if (word(k, 'class')) { // class A extends class { } { }
        const inner = classBody(k);
        if (inner < 0) return -1;
        k = next(inner);
      } else k = nextInType(k);
    }
    return -1;
  }
  const classEnds = new Set(); // the } of each class: a word that stands right inside one is a name, such as the method return() of an iterator
  const clauseColons = new Set(); // the colon of each case and default: not the one of a label
  const inBraces = k => { for (let i = k - 1; i >= 0; i = M[i] < i ? M[i] - 1 : i - 1) if (closeOf(i) > i) return is(i, '{'); return false; };
  function colonOf(k) {
    let depth = 0, colon = k + 1;
    for (; colon < T.length && !(M[colon] < colon) && !is(colon, ';'); colon = next(colon)) {
      if (is(colon, '?') && !is(colon + 1, ':')) depth++;
      else if (is(colon, ':') && depth-- === 0) break;
    }
    return is(colon, ':') ? colon : -1;
  }
  function ternary(k) {
    if (is(k + 1, ':') || !T[k + 1]) return; // x?: string
    if (isTs && joined(k) && is(k + 1, '(') && (['{', ';', ',', '}'].some(v => is(k - 2, v)) || newLine(k - 1)) && inBraces(k)) return; // method?(): string
    const lo = startOf(k), colon = colonOf(k);
    if (colon < 0 || !T[colon + 1] || lo === k) return;
    if (topLevel(lo, k).some(i => word(i, 'extends'))) return; // a conditional type
    const t = rawQ(k), f = rawQ(colon);
    truth(tree(lo, k), sure(flow(lo), t, f), t, f);
  }
  /** The clauses of a switch as [index of its case or default, index of its colon]. */
  function clausesOf(open) {
    const list = [];
    for (let i = open + 1; i < closeOf(open); i = next(i)) if (word(i, 'case') || word(i, 'default')) list.push(i);
    return list.map(i => {
      let depth = 0, j = i + 1;
      for (; j < closeOf(open); j = next(j)) { if (is(j, '?')) depth++; else if (is(j, ':') && depth-- === 0) break; }
      return [i, j];
    });
  }
  function clauses(open) {
    const all = clausesOf(open), list = all.map(c => c[0]), ends = all.map(c => c[1]);
    // V8 counts a clause each time it is entered, also from the empty clause above it
    list.forEach((at0, k) => add(at0, ends[k], 'switch', 'ran', at => raw(at0)(at) - (k && ends[k - 1] + 1 === at0 ? raw(list[k - 1])(at) : 0)));
  }

  const doWhile = new Map(); // the index of its `while` -> the index of `do`
  T.forEach((_, i) => {
    if (!word(i, 'do') || !T[i + 1] || is(i + 1, ':')) return;
    let j = next(i + 1);
    if (!is(i + 1, '{')) while (j < T.length && !word(j, 'while')) j = next(j);
    if (word(j, 'while')) doWhile.set(j, i);
  });

  // ---- the places where V8 counts: spans[i] are the spans [end, node] that start at token i; the last one that is still open holds for a token
  const spans = T.map(() => []);
  const names = new Map(); // the start of each [ -> the end of its ]: a method with a computed name has a function that starts there, but the code around the method reads the name
  T.forEach((_, i) => { if (is(i, '[') && closeOf(i) > i) for (let k = i; k >= 0 && (k === i || is(k, '*') || MEMBER_WORDS.has(T[k].v)); k--) names.set(T[k].pos, T[closeOf(i)].endPos); });
  const span = (from, to, node) => { if (from < to && from < T.length) spans[from].push([to, node]); };
  const closing = [];
  for (let i = 0, open = []; i < T.length; i++) { if (M[i] < i) open.pop(); closing[i] = open.length ? M[open.at(-1)] : T.length; if (closeOf(i) > i) open.push(i); }
  const closesType = i => T[i].t === 'p' && /^>+$/.test(T[i].v);
  /** The index after the `<..>` at i, or i when it has no end. */
  function angles(i) {
    let depth = 0;
    for (let k = i; k < T.length && !(M[k] < k) && !is(k, ';'); k = next(k)) {
      if (is(k, '<')) depth++; else if (closesType(k)) depth -= T[k].v.length;
      if (depth <= 0) return k + 1;
    }
    return i;
  }
  /** The index after the type arguments `<..>` at i when a call follows them, else i. */
  function typeArgs(i) {
    const j = isTs && is(i, '<') && joined(i) ? angles(i) : i;
    return is(j, '(') ? j : i;
  }
  const endsType = i => endsValue(i) || closesType(i) || word(i, 'void');
  const nextInType = j => Math.max(next(j), is(j, '<') ? angles(j) : 0);
  T.forEach((_, i) => {
    if (word(i, 'class')) { const body = classBody(i); if (body > 0) classEnds.add(closeOf(body)); }
    const h = kindOf(i) === 'switch' ? head(i) : null;
    if (h && is(h.body, '{')) for (const [, colon] of clausesOf(h.body)) clauseColons.add(colon);
  });
  /** The start of the statement that a jump at i ends, with its labels; -1 when the code after it can run: a name in a class, or `a: break a`. */
  function jumpStart(i) {
    if (!JUMPS.has(kindOf(i)) || classEnds.has(closing[i])) return -1;
    let start = i;
    while (is(start - 1, ':') && !clauseColons.has(start - 1) && T[start - 2]?.t === 'id') {
      start -= 2;
      if (kindOf(i) === 'break' && labelled(i) && T[start].v === T[i + 1].v) return -1;
    }
    return start;
  }
  // a class -> the offsets of its static fields and blocks. V8 counts them in one function and the own fields in another, and the ranges of the two overlap
  const statics = new Map();
  T.forEach((_, i) => {
    if (!word(i, 'static') || is(i + 1, '=')) return; // static = 1 is a field with this name
    let j = i + 1, typed = false;
    const ends = k => is(k, ';') || is(k, '=') || (!typed && (is(k, '(') || is(k, '<'))) || (k > i + 1 && newLine(k) && endsType(k - 1) && startsValue(k)); // a method has its ( first; the next member starts on a line of its own
    while (!is(i + 1, '{') && j < closing[i] && !ends(j)) { typed ||= is(j, ':'); j = nextInType(j); }
    if (is(j, '(') || is(j, '<')) return; // a method
    statics.set(closing[i], [...(statics.get(closing[i]) ?? []), [T[i].pos, T[(is(j, '=') ? Math.max(j + 1, stmtEnd(j + 1)) : is(i + 1, '{') ? next(j) : j) - 1].endPos]]);
  });
  // a class -> its computed names: the code around the class reads them, not the functions for its fields. A name starts with its first word or its *: static async *[a]
  const members = new Map();
  T.forEach((_, i) => {
    if (!names.has(T[i].pos) || !is(M[closing[i]], '{')) return;
    // the words of a member stand after a value or on a new line: r = i++, r: void, r? and r: Set<a> can end a field there. In b * get[c] the word get is a variable
    const ended = () => endsValue(i - 1) || (newLine(i) && (T[i - 1].t === 'id' || closesType(i - 1) || ['++', '--', '?'].some(v => is(i - 1, v))));
    if (['{', ';', '}'].some(v => is(i - 1, v)) || (T[i].t === 'id' && ended())) members.set(closing[i], [...(members.get(closing[i]) ?? []), [T[i].pos, names.get(T[i].pos)]]);
  });
  const classAt = offset => {
    let i = 0;
    for (let hi = T.length; i < hi;) { const mid = (i + hi) >> 1; if (T[mid].pos >= offset) hi = mid; else i = mid + 1; }
    return is(i, '{') && !word(i - 1, 'static') ? closeOf(i) : closing[i];
  };
  /** The static parts of a class, or undefined. Its function starts at the { of the class (Node 22) or at the first member that it runs (Node 24). */
  const staticsAt = offset => statics.get(classAt(offset));
  /** The end of the right side of a logical operator: && binds closer than || and ??. */
  const operandEnd = k => endOf(k, i => T[i].t === 'p' && LOGICAL.has(T[i].v) && (!is(i, '&&') || is(k, '&&')));
  /** The end of the part that `?.` at i skips when its left side is null: the calls and the names after it. */
  function chainEnd(i) {
    let j = is(i + 1, '<') ? i + 1 : next(i + 1);
    for (;;) {
      j = typeArgs(j);
      if (!(is(j, '.') || is(j, '?.') || is(j, '(') || is(j, '[') || (j < T.length && nonNull(j)))) break;
      j = is(j, '.') || is(j, '?.') ? next(j + 1) : next(j);
    }
    return Math.min(j, T.length);
  }
  /** The index after the type `: ..` at i: the `=>`, the `=` or the { of the body that follows it. */
  function afterType(i) {
    let j = i + 1;
    while (j < T.length && !(M[j] < j) && ![';', ',', '=', '=>'].some(v => is(j, v)) && !(j > i + 1 && endsType(j - 1) && (is(j, '{') || newLine(j)))) j = nextInType(j);
    return j;
  }
  /** Is the `=` at i the default value of a parameter or of a name in a pattern? */
  function isDefault(i) {
    for (let c = closing[i]; c < T.length; c = closing[c]) {
      const after = isTs && is(c + 1, ':') ? afterType(c + 1) : c + 1, before = M[c] - 1;
      if (is(c, ')')) return is(after, '=>') || (is(after, '{') && (after > c + 1 || isFunction(after) || word(before, 'catch')));
      if (is(c, '}') && !PATTERN_AFTER.some(v => is(before, v)) && !DECLARES.some(v => word(before, v))) return false; // a block, not a pattern
      if ((after === c + 1 || DECLARES.some(v => word(before, v))) && (is(after, '=') || word(after, 'of'))) return true;
    }
    return false;
  }
  T.forEach((_, i) => {
    const kind = kindOf(i), h = head(i), pos = k => ({ pos: T[k]?.pos });
    if (h && ['if', 'for', 'while'].includes(kind) && !doWhile.has(i) && T[h.body]) {
      const e = stmtEnd(h.body), semi = kind === 'for' ? topLevel(h.open + 1, h.close).filter(k => is(k, ';')) : [];
      span(h.body, e, pos(h.body));
      if (kind === 'if' && word(e, 'else') && T[e + 1]) span(e + 1, stmtEnd(e + 1), pos(e + 1));
      const reads = { pos: T[i].pos, of: at => flow(i).hi(at) + raw(h.body)(at) };
      if (kind === 'while') span(h.open + 1, h.close, reads);
      if (semi.length === 2) { span(semi[0] + 1, semi[1], reads); span(semi[1] + 1, h.close, { pos: T[i].pos, of: raw(h.body) }); }
    } else if (doWhile.has(i)) { const body = doWhile.get(i) + 1; span(i, next(i + 1), { pos: T[body - 1].pos, of: raw(body) }); span(body, i, pos(body)); }
    else if (h && kind === 'switch' && is(h.body, '{')) {
      const all = clausesOf(h.body), end = closeOf(h.body), most1 = { pos: T[i].pos, of: at => flow(i).hi(at), loose: true };
      all.forEach(([at0, colon], k) => {
        if (k) span(at0 + 1, colon, most1); // the first test is always read; V8 does not count how often a later one was
        span(colon + 1, all[k + 1]?.[0] ?? end, pos(at0));
      });
    }
    else if (kind === 'catch' || kind === 'finally') { const b = is(i + 1, '(') ? next(i + 1) : i + 1; span(b, next(b), pos(b)); }
    if (is(i, '?.') && T[i + 1]) span(i + 1, chainEnd(i), pos(i + 1));
    if (is(i, '=') && T[i + 1] && isDefault(i)) span(i + 1, valueEnd(i), { pos: T[i].pos, of: at => flow(i).hi(at), loose: true }); // V8 does not count how often a default was needed
    if (is(i, '?')) { const colon = colonOf(i); if (colon > 0) { span(i + 1, colon, pos(i)); span(colon + 1, valueEnd(colon), pos(colon)); } }
    if (T[i].t === 'p' && LOGICAL.has(T[i].v)) span(i + 1, operandEnd(i), pos(i));
    if (T[i].t === 'p' && ASSIGNS[T[i].v]) span(i + 1, valueEnd(i), { pos: T[i].pos, of: at => flow(i).hi(at), loose: true }); // V8 does not count how often the right side ran
    const jump = jumpStart(i);
    if (jump >= 0 && !direct.has(jump)) for (let k = stmtEnd(i); k < closing[i] && !word(k, 'case') && !word(k, 'default'); k++) dead[k] ??= i; // nothing comes here
    const block = is(i, '{') && (i === 0 || is(i - 1, ';') || is(i - 1, '{') || is(i - 1, '}'));
    if (direct.has(i) || doWhile.has(i) || !(block || (h && ['if', 'for', 'while', 'switch'].includes(kind)) || (kind === 'do' || kind === 'try') && T[i + 1])) return;
    const e = stmtEnd(i);
    if (e >= closing[i] || word(e, 'case') || word(e, 'default')) return; // nothing follows it in its block or clause
    if (kind === 'for' && word(h.open + 1, 'let') && T.slice(i, e).some((_, k) => is(i + k, '=>') || word(i + k, 'function') || (is(i + k, '{') && is(i + k - 1, ')') && isFunction(i + k)))) {
      span(e, closing[i], { pos: T[i].pos, of: at => flow(i).hi(at) }); // V8 makes a new `i` for each round here, and then it has no counter after the loop
      return;
    }
    const after = T[(kind === 'do' ? stmtEnd(i + 1) : e) - 1].endPos; // V8 counts the end of a do loop between its body and its `while`
    conts.set(i, after);
    span(e, closing[i], { pos: after });
  });
  const place = []; // the node that holds for each token
  for (let i = 0, open = []; i < T.length; i++) {
    while (open.length && open.at(-1).to <= i) open.pop();
    for (const [to, node] of spans[i]) open.push({ to, node: { ...node, up: open.at(-1)?.node } });
    place[i] = open.at(-1)?.node;
  }
  const flow = i => { const n = at => at.flow(T[i].pos, place[i]); return q(at => (at.node(T[i].pos, place[i])?.loose ? NaN : n(at)), () => 0, n); };

  T.forEach((_, i) => {
    const h = head(i), kind = kindOf(i);
    if (is(i, '?')) return ternary(i);
    if (T[i].t === 'p' && ASSIGNS[T[i].v] && startOf(i) < i) { // V8 does not count these
      const names = ASSIGNS[T[i].v] === 'nullish' ? ['null', 'not null'] : ['true', 'false'];
      for (const n of names) add(startOf(i), i, ASSIGNS[T[i].v], n, at => (flow(i).hi(at) > 0 ? null : 0));
    }
    if (!h) return;
    const { open, close, body } = h;
    if (kind === 'if' && T[body] && close > open + 1) {
      const n = flow(i), t = rawQ(body), e = stmtEnd(body), node = tree(open + 1, close);
      if (word(e, 'else') && T[e + 1]) { const f = rawQ(e + 1); return truth(node, sure(n, t, f), t, f); }
      const over = conts.has(i) && done(body, t), after = conts.get(i), rest = at => Math.max(0, n.hi(at) - t.hi(at));
      if (!over) return truth(node, q(n.est, t.lo, n.hi), t, minus(q(n.est, t.lo, n.hi), t));
      const f = q(at => Math.min(Math.max(0, at(after) - over.est(at)), rest(at)), undefined, rest); // the code after the if came here without the block
      truth(node, sure(n, t, f), t, f);
    } else if (doWhile.has(i) && close > open + 1) {
      const start = doWhile.get(i), entries = flow(start), rounds = rawQ(start + 1), node = tree(open + 1, close), more = again(start + 1);
      const t = minus(rounds, q(entries.est)), n = more ? q(more.est, t.est, more.hi) : q(UNKNOWN, t.est, rounds.est);
      const after = conts.get(start), f = q(at => at(after));
      if (after === undefined || breaks(start + 1)) return truth(node, n, t, minus(n, t));
      const t1 = q(t.est, t.lo, at => Math.max(t.est(at), n.hi(at) - at(after))); // more ends of the body than ends of the loop: something threw before the loop
      truth(node, sure(n, t1, f), t1, f);
    } else if (kind === 'while') loop(i, open + 1, close, body);
    else if (kind === 'for') {
      const semi = topLevel(open + 1, close).filter(k => is(k, ';'));
      if (semi.length === 2) loop(i, semi[0] + 1, semi[1], body);
    } else if (kind === 'switch' && is(body, '{')) clauses(body);
  });
  // the outermost operator first: its tree judges the ones in the brackets inside it, `(a || b) && c`
  const depthOf = [];
  let depth = 0;
  T.forEach((_, i) => { if (M[i] < i) depth--; depthOf[i] = depth; if (closeOf(i) > i) depth++; });
  const rest = T.keys().filter(i => T[i].t === 'p' && LOGICAL.has(T[i].v)).toArray().sort((a, b) => depthOf[a] - depthOf[b]);
  for (const i of rest) {
    if (used.has(i)) continue;
    const lo = startOf(i), hi = endOf(i);
    if (lo < i && hi > i + 1) value(tree(lo, hi), flow(lo));
  }
  const out = found.sort((a, b) => a.pos - b.pos).map(({ pos: _pos, ...c }) => c); // sort is stable: the two sides of one part keep their order
  return Object.defineProperty(out, 'staticsAt', { value: Object.assign(staticsAt, { names, size: src.length, members: offset => members.get(classAt(offset)) }) }); // for caseCounts; not enumerable, so the list compares as a plain one
}

const OWN = '<instance_members_initializer>', STATIC = '<static_initializer>';
/** partsOf(f, r): the parts of a range that count. The function for the static fields of a class covers its own fields too, and the other way round.
 * When the static ones never ran, the class was never made: then nothing in the range ran. */
function clipper(functions, staticsAt) {
  const listOf = f => (staticsAt && [OWN, STATIC].includes(f.functionName) ? staticsAt(f.ranges[0].startOffset) : undefined);
  const made = new Set(functions.filter(f => f.functionName === STATIC && f.ranges[0].count > 0).map(listOf));
  /** The text at the start of a function that the code around it runs: its first character (a statement can start there) or its computed name. */
  const notOwn = f => {
    const { startOffset: from, endOffset: to } = f.ranges[0];
    if ([OWN, STATIC].includes(f.functionName)) return staticsAt?.members(from) ?? [];
    return from === 0 && to >= staticsAt?.size ? [] : [[from, staticsAt?.names.get(from) ?? from + 1]];
  };
  const without = (parts, holes) => holes.reduce((list, [a, b]) => list.flatMap(([from, to]) => [[from, Math.min(to, a)], [Math.max(from, b), to]].filter(([x, y]) => x < y)), parts);
  const all = (f, r) => {
    const list = listOf(f);
    if (!list || !made.has(list)) return [[r.startOffset, r.endOffset]];
    const cut = list.map(([a, b]) => [Math.max(a, r.startOffset), Math.min(b, r.endOffset)]).filter(([a, b]) => a < b);
    return f.functionName === OWN ? [...cut, [r.endOffset]].map(([a], i) => [i ? cut[i - 1][1] : r.startOffset, a]) : cut;
  };
  return (f, r) => without(all(f, r), notOwn(f));
}

/** A report (the functions of one script in one process) as at(offset): the count of the smallest range that holds the offset, 0 when none does.
 * at.flow(offset, node): the count of the nearest place before the offset where V8 counts, in the same function; a node is {pos, of(at)?, up?}. */
function counter(functions, staticsAt) {
  const byStart = (a, b) => (b.r.endOffset - b.r.startOffset) - (a.r.endOffset - a.r.startOffset); // the same range twice: the inner function comes later in the report, and the last one counts
  const ranges = functions.flatMap(f => f.ranges.map(r => ({ f, r }))).sort(byStart), whole = functions.filter(f => f.ranges[0]).map(f => ({ f, r: f.ranges[0] })).sort(byStart);
  const partsOf = clipper(functions, staticsAt);
  const counts = new Int32Array(ranges.reduce((m, { r }) => Math.max(m, r.endOffset), 0)), inside = new Int32Array(counts.length).fill(-1);
  for (const { f, r } of ranges) for (const [a, b] of partsOf(f, r)) counts.fill(r.count, a, b);
  whole.forEach(({ f, r }, i) => { for (const [a, b] of partsOf(f, r)) inside.fill(i, a, b); });
  const at = offset => counts[offset] ?? 0, fn = offset => inside[offset] ?? -1;
  at.same = (a, b) => fn(a) === fn(b);
  at.node = (offset, node) => { let n = node; while (n && fn(n.pos) !== fn(offset)) n = n.up; return n; };
  at.flow = (offset, node) => {
    const n = at.node(offset, node);
    return n ? (n.of ? n.of(at) : at(n.pos)) : whole[fn(offset)]?.r.count ?? 0;
  };
  return at;
}

/** How often each case ran, summed over the reports (null: a report of other code); null: no report shows it and at least one cannot tell. */
export function caseCounts(cases, reports) {
  const ats = reports.map(r => r && counter(r, cases.staticsAt));
  return cases.map(c => {
    const each = ats.map(at => at && c.count(at)), sum = each.reduce((s, n) => s + Math.max(0, n ?? 0), 0);
    return sum === 0 && each.includes(null) ? null : sum;
  });
}

/** The reports of the given files (absolute paths) in a NODE_V8_COVERAGE folder: Map(file -> [functions]). A missing folder and a broken file count as nothing.
 * null in place of the functions: the process ran other code than the file holds (a tool translated it first), so its offsets say nothing. */
export function readReports(dir, files) {
  const out = new Map(files.map(f => [f, []]));
  const byUrl = new Map(files.flatMap(f => { let real = f; try { real = realpathSync(f); } catch { /* gone: no report either */ } return [[pathToFileURL(real).href, f], [real, f]]; })); // Node names a CommonJS file of TypeScript by its path
  const lengths = new Map(), lengthOf = f => { if (!lengths.has(f)) lengths.set(f, readFileSync(f, 'utf8').replace(/^\uFEFF/, '').length); return lengths.get(f); };
  /** Node itself keeps the offsets of TypeScript and adds one or two `sourceURL` lines at the end. */
  const sameCode = (f, s) => {
    const more = Math.max(0, ...s.functions.map(x => x.ranges[0]?.endOffset ?? 0)) - lengthOf(f), url = String(s.url), notes = [url, ...(url.startsWith('file:') ? [fileURLToPath(url.split(/[?#]/)[0])] : [])].map(u => u.length + '\n\n//# sourceURL='.length);
    return more === 0 || (/ts$/.test(f) && notes.some(a => more === a || notes.some(b => more === a + b)));
  };
  const names = [...new Set([...byUrl.keys()].map(u => basename(u)))];
  let list = [];
  try { list = readdirSync(dir).filter(n => n.endsWith('.json')).sort(); } catch { /* no folder: nothing ran */ }
  for (const n of list) {
    let doc;
    try {
      const text = readFileSync(join(dir, n), 'utf8');
      if (!names.some(b => text.includes(b))) continue; // most processes never loaded these files: do not parse their reports
      doc = JSON.parse(text);
    } catch { continue; }
    for (const s of doc?.result ?? []) {
      const file = byUrl.get(s.url) ?? byUrl.get(String(s.url).split(/[?#]/)[0]);
      if (file) out.get(file).push(sameCode(file, s) ? s.functions : null);
    }
  }
  return out;
}

const SAY = {
  true: c => `"${c.text}" was never true`, false: c => `"${c.text}" was never false`, null: c => `"${c.text}" was never null`, 'not null': c => `"${c.text}" was never not null`,
  'some rounds': c => `the loop on "${c.text}" never had a round`, 'no round': c => `the loop on "${c.text}" was never skipped`, ran: c => `"${c.text}" never ran`,
};

/** counts: caseCounts of cases; tags: [{line, check, id}] that hold for a line; allow: the valid ids. -> {findings, notes} */
export function conditionFindings({ file, cases, counts, allow, tags = [] }) {
  const valid = new Set(allow), findings = [], notes = [];
  cases.forEach((c, i) => {
    if (counts[i] === null) notes.push(`${file}:${c.line} "${c.text}" ${c.case}: cannot be told from the run counts`);
    if (counts[i] !== 0 || tags.some(t => t.line === c.line && t.check === 'Condition' && valid.has(t.id))) return;
    findings.push({ check: 'Condition', file, line: c.line, message: SAY[c.case](c), fix: FIX });
  });
  return { findings, notes };
}
