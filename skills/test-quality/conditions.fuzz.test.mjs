// Fuzz tests for conditions.mjs (ADR 0052 DoD Cases): seeded random conditions run for real, their V8 counts against an evaluator written here, and no throw
// on random text or on the sources of this repo.
//   node --test skills/test-quality/conditions.fuzz.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { program } from './fixtures/programs.mjs';
import { caseCounts, conditionsOf, readReports } from './conditions.mjs';

const dirs = [];
after(() => dirs.forEach(d => rmSync(d, { recursive: true, force: true })));

// mulberry32: the same programs on each run
function random(seed) {
  let a = seed;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { int: n => Math.floor(next() * n), pick: list => list[Math.floor(next() * list.length)] };
}

const VARS = ['a', 'b', 'c', 'd'];
function expression(r, depth) {
  const roll = depth >= 3 ? 0 : r.int(8);
  if (roll < 3) return { op: 'var', v: r.pick(VARS) };
  if (roll === 3) return { op: '!', x: expression(r, depth + 1) };
  return { op: roll < 6 ? '&&' : '||', l: expression(r, depth + 1), r: expression(r, depth + 1) };
}

/** The source of a node, with the atoms pushed in source order; brackets only where the tree needs them, and sometimes around a && or || part. */
function print(node, atoms, r) {
  if (node.op === 'var') { atoms.push(node); return node.v; }
  if (node.op === '!') { const inner = print(node.x, atoms, r); return node.x.op === '&&' || node.x.op === '||' ? `!(${inner})` : `!${inner}`; }
  const side = (child, right) => {
    const text = print(child, atoms, r);
    const needed = (node.op === '&&' && child.op === '||') || (right && child.op === node.op);
    return needed || ((child.op === '&&' || child.op === '||') && r.int(4) === 0) ? `(${text})` : text;
  };
  const left = side(node.l, false);
  return `${left} ${node.op} ${side(node.r, true)}`;
}

function evaluate(node, values, seen) {
  if (node.op === 'var') {
    const value = values[node.v];
    if (!seen.has(node)) seen.set(node, new Set());
    seen.get(node).add(String(value));
    return value;
  }
  if (node.op === '!') return !evaluate(node.x, values, seen);
  const left = evaluate(node.l, values, seen);
  if (node.op === '&&') return left && evaluate(node.r, values, seen);
  return left || evaluate(node.r, values, seen);
}

describe('random conditions run for real', () => {
  // Cases / fuzz
  it('should count above 0 exactly the cases that an evaluator saw, when random conditions run', () => {
    const r = random(52), lines = [], calls = [], functions = [];
    for (let i = 0; i < 300; i++) {
      const tree = expression(r, 0), atoms = [], text = print(tree, atoms, r), seen = new Map();
      lines.push(i % 2 ? `function f${i}(a, b, c, d) { if (${text}) return 1; return 0; }` : `function f${i}(a, b, c, d) { return (${text}) ? 1 : 0; }`);
      for (let n = r.int(4); n > 0; n--) {
        const values = Object.fromEntries(VARS.map(v => [v, r.int(2) === 1]));
        calls.push(`f${i}(${VARS.map(v => values[v]).join(', ')});`);
        evaluate(tree, values, seen);
      }
      functions.push({ atoms, seen, source: lines[i] });
    }
    const source = [...lines, ...calls].join('\n');
    const dir = realpathSync(mkdtempSync(join(tmpdir(), 'tq-cond-fuzz-'))), file = join(dir, 'fuzz.mjs'), cov = join(dir, 'cov');
    dirs.push(dir);
    writeFileSync(file, source);
    const { NODE_TEST_CONTEXT, ...env } = process.env;
    void NODE_TEST_CONTEXT;
    const p = spawnSync(process.execPath, [file], { env: { ...env, NODE_V8_COVERAGE: cov }, encoding: 'utf8' });
    assert.equal(p.status, 0, p.stderr);
    const cases = conditionsOf(source, null);
    const counts = caseCounts(cases, readReports(cov, [file]).get(file));
    const byLine = Map.groupBy(cases.map((c, i) => ({ ...c, ran: counts[i] === null ? 'cannot be told' : counts[i] > 0 })), c => c.line);
    functions.forEach(({ atoms, seen, source: text }, i) => {
      for (const side of ['true', 'false']) {
        const got = (byLine.get(i + 1) ?? []).filter(c => String(c.case) === side).map(c => [c.text, c.ran]);
        assert.deepEqual(got, atoms.map(a => [a.v, !!seen.get(a)?.has(side)]), `${side}: ${text}`);
      }
    });
  });
});

