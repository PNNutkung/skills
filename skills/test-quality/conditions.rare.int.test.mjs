// Integration tests for conditions.mjs (ADR 0054 DoD RareShapes and NotTold, issue #193): shapes of code where V8 starts a function before the place that runs, where it
// has no counter, or where a regular expression follows a }. Each row runs for real. The numbers are what the program does, worked out by hand; v(n, x) writes down
// what it gave, so a wrong number in a row is red too.
//   node --test skills/test-quality/conditions.rare.int.test.mjs
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { caseCounts, conditionFindings, conditionsOf, readReports } from './conditions.mjs';

const LOOP_RUNS = ['t(() => f(2, 0));', 't(() => f(0, 1));']; // i++ < a: 2 times true, 3 times false; b-- > 0: 1 and 2 times; 3 rounds
const loopCases = (...head) => [...head, '1 truth v(1, i++ < a) true = 2', '1 truth v(1, i++ < a) false = 3', '1 truth v(2, b-- > 0) true = 1', '1 truth v(2, b-- > 0) false = 2'];
const ROUNDS = ['1 loop v(1, i++ < a) || v(2, b-- > 0) some rounds = 3', '1 loop v(1, i++ < a) || v(2, b-- > 0) no round = open'];
const both = (line, text, yes, no) => [`${line} truth ${text} true = ${yes}`, `${line} truth ${text} false = ${no}`];
/** A class whose field `r` ends with the line, and then a member with a name in brackets: the code around the class reads the name, once as true and once as false. */
const afterField = (lang, field, member = 'static [v(1, a) && k]() { }') => [lang, [`function f(a${lang === 'mts' ? ': any' : ''}, k${lang === 'mts' ? ': any' : ''}) { const x = { delete: 1 }; let i = 0; return class {`, `    ${field}`, `    ${member}`, '    s = 2', '  };', '}',
  "t(() => { const C = f(1, 'm'); new C(); new C(); new C(); });", "t(() => f(0, 'm'));"], both(3, 'v(1, a)', 1, 1)];
const notCounted = (line, text, kind = 'truth') => (kind === 'nullish' ? ['null', 'not null'] : ['true', 'false']).map(side => `${line} ${kind} ${text} ${side} = open`);

