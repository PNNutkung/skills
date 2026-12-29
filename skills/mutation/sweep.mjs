// The safety net of select 'coverage' (ADR 0042 A3): coverage can miss a program that a test starts with an empty environment or kills. So all survivors are
// planted at once in one copy of the tree, and each test file that was left out runs once. A file that fails is narrowed down by halves to single survivors,
// and only the normal run of one single mutant can turn a survivor into killed: many bugs at once prove nothing about one of them.
import { readFileSync, lstatSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pool } from './proc.mjs';

const NARROW_ALONE = 3; // so few survivors run one by one at once

/** Plants the mutants (one per line) in a fresh tree. The host may write here only because no tested code has run in this tree yet. */
export function plant(tree, mutants) {
  for (const file of new Set(mutants.map(m => m.file))) {
    const at = join(tree, file);
    if (!lstatSync(at).isFile()) throw new Error(`not a regular file: ${file}`);
    const lines = readFileSync(at, 'utf8').split('\n');
    for (const m of mutants) if (m.file === file) lines[m.line - 1] = m.newLine;
    writeFileSync(at, lines.join('\n'));
  }
}

/** The rounds: no two mutants of one round share a line. */
export function rounds(mutants) {
  const out = [], seen = new Map();
  for (const m of mutants) {
    const line = JSON.stringify([m.file, m.line]), n = seen.get(line) ?? 0;
    seen.set(line, n + 1);
    (out[n] ??= []).push(m);
  }
  return out;
}

/**
 * entries: [{ mutant, left: tests to check }]. deps: jobs; sec(test) -> its normal time; newTree() / discard(tree); runTest(tree, test) -> { exit, aborted };
 * single(tree, mutant, test) -> the verdict of the normal run, on a survivor with passed: the tests that count; stopped() -> true when the run must end; tried(mutant, test): the mutant passed this test;
 * testDone(test): this test has run against all its survivors; found(mutant, verdict); unclear(mutant, verdict): a run that is neither a pass nor a kill; roundDone(mutants). -> { tests, survivors, found }
 */
export async function sweep(entries, { jobs, sec, newTree, discard, runTest, single, stopped, tried, testDone, found, unclear, roundDone }) {
  const leftOf = new Map(entries.map(e => [e.mutant, new Set(e.left)]));
  const dead = new Set(), ran = new Set();
  const withTree = async (mutants, fn) => {
    const tree = await newTree();
    try { if (mutants) plant(tree, mutants); return await fn(tree); } finally { discard(tree); }
  };
  const alone = async (m, test) => {
    if (dead.has(m) || stopped()) return;
    const v = await withTree(null, tree => single(tree, m, test));
    if (v.result === 'survived') { if (v.passed.includes(test)) tried(m, test); }
    else if (['killed', 'timeout'].includes(v.result) && !dead.has(m)) { dead.add(m); found(m, v); }
    else if (['inconclusive', 'unverifiable'].includes(v.result)) unclear?.(m, v);
  };
  const narrow = async (list, test) => {
    const live = list.filter(m => !dead.has(m));
    if (live.length <= NARROW_ALONE) { for (const m of live) await alone(m, test); return; }
    const mid = Math.ceil(live.length / 2);
    for (const half of [live.slice(0, mid), live.slice(mid)]) {
      if (stopped()) return;
      const r = await withTree(half, tree => runTest(tree, test));
      if (r.aborted) return;
      if (r.exit === 0) for (const m of half) tried(m, test);
      else await narrow(half, test);
    }
  };
  for (const round of rounds(entries.map(e => e.mutant))) {
    const tests = [...new Set(round.flatMap(m => [...leftOf.get(m)]))].sort((a, b) => sec(b) - sec(a)); // the slowest first: no long file at the end
    const trees = new Map(); // worker -> its tree with all live survivors of the round; made again after a failure or a find
    const free = Array.from({ length: jobs }, (_, i) => i);
    try {
      await pool(tests, jobs, async test => {
        const mine = round.filter(m => !dead.has(m) && leftOf.get(m).has(test));
        if (!mine.length || stopped()) return;
        const slot = free.pop();
        try {
          let kept = trees.get(slot);
          if (kept && kept.mutants.some(m => dead.has(m))) { discard(kept.tree); trees.delete(slot); kept = undefined; }
          if (!kept) {
            const mutants = round.filter(m => !dead.has(m));
            kept = { tree: await newTree(), mutants };
            trees.set(slot, kept);
            plant(kept.tree, mutants);
          }
          ran.add(test);
          const r = await runTest(kept.tree, test);
          if (r.aborted) return;
          if (r.exit === 0) { for (const m of mine) tried(m, test); return; }
          discard(kept.tree);
          trees.delete(slot);
          await narrow(mine, test);
        } finally { free.push(slot); testDone(test); }
      });
    } finally { for (const { tree } of trees.values()) discard(tree); }
    roundDone(round.filter(m => !dead.has(m)));
    if (stopped()) break;
  }
  return { tests: ran.size, survivors: entries.length, found: dead.size };
}
