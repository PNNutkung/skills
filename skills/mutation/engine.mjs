// The mutation engine (ADR 0011): runMutation(opts) -> Promise<Result>. It mutates the lines a change touched (mutants.mjs) and runs the tests against each mutant,
// through the runner given by path (a sandbox runner, or paired-agent-tdd's direct-run.mjs ...). A mutant every test still passes ("survived") is a
// test gap with a reproducible proof: its `run` is the runner's ledger id.
// No env reads: every switch is an option, so each caller (the review probe, paired-agent-tdd, dev-workflow, cli.mjs) reads its own flags.
// A usage error throws UsageError; a run result (survivors, no sandbox, nothing to mutate) is data, never a throw.
// The host NEVER writes into a tree that tested code has run in: a test can swap a file or a directory for a symlink, and a host-side restore would follow it out of
// the tree. So a mutant is applied AND undone by the command the runner runs (where such a write is refused); a tree whose run did not end cleanly (timeout, kill,
// no stamp) is deleted and extracted again instead of repaired.
// ADR 0031 changed only the touchedLines call (renames, A18); its own tests are in mutants.renames.test.mjs.
// allow: NoData A18
// ADR 0042: select 'coverage' runs a mutant only against the test files that ran its line in the baseline (coverage.mjs), then the sweep (sweep.mjs) plants all
// survivors at once against the test files that were left out; earlier survivors run only against tests that are new or changed (keys.mjs).
// ADR 0046: sweepOver 'given' sweeps over every usable test file; `rounds` lets a budget start again while something is open; with select 'coverage' a survivor
// whose test files did not all run when the time ended is `skipped`, never `survived`.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { PYHOOK, byLine, coverageRun, readCoverage, testsReaching } from './coverage.mjs';
import { applyMarks, readMarks } from './equivalent.mjs';
import { earlierSurvivors, testKeysOf } from './keys.mjs';
import { fileRanges, generateMutants, sample, touchedLines } from './mutants.mjs';
import { DOC, NO_SANDBOX, TEST, TIMEOUT, changes, clear, editableRoots, extract, gitOut, isSource, pool, readBaseline, rel, runIdentity, runIn, shq } from './proc.mjs';
import { scoreOf } from './score.mjs';
import { testsFor, testsImporting } from './select.mjs';
import { sweep } from './sweep.mjs';

export class UsageError extends Error {
  constructor(message) { super(message); this.name = 'UsageError'; }
}
const PATCH_FAILED = 125;
const SELECT = ['imports', 'all', 'coverage'], HANG = ['fixed', 'baseline'], SWEEP = ['linked', 'given'];
const TIMER_MAX_MS = 2 ** 31 - 1; // a longer setTimeout fires at once
const HANG_TIMES = 5, HANG_EXTRA_SEC = 10;
// so many times longer may the limit of now be before a hang that an earlier run saw runs again
const SLACK = { baseline: 2, fixed: 1 };
export const HANG_MIN_SEC = 30;
/** The time limit of a mutant run of a test file that takes `sec` with no mutant (ADR 0042 A4); unknown sec: the full timeout. */
export const hangSeconds = (sec, timeout) => (sec === undefined ? timeout : Math.min(timeout, Math.max(HANG_MIN_SEC, Math.ceil(HANG_TIMES * sec + HANG_EXTRA_SEC))));

const usage = msg => { throw new UsageError(msg); };
const isInt = (v, min) => Number.isInteger(v) && v >= min;
const strings = (v, name) => {
  if (v === undefined) return [];
  if (!Array.isArray(v) || !v.every(x => typeof x === 'string')) usage(`${name} must be a list of strings`);
  return v;
};

