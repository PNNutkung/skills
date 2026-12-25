#!/usr/bin/env node
// Time caps for the test suite in CI (rules/performance.md). Node 22+, no dependencies. Two parts in one file:
//   reporter  node --test --test-reporter=spec --test-reporter-destination=stdout \
//               --test-reporter=./rules/checks/test-time.mjs --test-reporter-destination=test-time.jsonl <files>
//             writes one JSON line per test file, {"file": <path from the cwd>, "ms": <the file's wall time>}, and one for the run, {"suite": <ms>}
//   check     node rules/checks/test-time.mjs test-time.jsonl
//             fails when a file took longer than CHECKS_TEST_FILE_SECONDS_MAX (default 30) or the run longer than CHECKS_TEST_SUITE_SECONDS_MAX
//             (default 120); `unlimited` turns a cap off. Warns (stderr, a GitHub annotation; the exit code does not change) for each file over
//             CHECKS_TEST_FILE_WARN_SECONDS_MAX (default 20, `unlimited` turns it off), and once for the suite over CHECKS_TEST_SUITE_WARN_SECONDS_MAX
//             (default 100, `unlimited` turns it off). Prints one JSON line. Exit 0 ok, 1 over a cap, 2 usage error, no timings, or a flag value
//             that is not valid.
//   cpu       node rules/checks/test-time.mjs test-time.jsonl --cpu test-cpu.txt
//             test-cpu.txt holds "<user> <sys>" CPU seconds of the run (bash: TIMEFORMAT='%U %S'; time ...). Adds "cpu": <user+sys> to the JSON line and
//             prints a GitHub notice `the test suite took W s wall, C CPU-s` (stderr), to follow CPU work over time (CpuTrend, ADR 0017). A missing or
//             garbled file gives a note on stderr instead; it never changes the exit code.
//   gate      timeFiles + gateLines (retro P3): dev-workflow's `next` out of tdd and review, and paired-agent-tdd's final gate time each changed test file (again alone when it
//             failed or was slow beside the others, ADR 0043) and refuse one over CHECKS_TEST_FILE_SECONDS_MAX (a note over CHECKS_TEST_FILE_WARN_SECONDS_MAX), so the CI per-file cap fails before the push.
import { readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runShell, shq } from '../../skills/test-quality/blank.mjs'; // one way to run a shell line in its own process group and stop it

export const FLAG = { file: 'CHECKS_TEST_FILE_SECONDS_MAX', suite: 'CHECKS_TEST_SUITE_SECONDS_MAX', fileWarn: 'CHECKS_TEST_FILE_WARN_SECONDS_MAX', suiteWarn: 'CHECKS_TEST_SUITE_WARN_SECONDS_MAX' };
export const DEFAULT_SECONDS = { file: 30, suite: 120, fileWarn: 20, suiteWarn: 100 };
export class FlagError extends Error {}

/** NAME_MAX: a whole number above 0, or unlimited (null); dflt when unset or empty. Anything else throws a FlagError naming the fix. */
function secondsMax(env, name, dflt) {
  const v = String(env?.[name] ?? '').trim();
  if (!v) return dflt;
  if (v.toLowerCase() === 'unlimited') return null;
  if (/^\d+$/.test(v) && Number(v) > 0) return Number(v);
  throw new FlagError(`${name}=${env[name]} is not valid: use a whole number of seconds above 0, or unlimited`);
}

/** -> { file, suite, fileWarn, suiteWarn }: seconds, or null for no cap (no warning). */
export function readCaps(env = process.env) {
  return Object.fromEntries(Object.keys(FLAG).map(k => [k, secondsMax(env, FLAG[k], DEFAULT_SECONDS[k])]));
}

// The test runner reports each test file as a top-level test named after the file; its duration is the file's wall time.
const isFileEvent = d => d.nesting === 0 && typeof d.file === 'string' && typeof d.name === 'string' && (d.name === d.file || d.file.endsWith(sep + d.name));

/** The reporter (default export, the node:test custom reporter shape). */
export default async function* reporter(source) {
  for await (const e of source) {
    const d = e.data ?? {};
    if (e.type === 'test:complete' && isFileEvent(d)) yield `${JSON.stringify({ file: relative(process.cwd(), d.file), ms: Math.round(d.details?.duration_ms ?? 0) })}\n`;
    else if (e.type === 'test:diagnostic' && d.nesting === 0 && /^duration_ms [\d.]+$/.test(d.message ?? '')) yield `${JSON.stringify({ suite: Math.round(Number(d.message.split(' ')[1])) })}\n`;
  }
}

