// The condition check of the test-quality guard (ADR 0052): each condition on a changed line must run as true and as false. The branch records of lcov miss this:
// Node writes none for the path that skips an `if`, so an `if` that was only ever true counts as 100%. This file works both sides out of the run counts that Node
// writes (NODE_V8_COVERAGE): how often the condition was reached minus how often its block ran.
// conditionsOf(source, lines) finds the cases, caseCounts(cases, reports) says how often each ran, conditionFindings(...) makes the findings. Only readReports does I/O.
import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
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
const LEAVES = new Set(['break', 'return', 'throw']);

/** The conditions of a source text on `lines` (a Set, or null for all) as [{line, text, case, kind, count(at)}]; at(offset) says how often the code there ran. Never throws. */
export function conditionsOf(source, lines, lang = 'js') {
  if (family(lang) !== 'js') return [];
  const src = String(source ?? ''), { tokens: T, match: M } = tokenize(src, lang);
  const found = [], used = new Set(); // used: the logical operators that a condition around them judged already
  const is = (i, v) => T[i]?.t === 'p' && T[i].v === v;
  const word = (i, v) => T[i]?.t === 'id' && T[i].v === v && !is(i - 1, '.') && !is(i - 1, '?.');
  const closeOf = i => (M[i] > i ? M[i] : -1);
  const next = i => Math.max(i, closeOf(i)) + 1;
  const count = i => at => at(T[i].pos);

  // ---- a quantity is {of(at), soft}: soft marks a lower bound (a loop that can be left early), so 0 or less then means "cannot be told"
  const q = (of, soft = false) => ({ of, soft });
  const minus = (a, b) => q(at => a.of(at) - b.of(at), a.soft || b.soft);
  const add = (lo, hi, kind, name, count) => {
    const from = T[lo].line, to = T[hi - 1].line;
    if (lines && !Array.from({ length: to - from + 1 }, (_, k) => from + k).some(l => lines.has(l))) return;
    const text = src.slice(T[lo].pos, T[hi - 1].endPos).replace(/\s+/g, ' ');
    found.push({ line: from, text: text.length > TEXT_MAX ? `${text.slice(0, TEXT_MAX)}...` : text, case: name, kind, count, pos: T[lo].pos });
  };
  const told = x => at => { const n = x.of(at); return x.soft && n <= 0 ? null : n; };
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
    const at = top.findLast(i => is(i, '||') || is(i, '??')) ?? top.findLast(i => is(i, '&&'));
    if (at !== undefined && at > lo && at < hi - 1) { used.add(at); return { lo, hi, op: T[at].v, left: tree(lo, at), right: tree(at + 1, hi), rightAt: at + 1 }; }
    if (is(lo, '!') && hi - lo > 1) return { lo, hi, op: '!', child: tree(lo + 1, hi) };
    return { lo, hi };
  }
  /** Both sides of every part of a node that was reached n times and true t times. */
  function truth(node, n, t) {
    if (node.op === '!') return truth(node.child, n, minus(n, t));
    if (node.op === '&&' || node.op === '||') {
      const right = q(count(node.rightAt)), leftTrue = node.op === '&&' ? right : minus(n, right);
      truth(node.left, n, leftTrue);
      return truth(node.right, right, node.op === '&&' ? t : minus(t, leftTrue));
    }
    if (node.op) value(node, n);
    if (!literal(node.lo, node.hi)) pair(node.lo, node.hi, 'truth', ['true', 'false'], t, minus(n, t));
  }
  /** The parts of a node whose own result nobody reads as true or false here: only a left side decides something. */
  function value(node, n) {
    if (node.op === '!') return value(node.child, n);
    if (!node.op) return;
    const right = q(count(node.rightAt)), skipped = minus(n, right);
    if (node.op === '??') { value(node.left, n); if (!literal(node.left.lo, node.left.hi)) pair(node.left.lo, node.left.hi, 'nullish', ['null', 'not null'], right, skipped); } else truth(node.left, n, node.op === '&&' ? right : skipped);
    value(node.right, right);
  }

  // ---- where the expression around an operator starts and ends
  const endsValue = i => (T[i].t === 'p' ? CLOSERS.has(T[i].v) : T[i].t !== 'id' || !JOIN_WORDS.has(T[i].v));
  const startsValue = i => (T[i].t === 'id' ? !JOIN_WORDS.has(T[i].v) || ['typeof', 'void', 'delete', 'await', 'new'].includes(T[i].v) : ['num', 'str', 're', 'jsx'].includes(T[i].t) || is(i, '!') || is(i, '~'));
  const newStatement = (a, b) => endsValue(a) && (startsValue(b) || (is(a, '}') && (is(b, '(') || is(b, '[')))); // two values side by side: no operator joins them
  const stops = i => (T[i].t === 'p' ? STOP.has(T[i].v) : T[i].t === 'tplm' || (T[i].t === 'id' && STOP_WORDS.has(T[i].v) && !is(i - 1, '.')));
  function startOf(k) {
    let lo = k;
    for (let i = k - 1; i >= 0; i--) {
      if (closeOf(i) > i || stops(i) || (lo < k && newStatement(i, lo))) break;
      if (M[i] < i) { if (is(i, '}') && lo === k) { lo = M[i]; break; } i = M[i]; }
      lo = i;
    }
    return lo;
  }
  function endOf(k) {
    let i = k + 1, last = k;
    while (i < T.length && !(M[i] < i) && !stops(i) && !(last > k && newStatement(last, i))) { last = Math.max(i, closeOf(i)); i = last + 1; }
    return last + 1;
  }

  // ---- statements
  const bodyLeaves = lo => { for (let i = lo; i < (closeOf(lo) > lo ? closeOf(lo) : endOf(lo - 1)); i++) if (T[i].t === 'id' && LEAVES.has(T[i].v)) return true; return false; };
  function loop(start, lo, hi, body) {
    if (lo >= hi || !T[body] || literal(lo, hi)) return;
    const entries = q(count(start)), rounds = q(count(body));
    add(lo, hi, 'loop', 'some rounds', rounds.of);
    add(lo, hi, 'loop', 'no round', at => { const e = entries.of(at), r = rounds.of(at); return r < e ? e - r : e > 0 ? null : 0; });
    value(tree(lo, hi), bodyLeaves(body) ? q(entries.of, true) : q(at => entries.of(at) + rounds.of(at)));
  }
  function ternary(k) {
    if (is(k + 1, ':') || !T[k + 1]) return; // x?: string
    if (/ts/.test(lang) && T[k].pos === T[k - 1]?.endPos && is(k + 1, '(')) return; // method?(): string
    let depth = 0, colon = k + 1;
    for (; colon < T.length && !(M[colon] < colon) && !is(colon, ';'); colon = next(colon)) {
      if (is(colon, '?') && !is(colon + 1, ':')) depth++;
      else if (is(colon, ':') && depth-- === 0) break;
    }
    const lo = startOf(k);
    if (!is(colon, ':') || !T[colon + 1] || lo === k) return;
    if (topLevel(lo, k).some(i => word(i, 'extends'))) return; // a conditional type
    truth(tree(lo, k), q(count(lo)), q(count(k + 1)));
  }
  function clauses(open) {
    const list = [];
    for (let i = open + 1; i < closeOf(open); i = next(i)) if (word(i, 'case') || word(i, 'default')) list.push(i);
    const ends = list.map(i => {
      let depth = 0, j = i + 1;
      for (; j < closeOf(open); j = next(j)) { if (is(j, '?')) depth++; else if (is(j, ':') && depth-- === 0) break; }
      return j;
    });
    list.forEach((at0, k) => {
      let last = k;
      while (last < list.length - 1 && ends[last] + 1 === list[last + 1]) last++; // empty clauses fall into the next one
      add(at0, ends[k], 'switch', 'ran', at => { let n = 0; for (let j = k; j <= last; j++) n += count(list[j])(at); return n; });
    });
  }

  const doWhile = new Map(); // the index of its `while` -> [the index of `do`, the index of its body]
  T.forEach((_, i) => {
    if (!word(i, 'do') || !T[i + 1] || is(i + 1, ':')) return;
    let j = next(i + 1);
    if (!is(i + 1, '{')) while (j < T.length && !word(j, 'while')) j = next(j);
    if (word(j, 'while')) doWhile.set(j, i);
  });
  T.forEach((_, i) => {
    const open = word(i, 'for') && word(i + 1, 'await') ? i + 2 : i + 1, close = is(open, '(') ? closeOf(open) : -1;
    if (close < 0) { if (is(i, '?')) ternary(i); return; }
    if (word(i, 'if') && T[close + 1] && close > open + 1) truth(tree(open + 1, close), q(count(i)), q(count(close + 1)));
    else if (doWhile.has(i) && close > open + 1) {
      const start = doWhile.get(i), entries = q(count(start)), rounds = q(count(start + 1)), node = tree(open + 1, close);
      if (!literal(open + 1, close)) pair(open + 1, close, 'truth', ['true', 'false'], minus(rounds, entries), entries);
      value(node, rounds);
    } else if (word(i, 'while')) loop(i, open + 1, close, close + 1);
    else if (word(i, 'for')) {
      const semi = topLevel(open + 1, close).filter(k => is(k, ';'));
      if (semi.length === 2) loop(i, semi[0] + 1, semi[1], close + 1);
    } else if (word(i, 'switch') && is(close + 1, '{')) clauses(close + 1);
    if (is(i, '?')) ternary(i);
  });
  // the outermost operator first: its tree judges the ones in the brackets inside it, `(a || b) && c`
  const depthOf = [];
  let depth = 0;
  T.forEach((_, i) => { if (M[i] < i) depth--; depthOf[i] = depth; if (closeOf(i) > i) depth++; });
  const rest = T.keys().filter(i => T[i].t === 'p' && LOGICAL.has(T[i].v)).toArray().sort((a, b) => depthOf[a] - depthOf[b]);
  for (const i of rest) {
    if (used.has(i)) continue;
    const lo = startOf(i), hi = endOf(i);
    if (lo < i && hi > i + 1) value(tree(lo, hi), q(count(lo)));
  }
  return found.sort((a, b) => a.pos - b.pos).map(({ pos: _pos, ...c }) => c); // sort is stable: the two sides of one part keep their order
}