// [language, source lines, the cases as "line kind text case = count"]; open: the run counts cannot tell it
const SHAPES = {
  'loop bodies': [
    ['mjs', ['function f(a, b) { let i = 0; while (v(1, i++ < a) || v(2, b-- > 0)) { function g() {} } }', ...LOOP_RUNS], loopCases(...ROUNDS)],
    ['mjs', ['function f(a, b) { let i = 0; while (v(1, i++ < a) || v(2, b-- > 0)) { { function g() {} } } }', ...LOOP_RUNS], loopCases(...ROUNDS)],
    ['mjs', ['function f(a, b) { let i = 0; while (v(1, i++ < a) || v(2, b-- > 0)) { async function g() {} } }', ...LOOP_RUNS], loopCases(...ROUNDS)],
    ['mjs', ['function f(a, b) { let i = 0; while (v(1, i++ < a) || v(2, b-- > 0)) { class G {} } }', ...LOOP_RUNS], loopCases(...ROUNDS)],
    ['mjs', ['function f(a, b) { for (let i = 0; v(1, i++ < a) || v(2, b-- > 0);) { function g() {} } }', ...LOOP_RUNS], loopCases(...ROUNDS)],
    ['mjs', ['function f(a, b) { let i = 0; do { function g() {} } while (v(1, i++ < a) || v(2, b-- > 0)); }', ...LOOP_RUNS], loopCases()],
    ['mjs', ['function f(a, b) { let i = 0; while (v(1, i++ < a) || v(2, b-- > 0)) { function g() {} } return i; }', 't(() => f(2, 0));'],
      [ROUNDS[0].replace('= 3', '= 2'), ROUNDS[1], ...both(1, 'v(1, i++ < a)', 2, 1), ...both(1, 'v(2, b-- > 0)', 0, 1)]],
  ],
  jumps: [
    ['mjs', ['function f(a, b) { if (v(1, a)) { return 1; if (v(2, b)) { b++; } } return v(3, b) && 1; }', 't(() => f(1, 1));', 't(() => f(0, 1));', 't(() => f(0, 0));'],
      [...both(1, 'v(1, a)', 1, 2), ...both(1, 'v(2, b)', 0, 0), ...both(1, 'v(3, b)', 1, 1)]],
    ['mjs', ['function f(a, b) { if (v(1, a)) { return 1; if (v(2, b)) { b++; } } return v(3, b) && 1; }', 't(() => f(1, 1));', 't(() => f(0, 1));'],
      [...both(1, 'v(1, a)', 1, 1), ...both(1, 'v(2, b)', 0, 0), ...both(1, 'v(3, b)', 1, 0)]],
    ['mjs', ['function f(a, b) { for (const q of [1]) { if (v(1, a)) { continue; v(2, b) && 1; } break; v(3, b) && 1; } }', 't(() => f(1, 1));', 't(() => f(0, 0));'],
      [...both(1, 'v(1, a)', 1, 1), ...both(1, 'v(2, b)', 0, 0), ...both(1, 'v(3, b)', 0, 0)]],
    ['mjs', ['function f(a) { try { throw 1; v(1, a) && 1; } catch { v(2, a) && 1; } }', 't(() => f(1));'],
      [...both(1, 'v(1, a)', 0, 0), ...both(1, 'v(2, a)', 1, 0)]],
    ['mjs', ['function f(a, b) { switch (a) { case 1: break; v(1, b) && 1; case 2: v(2, b) && 1; } }', 't(() => f(1, 1));', 't(() => f(2, 1));', 't(() => f(2, 0));'],
      ['1 switch case 1 ran = 1', ...both(1, 'v(1, b)', 0, 0), '1 switch case 2 ran = 2', ...both(1, 'v(2, b)', 1, 1)]],
    ['mjs', ['function f(a) { return g(a); function g(q) { return v(1, q) && 1; } }', 't(() => f(1));', 't(() => f(0));'], both(1, 'v(1, q)', 1, 1)], // the function below the return runs
    ['mjs', ['function f(a) { if (v(1, a)) { ; return 1; } return v(2, a) || 2; }', 't(() => f(1));', 't(() => f(0));'], [...both(1, 'v(1, a)', 1, 1), ...both(1, 'v(2, a)', 0, 1)]],
  ],
  'names of members': [
    ['mjs', ['class L {', '  next() { return 1; }', '  return(q) { return q; }', '  limit = v(1, globalThis.LIMIT) || 10;', '}', 't(() => { globalThis.LIMIT = 0; new L(); globalThis.LIMIT = 5; new L(); });'], both(4, 'v(1, globalThis.LIMIT)', 1, 1)],
    ['mjs', ['class K { return = 1; break; continue; throw = 2; z = v(1, 1) && 3; static break = 1; static y = v(2, 0) && 3; }', 't(() => new K());'], [...both(1, 'v(1, 1)', 1, 0), ...both(1, 'v(2, 0)', 0, 1)]],
    ['mjs', ['class M extends (class { }) { throw; z = v(1, 1) && 2; }', 'class N extends class { break = 1; } { continue; z = v(2, 1) && 2; }', 't(() => { new M(); new N(); });'], [...both(1, 'v(1, 1)', 1, 0), ...both(2, 'v(2, 1)', 1, 0)]],
    ['mts', ['class P<T extends { a: 1 }> extends Array<{ b: T }> implements Iterable<{ b: T }> { break = 1; z = v(1, 1) && 3; }', 't(() => new P());'], both(1, 'v(1, 1)', 1, 0)],
    ['mjs', ['class E extends class extends Object { throw = 1; } { return = 1; z = v(1, 1) && 2; }', 't(() => new E());'], both(1, 'v(1, 1)', 1, 0)],
    ['mjs', ['function f(a) { class Q { return = 1; } return 1; v(1, a) && 1; }', 't(() => f(1));'], both(1, 'v(1, a)', 0, 0)],
  ],
  labels: [
    ['mjs', ['function f(b) { a: break a; v(1, b) && 1; }', 't(() => f(1));', 't(() => f(0));'], both(1, 'v(1, b)', 1, 1)],
    ['mjs', ['function f(b) { a: c: break a; v(1, b) && 1; }', 't(() => f(1));', 't(() => f(0));'], both(1, 'v(1, b)', 1, 1)],
    ['mjs', ['function f(x, b) { if (v(1, x)) a: return 1; v(2, b) && 1; }', 't(() => f(1, 1));', 't(() => f(0, 1));', 't(() => f(0, 0));'], [...both(1, 'v(1, x)', 1, 2), ...both(1, 'v(2, b)', 1, 1)]],
    ['mjs', ['function f(b) { for (const q of [1]) { a: break; v(1, b) && q; } v(2, b) && 1; }', 't(() => f(1));', 't(() => f(0));'], [...both(1, 'v(1, b)', 0, 0), ...both(1, 'v(2, b)', 1, 1)]],
    ['mjs', ['function f(b) { a: return 1; v(1, b) && 1; }', 't(() => f(1));'], both(1, 'v(1, b)', 0, 0)],
    ['mjs', ['function f(a, q, b) { switch (a) { case q: break; v(1, b) && 1; default: break; v(2, b) && 1; } }', 't(() => f(1, 1, 1));', 't(() => f(2, 1, 1));'],
      ['1 switch case q ran = 1', ...both(1, 'v(1, b)', 0, 0), '1 switch default ran = 1', ...both(1, 'v(2, b)', 0, 0)]],
    ['mjs', ['function f(a, x, b) { x: switch (a) { case x: break x; v(1, b) && 1; } }', 't(() => f(1, 1, 1));'], ['1 switch case x ran = 1', ...both(1, 'v(1, b)', 0, 0)]], // the case and the label have one name
  ],
  'jumps that end at the line': [
    ['mjs', ['function f(a) {', '  return', '  (v(1, a) && 1);', '}', 't(() => f(1));', 't(() => f(0));'], both(3, 'v(1, a)', 0, 0)],
    ['mjs', ['function f(a) {', '  for (const q of [1]) {', '    continue', '    [v(1, a) && q];', '  }', '}', 't(() => f(1));'], both(4, 'v(1, a)', 0, 0)],
  ],
  'computed names': [
    ['mjs', ['function f(a, k) {', '  return class { [v(1, a) && k]() { } };', '}', "t(() => f(1, 'm'));", "t(() => f(0, 'm'));"], both(2, 'v(1, a)', 1, 1)],
    ['mjs', ['function f(a, k) { return { [v(1, a) && k]() { }, get [v(2, a) || k]() { return 1; }, async *[v(3, a) && k]() { }, [v(4, a) && k]: 1 }; }', "t(() => f(1, 'm'));", "t(() => f(0, 'm'));"],
      [...both(1, 'v(1, a)', 1, 1), ...both(1, 'v(2, a)', 1, 1), ...both(1, 'v(3, a)', 1, 1), ...both(1, 'v(4, a)', 1, 1)]],
    ['mjs', ['function f(a, k) { return class { static async *[v(1, a) && k]() { } static [v(2, a) || k] = v(3, a) && 1; [v(4, a) && k] = v(5, a) && 1; } }', "t(() => f(1, 'm'));", "t(() => f(0, 'm'));"],
      [...both(1, 'v(1, a)', 1, 1), ...both(1, 'v(2, a)', 1, 1), ...both(1, 'v(3, a)', 1, 1), ...both(1, 'v(4, a)', 1, 1), ...both(1, 'v(5, a)', 0, 0)]], // nobody made an object
    ['mjs', ['function f(a, k) { return class { [v(1, a) && k]() { return v(2, a) ? 1 : 2; } }; }', "t(() => new (f(1, 'm'))().m());", "t(() => f(0, 'm'));"], [...both(1, 'v(1, a)', 1, 1), ...both(1, 'v(2, a)', 1, 0)]],
    ['mts', ['function f(a: any, k: any) {', '  return class { r = 3; static [v(1, a) && k](q: any) { } s = 2; static q = 1; };', '}', "t(() => { const C = f(1, 'm'); new C(); new C(); new C(); });", "t(() => f(0, 'm'));"], both(2, 'v(1, a)', 1, 1)],
    ['mjs', ['function f(a, k) {', '  return class {', '    r = 1', '    get [v(1, a) && k]() { return 1; }', '    s = 2', '  };', '}', "t(() => { const C = f(1, 'm'); new C(); new C(); new C(); });", "t(() => f(0, 'm'));"], both(4, 'v(1, a)', 1, 1)], // the line ends the field
    ['mjs', ['function f(a, k) { return class { z = k[v(1, a) || 0]; }; }', "t(() => f(1, 'm'));"], both(1, 'v(1, a)', 0, 0)], // not a name: a field reads it, and nobody made an object
    ['mjs', ['function f(a, get) { return class { z = 2 * get[v(1, a) || 0]; }; }', 't(() => { const C = f(0, [1]); new C(); new C(); });'], both(1, 'v(1, a)', 0, 2)], // the word get is a variable here
    ['mts', ['function f(a: any, k: any) { return class { r = 1; public static [v(1, a) && k]() { } s = 2; }; }', "t(() => { const C = f(1, 'm'); new C(); new C(); new C(); });", "t(() => f(0, 'm'));"], both(1, 'v(1, a)', 1, 1)],
  ],
  'fields that end with the line': [
    ...['r = i++', 'r = i--', 'r = x.delete', 'in', 'r'].map(field => afterField('mjs', field)),
    ...['r: Array<number>', 'r: Map<string, Array<number>>', 'r: void', 'r?', 'r = i as unknown as Set<number>', 'foo?(): void', 'r = x!'].map(field => afterField('mts', field)),
    ...['public [v(1, a) && k]() { }', 'private *[v(1, a) && k]() { }', 'readonly [v(1, a) && k] = 1', 'protected static async *[v(1, a) && k]() { }'].map(member => afterField('mts', 'r = 1', member)),
    ['mjs', ['function f(a, get) { return class { y = typeof get[v(1, a) || 0]; z = -get[v(2, a) || 0]; }; }', 't(() => { const C = f(0, [1]); new C(); new C(); });'], [...both(1, 'v(1, a)', 0, 2), ...both(1, 'v(2, a)', 0, 2)]],
    ['mjs', ['function f(a, get) {', '  return class { z = 2 *', '    get[v(1, a) || 0]; };', '}', 't(() => { const C = f(0, [1]); new C(); new C(); });'], both(3, 'v(1, a)', 0, 2)],
  ],
  'arrow functions': [
    ['mjs', ['function f(a, b) {', '  if (v(1, b)) q => 1, v(2, a) && 1;', '}', 't(() => f(1, 1));', 't(() => f(0, 1));'], [...both(2, 'v(1, b)', 2, 0), ...both(2, 'v(2, a)', 1, 1)]],
    ['mjs', ['function f(a, b) { if (v(1, a)) q => 1; else q => v(2, b) ? 1 : 2; }', 't(() => f(1, 1));', 't(() => f(0, 1));'], [...both(1, 'v(1, a)', 1, 1), ...both(1, 'v(2, b)', 0, 0)]],
    ['mjs', ['function f(a, b) { if (v(1, a)) async q => 1, v(2, b) && 1; }', 't(() => f(1, 1));', 't(() => f(1, 0));', 't(() => f(0, 1));'], [...both(1, 'v(1, a)', 2, 1), ...both(1, 'v(2, b)', 1, 1)]],
    ['mjs', ['function f(a, b) { while (v(1, a-- > 0) && v(2, b)) q => 1; }', 't(() => f(2, 1));', 't(() => f(1, 0));'],
      ['1 loop v(1, a-- > 0) && v(2, b) some rounds = 2', '1 loop v(1, a-- > 0) && v(2, b) no round = open', ...both(1, 'v(1, a-- > 0)', 3, 1), ...both(1, 'v(2, b)', 2, 1)]],
  ],
  'regular expressions': [
    ['mjs', ['function f(a) {', '  if (v(1, a)) { a++; }', '  /x||y/.test(a);', '  function g() { }', '  /c&&d?e:f/.test(a);', '}', 't(() => f(1));', 't(() => f(0));'], both(2, 'v(1, a)', 1, 1)],
    ['mjs', ['export default function () { }', "/x||y/.test('x');", 'v(1, 1) && 1;'], both(3, 'v(1, 1)', 1, 0)],
    ['mjs', ['function f(a) {', '  if (a) { a++; }', '  /x||!||y/.test(a);', '}', 't(() => f(1));'], both(2, 'a', 1, 0)],
    ['mjs', ['function f(a) {', '  switch (a) {', '    case 1: { a++; }', "    / case /.test('x');", '  }', '}', 't(() => f(1));'], ['3 switch case 1 ran = 1']],
    ['mjs', ['function f(a) {', '  if (a) {', '    return 1;', '    function g() { }', "    /a&&??=b/.test('');", '  }', '  return 2;', '}', 't(() => f(1));', 't(() => f(0));'], both(2, 'a', 1, 1)],
    ['mjs', ['function f(a) {', '  switch (a) {', '    case 1:', '      break;', '      { }', "      /case a??=:b/.test('');", '  }', '}', 't(() => f(1));'], ['3 switch case 1 ran = 1']],
    ['mjs', ['function f(a) {', '  if (a) {', '    return 1;', '    function g() { }', "    /;for(let=>)try||&&x/.test('');", '  }', '  return 2;', '}', 't(() => f(1));', 't(() => f(0));'], both(2, 'a', 1, 1)],
    ['mjs', ['function f(a) {', '  if (a) {', '    return 1;', '    function g() { }', "    /;for(let=>)try||||x/.test('');", '  }', '  return 2;', '}', 't(() => f(1));', 't(() => f(0));'], both(2, 'a', 1, 1)],
    ['mjs', ['function f(a) {', '  if (a) {', '    return 1;', '    function g() { }', "    /;||{}&&b/.test('');", '  }', '  return 2;', '}', 't(() => f(1));', 't(() => f(0));'], both(2, 'a', 1, 1)],
    ['mjs', ['function f(a) {', '  return 1;', '  function g() { }', '  /a?.??=/*2;', '}', 't(() => f(1));'], []],
    ['mjs', ['function f(a) {', '  let i = 0;', '  while (v(1, i++ < 3) && v(2, a)) {', '    { }', "    /;do try for(continue;;)y/.test('');", '    i++;', '  }', '}', 't(() => f(1));', 't(() => f(0));'],
      ['3 loop v(1, i++ < 3) && v(2, a) some rounds = 2', '3 loop v(1, i++ < 3) && v(2, a) no round = open', ...both(3, 'v(1, i++ < 3)', 3, 1), ...both(3, 'v(2, a)', 2, 1)]],
    ['cjs', ['static', '{ }', "/'/; var static; class K {", 'static a;', 'b = v(1, 0) || v(2, 1);', '}'], both(5, 'v(1, 0)', 0, 0)],
  ],
  divisions: [
    ['mjs', ['function f(a) {', '  const r = { n: 4 } / 2 || v(1, a) && 3;', '  const s = function () { } / 2 || v(2, a) && 3;', '  return `${a}` / 2 || v(3, a) && 1;', '}', 't(() => f(1));', 't(() => f(0));'],
      [...both(2, '{ n: 4 } / 2', 0, 2), ...both(2, 'v(1, a)', 1, 1), ...both(3, 'function () { } / 2', 0, 2), ...both(3, 'v(2, a)', 1, 1), ...both(4, '`${a}` / 2', 1, 1), ...both(4, 'v(3, a)', 0, 1)]],
  ],
  'logical assignments': [
    ['mjs', ['function f(x, a, b) { x ??= v(1, a) && b; }', 't(() => f(1, 1, 1));', 't(() => f(1, 0, 1));'], [...notCounted(1, 'x', 'nullish'), '1 truth v(1, a) true = 0', '1 truth v(1, a) false = open']],
    ['mjs', ['function f(x, a, b) { x ||= v(1, a) || b; }', 't(() => f(1, 1, 1));'], [...notCounted(1, 'x'), '1 truth v(1, a) true = open', '1 truth v(1, a) false = 0']],
    ['mjs', ['function f(x, a, b) { x &&= v(1, a) ?? b; }', 't(() => f(0, null, 1));'], [...notCounted(1, 'x'), '1 nullish v(1, a) null = 0', '1 nullish v(1, a) not null = open']],
  ],
  'logical assignments with a second part': [
    ['mjs', ['function f(x, a, b) { let y; x ??= y = v(1, a) && b; return y; }', 't(() => f(1, 1, 1));', 't(() => f(1, 1, 1));'], [...notCounted(1, 'x', 'nullish'), '1 truth v(1, a) true = 0', '1 truth v(1, a) false = open']],
    ['mjs', ['function f(c, a, b) { let y; c.k ??= y += v(1, a) && b; return y; }', "t(() => { const c = {}; f(c, 1, 1); f(c, 1, 1); f(c, 1, 1); });"], [...notCounted(1, 'c.k', 'nullish'), '1 truth v(1, a) true = 1', '1 truth v(1, a) false = open']],
    ['mjs', ['function* f(x, a, b) { x &&= yield v(1, a) && b; }', 't(() => f(0, 1, 1).next());'], [...notCounted(1, 'x'), '1 truth v(1, a) true = 0', '1 truth v(1, a) false = open']],
    ['mjs', ['function f(x, c, a, b) { let y; x ??= c ? 1 : y = v(1, a) && b; return y; }', 't(() => f(1, 0, 1, 1));'], [...notCounted(1, 'x', 'nullish'), ...both(1, 'c', 0, 0), ...both(1, 'v(1, a)', 0, 0)]],
    ['mjs', ['function f(c, a, b) { let y; c ? 1 : y = v(1, a) && b; return y; }', 't(() => f(1, 1, 1));', 't(() => f(1, 0, 1));'], [...both(1, 'c', 2, 0), ...both(1, 'v(1, a)', 0, 0)]],
    ['mjs', ['let y;', 'function f(a, x = y = v(1, a) && 2) { return x; }', 't(() => f(1, 1));'], ['2 truth v(1, a) true = 0', '2 truth v(1, a) false = open']],
    ['mjs', ['function* f(x, a) {', '  x ??= 1', '  yield v(1, a) && 1;', '}', 't(() => f(1, 1).next());', 't(() => f(1, 0).next());'], [...notCounted(2, 'x', 'nullish'), ...both(3, 'v(1, a)', 1, 1)]],
  ],
  'logical assignments with a counter': [
    ['mjs', ['function f(x, a, b) { x ??= v(1, a) && b; }', 't(() => f(null, 1, 1));', 't(() => f(null, 0, 1));'], [...notCounted(1, 'x', 'nullish'), '1 truth v(1, a) true = 1', '1 truth v(1, a) false = open']],
    ['mjs', ['function f(x, a, b) { x ??= v(1, a) && b; }', 't(() => f(null, 1, 1));'], [...notCounted(1, 'x', 'nullish'), ...both(1, 'v(1, a)', 1, 0)]], // one call, and it was true
    ['mjs', ['function f(x, a) { x ||= v(1, a) ? 1 : 2; }', 't(() => f(0, 1));', 't(() => f(0, 0));', 't(() => f(1, 0));'], [...notCounted(1, 'x'), ...both(1, 'v(1, a)', 1, 1)]],
    ['mjs', ['function f(x, a) { x ||= v(1, a) ? 1 : 2; }', 't(() => f(0, 1));', 't(() => f(1, 0));'], [...notCounted(1, 'x'), ...both(1, 'v(1, a)', 1, 0)]],
    ['mjs', ['function f(x, a) { x ??= [1].map(q => v(1, a) && q); }', 't(() => f(null, 1));', 't(() => f(null, 0));'], [...notCounted(1, 'x', 'nullish'), ...both(1, 'v(1, a)', 1, 1)]],
    ['mjs', ['function f(x, a) { x ??= 1; v(1, a) && 1; }', 't(() => f(1, 1));', 't(() => f(1, 0));'], [...notCounted(1, 'x', 'nullish'), ...both(1, 'v(1, a)', 1, 1)]],
    ['mjs', ['function f(x, a, b) { x ??= v(1, a) && b; }'], ['1 nullish x null = 0', '1 nullish x not null = 0', ...both(1, 'v(1, a)', 0, 0)]],
  ],
};