/** JSONL text -> { files: [{ file, ms }], suiteMs } (suiteMs null when the run line is missing). Throws on a line that is not JSON. */
export function parseTimings(text) {
  const files = [];
  let suiteMs = null;
  for (const [i, line] of String(text ?? '').split('\n').entries()) {
    if (!line.trim()) continue;
    let o;
    try { o = JSON.parse(line); } catch { throw new Error(`line ${i + 1} is not JSON: ${line.slice(0, 80)}`); }
    if (typeof o.file === 'string' && Number.isFinite(o.ms)) files.push({ file: o.file, ms: o.ms });
    else if (Number.isFinite(o.suite)) suiteMs = o.suite;
  }
  return { files, suiteMs };
}

/** -> { ok, over: [{ file|suite, sec, max }], warn: [{ file, sec, max }] (files over caps.fileWarn; never fails), suiteWarn: { sec, max } | null
 *  (the suite over caps.suiteWarn; never fails), slowest: top 5 files, suiteSec } */
export function checkTimings({ files, suiteMs }, caps) {
  const sec = ms => Math.round(ms / 100) / 10;
  const over = [];
  for (const f of files) if (caps.file !== null && f.ms > caps.file * 1000) over.push({ file: f.file, sec: sec(f.ms), max: caps.file });
  if (suiteMs !== null && caps.suite !== null && suiteMs > caps.suite * 1000) over.push({ suite: true, sec: sec(suiteMs), max: caps.suite });
  const warn = caps.fileWarn === null ? [] : files.filter(f => f.ms > caps.fileWarn * 1000).map(f => ({ file: f.file, sec: sec(f.ms), max: caps.fileWarn }));
  const suiteWarn = suiteMs !== null && caps.suiteWarn != null && suiteMs > caps.suiteWarn * 1000 ? { sec: sec(suiteMs), max: caps.suiteWarn } : null;
  const slowest = [...files].sort((a, b) => b.ms - a.ms).slice(0, 5).map(f => ({ file: f.file, sec: sec(f.ms) }));
  return { ok: over.length === 0, over, warn, suiteWarn, slowest, suiteSec: suiteMs === null ? null : sec(suiteMs) };
}

/** One GitHub Actions warning annotation per warned file, and one for the suite (shown in the CI UI). */
// GitHub workflow-command escaping (@actions/core): data escapes %, CR, LF; a property value also escapes : and ,.
const escapeData = v => String(v).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const escapeProperty = v => escapeData(v).replace(/:/g, '%3A').replace(/,/g, '%2C');
const capText = cap => (cap == null ? 'no cap' : `cap ${cap} s`);
export const warnLines = (warn, caps, suiteWarn = null) => [
  ...warn.map(w => `::warning file=${escapeProperty(w.file)}::${escapeData(w.file)} took ${w.sec} s, over the warn level of ${w.max} s (${capText(caps.file)})`),
  ...(suiteWarn ? [`::warning::the test suite took ${suiteWarn.sec} s, over the warn level of ${suiteWarn.max} s (${capText(caps.suite)})`] : []),
];

/** The CPU file of the run -> { cpu: user+sys seconds, to a tenth } or { note } when it is missing or does not hold two plain numbers. Never throws. */
export function readCpu(path) {
  let text;
  try { text = readFileSync(path, 'utf8'); } catch (e) { return { note: `note: no CPU time for the trend: cannot read ${path}: ${e.code ?? e.message}` }; }
  const m = /^\s*(\d+(?:\.\d+)?)[ \t]+(\d+(?:\.\d+)?)\s*$/.exec(text);
  if (!m) return { note: `note: no CPU time for the trend: ${path} does not hold "<user> <sys>" seconds: ${JSON.stringify(text.slice(0, 40))}` };
  return { cpu: Math.round((Number(m[1]) + Number(m[2])) * 10) / 10 };
}