/** opts -> the validated run options; throws UsageError */
function options(opts) {
  const o = { ...opts };
  if (typeof o.repo !== 'string' || !o.repo) usage('repo is required');
  if (!existsSync(o.repo)) usage(`repo not found: ${o.repo}`);
  o.repo = resolve(o.repo);
  o.head ??= 'HEAD';
  if (typeof o.head !== 'string' || !o.head) usage('head must be a revision');
  if (o.files !== undefined) {
    try { o.files = typeof o.files === 'string' ? fileRanges(o.files) : o.files instanceof Map ? o.files : usage('files must be a spec like a.py:10-40,b.py'); } catch (e) { usage(e.message); }
    if (!o.files.size) usage('files names no file');
  } else if (typeof o.base !== 'string' || !o.base) usage('base (or files) is required');
  if (typeof o.cmd !== 'string' || !o.cmd.includes('{file}')) usage('cmd must be a command that contains {file}');
  if (typeof o.runner !== 'string' || !o.runner) usage('runner (a path) is required');
  o.runner = resolve(o.runner);
  if (!o.inproc && !existsSync(o.runner)) usage(`runner not found: ${o.runner}`);
  o.max ??= 'unlimited';
  if (o.max !== 'unlimited' && !isInt(o.max, 1)) usage(`max must be a whole number from 1 or "unlimited", got ${String(o.max)}`);
  o.budget ??= 'none';
  if (o.budget !== 'none' && !(typeof o.budget === 'number' && o.budget >= 0 && Number.isFinite(o.budget))) usage(`budget must be seconds from 0 or "none", got ${String(o.budget)}`);
  o.jobs ??= availableParallelism();
  if (!isInt(o.jobs, 1)) usage(`jobs must be a whole number from 1, got ${String(o.jobs)}`);
  o.timeout ??= 120;
  if (!isInt(o.timeout, 1)) usage(`timeout must be a whole number of seconds from 1, got ${String(o.timeout)}`);
  o.scoreMin ??= 100;
  if (typeof o.scoreMin !== 'number' || Number.isNaN(o.scoreMin) || o.scoreMin < 0 || o.scoreMin > 100) usage(`scoreMin must be a number from 0 to 100, got ${String(o.scoreMin)}`);
  if (o.onProgress !== undefined && typeof o.onProgress !== 'function') usage('onProgress must be a function');
  o.select ??= 'imports';
  if (!SELECT.includes(o.select)) usage(`select must be one of ${SELECT.join(', ')}, got ${String(o.select)}`);
  o.hangLimit ??= 'fixed';
  if (!HANG.includes(o.hangLimit)) usage(`hangLimit must be one of ${HANG.join(', ')}, got ${String(o.hangLimit)}`);
  o.sweepOver ??= 'linked';
  if (!SWEEP.includes(o.sweepOver)) usage(`sweepOver must be one of ${SWEEP.join(', ')}, got ${String(o.sweepOver)}`);
  o.rounds ??= 1;
  if (!isInt(o.rounds, 1)) usage(`rounds must be a whole number from 1, got ${String(o.rounds)}`);
  for (const name of ['onStart', 'onSwept']) if (o[name] !== undefined && typeof o[name] !== 'function') usage(`${name} must be a function`);
  if (o.killExits !== undefined && (!Array.isArray(o.killExits) || !o.killExits.every(n => isInt(n, 1) && n <= 255))) usage('killExits must be a list of integers 1-255');
  o.tests = o.tests === undefined ? undefined : strings(o.tests, 'tests').map(t => { try { return rel(t); } catch (e) { return usage(e.message); } });
  if (o.files && !o.tests?.length) usage('tests are required with files');
  o.env = [...strings(o.env, 'env')];
  for (const e of o.env) if (!/^[A-Za-z_]\w*=/.test(e)) usage(`env wants K=V, got ${e}`);
  o.link = strings(o.link, 'link').map(n => { try { return rel(n); } catch (e) { return usage(e.message); } });
  o.extraRo = strings(o.ro, 'ro').map(p => resolve(p));
  o.reuse ??= [];
  if (!Array.isArray(o.reuse) || !o.reuse.every(x => typeof x === 'string' || (typeof x === 'object' && x !== null && !Array.isArray(x)))) usage('reuse must be a list of paths or Results');
  if (o.first !== undefined && !Array.isArray(o.first)) usage('first must be a list of tiers, each a list of test files');
  o.first = (o.first ?? []).map(tier => strings(tier, 'first').map(t => { try { return rel(t); } catch (e) { return usage(e.message); } }));
  if (o.equivalent !== undefined && typeof o.equivalent !== 'string') usage('equivalent must be a path');
  o.budgetStrict ??= true;
  if (o.slots !== undefined && o.slots !== null && typeof o.slots !== 'function') usage('slots must be a limiter function');
  return o;
}

// A pristine tree: HEAD extracted by git (symlink-safe), plus the linked dirs (venv ...) as symlinks to the real ones.
// sources: this run's extract cache (proc.extract): HEAD is extracted once per run, every tree is a copy of that.
async function newTree(o, scratch, linked, sources) {
  const tree = mkdtempSync(join(scratch, 'mut-'));
  await extract(o.repo, o.head, tree, sources);
  o.link.forEach((name, i) => { clear(tree, name); symlinkSync(linked[i], join(tree, name)); });
  return tree;
}
// rmSync unlinks a symlink instead of following it; a tree that cannot be fully removed (tested code chmod'ed it) is simply left behind: scratch is disposable
const discard = tree => { try { rmSync(tree, { recursive: true, force: true }); } catch { /* left behind */ } };