const RUNNER = (files, out) => `import { writeFileSync } from 'node:fs';
const all = []; let seen;
globalThis.v = (n, x) => { const s = (seen[n] ??= { true: 0, false: 0, null: 0, 'not null': 0 }); s[!!x]++; s[x == null ? 'null' : 'not null']++; return x; };
globalThis.t = fn => fn();
for (const file of ${JSON.stringify(files)}) { all.push(seen = {}); await import(file); }
writeFileSync(${JSON.stringify(out)}, JSON.stringify(all));`;

let dir, ran;
before(() => {
  dir = realpathSync(mkdtempSync(join(tmpdir(), 'tq-rare-')));
  const rows = Object.values(SHAPES).flat(), files = rows.map(([lang], i) => join(dir, `rare${i}.${lang}`));
  rows.forEach(([, lines], i) => writeFileSync(files[i], lines.join('\n')));
  const main = join(dir, 'main.mjs'), out = join(dir, 'seen.json'), cov = join(dir, 'cov');
  writeFileSync(main, RUNNER(files, out));
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  void NODE_TEST_CONTEXT;
  const p = spawnSync(process.execPath, [main], { env: { ...env, NODE_V8_COVERAGE: cov }, encoding: 'utf8' });
  assert.equal(p.status, 0, p.stderr);
  const seen = JSON.parse(readFileSync(out, 'utf8')), reports = readReports(cov, files);
  ran = new Map(rows.map((row, i) => [row, { seen: seen[i], reports: reports.get(files[i]) }]));
});
after(() => rmSync(dir, { recursive: true, force: true }));