const USAGE = 'usage: test-time.mjs <timings.jsonl> [--cpu <cpu.txt>] (timings written by this file as a node --test reporter)';
/** The check CLI: argv after the script, env -> { code, out, notes } (notes: lines for stderr that change nothing) */
export function main(argv, env = process.env) {
  const args = [...argv];
  const at = args.indexOf('--cpu');
  const cpuFile = at === -1 ? null : args.splice(at, 2)[1];
  if (args.length !== 1 || args[0].startsWith('-') || (at !== -1 && (cpuFile === undefined || cpuFile.startsWith('-')))) return { code: 2, out: { ok: false, error: USAGE }, notes: [] };
  let caps, timings;
  try { caps = readCaps(env); } catch (e) { return { code: 2, out: { ok: false, error: e.message }, notes: [] }; }
  try { timings = parseTimings(readFileSync(args[0], 'utf8')); } catch (e) { return { code: 2, out: { ok: false, error: `cannot read ${args[0]}: ${e.message}` }, notes: [] }; }
  if (!timings.files.length) return { code: 2, out: { ok: false, error: `no test file timings in ${args[0]}: did the reporter run?` }, notes: [] };
  const r = checkTimings(timings, caps);
  const cpu = cpuFile === null ? {} : readCpu(cpuFile);
  return { code: r.ok ? 0 : 1, out: { ...r, caps, ...('cpu' in cpu && { cpu: cpu.cpu }) }, notes: cpu.note ? [cpu.note] : [] };
}

// ---------------------------------------------------------------- the gate use (retro P3)

/** [{file, ms}] of the changed test files -> { errors (over caps.file), notes (over caps.fileWarn, under caps.file) }: the gate's lines. */
export function gateLines(files, caps) {
  const r = checkTimings({ files, suiteMs: null }, caps), over = new Set(r.over.map(o => o.file));
  return {
    errors: r.over.map(o => `test time: ${o.file} took ${o.sec} s, over the CI per-file cap of ${o.max} s (${FLAG.file}): split the file or make its tests faster before the push`),
    notes: r.warn.filter(w => !over.has(w.file)).map(w => `test time: ${w.file} took ${w.sec} s, over the warn level of ${w.max} s (${FLAG.fileWarn}; CI ${capText(caps.file)})`),
  };
}

/** Runs each test file with cmd ({file}) in cwd, up to `jobs` at a time, and times it -> [{ file, ms }] in the order of files (ADR 0043). Other files only make a
 *  file slower, so a passing time under each level that is set is good. A file that failed, was stopped or took longer runs again alone after them, and that time
 *  counts; when that run fails too, the longer time counts: a run that fails at once on what the first run left behind says nothing about the time.
 *  A run that passes caps.file + 5 s is stopped (it is over the cap then; test-quality's runShell kills its process group); no cap: a day.
 *  A failing test is not reported here: the gate's other checks judge the result. */
export async function timeFiles({ files, cmd, cwd, env = process.env, caps, jobs = availableParallelism() }) {
  const level = 1000 * Math.min(...[caps.file, caps.fileWarn].map(c => c ?? Infinity)), limit = caps.file === null ? 86_400 : caps.file + 5, runEnv = { ...env };
  delete runEnv.NODE_TEST_CONTEXT; // an outer node --test would turn the child's node --test into a silent subtest runner
  const time = async file => {
    const t0 = performance.now();
    const { exit } = await runShell(cmd.replaceAll('{file}', () => shq(file)), { cwd, env: runEnv, timeout: limit });
    return { file, ms: Math.round(performance.now() - t0), exit };
  };
  const out = new Array(files.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(Math.max(1, jobs || 1), files.length) }, async () => { while (next < files.length) { const i = next++; out[i] = await time(files[i]); } }));
  for (const [i, r] of out.entries()) {
    if (r.exit === 0 && r.ms <= level) continue;
    const alone = await time(r.file);
    out[i] = alone.exit === 0 ? alone : { file: r.file, ms: Math.max(r.ms, alone.ms) };
  }
  return out.map(({ file, ms }) => ({ file, ms }));
}

/** The GitHub notice for the CPU trend, or none when the CPU time is unknown. */
export const cpuNotice = out => (Number.isFinite(out?.cpu) ? [`::notice::the test suite took ${out.suiteSec ?? '?'} s wall, ${out.cpu} CPU-s`] : []);

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { code, out, notes } = main(process.argv.slice(2));
  for (const line of [...warnLines(out.warn ?? [], out.caps ?? {}, out.suiteWarn), ...notes, ...cpuNotice(out)]) console.error(line);
  console.log(JSON.stringify(out));
  process.exitCode = code;
}