// The test command, then one line naming the mutant and the exit code. It lands in the runner's ledger output, so even a quiet pass (a survivor) is a citable
// proof: {mode: executed, ref: <run>, exit: 0, quote: 'ZT-MUTANT <id> <file>:<line> <op> exit=0'}, and the id is a hash of the mutation, so it names it exactly.
const stamp = m => `ZT-MUTANT ${m.id} ${m.file}:${m.line} ${m.op} exit=`;
// patch (keep a copy, rewrite the one line) ; run the tests ; put the copy back ; stamp. All of it inside the runner, in the tree.
function wrap(command, m) {
  const at = m.file.startsWith('-') ? `./${m.file}` : m.file; // ./ keeps a name that starts with - from being read as an option by cp, head and tail (other names keep the old bytes)
  const f = shq(at), orig = shq(`${at}.zt-orig`), next = shq(`${at}.zt-new`);
  const apply = `cp ${f} ${orig} && { head -n ${m.line - 1} ${f}; printf '%s\\n' ${shq(m.newLine)}; tail -n +${m.line + 1} ${f}; } > ${next} && cat ${next} > ${f}`;
  return `${apply} || { rm -f ${orig} ${next}; exit ${PATCH_FAILED}; }; ( ${command} ); zt=$?; cat ${orig} > ${f}; rm -f ${orig} ${next}; printf '%s%s\\n' ${shq(stamp(m))} "$zt"; exit "$zt"`;
}
const finished = (m, r) => r.tail.includes(`ZT-MUTANT ${m.id}`); // the stamp is printed after the restore: no stamp, no trust in the tree
const verdict = (m, result, r) => ({ result, by: r.by, exit: r.exit, run: r.run, quote: `${stamp(m)}${r.exit}`, dirty: !finished(m, r) });

// one mutant, run against the selected test files until one fails
async function tryMutant(o, tree, mutant, tests) {
  if (!tests.length) return { result: 'survived', reason: o.select === 'coverage' ? 'no test file ran this line' : 'no test file imports this file', dirty: false };
  let last;
  for (const t of tests) {
    last = await runIn({ ...o, timeout: o.limitOf(t) }, tree, wrap(o.cmd.replaceAll('{file}', () => shq(t)), mutant));
    if (last.aborted) return { result: 'skipped' }; // stopped by the budget, the caller or a signal: it decided nothing
    o.onRun();
    if (last.exit === NO_SANDBOX) return { result: 'unverifiable', reason: 'no sandbox', dirty: false };
    if (last.exit === PATCH_FAILED) return { result: 'inconclusive', reason: 'the mutant could not be applied in the tree', dirty: true };
    if (last.exit === TIMEOUT) return { ...verdict(mutant, 'timeout', { ...last, by: t }), limit: o.limitOf(t), dirty: true }; // a mutant that hangs the tests is caught; the restore never ran
    if (last.exit !== 0) {
      const kill = !o.killExits || o.killExits.includes(last.exit);
      return verdict(mutant, kill ? 'killed' : 'inconclusive', { ...last, by: t });
    }
  }
  return verdict(mutant, 'survived', last);
}

// files -> Map(path -> line numbers) like changedLines, each range clamped to the file's length at head; null = every line
function wholeFiles(o) {
  const touched = new Map();
  for (const [path, ranges] of o.files) {
    const count = gitOut(o.repo, ['show', `${o.head}:${path}`]).toString('utf8').split('\n').length;
    const lines = new Set((ranges ?? [[1, count]]).flatMap(([a, b]) => Array.from({ length: Math.max(0, Math.min(b, count) - a + 1) }, (_, i) => a + i)));
    touched.set(path, [...lines].sort((x, y) => x - y));
  }
  return touched;
}

// The bytes of each mutated file at head, as git blob ids: a reused verdict holds only for the same bytes
const blobOf = (o, path) => gitOut(o.repo, ['rev-parse', '--verify', `${o.head}:${path}`]).toString().trim();

// the blob of a test file at head, or null when head has no such file (the baseline then finds it not usable)
const testBlobOf = (o, path) => { try { return blobOf(o, path); } catch { return null; } };

// The earlier Results of opts.reuse; a file that cannot be read or is not JSON gives nothing.
const readResults = reuse => reuse.flatMap(r => { if (typeof r !== 'string') return [r]; try { return [JSON.parse(readFileSync(r, 'utf8'))]; } catch { return []; } });