/** Judges one row: -> {cases, counts, got}; got: its cases as the rows write them. */
function judge(row) {
  const [lang, lines] = row, cases = conditionsOf(lines.join('\n'), null, lang.slice(1)), counts = caseCounts(cases, ran.get(row).reports);
  return { cases, counts, got: cases.map((c, i) => `${c.line} ${c.kind} ${c.text} ${c.case} = ${counts[i] ?? 'open'}`) };
}

/** Each shape of a group: the cases and counts are the listed ones, and the listed count of a v(n, x) is what the run wrote down. */
function agree(group) {
  assert.deepEqual(SHAPES[group].map(row => [row[1].join('\n'), judge(row).got]), SHAPES[group].map(([, lines, want]) => [lines.join('\n'), want]));
  for (const row of SHAPES[group]) {
    const [, lines, want] = row, { seen } = ran.get(row);
    for (const line of want) {
      const [, n, side, count] = /^\d+ (?:truth|nullish) v\((\d+), [^()]*\) (true|false|null|not null) = (\d+)$/.exec(line) ?? [];
      if (n) assert.equal(seen[n]?.[side] ?? 0, Number(count), `${line} of ${lines.join('\n')}`);
    }
  }
}

describe('the counts next to the start of another function', () => {
  // RareShapes / edge
  it('should keep the counts of a field when a member before it has the name of a jump', () => agree('names of members'));

  // RareShapes / edge
  it('should count the code after a jump only as dead when the jump does not end at its own label', () => agree('labels'));

  // RareShapes / edge
  it('should give 0 for the next line when a jump ends at its own line', () => agree('jumps that end at the line'));

  // NotTold / edge
  it('should not tell a count when a logical assignment holds another assignment', () => agree('logical assignments with a second part'));

  // RareShapes / happy
  it('should report no missing case when a loop body holds only a function declaration and both sides ran', () => agree('loop bodies'));

  // RareShapes / happy
  it('should report no missing case when a method has a computed name with && and both sides ran', () => agree('computed names'));

  // RareShapes / edge
  it('should count a computed name for the code around the class when the field before it ends with the line', () => agree('fields that end with the line'));

  // RareShapes / edge
  it('should count the condition before a body and the one in it when the body starts with an arrow function', () => agree('arrow functions'));
});