/** Runs a random program; -> how often each judgement of a condition came: ok, never (it ran, the check says never), ran (the reverse) and open (null). */
function judge(seed, throws) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'tq-cond-prog-'))), file = join(dir, 'a.mjs'), cov = join(dir, 'cov'), out = join(dir, 'seen.json');
  dirs.push(dir);
  const source = program(random(seed), { throws, functions: 180 });
  writeFileSync(file, source);
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  void NODE_TEST_CONTEXT;
  const p = spawnSync(process.execPath, [file, out], { env: { ...env, NODE_V8_COVERAGE: cov }, encoding: 'utf8' });
  assert.equal(p.status, 0, p.stderr);
  const seen = JSON.parse(readFileSync(out, 'utf8')), cases = conditionsOf(source, null), counts = caseCounts(cases, readReports(cov, [file]).get(file));
  const got = { ok: 0, never: [], ran: [], open: 0, regex: [] };
  cases.forEach((c, i) => {
    if (c.text.includes('rx')) got.regex.push(`seed ${seed} line ${c.line}: ${c.text}`); // the program has this name only inside regular expressions
    const m = /^(?:o\()?v\((\d+)\)\)?$/.exec(c.text);
    if (!m || c.kind === 'loop') return;
    const side = c.kind === 'nullish' ? String(c.case === 'null') : c.case, real = seen[`${m[1]} ${side}`] ?? 0, n = counts[i];
    if (n === null) got.open++;
    else if (!n === !real) got.ok++;
    else got[n ? 'ran' : 'never'].push(`seed ${seed} line ${c.line}: ${c.text} ${c.case} in ${source.split('\n')[c.line - 1]}`);
  });
  return got;
}

describe('random programs run for real', () => {
  // Cases / fuzz
  it('should judge each condition as it ran when loops, returns and functions are mixed', () => {
    for (const seed of [1, 2, 3, 4]) {
      const got = judge(seed, false);
      assert.deepEqual([got.never, got.ran, got.regex], [[], [], []]);
      assert.ok(got.ok > 5000 && got.open < got.ok / 50, JSON.stringify(got));
    }
  });

  // Cases / fuzz
  it('should never say that a side did not run when it ran and some calls threw', () => {
    for (const seed of [1, 2, 3, 4]) {
      const got = judge(seed, true);
      assert.deepEqual([got.never, got.regex], [[], []]);
      assert.ok(got.ok > 5000 && got.open < got.ok / 50, `${got.ok} ${got.open}`);
    }
  });
});

describe('any text', () => {
  const TOKENS = ['if', 'else', 'while', 'for', 'do', 'switch', 'case', 'default', '(', ')', '{', '}', '[', ']', ';', ':', ',', '?', '??', '?.', '&&', '||', '!', '=', '=>', '<', '>', '/', '*', '//', '/*', '*/', '`', '${', "'", '"', '\\', 'a', 'b', '1', 'return', '\n'];

  // Cases / fuzz
  it('should give an array when the text is random tokens', () => {
    const r = random(7);
    for (let i = 0; i < 1500; i++) {
      const soup = Array.from({ length: r.int(40) }, () => r.pick(TOKENS)).join(r.pick([' ', '']));
      for (const lang of ['js', 'ts']) {
        let got;
        assert.doesNotThrow(() => { got = conditionsOf(soup, null, lang); }, JSON.stringify(soup));
        assert.ok(Array.isArray(got), JSON.stringify(soup));
      }
    }
  });

  // Cases / fuzz
  it('should give an array when the source is any .mjs file of the skills folder', () => {
    const root = fileURLToPath(new URL('..', import.meta.url));
    const files = readdirSync(root, { recursive: true }).filter(f => f.endsWith('.mjs') && !f.includes('node_modules'));
    assert.ok(files.length > 0);
    for (const f of files) assert.ok(Array.isArray(conditionsOf(readFileSync(join(root, f), 'utf8'), null)), f);
  });
});
