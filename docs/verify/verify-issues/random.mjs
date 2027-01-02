// Runs small random programs for real and compares each verdict of the condition check with what the program itself wrote down (ADR 0054, outcome O8):
//   node docs/verify/verify-issues/random.mjs [programs] [throws]   (throws: with functions that throw)
// The programs are the ones of the fuzz test, 3 functions each, from seed 1 on, so each run judges the same programs. A program that fails or has no case is an error.
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join } from 'node:path';
import { program } from '../../../skills/test-quality/fixtures/programs.mjs';
import { caseCounts, conditionsOf, readReports } from '../../../skills/test-quality/conditions.mjs';

const PROGRAMS = Number(process.argv[2] ?? 6633), THROWS = process.argv[3] === 'throws';
if (!(PROGRAMS > 0)) { console.error('the number of programs must be above 0'); process.exit(2); }

// mulberry32, as in conditions.fuzz.test.mjs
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

const sum = { programs: 0, judged: 0, right: 0, 'cannot be told': 0, 'wrong "never"': 0, 'wrong "ran"': 0 }, examples = [];
async function judge(seed) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'random-'))), file = join(dir, 'a.mjs'), cov = join(dir, 'cov'), out = join(dir, 'seen.json');
  try {
    const source = program(random(seed), { throws: THROWS, functions: 3 });
    writeFileSync(file, source);
    await new Promise((done, fail) => { execFile(process.execPath, [file, out], { env: { ...process.env, NODE_V8_COVERAGE: cov } }, e => (e ? fail(new Error(`program ${seed} failed: ${e.message}`)) : done())); });
    const seen = JSON.parse(readFileSync(out, 'utf8')), cases = conditionsOf(source, null), counts = caseCounts(cases, readReports(cov, [file]).get(file));
    cases.forEach((c, i) => {
      const m = /^(?:o\()?v\((\d+)\)\)?$/.exec(c.text); // v(n) writes down what it gave
      if (!m || c.kind === 'loop') return;
      const real = seen[`${m[1]} ${c.kind === 'nullish' ? String(c.case === 'null') : c.case}`] ?? 0, n = counts[i];
      const verdict = n === null ? 'cannot be told' : !n === !real ? 'right' : n ? 'wrong "ran"' : 'wrong "never"';
      sum.judged += 1;
      sum[verdict] += 1;
      if (verdict.startsWith('wrong') && examples.length < 5) examples.push(`${verdict} in program ${seed}: ${source.split('\n')[c.line - 1]}`);
    });
    sum.programs += 1;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
let seed = 0;
await Promise.all(Array.from({ length: availableParallelism() }, async () => { while (seed < PROGRAMS) await judge(++seed); }));
if (sum.judged < PROGRAMS) { console.error(`only ${sum.judged} verdicts: the programs are wrong`); process.exit(1); }
for (const [k, n] of Object.entries(sum)) console.log(`${k}: ${n}`);
for (const e of examples) console.log(e);