describe('the counts of code that never runs', () => {
  // RareShapes / fail
  it('should count neither side when a condition stands after a jump in the same block', () => agree('jumps'));
});

describe('the counts next to a slash', () => {
  // RareShapes / edge
  it('should give no case from a regular expression when it starts a statement after a closing brace', () => agree('regular expressions'));

  // RareShapes / edge
  it('should count the conditions after a division when it follows an object, a function expression or a template', () => agree('divisions'));
});

describe('the right side of a logical assignment', () => {
  // NotTold / happy
  it('should say that a case cannot be told when V8 does not count how often the right side was reached', () => agree('logical assignments'));

  // NotTold / edge
  it('should count the cases when a counter inside the right side or a later statement shows them', () => agree('logical assignments with a counter'));

  // NotTold / fail
  it('should give a finding only for the side that is known to be missing when the right side was never reached', () => {
    const { cases, counts } = judge(SHAPES['logical assignments'][0]);
    assert.deepEqual(conditionFindings({ file: 'a.mjs', cases, counts, allow: [] }), {
      findings: [{ check: 'Condition', file: 'a.mjs', line: 1, message: '"v(1, a)" was never true', fix: 'add a test that runs this case and asserts its result' }],
      notes: ['a.mjs:1 "x" null: cannot be told from the run counts', 'a.mjs:1 "x" not null: cannot be told from the run counts', 'a.mjs:1 "v(1, a)" false: cannot be told from the run counts'],
    });
  });
});