/** A report (the functions of one script in one process) as at(offset): the count of the smallest range that holds the offset, 0 when none does. */
function counter(functions) {
  const ranges = functions.flatMap(f => f.ranges).sort((a, b) => (b.endOffset - b.startOffset) - (a.endOffset - a.startOffset));
  const counts = new Int32Array(ranges.length ? Math.max(...ranges.map(r => r.endOffset)) : 0);
  for (const r of ranges) counts.fill(r.count, r.startOffset, r.endOffset);
  return offset => counts[offset] ?? 0;
}

/** How often each case ran, summed over the reports; null: no report shows it and at least one cannot tell. */
export function caseCounts(cases, reports) {
  const ats = reports.map(counter);
  return cases.map(c => {
    const each = ats.map(c.count), sum = each.reduce((s, n) => s + Math.max(0, n ?? 0), 0);
    return sum === 0 && each.includes(null) ? null : sum;
  });
}

/** The reports of the given files (absolute paths) in a NODE_V8_COVERAGE folder: Map(file -> [functions]). A missing folder and a broken file count as nothing. */
export function readReports(dir, files) {
  const out = new Map(files.map(f => [f, []]));
  const byUrl = new Map(files.map(f => { let real = f; try { real = realpathSync(f); } catch { /* gone: no report either */ } return [pathToFileURL(real).href, f]; }));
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
    for (const s of doc?.result ?? []) out.get(byUrl.get(String(s.url).split(/[?#]/)[0]))?.push(s.functions);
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