// Killed verdicts of earlier Results, by mutant id, only where that Result saw the same bytes of the mutated file AND of the test file that killed it
// (testBlobs[by]): a test weakened since then must kill again. A Result with no testBlobs, or a document that is not a Result, gives nothing.
// A Result of another test command (doc.cmd) gives nothing either.
// A hang can be a busy machine: it counts again only while a stopped run goes on (doc.stopped, dev-workflow's journal), never from a finished Result.
function reusable(docs, blobs, testBlobs, verdicts, cmd) {
  const out = new Map();
  for (const doc of docs) {
    const seen = doc?.blobs, seenTests = doc?.testBlobs;
    if (!Array.isArray(doc?.mutants) || typeof seen !== 'object' || seen === null || typeof seenTests !== 'object' || seenTests === null || (doc.cmd !== undefined && doc.cmd !== cmd)) continue;
    for (const m of doc.mutants) {
      if (!verdicts.includes(m?.result) || (m.result === 'timeout' && doc.stopped !== true) || typeof m.id !== 'string' || typeof m.file !== 'string') continue;
      if (!blobs[m.file] || seen[m.file] !== blobs[m.file]) continue;
      if (typeof m.by !== 'string' || !testBlobs[m.by] || seenTests[m.by] !== testBlobs[m.by]) continue;
      out.set(m.id, m);
    }
  }
  return out;
}
// a verdict of an earlier run as this run reports it: its proof, and that no test ran for it now
const again = (m, was, result) => {
  const out = { ...m, result };
  for (const k of ['by', 'run', 'quote', 'limit', 'reason']) if (was[k] !== undefined) out[k] = was[k];
  return { ...out, reused: true };
};

const NO_TESTS = { run: [], notUsable: [] };

// FinalSpeed: the order only says which test file runs first. A killed mutant stops at the first failing file, so a good first guess saves runs;
// a survivor still runs every file, so nothing is skipped. Shortest baseline time first (a reused baseline has no times: the given order stands).
function byTime(list, tests, base) {
  const sec = new Map(tests.map((t, i) => [t, base[i].sec ?? 0]));
  return list.map((t, i) => [t, i]).sort((a, b) => sec.get(a[0]) - sec.get(b[0]) || a[1] - b[1]).map(([t]) => t);
}
// The caller's tiers (opts.first) run before the rest, tier by tier; inside a tier and inside the rest the baseline-time order stands.
// Only the order changes: a file named in no tier still runs, so a survivor still runs every file.
function byTier(list, tiers) {
  if (!tiers.length) return list;
  const first = tiers.flatMap(tier => { const set = new Set(tier); return list.filter(t => set.has(t)); });
  const seen = new Set(first);
  return [...new Set(first), ...list.filter(t => !seen.has(t))];
}
const killerFirst = (list, killer) => (killer && list.includes(killer) ? [killer, ...list.filter(t => t !== killer)] : list);

// One test file with no mutant. records (select coverage): the run writes its coverage into a folder beside the tree, read and deleted at once. That folder is the
// only thing outside its tree that a sandboxed test may write; hook: the copy of the Python hook, which it may only read.
async function baselineRun(o, tree, test, scratch, records, hook) {
  const cmd = o.cmd.replaceAll('{file}', () => shq(test));
  if (!records) return runIn(o, tree, cmd);
  const dir = mkdtempSync(join(scratch, 'cov-'));
  const r = await runIn({ ...o, rw: [dir], ro: [...o.ro, hook], env: [...o.env, ...coverageRun(dir, tree, o.env, hook)] }, tree, cmd); // the last value of a name counts
  records.set(test, readCoverage(dir, tree));
  discard(dir);
  return r;
}

// How many test files gave which kind of record; `file`: they ran a mutated source, but no line positions can be trusted.
function coverageCounts(records, texts) {
  const n = { line: 0, file: 0, none: 0, nocov: 0, partial: 0 };
  for (const r of records.values()) {
    const hit = [...texts].filter(([f]) => r.files.has(f));
    if (r.state !== 'ok') n[r.state]++;
    else if (hit.length && hit.every(([f, text]) => !byLine(f, r.files.get(f), text))) n.file++;
    else n.line++;
  }
  return n;
}

