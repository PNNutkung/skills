// Random programs for the fuzz test of conditions.mjs (ADR 0052 DoD Cases). v(n) is a condition that writes down each value it gives; with `throws` it can throw too.
// `for (let ..)` is left out on purpose: with a closure in the body V8 has no counter after such a loop, so a later number is only a highest number.
export function program(r, { throws = false, functions = 30 } = {}) {
  let id = 0;
  const leaf = () => `v(${++id})`;
  const cond = d => {
    const k = d > 2 ? 0 : r.int(9);
    if (k < 4) return leaf();
    if (k === 4) return `!${leaf()}`;
    if (k === 5) return `!(${cond(d + 1)} || ${cond(d + 1)})`;
    if (k === 6) return `(${cond(d + 1)} || ${cond(d + 1)}) && ${cond(d + 1)}`;
    if (k === 7) return `${leaf()} && ${leaf()}`;
    return `${leaf()} || ${leaf()} && ${leaf()}`;
  };
  const expr = d => {
    const k = d > 2 ? 0 : r.int(12);
    if (k < 2) return 'u(1)';
    if (k === 2) return `(${cond(1)} ? ${expr(d + 1)} : ${expr(d + 1)})`;
    if (k === 3) return `(${cond(1)} ? (x) => x : (y) => y)`;
    if (k === 4) return `(${leaf()} && ${expr(d + 1)})`;
    if (k === 5) return `(${leaf()} || function () { return ${expr(d + 1)}; })`;
    if (k === 6) return `(o(${leaf()}) ?? ${expr(d + 1)})`;
    if (k === 7) return `[1].map(x => ${expr(d + 1)})`;
    if (k === 8) return `((p = ${leaf()} || ${leaf()}) => p)(maybe())`;
    if (k === 9) return `(({ q = ${leaf()} && ${leaf()} }) => q)({ q: maybe() })`;
    if (k === 10) return `maybe()?.at(${cond(1)} ? 1 : 2)`;
    return `[1].map(x => { ${block(d + 1, false)} })`;
  };
  const jump = loop => (loop ? r.pick(['return 1;', 'break;', 'continue;', 'return 2;']) : throws && r.int(3) === 0 ? 'throw 1;' : 'return 1;');
  const body = (d, loop) => (r.int(3) === 0 ? r.pick([jump(loop), `u(${expr(d + 1)});`]) : `{ ${block(d + 1, loop)}${r.int(3) === 0 ? ` ${jump(loop)}` : ''} }`);
  // the shapes of issue #193. A class goes through `void`: u(..) would call it. The regular expressions hold `rx`, so that a case read out of one is seen.
  const only = () => { const f = r.pick(['function g() {}', 'async function g() {}', 'class G {}']); return r.int(3) === 0 ? `{ { ${f} } }` : `{ ${f} }`; };
  const arrow = () => r.pick(['q => 1', 'async q => 1', '(q => 1)', `q => ${leaf()} ? 1 : 2`, `async q => { ${leaf()} && 1; }`]);
  // a value: with throws only one part. In `x = (a || b && c) && d` an `a` that throws counts as true, and a deep one gave a wrong "never" for a part after it;
  // that is a limit of its own, older than the shapes here
  const val = d => (throws ? leaf() : cond(d));
  const rare = (d, loop) => {
    const k = r.int(12), i = `i${++id}`;
    if (k === 0) return `var ${i} = 0; while (${i}++ < 3 && ${cond(0)}) ${only()}`;
    if (k === 1) return `for (var ${i} = 0; ${i} < 3 && ${cond(0)}; ${i}++) ${only()}`;
    if (k === 2) return `do ${only()} while (more() && ${cond(0)});`;
    if (k === 3) return `var ${i} = ${r.pick(['null', '0', '1'])}; ${i} ${r.pick(['??=', '||=', '&&='])} ${val(0)};`;
    if (k === 4) return `var ${i} = r(2); ${i} ${r.pick(['??=', '||=', '&&='])} ${cond(0)} ? 1 : ${expr(d + 1)};`;
    if (k === 5) return `{ if (${cond(0)}) { ${jump(loop)} if (${cond(0)}) { u(${expr(1)}); }${r.pick(['', ` u(${expr(1)});`])} } u(${expr(1)}); }`;
    if (k === 6) return `void (${r.pick(['class', 'class K', 'new class'])} { ${r.pick(['', 'static ', 'async ', '*', 'static async *', 'get ', 'static get '])}[${val(0)} && 'm']() { return ${cond(0)} ? 1 : 2; } ${r.pick(['', 'k = 1; '])}static [${val(0)} || 'n'] = ${leaf()} && 1; [${leaf()} && 'o'] = ${leaf()} || 1; });`;
    if (k === 7) return `u({ ${r.pick(['', 'get ', 'async ', '*', 'async *'])}[${val(0)} && 'm']() { return ${cond(0)} ? 1 : 2; }, [${val(0)}]: ${cond(1)} ? 1 : 2 });`;
    if (k === 8) return `if (${cond(0)}) ${arrow()}, ${val(1)} && 1;`;
    if (k === 9) return `if (${cond(0)}) ${arrow()}; else ${arrow()}, ${val(1)} && 1;`;
    if (k === 10) return `if (${cond(0)}) { u(1); }\n/rx||b/.test(${cond(1)} ? 1 : 2);\nfunction g${i}() { return 1; }\n/rx&&d?e:f/.test('x'); { u(1); }\n/rx??=b/.test('x');`;
    return `var ${i} = { n: 4 } / 2 || ${val(0)} && 1; ${i} = function () { return 1; } / 2 || ${val(0)} && 1; ${i} = \`\${${i}}\` / 2 || ${val(0)} && 1;`;
  };
  function stmt(d, loop) {
    if (r.int(6) === 0) return rare(d, loop);
    const k = d > 3 ? r.int(3) : r.int(15);
    if (k < 2) return `u(${expr(1)});`;
    if (k === 2) return `if (${cond(0)}) ${jump(loop)}`;
    if (k < 5) return `if (${cond(0)}) ${body(d, loop)}`;
    if (k === 5) return `if (${cond(0)}) ${body(d, loop)} else ${body(d, loop)}`;
    if (k === 6) return `if (${cond(0)}) ${body(d, loop)} else if (${cond(0)}) ${body(d, loop)}`;
    if (k === 7) return `while (more() && ${cond(0)}) ${body(d, true)}`;
    if (k === 8) { const i = `i${++id}`; return `for (var ${i} = 0; ${i} < 3 && ${cond(0)}; ${i}++) ${body(d, true)}`; }
    if (k === 9) return `do { u(${expr(1)}); if (${cond(0)}) ${jump(true)} u(1); } while (more() && ${cond(0)});${throws ? ' u(1);' : ''}`;
    if (k === 10) return `for (const x of [1, 2]) ${body(d, true)}`;
    if (k === 13) return `switch (true) { case ${cond(1)}: ${stmt(d + 1, false)} break; case ${cond(1)}: case ${cond(1)}: ${stmt(d + 1, false)} default: ${stmt(d + 1, false)} }`;
    if (k === 14) { const c = `C${++id}`; return `{ class ${c} { static s = ${leaf()} && ${leaf()}; k = 1; m() { return ${cond(1)} ? 1 : 2; } } if (next() < 0.3) { const it = new ${c}(); if (next() < 0.5) it.m(); } }`; }
    if (k === 11) return `switch (r(4)) { case 0: ${stmt(d + 1, false)} case 1: case 2: ${stmt(d + 1, false)} break; default: ${stmt(d + 1, false)} }`;
    return throws ? `try { ${block(d + 1, loop)} } catch { ${block(d + 1, loop)} } finally { u(${expr(1)}); }` : `{ ${block(d + 1, loop)} }`;
  }
  function block(d, loop) { return Array.from({ length: 1 + r.int(d > 2 ? 1 : 3) }, () => stmt(d, loop)).join('\n'); }
  const fns = Array.from({ length: functions }, (_, i) => `function f${i}() { ${block(0, false)}\nreturn u(${expr(0)}); }`);
  const head = `import { writeFileSync } from 'node:fs';
const seen = {}; let a = ${r.int(1e9)}, fuel = 0, THROW = ${throws};
const next = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const v = n => { if (THROW) { if (next() < 0.05) throw 1; } const b = next() < 0.5; seen[n + ' ' + b] = (seen[n + ' ' + b] ?? 0) + 1; return b; };
const u = x => { if (THROW) { if (next() < 0.03) throw 1; } return typeof x === 'function' ? next() < 0.5 ? x(1) : 0 : x; };
const o = b => (b ? null : 1), r = n => Math.floor(next() * n), more = () => fuel++ < 40, maybe = () => (next() < 0.5 ? undefined : 'ab');
`;
  const calls = fns.map((_, i) => `for (let i = 0; i < ${r.int(4)}; i++) { fuel = 0; try { f${i}(); } catch (e) { if (e !== 1) throw e; } }`);
  return `${head}${fns.join('\n')}\n${calls.join('\n')}\nwriteFileSync(process.argv[2], JSON.stringify(seen));\n`;
}
