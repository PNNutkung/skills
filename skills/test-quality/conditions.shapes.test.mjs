// Integration tests for conditions.mjs (ADR 0052 DoD Cases): code of rare shapes runs for real in one process. Each condition that is one
// v(n, x) writes down what it gave, and the counts that the check works out of the V8 ranges must be the same numbers. Of the other cases only the names are compared.
//   node --test skills/test-quality/conditions.shapes.test.mjs
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { caseCounts, conditionsOf, readReports } from './conditions.mjs';

// Rare shapes of code. A row is [language, source lines, the cases as "line kind text case"]; "= open" says that the run
// counts cannot tell this case. `v(n, x)` gives x back and writes down each value of the condition number n; `t(fn)` runs fn and drops its error; `o` is an object.
const GRID = ['for (const a of [0, 1, 2, null, { p: { q: [0, 1] } }]) for (const b of [0, 1, 3]) t(() => f(a, b));', 't(() => f(1, 1));'];

const SHAPES = {
  loops: [
    ['mjs', ['function f(a, b) { for (a = v(1, a) && 1; v(2, b-- > 0) && v(3, a); v(4, b) && 1) { } v(5, b) && 1; }', ...GRID],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '1 loop v(2, b-- > 0) && v(3, a) some rounds', '1 loop v(2, b-- > 0) && v(3, a) no round', '1 truth v(2, b-- > 0) true', '1 truth v(2, b-- > 0) false', '1 truth v(3, a) true', '1 truth v(3, a) false', '1 truth v(4, b) true', '1 truth v(4, b) false', '1 truth v(5, b) true', '1 truth v(5, b) false']],
    ['mjs', ['const g = async a => { let n = 0; while (v(1, n++ < 1) || v(4, n++ < 3)) for await (const q of [a]) { if (v(2, a)) continue; } v(3, a) && 3; };', 'await g(1); await g(0);'],
      ['1 loop v(1, n++ < 1) || v(4, n++ < 3) some rounds', '1 loop v(1, n++ < 1) || v(4, n++ < 3) no round = open', '1 truth v(1, n++ < 1) true', '1 truth v(1, n++ < 1) false', '1 truth v(4, n++ < 3) true', '1 truth v(4, n++ < 3) false', '1 truth v(2, a) true', '1 truth v(2, a) false', '1 truth v(3, a) true', '1 truth v(3, a) false']],
    ['mjs', ['function f(a, b) { L: for (const q of [1, 2]) { while (v(1, a) ?? v(2, b-- > 0)) for (const r of [1]) a = null; continue L; } }', 't(() => f(null, 3));', 't(() => f(2, 0));', 't(() => f(null, 1));', 't(() => f(null, 0));'],
      ['1 loop v(1, a) ?? v(2, b-- > 0) some rounds', '1 loop v(1, a) ?? v(2, b-- > 0) no round', '1 nullish v(1, a) null', '1 nullish v(1, a) not null']],
    ['mjs', ['function f(a, b) { while (v(1, a) && 1, b-- > 0) { a = 0; } }', 't(() => f(1, 0));', 't(() => f(1, 3));', 't(() => f(0, 2));'],
      ['1 loop v(1, a) && 1, b-- > 0 some rounds', '1 loop v(1, a) && 1, b-- > 0 no round = open', '1 truth v(1, a) true', '1 truth v(1, a) false']],
    ['mjs', ['function f(a, b) { while (v(1, a) ?? v(2, b-- > 0)) { a = [1].map(() => { return null; })[0]; } }', 't(() => f(1, 0));', 't(() => f(1, 3));', 't(() => f(0, 2));', 't(() => f(null, 1));', 't(() => f(0, 0));'],
      ['1 loop v(1, a) ?? v(2, b-- > 0) some rounds', '1 loop v(1, a) ?? v(2, b-- > 0) no round = open', '1 nullish v(1, a) null', '1 nullish v(1, a) not null']],
    ['mjs', ['function f(a, b) { for (let i = 0; v(1, i < 2) && v(2, a); i++) { [0].map(() => i); if (v(3, b)) break; } v(4, b) && 1; for (let i = 0; v(5, i < 2) && v(6, a); i++) { if (v(7, b)) break; } v(8, b) && 1; }', 't(() => f(0, 1));', 't(() => f(1, 0));', 't(() => f(1, 1));'],
      ['1 loop v(1, i < 2) && v(2, a) some rounds', '1 loop v(1, i < 2) && v(2, a) no round = open', '1 truth v(1, i < 2) true', '1 truth v(1, i < 2) false', '1 truth v(2, a) true', '1 truth v(2, a) false', '1 truth v(3, b) true', '1 truth v(3, b) false', '1 truth v(4, b) true', '1 truth v(4, b) false', '1 loop v(5, i < 2) && v(6, a) some rounds', '1 loop v(5, i < 2) && v(6, a) no round = open', '1 truth v(5, i < 2) true', '1 truth v(5, i < 2) false', '1 truth v(6, a) true', '1 truth v(6, a) false', '1 truth v(7, b) true', '1 truth v(7, b) false', '1 truth v(8, b) true', '1 truth v(8, b) false']],
    ['mjs', ['function f(a, b) { L: for (const q of [1, 2]) { while (v(1, a.p) && v(2, b-- > 0)) for (const r of [1]) a = { p: 1 }; break L; } }', 't(() => f(null, 1));', 't(() => f(null, 1));', 't(() => f({ p: 1 }, 2));'],
      ['1 loop v(1, a.p) && v(2, b-- > 0) some rounds', '1 loop v(1, a.p) && v(2, b-- > 0) no round', '1 truth v(1, a.p) true', '1 truth v(1, a.p) false = open', '1 truth v(2, b-- > 0) true', '1 truth v(2, b-- > 0) false']],
    ['mjs', ['function f(a, b) { let i = 0; for (; i < b; v(4, i++) && 1) { } }', ...GRID],
      ['1 loop i < b some rounds', '1 loop i < b no round = open', '1 truth v(4, i++) true', '1 truth v(4, i++) false']],
  ],
  'do loops': [
    ['mjs', ['function f(a, b) { do (() => { a--; })(); while ([v(1, a > 0) && 1, b-- > 0][1]); }', 't(() => f(1, 0));', 't(() => f(1, 3));', 't(() => f(0, 2));', 't(() => f(4, 2));'],
      ['1 truth [v(1, a > 0) && 1, b-- > 0][1] true', '1 truth [v(1, a > 0) && 1, b-- > 0][1] false', '1 truth v(1, a > 0) true', '1 truth v(1, a > 0) false']],
    ['mjs', ['function f(a, b) { do { break', ' if (b) { a = 1; } b++; } while (v(1, a)); }', 't(() => f(1, 0));', 't(() => f(1, 3));', 't(() => f(0, 2));', 't(() => f(null, 1));', 't(() => f(0, 0));'],
      ['2 truth b true', '2 truth b false = open', '2 truth v(1, a) true', '2 truth v(1, a) false']],
    ['mjs', ['function f(a, b) { do { () => 1; b--; } while ([v(1, a) && 1, b > 0][1]); }', 't(() => f(1, 0));', 't(() => f(1, 3));', 't(() => f(0, 2));', 't(() => f(null, 1));', 't(() => f(0, 0));'],
      ['1 truth [v(1, a) && 1, b > 0][1] true', '1 truth [v(1, a) && 1, b > 0][1] false', '1 truth v(1, a) true', '1 truth v(1, a) false']],
    ['mjs', ['function f(a, b) { let i = 0; do try { v(1, a) && 1; } finally { } while (v(2, i++ < b) && v(3, a)); }', ...GRID],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '1 truth v(2, i++ < b) true', '1 truth v(2, i++ < b) false', '1 truth v(3, a) true', '1 truth v(3, a) false']],
  ],
  'if, else and labels': [
    ['mjs', ['function f(a, b) { if (v(1, a)) L: { if (v(2, b)) break L; a = 0; } else M: { b = 1; } if (v(3, a)) return 1; }', 't(() => f(1, 1));', 't(() => f(1, 0));', 't(() => f(0, 0));'],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '1 truth v(2, b) true', '1 truth v(2, b) false', '1 truth v(3, a) true', '1 truth v(3, a) false']],
    ['mjs', ['function f(a, b) { if (v(1, a)) b++; else while (v(2, b-- > 0) && v(3, b > 1)) a = 1; a++; }', 't(() => f(1, 0));', 't(() => f(1, 3));', 't(() => f(0, 2));', 't(() => f(null, 1));', 't(() => f(0, 0));'],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '1 loop v(2, b-- > 0) && v(3, b > 1) some rounds', '1 loop v(2, b-- > 0) && v(3, b > 1) no round', '1 truth v(2, b-- > 0) true', '1 truth v(2, b-- > 0) false', '1 truth v(3, b > 1) true', '1 truth v(3, b > 1) false']],
    ['mjs', ['function f(a, b) { if (v(1, a)) { if (v(2, b)) return 1; else return 2; } if (v(3, b)) { return 1; } return v(4, b) && 1; }', 't(() => f(2, 1));', 't(() => f(0, 1));', 't(() => f(1, 0));', 't(() => f(0, 0));'],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '1 truth v(2, b) true', '1 truth v(2, b) false', '1 truth v(3, b) true', '1 truth v(3, b) false', '1 truth v(4, b) true', '1 truth v(4, b) false']],
    ['mjs', ['function f(a, b) { try { if (v(1, a)) throw 1; } catch (e) { v(2, b) && 1; } finally { v(3, a) && 1; } v(4, b) && 1; }', 't(() => f(1, 0));', 't(() => f(1, 1));', 't(() => f(1, 2));', 't(() => f(0, 1));', 't(() => f(0, 0));'],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '1 truth v(2, b) true', '1 truth v(2, b) false', '1 truth v(3, a) true', '1 truth v(3, a) false', '1 truth v(4, b) true', '1 truth v(4, b) false']],
    ['mjs', ['function f(a, b) { if (v(1, a)) b++; a && b, [v(2, b) && 1]; }', 't(() => f(1, 0));', 't(() => f(1, 3));', 't(() => f(0, 2));', 't(() => f(null, 1));', 't(() => f(0, 0));'],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '1 truth a true', '1 truth a false', '1 truth v(2, b) true', '1 truth v(2, b) false']],
    ['mjs', ['function f(a, b) { if (v(1, a))', ' return 1;', ' v(2, b) && 1; }', 't(() => f(1, 0));', 't(() => f(0, 1));', 't(() => f(0, 2));'],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '3 truth v(2, b) true', '3 truth v(2, b) false']],
  ],
  'values and names': [
    ['mjs', ['function f(a, b) { let x = { p: 1 }; { x = { q: v(1, a) && v(2, b) }; } g(x = v(3, a) && v(4, b)); [x = v(5, a) && 1] = []; ({ x = v(6, a) && 1 } = {}); function g() { } }', 't(() => f(2, 1));', 't(() => f(0, 0));'],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '1 truth v(3, a) true', '1 truth v(3, a) false', '1 truth v(5, a) true', '1 truth v(5, a) false = open', '1 truth v(6, a) true', '1 truth v(6, a) false = open']],
    ['mjs', ["function f(a, b) { return v(1, a) && ['||', v(4, b) && 1][1] + '||' + [v(5, b) && 1][0]; }", ...GRID],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '1 truth v(4, b) true', '1 truth v(4, b) false', '1 truth v(5, b) true', '1 truth v(5, b) false']],
    ['mjs', ['function f(a, b) { return v(1, a) ? b ? 1 : 2 : 3; }', 't(() => f(1, 1));', 't(() => f(0, 0));'],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '1 truth b true', '1 truth b false']],
    ['mjs', ['function f(a, b) { switch (a) { case 1: o.case; break; case 2: o.default; o.do; break; default: o.static; } if (v(1, b)) o.while; o.if; }', 't(() => f(1, 1));', 't(() => f(2, 0));'],
      ['1 switch case 1 ran', '1 switch case 2 ran', '1 switch default ran', '1 truth v(1, b) true', '1 truth v(1, b) false']],
    ['mjs', ['let x = 0; x = (v(1, 1) || 0) && v(2, 0) && 1;'],
      ['1 truth v(1, 1) true', '1 truth v(1, 1) false', '1 truth v(2, 0) true', '1 truth v(2, 0) false']],
    ['mjs', ['function f(a, b) { let x; if (!(x = a && v(1, b))) return 1; return !(x = v(2, b)) && v(3, a); }', 't(() => f(1, 1));', 't(() => f(0, 0));'],
      ['1 truth (x = a && v(1, b)) true', '1 truth (x = a && v(1, b)) false', '1 truth a true', '1 truth a false', '1 truth (x = v(2, b)) true', '1 truth (x = v(2, b)) false']],
    ['mjs', ['function f(a, b) { return [a = v(1, a) && 1, 2]; }', 't(() => f(1, 0));', 't(() => f(1, 3));', 't(() => f(0, 2));', 't(() => f(null, 1));', 't(() => f(0, 0));'],
      ['1 truth v(1, a) true', '1 truth v(1, a) false']],
    ['mjs', ['function f(a, b) { let x = function () { return 1; }.call(a) && v(1, b) && 2; x = { p: 1 }.p && v(2, b) && 2; x = [1].length && v(3, a) && 1; }', 't(() => f(1, 0));'],
      ['1 truth function () { return 1; }.call(a) true', '1 truth function () { return 1; }.call(a) false', '1 truth v(1, b) true', '1 truth v(1, b) false', '1 truth { p: 1 }.p true', '1 truth { p: 1 }.p false', '1 truth v(2, b) true', '1 truth v(2, b) false', '1 truth [1].length true', '1 truth [1].length false', '1 truth v(3, a) true', '1 truth v(3, a) false']],
    ['mjs', ['function f(a, b) { if (check(value1, value2, value3, value4, value5, value6, v7(a))) b++; if (check(value1, value2, value3, value4, value5, value6, v77(a))) b++; }'],
      ['1 truth check(value1, value2, value3, value4, value5, value6, v7(a)) true', '1 truth check(value1, value2, value3, value4, value5, value6, v7(a)) false', '1 truth check(value1, value2, value3, value4, value5, value6, v77(a)... true', '1 truth check(value1, value2, value3, value4, value5, value6, v77(a)... false']],
  ],
  'optional chains': [
    ['mjs', ['function f(a, b) { return v(1, a)?.p.q[v(2, b) && 1]; }', 't(() => f(null, 1));', 't(() => f(null, 0));', 't(() => f(null, 0));', 't(() => f({ p: { q: [0, 1] } }, 1));', 't(() => f({ p: { q: [0, 1] } }, 0));'],
      ['1 truth v(2, b) true', '1 truth v(2, b) false']],
    ['mjs', ['function f(a, b) { return v(1, a)?.(v(2, b) && 1)?.x < (v(3, b) && 1) || v(4, b); }', 't(() => f(() => null, 1));', 't(() => f(null, 0));', 't(() => f(() => 1, 0));'],
      ['1 truth v(1, a)?.(v(2, b) && 1)?.x < (v(3, b) && 1) true', '1 truth v(1, a)?.(v(2, b) && 1)?.x < (v(3, b) && 1) false', '1 truth v(2, b) true', '1 truth v(2, b) false', '1 truth v(3, b) true', '1 truth v(3, b) false']],
  ],
  classes: [
    ['mjs', ['class A { static = v(1, 1) ? 1 : 2; static b = 1 }', 'new A(); new A();'],
      ['1 truth v(1, 1) true', '1 truth v(1, 1) false']],
    ['mjs', ['class A { static a; k = v(1, 1) ? 1 : 2 }'],
      ['1 truth v(1, 1) true', '1 truth v(1, 1) false']],
    ['mjs', ['class A { static a', 'k = v(1, 1) ? 1 : 2', 'static b', 'j = v(2, 0) ? 1 : 2; static c; }', 'new A(); new A();'],
      ['2 truth v(1, 1) true', '2 truth v(1, 1) false', '4 truth v(2, 0) true', '4 truth v(2, 0) false']],
    ['mts', ['class A { static a?: Map<string, number>; k = v(1, 1) ? 1 : 2; static m<T>(q: T) { return q; } j = v(2, 0) ? 1 : 2 }'],
      ['1 truth v(1, 1) true', '1 truth v(1, 1) false', '1 truth v(2, 0) true', '1 truth v(2, 0) false']],
    ['mjs', ['function f(a, b) { class K { static s = v(1, a) && 1; static t = v(2, b) && 1', ' p = v(3, a) && 1; static { v(4, a) && 1; } q = v(5, b) && 1; static m() { v(6, a) && 1; } r = v(7, a) || 2 } new K(); new K(); K.m(); }', 't(() => f(2, 1));', 't(() => f(0, 0));'],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '1 truth v(2, b) true', '1 truth v(2, b) false', '2 truth v(3, a) true', '2 truth v(3, a) false', '2 truth v(4, a) true', '2 truth v(4, a) false', '2 truth v(5, b) true', '2 truth v(5, b) false', '2 truth v(6, a) true', '2 truth v(6, a) false', '2 truth v(7, a) true', '2 truth v(7, a) false']],
    ['mjs', ['function f(a, b) { class K { static s = v(1, a) && 1', ' p = v(3, a) && 1; static async m() { v(6, a) && 1; }', ' static #z = v(8, b) && 1', ' static', ' y = v(9, a) && 1', ' static q', ' r = v(7, a) || 2; static get w() { return v(10, a) && 1; } } if (a) new K(); K.m(); }', 't(() => f(2, 1));', 't(() => f(0, 0));'],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '2 truth v(3, a) true', '2 truth v(3, a) false', '2 truth v(6, a) true', '2 truth v(6, a) false', '3 truth v(8, b) true', '3 truth v(8, b) false', '5 truth v(9, a) true', '5 truth v(9, a) false', '7 truth v(7, a) true', '7 truth v(7, a) false', '7 truth v(10, a) true', '7 truth v(10, a) false', '7 truth a true', '7 truth a false']],
    ['mjs', ['function f(a, b) { class K { static s = o', ' p = v(3, a) && 1', ' static u = 1', ' static w; x = v(4, b) && 1 } if (a) new K(); }', 't(() => f(2, 1));', 't(() => f(0, 0));'],
      ['2 truth v(3, a) true', '2 truth v(3, a) false', '4 truth v(4, b) true', '4 truth v(4, b) false', '4 truth a true', '4 truth a false']],
    ['mjs', ["function f(a, b) { class K { static [(0, 'x')] = v(1, a) && 1; p = v(2, a) && 1; } if (b) new K(); }", 't(() => f(1, 0));', 't(() => f(1, 3));', 't(() => f(0, 2));', 't(() => f(null, 1));', 't(() => f(0, 0));'],
      ['1 truth v(1, a) true', '1 truth v(1, a) false', '1 truth v(2, a) true', '1 truth v(2, a) false', '1 truth b true', '1 truth b false']],
  ],
  TypeScript: [
    ['mts', ['o! && v(2, 0);'],
      ['1 truth o! true', '1 truth o! false']],
    ['mts', ['{ let y = 1;y?(v(1, 1)):2; }'],
      []],
    ['mts', ['function f(a: any, b: any) { return v(1, a)?.p + (v(2, b) && 1); }', 't(() => f(1, 0));', 't(() => f(1, 3));', 't(() => f(0, 2));', 't(() => f(null, 1));', 't(() => f(0, 0));'],
      ['1 truth v(2, b) true', '1 truth v(2, b) false']],
    ['mts', ['function f(a: any, b: any) { return [{ k: 1', '}?(v(3, a)):2]; }', ...GRID],
      ['1 truth { k: 1 } true', '1 truth { k: 1 } false']],
    ['mts', ['class K {', '  foo?', '  bar?: string', '}', 't(() => new K());'],
      ['2 truth foo true', '2 truth foo false']],
  ],
  'ends of lines and files': [
    ['mjs', ['function f(a) { if (v(1, a)) a++; }'],
      ['1 truth v(1, a) true', '1 truth v(1, a) false']],
    ['mjs', ['let i = 0;', 'while (v(1, i++ < 3) && v(2, 1)) if (v(3, i === 2)) o.g(1); else continue'],
      ['2 loop v(1, i++ < 3) && v(2, 1) some rounds', '2 loop v(1, i++ < 3) && v(2, 1) no round = open', '2 truth v(1, i++ < 3) true', '2 truth v(1, i++ < 3) false', '2 truth v(2, 1) true', '2 truth v(2, 1) false', '2 truth v(3, i === 2) true', '2 truth v(3, i === 2) false']],
    ['mjs', ['function f(a) {', '  let i = 0, x = 0;', '  while (v(1, i++ < 3) && v(2, a)) {', '    switch (i) {', '      case 1: continue', '      case 2: x++;', '    }', '    x++;', '  }', '}', 't(() => f(1));', 't(() => f(0));'],
      ['3 loop v(1, i++ < 3) && v(2, a) some rounds', '3 loop v(1, i++ < 3) && v(2, a) no round = open', '3 truth v(1, i++ < 3) true', '3 truth v(1, i++ < 3) false', '3 truth v(2, a) true', '3 truth v(2, a) false', '5 switch case 1 ran', '6 switch case 2 ran']],
    ['mjs', ['function f(a) {', "  if (a) { // x\u2028} function g() {", '  }', '  g(); g();', '  return 2;', '}', 't(() => f(1));', 't(() => f(0));'],
      ['2 truth a true', '2 truth a false']],
    ['mjs', ["// x\u2028o.z", '?.[v(1, 0) || v(2, 1)];'],
      ['2 truth v(1, 0) true', '2 truth v(1, 0) false']],
    ['mjs', ["// x\u2028o.p", "? // x\u20281", ': v(1, 0) || v(2, 1);'],
      ['3 truth v(1, 0) true', '3 truth v(1, 0) false']],
    ['mjs', ['function f(a) {', '  if (a) { a++; }', '  /x||y||;/.test(a);', '}', 't(() => f(1));'],
      ['2 truth a true', '2 truth a false']],
  ],
};