// The sweep over the survivors without a mark: changes `results` in place. -> its counts, or null when there was nothing to check
async function sweepSurvivors({ marks, picked, results, pick, stopped, again, onSwept, ...deps }) {
  const marked = applyMarks(results, marks), at = new Map(), triedOf = new Map(), changed = new Set(), passed = new Map();
  const entries = picked.flatMap((m, i) => {
    if (marked[i].result !== 'survived') return [];
    at.set(m, i);
    triedOf.set(m, new Set(results[i].tried));
    const left = pick(m).left.filter(t => !triedOf.get(m).has(t));
    return left.length ? [{ mutant: m, left }] : [];
  });
  if (!entries.length || stopped()) return null;
  return sweep(entries, { ...deps, discard, stopped,
    tried: (m, t) => { triedOf.get(m).add(t); changed.add(m); passed.set(t, [...(passed.get(t) ?? []), m.id]); },
    testDone: t => { if (passed.has(t)) onSwept?.({ test: t, ids: passed.get(t) }); passed.delete(t); },
    found: (m, { dirty, ...v }) => { const { newLine, ...rest } = m; results[at.get(m)] = { ...rest, ...v }; changed.delete(m); again(at.get(m)); },
    roundDone: list => { for (const m of list) if (changed.delete(m)) { const i = at.get(m); results[i] = { ...results[i], tried: [...triedOf.get(m)].sort() }; again(i); } } });
}

/** -> Promise<Result> {available, mutants[], score, pass, reason?, tests: {run, notUsable}, blobs, testBlobs, baseline?,
 *  cmd?, testKeys?, coverage?, noCoverage?, sweep?, interrupted?}; a usage error throws UsageError. interrupted: a signal ends this process, nothing more was decided */
const NO_USABLE = 'no changed test file passes on HEAD';

/** Runs a command outside the sandbox. -> its exit code, null when it was stopped. A caller with a signal gets the whole process group stopped; without one, the
 * command stays in the group of this process, so that a Ctrl-C reaches it. */
function runOutside(o, command) {
  if (o.signal?.aborted) return null;
  return new Promise(done => {
    const group = !!o.signal, p = spawn('sh', ['-c', command], { cwd: o.repo, stdio: 'ignore', detached: group });
    const stop = () => { try { process.kill(group ? -p.pid : p.pid, 'SIGKILL'); } catch { /* it is gone */ } };
    const timer = setTimeout(stop, o.timeout * 1000), end = code => { clearTimeout(timer); o.signal?.removeEventListener('abort', stop); done(code); };
    o.signal?.addEventListener('abort', stop, { once: true });
    p.on('error', () => end(null));
    p.on('exit', end);
  });
}

/** Why no test passed on HEAD. When the first test passes outside the sandbox, the sandbox is the likely cause: say so and name the fix (retro of issue #45). */
async function noUsableReason(o, tests) {
  const file = tests[0];
  if (!file) return NO_USABLE;
  if (await runOutside(o, o.cmd.replaceAll('{file}', () => shq(file))) !== 0) return NO_USABLE;
  return `${NO_USABLE} inside the sandbox, but ${file} passes outside it: the sandbox lacks a tool or a mount (install bubblewrap; give --ro <folder> for a tool outside /usr, such as node in ${dirname(process.execPath)})`;
}

export async function runMutation(opts = {}) {
  const o = options(opts);
  const cover = o.select === 'coverage', keyed = cover || Boolean(o.onStart); // keyed: survivors carry `tried`, so a later run can go on from them (ADR 0042)
  const identity = o.baselineFrom && !cover && runIdentity(o); // the caller's environment, as testprobe.mjs saw it
  if (!o.env.some(e => e.startsWith('PYTHONDONTWRITEBYTECODE='))) o.env.push('PYTHONDONTWRITEBYTECODE=1'); // a same-size edit in the same second would run stale .pyc
  const marks = o.equivalent ? readMarks(o.equivalent) : [];
  const finish = (extra, mutants = []) => {
    const judged = applyMarks(mutants, marks);
    const score = scoreOf(judged, { min: o.scoreMin });
    return { available: 0, tests: NO_TESTS, blobs: {}, testBlobs: {}, ...extra, mutants: judged, score, pass: score.pass };
  };

  let tests = o.tests, touched;
  if (o.files) touched = wholeFiles(o); // no diff: the named files at head
  else {
    const changed = changes(o.repo, o.base, o.head);
    const sources = changed.filter(c => isSource(c.path) && (c.status === 'A' || c.status === 'M') && c.mode !== '120000' && c.mode !== '160000').map(c => c.path);
    tests ??= changed.filter(c => c.status !== 'D' && TEST.test(c.path) && !DOC.test(c.path)).map(c => c.path);
    if (!tests.length) return finish({ reason: 'no changed test files' });
    if (!sources.length) return finish({ reason: 'no changed source files' });
    touched = touchedLines(o.repo, o.base, o.head, sources); // a moved file counts only its edits (ADR 0031 A18)
  }
  const texts = new Map([...touched.keys()].sort().map(p => [p, gitOut(o.repo, ['show', `${o.head}:${p}`]).toString('utf8')]));
  const all = [...texts].flatMap(([p, text]) => generateMutants(p, text, touched.get(p)));
  if (!all.length) return finish({ reason: 'no mutable changed lines (only python, javascript/typescript and c-like sources are mutated)' });
  const picked = o.max === 'unlimited' ? sample(all, all.length) : sample(all, o.max);
  const blobs = Object.fromEntries([...new Set(picked.map(m => m.file))].sort().map(f => [f, blobOf(o, f)]));
  const testBlobs = Object.fromEntries(tests.map(t => [t, testBlobOf(o, t)]).filter(([, b]) => b));
  const docs = readResults(o.reuse), earlier = reusable(docs, blobs, testBlobs, keyed ? ['killed', 'timeout'] : ['killed'], o.cmd);

  const ownScratch = !o.scratch;
  const scratchDir = o.scratch ? resolve(o.scratch) : mkdtempSync(join(tmpdir(), 'mutation-'));
  const sources = new Map(); // this run's extracted HEAD (proc.extract cache): never shared with another run
  try {
    mkdirSync(scratchDir, { recursive: true });
    const scratch = realpathSync(scratchDir);
    const linkedDirs = o.link.map(name => realpathSync(join(o.repo, name)));
    o.ro = [...linkedDirs, ...editableRoots(linkedDirs, o.repo), ...o.extraRo];

    // the baseline runs in a tree of its own, thrown away afterwards: whatever the tests wrote there never reaches a mutant
    // a head run of this exact tree (testprobe.mjs --head-out) already says which test files pass unmutated
    const records = new Map(); // test file -> its coverage in the baseline
    const hook = cover ? mkdtempSync(join(scratch, 'hook-')) : null;
    if (hook) cpSync(PYHOOK, hook, { recursive: true });
    const reused = identity && readBaseline(o.baselineFrom, identity, tests);
    const baseline = reused && (reused.exits ? { reused: true } : { reused: false, reason: reused.reason });
    const toRun = picked.filter(m => earlier.get(m.id)?.result !== 'killed');
    const workers = Array.from({ length: Math.min(o.jobs, Math.max(1, toRun.length)) }, () => ({ tree: null }));
    const [baseTree] = await Promise.all([reused?.exits ? null : newTree(o, scratch, linkedDirs, sources), ...workers.map(async w => { w.tree = await newTree(o, scratch, linkedDirs, sources); })]);
    const base = reused?.exits ? reused.exits.map(exit => ({ exit })) : await pool(tests, o.jobs, f => baselineRun(o, baseTree, f, scratch, cover && records, hook));
    for (const dir of [baseTree, hook]) if (dir) discard(dir);
    const stoppedEarly = () => finish({ available: all.length, blobs, testBlobs, interrupted: true }, picked.map(({ newLine, ...m }) => ({ ...m, result: 'skipped' })));
    if (base.some(r => r.aborted)) return stoppedEarly();
    const strip = ({ newLine, ...m }) => m;
    const extra = { available: all.length, blobs, testBlobs, ...(keyed && { cmd: o.cmd }), ...(baseline && { baseline }) };
    const unverifiable = reason => finish({ ...extra, reason: `unverifiable: ${reason}` }, picked.map(m => ({ ...strip(m), result: 'unverifiable' })));
    if (base.some(r => r.exit === NO_SANDBOX)) return unverifiable('no sandbox');
    const usable = tests.filter((_, i) => base[i].exit === 0); // only test files that pass on the unmutated head can say anything about a mutant
    if (!usable.length) {
      const reason = await noUsableReason(o, tests);
      return o.signal?.aborted ? stoppedEarly() : unverifiable(reason);
    }

    o.limitOf = o.hangLimit === 'baseline' ? t => hangSeconds(base[tests.indexOf(t)].sec, o.timeout) : () => o.timeout;
    // a hang that an earlier run saw counts again only when this run would not wait (much) longer: the times of a test differ a little from run to run
    for (const [id, m] of earlier) if (m.result === 'timeout' && (!usable.includes(m.by) || !(m.limit * SLACK[o.hangLimit] >= o.limitOf(m.by)))) earlier.delete(id);

    // which usable tests each mutated file is run against: its importers (select imports), all of them, or the ones that ran the line (select coverage)
    const cache = new Map(), at = workers[0].tree;
    const order = list => byTier(byTime(list, tests, base), o.first);
    const linked = Object.fromEntries(Object.keys(blobs).map(f => [f, o.select === 'all' ? usable : testsFor(f, usable, at, cache)]));
    const usableRecords = cover && new Map(usable.map(t => [t, records.get(t)]));
    const strict = cover && Object.fromEntries(Object.keys(blobs).map(f => [f, testsImporting(f, usable, at, cache)]));
    const perFile = !cover && Object.fromEntries(Object.keys(blobs).map(f => [f, { run: order(linked[f]), left: [] }]));
    const picks = new Map(); // file:line -> { run, left, unreached }: the mutants of a line share it
    const cites = cover && o.sweepOver === 'given'; // a review files a survivor by a run of that one mutant: also one whose line no test ran gets one, with the fastest test file
    const NOT_REACHED = 'no test file ran this line';
    const pick = m => {
      if (!cover) return perFile[m.file];
      const k = JSON.stringify([m.file, m.line]);
      if (!picks.has(k)) {
        const r = testsReaching({ ...m, text: texts.get(m.file) }, usableRecords, linked[m.file], { strict: strict[m.file] }), unreached = !r.run.length, run = cites && unreached ? order(usable).slice(0, 1) : order(r.run);
        picks.set(k, { run, unreached, left: cites ? usable.filter(t => !run.includes(t)) : r.left });
      }
      return picks.get(k);
    };
    const testKeys = keyed ? testKeysOf(o.repo, o.head, usable, cover ? usableRecords : null, o.cmd) : {};
    if (keyed) Object.assign(extra, { testKeys });
    if (cover) {
      extra.coverage = coverageCounts(usableRecords, texts);
      const blind = usable.filter(t => usableRecords.get(t).state !== 'ok');
      if (blind.length) extra.noCoverage = blind; // picked by their imports
    }
    const lived = keyed ? earlierSurvivors(docs, blobs, testKeys) : new Map();
    o.onStart?.({ total: picked.length, blobs, testBlobs, testKeys, cmd: o.cmd });
    const killers = new Map(); // mutated file -> the test file that killed its last mutant: it runs first for the next mutant of that file

    const stop = new AbortController(); // the caller's signal, and with a strict budget the end of the last round, stop the mutants still running
    const onAbort = () => stop.abort();
    o.signal?.addEventListener('abort', onAbort, { once: true });
    if (o.signal?.aborted) stop.abort();
    // A round is one budget. When it ends and a test run ended in it, the next one starts, up to o.rounds (ADR 0046): the time goes on, nothing starts again.
    const roundMs = o.budget === 'none' ? Infinity : o.budget * 1000;
    let deadline = performance.now() + roundMs, used = 1, ranInRound = 0, timeUp = false, timer = null;
    const over = () => { // -> true: no new work starts
      if (!timeUp && performance.now() > deadline) {
        if (used < o.rounds && ranInRound > 0) { used++; ranInRound = 0; deadline = performance.now() + roundMs; } else timeUp = true;
      }
      return timeUp || stop.signal.aborted;
    };
    const arm = () => { timer = setTimeout(() => { if (over()) stop.abort(); else arm(); }, Math.min(TIMER_MAX_MS, Math.max(0, deadline - performance.now()))); };
    if (o.budgetStrict && deadline !== Infinity) arm();
    const run = { ...o, signal: stop.signal, onRun: () => { ranInRound++; } };
    let interrupted = false;
    // a run that ended although nobody here stopped it: a signal ends this process (paired-agent-tdd's direct-run.mjs traps it), so nothing more can be decided
    const watch = r => { if (r.aborted && !stop.signal.aborted) { interrupted = true; stop.abort(); } return r; };
    const runTest = async (dir, t) => {
      const r = watch(await runIn({ ...run, timeout: o.limitOf(t) }, dir, o.cmd.replaceAll('{file}', () => shq(t))));
      if (!r.aborted) run.onRun();
      return r;
    };
    const onFresh = async fn => { const tree = await newTree(o, scratch, linkedDirs, sources); try { return await fn(tree); } finally { discard(tree); } };
    // The first run had the coverage variables and a mutant has not: a test file that fails without them fails with every mutant and proves nothing. So the first
    // kill of a test file counts only after it passed once more with no mutant and without them.
    const plain = new Map(); // test file -> Promise<true when it passes | null when stopped>
    const passesPlain = t => {
      if (!plain.has(t)) plain.set(t, onFresh(async tree => {
        let r = await runTest(tree, t);
        if (!r.aborted && r.exit !== 0) r = await runTest(tree, t); // a second try: one bad moment of the machine must not drop a good test
        return r.aborted ? null : r.exit === 0;
      }));
      return plain.get(t);
    };
    const failsPlain = new Set(); // test files that passesPlain refused
    // -> the verdict; passed (on a survivor): the test files that ran against it and count. spare: when none of them counts, any other usable test file runs, for the proof
    const decide = async (tree, mutant, list, spare = false) => {
      const r = await tryMutant(run, tree, mutant, list);
      if (r.result === 'survived') return { ...r, passed: list };
      if (r.result === 'skipped') { watch({ aborted: true }); return r; }
      if (!cover || !['killed', 'timeout'].includes(r.result)) return r;
      const good = await passesPlain(r.by);
      if (good) return r;
      if (good === null) return { result: 'skipped' };
      failsPlain.add(r.by);
      let rest = list.filter(t => t !== r.by); // as a test file that fails on HEAD: it is not usable
      if (!rest.length && spare) rest = order(usable).filter(t => !failsPlain.has(t)).slice(0, 1);
      const next = !rest.length ? { result: 'survived', reason: 'the test files that ran this line fail without a mutant too', passed: [] }
        : r.dirty ? await onFresh(fresh => decide(fresh, mutant, rest, spare)) : await decide(tree, mutant, rest, spare);
      return { ...next, dirty: r.dirty || next.dirty };
    };
    const results = new Array(picked.length);
    let done = 0; // onProgress({done, total, mutant}): once per mutant, in the order verdicts arrive
    const report = i => o.onProgress?.({ done: ++done, total: picked.length, mutant: results[i] });
    picked.forEach((m, i) => {
      const was = earlier.get(m.id);
      if (was) { results[i] = again(strip(m), was, was.result); report(i); return; }
      const old = lived.get(m.id);
      if (!old || pick(m).run.some(t => !old.tried.has(t))) return;
      results[i] = { ...again(strip(m), old.was, 'survived'), tried: [...old.tried].sort() };
      report(i);
    });
    const odd = new Map(); // mutant -> the verdict of its run in the sweep that was neither a pass nor a kill
    let next = 0;
    try {
      await Promise.all(workers.map(async w => {
        while (next < picked.length) {
          const i = next++;
          if (results[i]) continue;
          const mutant = strip(picked[i]);
          if (over()) { results[i] = { ...mutant, result: 'skipped' }; report(i); continue; }
          const known = lived.get(mutant.id)?.tried ?? new Set(), list = pick(mutant).run.filter(t => !known.has(t));
          const { dirty, passed, ...v } = await decide(w.tree, picked[i], killerFirst(list, killers.get(mutant.file)), cites).catch(e => ({ result: 'inconclusive', reason: e.message, dirty: true }));
          if (v.result === 'killed' && v.by) killers.set(mutant.file, v.by);
          if (v.result === 'survived' && pick(mutant).unreached) v.reason = NOT_REACHED;
          results[i] = { ...mutant, ...v, ...(keyed && v.result === 'survived' && { tried: [...new Set([...known, ...passed])].sort() }) };
          report(i);
          if (dirty) { discard(w.tree); w.tree = stop.signal.aborted ? null : await newTree(o, scratch, linkedDirs, sources); }
        }
      }));
      if (cover) {
        const swept = await sweepSurvivors({ unclear: (m, { dirty, ...v }) => odd.set(m, v), marks, picked, results, pick, stopped: over, newTree: () => newTree(o, scratch, linkedDirs, sources),
          jobs: Math.min(o.jobs, tests.length), sec: t => base[tests.indexOf(t)].sec, runTest, single: (dir, m, t) => decide(dir, m, [t]), onSwept: o.onSwept,
          again: i => o.onProgress?.({ done, total: picked.length, mutant: results[i], sweep: true }) });
        if (swept) extra.sweep = swept;
      }
    } finally {
      clearTimeout(timer);
      o.signal?.removeEventListener('abort', onAbort);
      for (const w of workers) if (w.tree) discard(w.tree);
    }
    const good = [];
    for (const t of usable) if (await plain.get(t) !== false) good.push(t);
    if (cover) { // a survivor with test files that did not pass against it is not decided: the time ended in the sweep, or one ended in a way that is no kill (killExits)
      const marked = applyMarks(results, marks);
      picked.forEach((m, i) => {
        if (marked[i].result !== 'survived') return;
        const { run: ran, left } = pick(m), tried = new Set(results[i].tried), due = [...ran, ...left].filter(t => good.includes(t)), n = due.filter(t => tried.has(t)).length;
        if (n === due.length) return;
        const { tried: _, reason: __, ...rest } = results[i];
        results[i] = odd.has(m) ? { ...rest, ...odd.get(m) } : { ...results[i], result: 'skipped', reason: `survived ${n} of ${due.length} test files, then the time ended` };
      });
    }
    if (o.rounds > 1) extra.rounds = { used, max: o.rounds };
    return finish({ ...extra, ...(interrupted && { interrupted }), tests: { run: good, notUsable: tests.filter(t => !good.includes(t)) } }, results);
  } finally {
    for (const src of sources.values()) await src.then(discard, () => {});
    if (ownScratch) discard(scratchDir);
  }
}