const RUNNER = (files, out) => `import { writeFileSync } from 'node:fs';
const all = []; let seen;
globalThis.v = (n, x) => { const s = (seen[n] ??= { true: 0, false: 0, null: 0, 'not null': 0 }); s[!!x]++; s[x == null ? 'null' : 'not null']++; return x; };
globalThis.t = fn => { try { fn(); } catch { /* a shape may throw */ } };
globalThis.o = { p: 1, x: 0, g: x => x };
for (const file of ${JSON.stringify(files)}) { all.push(seen = {}); await import(file); }
writeFileSync(${JSON.stringify(out)}, JSON.stringify(all));`;
const ATOM = /^(?:!|\()*v\((\d+), [^()]*\)[!)]*$/; // the text of a condition that is one v(n, x)

let dir, ran;
before(() => {
  dir = realpathSync(mkdtempSync(join(tmpdir(), 'tq-shapes-')));
  const rows = Object.values(SHAPES).flat(), files = rows.map(([lang], i) => join(dir, `shape${i}.${lang}`));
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

/** Each shape of a group: the cases are the listed ones, and each count is the number of times that the condition really gave this value. */
function agree(group) {
  for (const row of SHAPES[group]) {
    const [lang, lines, want] = row, source = lines.join('\n'), { seen, reports } = ran.get(row);
    const cases = conditionsOf(source, null, lang.slice(1)), counts = caseCounts(cases, reports);
    assert.deepEqual(cases.map((c, i) => `${c.line} ${c.kind} ${c.text} ${c.case}${counts[i] === null ? ' = open' : ''}`), want, source);
    const atoms = cases.flatMap((c, i) => (c.kind !== 'loop' && counts[i] !== null && ATOM.test(c.text) ? [[c, counts[i]]] : []));
    const real = ([c]) => seen[ATOM.exec(c.text)[1]]?.[c.case] ?? 0;
    assert.deepEqual(atoms.map(([c, n]) => `${c.text} ${c.case} ${n}`), atoms.map(a => `${a[0].text} ${a[0].case} ${real(a)}`), source);
  }
}

describe('the counts of rare shapes of code', () => {
  // Cases / edge
  it('should count each value as it ran when a loop has labels, throws, closures or conditions in its header', () => agree('loops'));

  // Cases / edge
  it('should count each value as it ran when a do loop has no block, a jump or a function in its body', () => agree('do loops'));

  // Cases / edge
  it('should count each value as it ran when an if has labelled blocks, jumps or a loop in its else', () => agree('if, else and labels'));

  // Cases / edge
  it('should count each value as it ran when a condition is the value of an assignment, a comma list or a member named like a keyword', () => agree('values and names'));

  // Cases / edge
  it('should count each value as it ran when an optional chain skips the part that holds the condition', () => agree('optional chains'));

  // Cases / edge
  it('should count each value as it ran when static and own fields of a class follow each other', () => agree('classes'));

  // Cases / edge
  it('should count each value as it ran when TypeScript marks stand next to a condition', () => agree('TypeScript'));

  // Cases / edge
  it('should count each value as it ran when a statement ends at the end of a line or of the file', () => agree('ends of lines and files'));

  // Cases / edge
  it('should cut a chain in the middle when it has more than 60 operators', () => {
    const lone = operators => conditionsOf(`x = ${Array.from({ length: operators + 1 }, (_, i) => `v${i + 1}`).join(' ?? ')};`, null).filter(c => c.case === 'null' && !c.text.includes('??')).map(c => c.text);
    assert.deepEqual(lone(60), ['v1']); // every other left side is the whole chain before its operator
    assert.deepEqual(lone(61), ['v1', 'v32']); // the right half starts a chain of its own
  });
});
