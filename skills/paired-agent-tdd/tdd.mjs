#!/usr/bin/env node
// T0 gates of paired-agent-tdd: plain code, no model. They turn "the driver says it is done" into facts the navigator and the reviewer judge.
//   node tdd.mjs plan   --plan plan.json [--skip-preflight]  validate, snapshot the base tree, create the run folder RUN, prove the sandbox runs the repo's tests (preflight), print the Workflow args (JSON)
//                       plan.dodFile (an ADR of the definition-of-done skill) or, with neither dod[] nor dodFile, the ADR whose touches match the src files: see dodfile.mjs
//   node tdd.mjs preflight --run RUN                       a test that already passes at the base must pass in the sandbox: the environment works before an agent is paid
//   node tdd.mjs red    --run RUN --group G [--rewrite]   the group's NEW tests must FAIL now (class: assertion | load error | passes already); --rewrite: the test writer changed
//                       the tests after RED, this run is the new RED reference (ADR 0011 A8)
//   node tdd.mjs green  --run RUN --group G [--retest] [--quick] [--reuse]   the group's tests pass, exercise the change, did not change since RED, stay in scope; mutants
//                       (survivors fail; score >= PTDD_MUTATION_SCORE_MIN; a changed code file no mutator covers needs plan.mutation.accept); coverage; test quality (ADR 0028: static, branch, condition, blank of the test-quality skill; a finding is a gap). --retest is refused with the test writer on
//                       --quick: no mutants (a driver's middle run); --reuse: the stored result of the last full run on byte-identical files (gatecache.mjs), flake check re-run
//   node tdd.mjs dod    --run RUN --group G --stage red|green --row ID:kind:test:file ...   the group's DoD pairs from its gate file and the working tree (instant, no run)
//   node tdd.mjs resume --run RUN [--ret return.json] [--group G] [--max-repairs N] [--retry G] [--hint G=text] [--escalate G]   where each group stands, from the gate files; writes RUN/continue.json (args.resume of the Workflow)
//   node tdd.mjs final  --run RUN [--again]               every group's tests together, existing tests that mention the changed modules, scope, whole-diff patch (--again: a re-run after fixes);
//                       beside them every changed line mutated once (PTDD_MUTATION_MAX, no budget, green kills reused, RUN/mutation-equivalent.json applied), then the test-quality kill check on that run
//   node tdd.mjs equivalent --run RUN --add ID --reason TEXT   the judge marks a survivor of the last final (else green) run equivalent; refused: exit 1, nothing written
//   node tdd.mjs verify --run RUN --ret return.json       DoD closure from the gate files, fixes still present, reviewer proofs (proofcheck.mjs); final.json reused when unchanged (PTDD_GATE_REUSE_ENABLED)
//   node tdd.mjs snap   --run RUN --on REV [--files a,b]  print the sha of REV + those working-tree files (no --files: the whole working tree)
// Fast mode (PTDD_PIPELINE_MODE=fast, the default, unless plan.mode is set; plan.mode "fast" selects it, any other value the default pipeline; `plan` writes the effective
// "fast" into plan.json, and the speed flags (speed.mjs) into plan.json and the args as `speed`, only when one is on): a group with no `after` has ONE driver that holds
// both the RED and the GREEN command, so `red` keeps the first RED snapshot (`firstSnapshot`) once the group's source exists or a GREEN gate exists, and `green` compares the tests
// against it; `plan` says the effective mode, `resume` remembers which groups were one-driver groups, `verify` lists them and the navigator's notes about their RED tests.
// A snapshot is a git commit of the working tree built with a temporary index: no ref, no index and no file of the user's repo changes (only loose objects are added).
// Group snapshots hold the BASE tree plus ONLY that group's files (and the groups it waits for), so a gate never sees another group's half-written edit.
// Every test command runs through a runner: direct-run.mjs (no confinement: your rights, your network) unless plan.sandbox is true, which selects the sandbox runner of the
// zero-trust-review skill (ZT_DIR overrides where it lives; exit 86 = no sandbox). Exit 124 = timeout, and the run id of each command is in RUN/exec.jsonl. RUN is made by `plan` under the per-user zt-review base (the only place the ledger tools approve) and gets NO marker:
// the review-only guard hook must not restrict the agents that write the code. Gates write RUN/gates/*.json and RUN/diff/*.patch.
// Exit: 0 (results are data, read `ok`); 2 usage or invalid plan; 3 no trusted run dir; 1 other error, or a signal stopped a test run (nothing is written then).
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeSync } from 'node:fs';
import { dirname, extname, join, posix, resolve, sep } from 'node:path';
import { availableParallelism } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { LIM, worst } from './graph.mjs';
import { changedCoverage, classifyRed, closure, closureMarkdown, defectsFromGreen, defectsFromRed, groupClosure, mutantsOf, outOfScope, parseLcov, parseNumstat, parseRow, pickAffected, redOk, validatePlan } from './gates.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ZT = resolve(process.env.ZT_DIR ?? join(HERE, '..', 'zero-trust-review'));
// ZT is fixed when the module loads (ZT_DIR of this process): without it there is nothing to import, so this one check still exits here
if (!existsSync(join(ZT, 'probelib.mjs'))) { process.stderr.write(`tdd: the zero-trust-review skill is not at ${ZT} (set ZT_DIR): its sandbox runner and probes are required\n`); process.exit(2); }
// probelib.mjs re-exports skills/mutation (ADR 0011): a copy of zero-trust-review elsewhere (ZT_DIR) has no mutation skill beside it, so it is pointed at the one beside
// this skill through MUTATION_DIR, set once here when the module loads (like ZT_DIR, before the import reads it) and passed on to the probes this file starts
const MUTATION_ENV = process.env.MUTATION_DIR || existsSync(join(ZT, '..', 'mutation', 'proc.mjs')) ? {} : { MUTATION_DIR: join(HERE, '..', 'mutation') };
Object.assign(process.env, MUTATION_ENV);
// Every command runs inside main(argv, { env, cwd }) with ONE call context `cx`: the injected env and cwd, the output in write order, and per-call state (the snapshot counter).
// Nothing in a call reads or writes process.env, process.cwd() or process.exitCode, or exits: fail() throws an ExitError that main turns into the exit code and `tdd: <msg>`.
export class ExitError extends Error { constructor(code, message) { super(message); this.code = code; } }
const fail = (code, msg) => { throw new ExitError(code, msg); };
const emit = (cx, fd, text) => { cx.out.push([fd, text]); };
const abs = (cx, p) => (cx.cwd === undefined ? resolve(p) : resolve(cx.cwd, p)); // a path the user gave, against the injected cwd (none given: this process's, read only when needed)
const tmpOf = env => { const t = env.TMPDIR || env.TMP || env.TEMP || '/tmp'; return t.length > 1 && t.endsWith('/') ? t.slice(0, -1) : t; }; // os.tmpdir() of a process started with env
const imp = f => import(pathToFileURL(join(ZT, f)).href);
const lib = await imp('probelib.mjs');
const { createRunDir, markerDir, readMarker, resolveRun, writeSafe } = await imp('runctx.mjs');
const { FENCE_ENV, OLD_FENCE_ENV, clearFence, writeFence } = await import('./fence.mjs');
const { FlagError, TQ_FLAGS, dodTag, enabled, inprocessRunner, mutationFlags, positiveInt, testQualityFlags } = await import('./flags.mjs');
const { checkQuality, loadTestQuality } = await import('./quality.mjs');
const { readTags } = await import('./tags.mjs');
const { runDirect } = await import('./direct-run.mjs');
const { resolveDod } = await import('./dodfile.mjs');
const { cacheName, gateKey, readEntry, writeEntry } = await import('./gatecache.mjs');
const { mayStore, pipelineOf, processShares, readSpeed, speedForArgs, speedOf, untrustedByFinal, verifyReuses } = await import('./speed.mjs');
const ztFlags = await imp('flags.mjs');
const { LANG, changedLines } = await imp('mutants.mjs');
// the CI time caps at the plugin root (rules/checks/test-time.mjs, retro P3); installed alone, final says the time was not checked
/** The module at href, or null when it is not there (a skill installed alone has no rules/ folder). */
export async function optionalModule(href) {
  try { return await import(href); } catch { return null; }
}
const testTime = await optionalModule(new URL('../../rules/checks/test-time.mjs', import.meta.url).href);
// the mutation skill (ADR 0011 A18): the engine, the score, the equivalent file and the test selection, from the folder probelib.mjs uses too (MUTATION_DIR, set above when needed)
const MUT_DIR = resolve(process.env.MUTATION_DIR || join(ZT, '..', 'mutation'));
const mimp = f => import(pathToFileURL(join(MUT_DIR, f)).href);
const [{ runMutation }, { scoreOf }, { addMarks }, { testsFor }] = await Promise.all(['engine.mjs', 'score.mjs', 'equivalent.mjs', 'select.mjs'].map(mimp));

const COMMIT_ENV = { GIT_AUTHOR_NAME: 'pat', GIT_AUTHOR_EMAIL: 'pat@localhost', GIT_COMMITTER_NAME: 'pat', GIT_COMMITTER_EMAIL: 'pat@localhost' };
const MUTATION = { max: 12, budget: 60 }; // per group, inside the navigator's own turn: a round; up to PTDD_MUTATION_ROUNDS_MAX rounds, so a large group can pass the ~180 s of tiering.md R1
const JOBS_PER_CORE = 1.5; // measured on 4 cores (ADR 0042): 6 runs at once end 21 % sooner than 4, 8 give nothing more
const SUMMARY_MAX = 2400, TAIL_SHOWN = 300, TAIL_KEPT = 1200;
const FLAKE_RUNS = 2; // the GREEN probe's flake sample, and what a reused GREEN gate runs again
const QUICK_REASON = 'skipped (--quick)';
const short = sha => String(sha).slice(0, 8);
// zero-trust-review's probe flags (its own reader: each skill owns its flags), resolved where a gate starts: a value that is not valid stops the tool with the fix, never a GREEN
const readZt = cx => { try { return ztFlags.probeFlags(cx.env); } catch (e) { if (e instanceof ztFlags.FlagError) fail(2, e.message); throw e; } };
// every flag off (no plan.speed, both zero-trust-review switches false, no process cap): the v2.0.0 gate, which read no mutation probe error
// PTDD_MUTATION_SCORE_MIN, PTDD_MUTATION_MAX, PTDD_TEST_WRITER_ENABLED (ADR 0011): read by every command from its own env; a value that is not valid stops it with the fix
const readDodTag = cx => { try { return dodTag(cx.env); } catch (e) { if (e instanceof FlagError) fail(2, e.message); throw e; } };
const readMut = cx => { try { return mutationFlags(cx.env); } catch (e) { if (e instanceof FlagError) fail(2, e.message); throw e; } };
// PTDD_TEST_QUALITY_CHECK_ENABLED, PTDD_BRANCH_COVERAGE_MIN (ADR 0028), PTDD_CONDITION_CHECK_ENABLED (ADR 0052): read by plan and by every gate from its own env
const readTq = cx => { try { return testQualityFlags(cx.env); } catch (e) { if (e instanceof FlagError) fail(2, e.message); throw e; } };
const TQ_OFF = `test-quality: off (${TQ_FLAGS.enabled}=false)`;
const writerMode = ctx => ctx.plan.mode === 'fast' && ctx.mut.testWriter; // fast mode with the test writer: only it changes a test after RED
const legacyGate = ctx => !ctx.plan.speed && ctx.zt.budgetStrict === false && ctx.zt.baselineReuse === false && ctx.zt.testProcessMax === null;

function git(cx, repo, args, env = {}, input) {
  try { return execFileSync('git', ['-C', repo, '-c', 'core.quotePath=false', ...args], { env: { ...cx.env, GIT_OPTIONAL_LOCKS: '0', ...env }, maxBuffer: 1 << 28, stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'], encoding: 'utf8', ...(input === undefined ? {} : { input }) }); }
  catch (e) { throw new Error(`git ${args[0]}: ${String(e.stderr || e.message).trim().split('\n')[0]}`); }
}
const names = text => text.split('\0').filter(Boolean); // git ... -z: names stay raw (a quoted "caf\\303\\251.py" would never match the plan)
// What one call (cx) already asked git: a rev resolved once, a commit id's tree and file texts (a commit never changes), a snapshot by its exact inputs. Per call, never per process.
const memo = cx => (cx.gitMemo ??= { commit: new Map(), tree: new Map(), text: new Map(), snap: new Map() });
const FULL = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;
const remembered = (map, key, make) => { if (!map.has(key)) map.set(key, make()); return map.get(key); }; // a throw stores nothing
const commitOf = (cx, repo, rev) => remembered(memo(cx).commit, `${repo}\0${rev}`, () => git(cx, repo, ['rev-parse', '--verify', `${rev}^{commit}`]).trim());
const has = (cx, repo, rev, path) => { try { git(cx, repo, ['cat-file', '-e', `${rev}:${path}`]); return true; } catch { return false; } };
const readAt = (cx, repo, rev, path) => { try { return git(cx, repo, ['show', `${rev}:${path}`]); } catch { return ''; } }; // one call: a missing path is '', as has() + show said
export const showText = (cx, repo, rev, path) => (FULL.test(rev) ? remembered(memo(cx).text, `${repo}\0${rev}:${path}`, () => readAt(cx, repo, rev, path)) : readAt(cx, repo, rev, path));

// ---------------------------------------------------------------- snapshots
const inside = (root, p) => { try { const r = realpathSync(dirname(p)); return r === root || r.startsWith(root + sep); } catch { return false; } };
// a path git takes as it is: update-index normalizes a command-line path (./a, a//b) but not an --index-info one, so any other path takes the per-file steps
const plainPath = f => f !== '' && !f.startsWith('/') && f !== '..' && !f.startsWith('../') && posix.normalize(f) === f;
const blobId = (bytes, hexLen) => createHash(hexLen === 64 ? 'sha256' : 'sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex'); // git's id of a blob, in the repo's hash

/**
 * commit of `on` + the given working-tree files (undefined = every non-ignored file). Refuses links and anything that resolves outside the repo.
 * One hash-object and one update-index for all files: the same tree, parent and message as the old one call per file. The same inputs again in one call reuse the commit.
 */
export function snapshot(cx, scratch, repo, on, files) { // cx.counter: per call, never carried from one main() into the next
  const index = join(scratch, `idx-${process.pid}-${cx.counter++}`), env = { ...COMMIT_ENV, GIT_INDEX_FILE: index }, g = (a, input) => git(cx, repo, a, env, input).trim();
  const parent = commitOf(cx, repo, on), root = realpathSync(repo), list = files === undefined ? undefined : [...new Set(files)], entries = [];
  let refused = null;
  for (const f of list ?? []) { // in order up to the first refused file: the old loop added the files before it, then threw
    const p = join(root, f), st = lstatSync(p, { throwIfNoEntry: false });
    if (!st) { entries.push({ f }); continue; }
    if (!st.isFile() || !inside(root, p)) { refused = f; break; }
    let bytes = null;
    try { bytes = readFileSync(p); } catch { /* git reads it below and says why it cannot */ }
    entries.push({ f, p, mode: st.mode & 0o111 ? '100755' : '100644', bytes });
  }
  const batch = list !== undefined && entries.every(e => plainPath(e.f));
  // the key: the parent and each file's path, mode and blob id; sorted unless one path is under another (then the order can decide what update-index does)
  const nested = entries.some(a => entries.some(b => b.f.startsWith(`${a.f}/`)));
  const key = batch && refused === null && entries.every(e => !e.p || e.bytes)
    ? `${repo}\0${parent}\0${(nested ? entries : [...entries].sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : 0))).map(e => (e.p ? `${e.mode} ${blobId(e.bytes, parent.length)} ${e.f}` : `0 ${e.f}`)).join('\0')}` : null;
  const known = key && memo(cx).snap.get(key);
  if (known) return known;
  try {
    g(['read-tree', parent]);
    let same = true; // git hashed the bytes this call read (no edit in between): only then is the key the commit's true input
    const perFile = () => { // the old steps, one call per file
      for (const e of entries) {
        if (!e.p) g(['update-index', '--force-remove', '--', e.f]);
        else g(['update-index', '--add', '--cacheinfo', `${e.mode},${g(['hash-object', '-w', '--no-filters', '--', e.p])},${e.f}`]);
      }
    };
    if (list === undefined) g(['add', '-A', '--', '.']);
    else if (!batch) perFile();
    else if (entries.length) {
      const added = entries.filter(e => e.p), lined = added.filter(e => !/[\r\n]/.test(e.p)); // --stdin-paths reads lines and drops a CR before the newline: a name with either is hashed alone
      const ids = lined.length ? g(['hash-object', '-w', '--no-filters', '--stdin-paths'], lined.map(e => `${e.p}\n`).join('')).split('\n') : [];
      lined.forEach((e, i) => { e.id = ids[i]; });
      for (const e of added) if (!e.id) e.id = g(['hash-object', '-w', '--no-filters', '--', e.p]);
      same = added.every(e => e.bytes && blobId(e.bytes, e.id.length) === e.id);
      const r = spawnSync('git', ['-C', repo, '-c', 'core.quotePath=false', 'update-index', '-z', '--add', '--index-info'], { env: { ...cx.env, GIT_OPTIONAL_LOCKS: '0', ...env }, maxBuffer: 1 << 28, encoding: 'utf8',
        input: entries.map(e => (e.p ? `${e.mode} ${e.id}\t${e.f}\0` : `0 ${'0'.repeat(parent.length)}\t${e.f}\0`)).join('') }); // mode 0 removes
      // --index-info skips a path git refuses (.git/...) where --cacheinfo failed: then the old steps again, for the old error
      if (r.status !== 0 || /^Ignoring path /m.test(r.stderr)) { g(['read-tree', parent]); same = false; perFile(); }
    }
    if (refused !== null) throw new Error(`refusing to snapshot ${refused}: not a regular file inside the repo`);
    const tree = g(['write-tree']), commit = g(['commit-tree', tree, '-p', parent, '-m', 'paired-agent-tdd snapshot']);
    memo(cx).tree.set(commit, tree);
    if (key && same) memo(cx).snap.set(key, commit);
    return commit;
  } finally { rmSync(index, { force: true }); }
}
const baseSnapshot = (cx, scratch, repo) => (git(cx, repo, ['status', '--porcelain']).trim() ? snapshot(cx, scratch, repo, 'HEAD') : commitOf(cx, repo, 'HEAD'));

// ---------------------------------------------------------------- plan and run folder
const group = (plan, id) => plan.groups.find(g => g.id === id) ?? fail(2, `unknown group ${id}`);
const filesOf = gs => gs.flatMap(g => [...g.tests, ...g.src]);
const planFiles = plan => [...filesOf(plan.groups), ...(plan.integration?.file ? [plan.integration.file] : [])]; // the integration test belongs to the plan but to no group
function needs(plan, g) { // every group g waits for, directly or not
  const seen = new Set(), walk = id => { for (const d of group(plan, id).after ?? []) if (!seen.has(d)) { seen.add(d); walk(d); } };
  walk(g.id);
  return [...seen].map(id => group(plan, id));
}

// where the test commands run: direct (no confinement) unless plan.sandbox asks for the zero-trust-review sandbox; --runner overrides both
const DIRECT_RUNNER = join(HERE, 'direct-run.mjs');
const runnerOf = (cx, plan, o) => abs(cx, o.runner ?? (plan.sandbox ? join(ZT, 'sandbox-run.mjs') : DIRECT_RUNNER));
// PTDD_INPROCESS_RUNNER_ENABLED (ADR 0008): the built-in direct runner runs in this process (and in the probes this process starts), not as a node process per command
// the probes import only the direct-run.mjs beside their own skill (probelib's trust rule): with ZT_DIR elsewhere they start the runner per command, as with the flag off
const PROBES_INPROC = (() => { try { return lib.builtInDirectRunner() === realpathSync(DIRECT_RUNNER); } catch { return false; } })();
const inprocOf = (cx, runner) => { try { return inprocessRunner(cx.env) && runner === DIRECT_RUNNER; } catch (e) { if (e instanceof FlagError) fail(2, e.message); throw e; } };
const trustedRun = (cx, dir) => { // the explicit flag alone: another candidate (env, marker) must never stand in for a bad one
  let real = '';
  try { real = realpathSync(abs(cx, dir ?? '')); } catch { /* missing */ }
  return real && resolveRun({ run: real, env: cx.env, tmp: tmpOf(cx.env) }) === real ? real : '';
};
/** the run context: cx (env, cwd, output) plus the run folder, its plan and the probe settings. The runner and the probes get RUN as ZT_RUN_DIR in their own env. */
function load(cx, o, testing = false) {
  const run = trustedRun(cx, o.run);
  if (!run) fail(3, '--run must be the run folder `tdd.mjs plan` created (under the per-user zt-review base; yours and closed to others)');
  let plan;
  try { plan = JSON.parse(readFileSync(join(run, 'plan.json'), 'utf8')); } catch { fail(3, `no ${join(run, 'plan.json')}: run \`tdd.mjs plan\` first`); }
  cx.env = { ...cx.env, ZT_RUN_DIR: run }; // the runner appends its ledger (one entry per command, ZT-RUN <id>) to RUN/exec.jsonl: this call's env, never process.env
  const linked = (plan.link ?? []).map(n => realpathSync(join(plan.repo, n)));
  const env = [...(plan.env ?? []), ...(plan.env ?? []).some(e => e.startsWith('PYTHONDONTWRITEBYTECODE=')) ? [] : ['PYTHONDONTWRITEBYTECODE=1']];
  const ro = [...linked, ...lib.editableRoots(linked, plan.repo), ...(plan.ro ?? []).map(p => abs(cx, p))];
  const tagOn = readDodTag(cx); // ADR 0019: every command that reads rows reads tags the same way
  const runner = runnerOf(cx, plan, o), zt = testing ? readZt(cx) : null, mut = testing ? readMut(cx) : null, tq = testing ? readTq(cx) : null, inproc = testing && inprocOf(cx, runner) ? { inproc: runDirect } : {};
  mkdirSync(join(run, 'gates'), { recursive: true, mode: 0o700 });
  mkdirSync(join(run, 'diff'), { recursive: true, mode: 0o700 });
  // ZT_TEST_PROCESS_MAX caps the whole gate: this process's own test commands share one limiter, and `green` splits the cap with the probes it starts (processShares)
  const slots = zt?.testProcessMax ? { slots: lib.limiter(zt.testProcessMax) } : {};
  return Object.assign(cx, { run, plan, linked, zt, mut, tq, dodTag: tagOn, jobs: plan.jobs ?? 4, probe: { runner, env, ro, timeout: plan.timeout ?? 120, tail: TAIL_KEPT, signal: cx.halted.signal, ...slots, ...inproc, procEnv: cx.env, procCwd: cx.cwd } });
}
const gatePath = (ctx, name) => join(ctx.run, 'gates', name);
const writeGate = (ctx, name, obj) => writeSafe(ctx.run, gatePath(ctx, name), `${JSON.stringify(obj)}\n`);
const readGate = (ctx, name) => { try { return JSON.parse(readFileSync(gatePath(ctx, name), 'utf8')); } catch { return null; } };
const storeGate = (ctx, gate, key, result) => writeEntry(gatePath(ctx, cacheName(gate)), key, result, (f, text) => writeSafe(ctx.run, f, text));
const treeOf = (ctx, rev) => { const read = () => git(ctx, ctx.plan.repo, ['rev-parse', `${rev}^{tree}`]).trim(); return FULL.test(rev) ? remembered(memo(ctx).tree, rev, read) : read(); };
const bytesOf = (ctx, files) => files.map(f => { try { return [f, readFileSync(join(ctx.plan.repo, f))]; } catch { return [f, null]; } }); // a missing file is part of the key too
// the mutation policy and the sandbox image decide a result as much as the command does: resolved values, so `TRUE` and `true` are one key
const runArgs = ctx => JSON.stringify({ cmd: ctx.plan.cmd, base: ctx.plan.base, runner: ctx.probe.runner, env: ctx.probe.env, ro: ctx.probe.ro, link: ctx.plan.link ?? [], timeout: ctx.probe.timeout, jobs: ctx.jobs,
  mutants: ctx.mut && selectOf(ctx), zt: ctx.zt && { ...ctx.zt, sandboxImage: ctx.env.ZT_SANDBOX_IMAGE ?? '' } });
/** how the mutants of a gate find their test files (ADR 0046): imports is the rule from before it, with one round */
const selectOf = ctx => (ctx.mut.select === 'imports' ? { select: 'imports', rounds: 1 } : { select: ctx.mut.select, rounds: ctx.mut.roundsMax });
const writeDiff = (ctx, name, args) => { const f = join(ctx.run, 'diff', name); writeSafe(ctx.run, f, git(ctx, ctx.plan.repo, args)); return f; };

async function tree(ctx, rev, tag) {
  const dir = mkdtempSync(join(ctx.plan.scratch, `${tag}-`));
  await lib.extract(ctx.plan.repo, rev, dir);
  (ctx.plan.link ?? []).forEach((name, i) => { lib.clear(dir, name); symlinkSync(ctx.linked[i], join(dir, name)); });
  return dir;
}
const discard = d => { try { rmSync(d, { recursive: true, force: true }); } catch { /* untrusted code may have locked it: scratch is disposable */ } };
// A test run that a signal stopped says nothing about the code (ADR 0046): halt() marks the command, stops the runs and probes that are going (halted is the signal of
// each run) and no further run starts. The command ends at its next refuseStopped, before it writes a gate, a head run or a cache entry.
// Its runners end their tests; a test that ignores the signal can outlive it by the grace time of its runner.
const STOPS = new Set(['SIGINT', 'SIGTERM', 'SIGHUP']);
const stoppedText = cmd => `stopped by a signal: run ${cmd} again`;
function halt(ctx, sig = 'SIGTERM') {
  if (ctx.stopped) return;
  ctx.stopped = true;
  ctx.halted.abort();
  for (const p of ctx.children) p.kill(sig);
}
const refuseStopped = ctx => { if (ctx.stopped) fail(1, stoppedText(ctx.command)); };
async function runProbe(ctx, dir, command) {
  const r = await lib.runIn(ctx.probe, dir, command);
  if (r.aborted) halt(ctx);
  return r;
}
const runFile = (ctx, dir, file) => runProbe(ctx, dir, ctx.plan.cmd.replaceAll('{file}', () => lib.shq(file)));
const snapOf = (ctx, files, on = ctx.plan.base) => snapshot(ctx, ctx.plan.scratch, ctx.plan.repo, on, files);
// Files that differ from the base and that no group or the integration test owns. A scan that fails (a file vanished mid-add) is `unknown`, never a gate failure.
function strayFiles(ctx) {
  try { return { files: outOfScope(names(git(ctx, ctx.plan.repo, ['diff', '--name-only', '-z', ctx.plan.base, snapOf(ctx, undefined)])), new Set(planFiles(ctx.plan))) }; }
  catch (e) { return { files: [], error: e.message.slice(0, 160) }; }
}

// testprobe.mjs and mutate.mjs run as their own processes: proven units, one JSON line each
function child(ctx, script, base, head, tests, tag, extra = [], max = null) { // max: the share of ZT_TEST_PROCESS_MAX this probe gets (null: what the environment says)
  if (ctx.stopped) return { error: stoppedText(ctx.command) };
  const { plan } = ctx, scratch = mkdtempSync(join(plan.scratch, `${tag}-`));
  const argv = [join(ZT, script), '--repo', plan.repo, '--base', base, '--head', head, '--scratch', scratch, '--cmd', plan.cmd, '--tests', tests.join(','), '--runner', ctx.probe.runner,
    '--jobs', String(ctx.jobs), '--timeout', String(ctx.probe.timeout), ...(plan.link ?? []).flatMap(n => ['--link', n]), ...(plan.ro ?? []).flatMap(p => ['--ro', p]), ...ctx.probe.env.flatMap(e => ['--env', e]), ...(ctx.probe.inproc && PROBES_INPROC ? ['--runner-inprocess'] : []), ...extra];
  return new Promise(done => {
    const p = spawn(process.execPath, argv, { cwd: ctx.cwd, stdio: ['ignore', 'pipe', 'pipe'], env: { ...ctx.env, ...MUTATION_ENV, ...(max === null ? {} : { ZT_TEST_PROCESS_MAX: String(max) }) } });
    let out = '', err = '';
    ctx.children.add(p);
    p.stdout.on('data', d => (out += d));
    p.stderr.on('data', d => (err += d));
    p.on('close', (code, sig) => {
      ctx.children.delete(p);
      discard(scratch);
      if (STOPS.has(sig)) halt(ctx); // the probe itself was stopped, or it says that one of its runs was
      try { const doc = JSON.parse(out.trim().split('\n').pop()); if (doc.stopped || doc.interrupted) halt(ctx); done(doc); } catch { done({ error: `${script} exited ${code}: ${err.trim().split('\n')[0] ?? ''}`.slice(0, 300) }); }
    });
  });
}

const say = (cx, rows) => emit(cx, 1, `${rows.join('\n').slice(0, SUMMARY_MAX)}\n`);
const clipTail = t => (t ?? '').replace(/\s+/g, ' ').trim().slice(-TAIL_SHOWN);
const spread = (map, n = 6) => map.slice(0, n).map(([f, ls]) => `${f}:${ls.slice(0, 6).join(',')}`).join(' ');

// ---------------------------------------------------------------- preflight
/**
 * Before an agent is paid: can the sandbox run this repo's tests at all? A test that already passes at the base must pass here. Without it a broken environment (a wrong
 * command, a missing venv, no runner) looks like a valid RED ("fails-to-load") and every verdict after it stands on sand. plan.smoke names the tests to try, else the smallest
 * existing tests at the base. A tiny test can pass in a broken environment: this proves the command starts and a real test passes, not that every import resolves.
 * -> { ok, verdict: ok | skipped (no test at the base to try) | unverifiable (86 or 127) | timeout | broken, tried, rows }
 */
const SMOKE_TRIES = 3;
const TEST_NAME = /(^|\/)(test_[^/]*|[^/]*[_.-](test|tests|spec)\.[^/.]+|[^/]*Tests?\.[^/.]+)$/;
const NOT_A_TEST = /(^|\/)(__init__|conftest|setup|helpers?|fixtures?|mocks?|utils?|common)(\.(?!([^/]*\.)?(test|spec)\.\w+$)[^/]*)?$|\/(fixtures?|mocks?|__snapshots__)\//i; // under tests/ but never one
async function preflight(ctx) {
  const { plan } = ctx, mine = new Set(planFiles(plan));
  const listed = names(git(ctx, plan.repo, ['ls-tree', '-r', '-l', '-z', plan.base])).map(l => { const [meta, ...p] = l.split('\t'); return { size: Number(meta.trim().split(/\s+/)[3]) || 0, path: p.join('\t') }; });
  const exts = new Set(plan.groups.flatMap(g => g.tests.map(f => extname(f)))); // the runner of plan.cmd runs the groups' kind of file, not any file under tests/
  const rank = p => (TEST_NAME.test(p) ? 0 : 1); // a file that is named like a test first, then the other candidates: smallest first
  const found = listed.filter(f => lib.TEST.test(f.path) && !lib.DOC.test(f.path) && !NOT_A_TEST.test(f.path) && exts.has(extname(f.path)) && !mine.has(f.path))
    .sort((a, b) => rank(a.path) - rank(b.path) || a.size - b.size || a.path.localeCompare(b.path)).map(f => f.path);
  const candidates = (plan.smoke ?? found).slice(0, SMOKE_TRIES), tried = [], dir = candidates.length ? await tree(ctx, plan.base, 'pre') : null;
  try {
    for (const file of candidates) {
      if (!has(ctx, plan.repo, plan.base, file)) { tried.push({ file, exit: null, tail: 'not a file at the base' }); continue; }
      const r = await runFile(ctx, dir, file);
      tried.push({ file, exit: r.exit, sec: r.sec, run: r.run, tail: clipTail(r.tail), ...(r.exit !== 0 && classifyRed(r) === 'no-tests' ? { empty: true } : {}) });
      if (r.exit === 0 || r.exit === 86 || r.exit === 127 || r.aborted) break; // it works, or it cannot start: another file would say the same
    }
  } finally { if (dir) discard(dir); }
  refuseStopped(ctx);
  const pass = tried.find(t => t.exit === 0), real = tried.filter(t => !t.empty), codes = real.map(t => t.exit); // a file that holds no test says nothing about the environment
  const verdict = !candidates.length || (!pass && !real.length) ? 'skipped' : pass ? 'ok' : codes.every(c => c === 86 || c === 127) ? 'unverifiable' : codes.every(c => c === 124) ? 'timeout' : 'broken';
  const ok = verdict === 'ok' || verdict === 'skipped', out = { kind: 'preflight', ok, verdict, base: plan.base, tried };
  writeGate(ctx, 'preflight.json', out);
  const why = { skipped: 'no existing test at the base ran a test: set plan.smoke to prove the sandbox, or accept that a broken environment can look like a valid RED', unverifiable: 'the sandbox cannot start the test command (exit 86: no sandbox; 127: command not found)', timeout: 'every try timed out: raise plan.timeout, or name a faster test in plan.smoke', broken: 'a test that should pass at the base fails here: a wrong cmd, a missing venv or dependency, or a service the test needs. Fix it, or name tests that do pass in plan.smoke' };
  return { ...out, rows: [`PREFLIGHT ok=${ok} verdict=${verdict}${pass ? `: ${pass.file} passed in the sandbox (${pass.sec}s, run ${pass.run})` : ''}`, ...(ok && verdict === 'ok' ? [] : [`  ${why[verdict]}`]),
    ...(pass ? [] : tried.map(t => `  ${t.file}: exit ${t.exit ?? '-'}${t.run ? `, run ${t.run}` : ''}${t.tail ? `: ...${t.tail}` : ''}`))] };
}

// ---------------------------------------------------------------- gates
async function red(ctx, gid, rewrite = false) { // rewrite: the test writer changed the tests after RED (ADR 0011 A8): this run is the new reference
  const { plan } = ctx, g = group(plan, gid);
  const ready = needs(plan, g).filter(d => readGate(ctx, `${d.id}.green.json`)?.ok); // a group still in flight is not part of this one's world
  const snap = snapOf(ctx, [...g.tests, ...filesOf(ready)]), dir = await tree(ctx, snap, 'red');
  const tests = await lib.pool(g.tests, ctx.jobs, async file => {
    if (!has(ctx, plan.repo, snap, file)) return { file, verdict: 'missing' };
    const r = await runFile(ctx, dir, file), verdict = classifyRed(r);
    return { file, verdict, exit: r.exit, sec: r.sec, run: r.run, ...(verdict === 'fails' ? {} : { tail: clipTail(r.tail) }) };
  });
  discard(dir);
  refuseStopped(ctx);
  const patch = writeDiff(ctx, `${gid}.red.patch`, ['diff', '-U10', plan.base, snap, '--', ...g.tests]);
  // fast mode: one driver holds the RED command while it writes code. The RED the code was built against stays the frozen reference (firstSnapshot) from the moment the group's
  // source exists (any src file differs from the base) or a GREEN gate has run: a driver that edits a test to get green and re-runs RED cannot re-bless it, because the RED snapshot
  // holds no source and the weakened test still fails there; `green` compares against firstSnapshot. Before the first source the reference moves with every run (the RED loop).
  const prev = plan.mode === 'fast' ? readGate(ctx, `${gid}.red.json`) : null;
  const built = prev && (readGate(ctx, `${gid}.green.json`) || parseNumstat(git(ctx, plan.repo, ['diff', '--numstat', plan.base, snapOf(ctx, g.src), '--', ...g.src])).changed.length > 0);
  const out = { kind: 'red', group: gid, base: plan.base, snapshot: snap, ...(plan.mode === 'fast' ? { firstSnapshot: built && !rewrite ? prev.firstSnapshot ?? prev.snapshot : snap } : {}), ok: redOk(tests), tests, ...(rewrite ? { rewrite } : {}) };
  writeGate(ctx, `${gid}.red.json`, out);
  say(ctx, [`RED ${gid} ok=${out.ok}${rewrite ? ' (--rewrite: the new RED reference)' : ''} snapshot ${short(snap)} patch ${patch}`, '  (a new test must FAIL now; a load error is only right when the code under test does not exist yet)',
    ...tests.map(t => `  ${t.file}: ${t.verdict}${t.exit === undefined ? '' : ` exit ${t.exit}, ${t.sec}s, run ${t.run}`}${t.tail ? `\n    ...${t.tail}` : ''}`)]);
}

// ---------------------------------------------------------------- the mutation gate (ADR 0011)
// a code file: a source the 0-mutant check applies to; data and config files in src stay exempt (A4)
const DATA_EXT = new Set(['.json', '.yaml', '.yml', '.toml', '.ini', '.cfg', '.conf', '.txt', '.md', '.csv', '.lock', '.env', '.xml', '.html', '.css', '.svg']);
const isCode = f => lib.isSource(f) && !DATA_EXT.has(extname(f).toLowerCase());
const mutable = f => lib.isSource(f) && Object.hasOwn(LANG, extname(f).slice(1).toLowerCase());
const JS_EXT = new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.mts', '.cts', '.tsx']);
const isJs = f => JS_EXT.has(extname(f).toLowerCase());
const answerId = id => typeof id === 'string' && /^A\d+$/.test(id);

/**
 * The A21 test set beyond the changed tests: the existing test files at `rev` (the kind of file the plan's tests are, no plan test) whose import graph reaches a changed
 * source that gets mutants (select.mjs), and, for a language with no graph there, the ones that name its module (pickAffected, as final does).
 */
function extraTests(ctx, rev, srcs) {
  const { plan } = ctx, sources = srcs.filter(mutable);
  if (!sources.length) return [];
  const own = new Set([...plan.groups.flatMap(g => g.tests), ...(plan.integration?.file ? [plan.integration.file] : [])]), exts = new Set([...own].map(f => extname(f)));
  const listed = names(git(ctx, plan.repo, ['ls-tree', '-r', '--name-only', '-z', rev])).filter(f => lib.TEST.test(f) && !lib.DOC.test(f) && !NOT_A_TEST.test(f) && exts.has(extname(f)) && !own.has(f));
  const js = sources.filter(isJs), other = sources.filter(f => !isJs(f)), cache = new Map();
  const byGraph = js.length ? listed.filter(t => isJs(t) && js.some(f => testsFor(f, [t], plan.repo, cache).length)) : [];
  const byName = other.length ? pickAffected(listed, f => showText(ctx, plan.repo, rev, f), other, own).run : [];
  return [...new Set([...byGraph, ...byName])].sort();
}

/**
 * The changed code files (from -> to) that get 0 mutants because no mutator covers their language (A4: .sh and other languages), and that no user answer accepts.
 * Only while the score min is above 0. A file in a mutated language whose changed lines hold nothing to mutate is not one: the mutator covers it.
 */
function zeroMutantFiles(ctx, from, to, srcs) {
  const accept = ctx.plan.mutation?.accept ?? {};
  return names(git(ctx, ctx.plan.repo, ['diff', '--name-only', '--diff-filter=AM', '-z', from, to, '--', ...srcs])).filter(f => isCode(f) && !mutable(f) && !answerId(accept[f]));
}

const survivorOf = m => ({ id: m.id, file: m.file, line: m.line, op: m.op, before: m.before, after: m.after, run: m.run, quote: m.quote });
const pct = v => (v === null ? 'n/a' : `${Math.round(v * 10) / 10}%`);
/** survivors always fail (as on main); the score min decides how many skipped, inconclusive and unverifiable mutants pass (A1). Nothing counted: no score to miss. */
function mutationReasons(mutants, min, where) {
  const survivors = mutants.filter(m => m.result === 'survived'), score = scoreOf(mutants, { min });
  const reasons = survivors.length ? [`${survivors.length} mutant(s) survived${where}: the tests do not pin that code`]
    : score.counted && !score.pass ? [`mutation score ${pct(score.value)} < ${min}%${where}: ${score.counted - mutants.filter(m => m.result === 'killed' || m.result === 'timeout').length} mutant(s) not killed (skipped, inconclusive or unverifiable count as not killed)`] : [];
  return { survivors: survivors.map(survivorOf), score, reasons };
}
const mutationFile = (ctx, name) => gatePath(ctx, `${name}.mutation.json`);
/** the mutation Result a gate keeps for later runs: final reuses its kills on the same bytes, `equivalent --add` checks a mark against its survivors */
function keepMutation(ctx, name, rev, mutants, more = {}) { // more: what the reuse of a survivor needs (testKeys, cmd)
  const blobsOf = files => Object.fromEntries([...new Set(files)].sort().map(f => { try { return [f, git(ctx, ctx.plan.repo, ['rev-parse', '--verify', `${rev}:${f}`]).trim()]; } catch { return [f, '']; } }).filter(([, b]) => b));
  // testBlobs: the bytes of each killing test, so a later run reuses a kill only while that test is unchanged too
  const blobs = blobsOf(mutants.map(m => m.file)), testBlobs = blobsOf(mutants.map(m => m.by).filter(b => typeof b === 'string'));
  writeSafe(ctx.run, mutationFile(ctx, name), `${JSON.stringify({ kind: name, snapshot: rev, mutants, blobs, testBlobs, ...more })}\n`);
}

/** A stored GREEN result on the same tree: only the flake sample is new (mutant sampling is deterministic), so each test file runs FLAKE_RUNS more times against its head exit. */
async function reflake(ctx, snap, probe) {
  const dir = await tree(ctx, snap, 'gf');
  try {
    const tests = await lib.pool(probe.tests ?? [], ctx.jobs, async t => {
      const exits = [];
      for (let i = 0; i < FLAKE_RUNS; i++) exits.push((await runFile(ctx, dir, t.file)).exit);
      return { ...t, flake: { runs: exits, nondeterministic: exits.some(e => e !== t.head?.exit) } };
    });
    return { ...probe, tests };
  } finally { discard(dir); }
}

async function green(ctx, gid, retest, { quick = false, reuse = false } = {}) {
  const { plan } = ctx, g = group(plan, gid), deps = needs(plan, g), how = selectOf(ctx);
  if (retest && writerMode(ctx)) fail(2, 'green --retest is refused while the test writer is on (fast mode, PTDD_TEST_WRITER_ENABLED=true): only the test writer changes a test after RED; it runs `tdd.mjs red --rewrite` to make the new tests the RED reference, then green runs without --retest');
  const baseDeps = deps.length ? snapOf(ctx, filesOf(deps)) : plan.base; // the tests must need THIS group's code, with the groups it waits for already in place
  const snap = snapOf(ctx, [...g.tests, ...g.src], baseDeps); // a CHILD of baseDeps: the probes diff `base...head` (merge base), so it must hold exactly this group's files
  const redGate = readGate(ctx, `${gid}.red.json`);
  const frozen = redGate ? parseNumstat(git(ctx, plan.repo, ['diff', '--numstat', redGate.firstSnapshot ?? redGate.snapshot, snap, '--', ...g.tests])) : null;
  const stray = strayFiles(ctx); // shared tree: a stray file cannot be pinned on this group, so it is a note here and blocks only at `final`
  const patch = writeDiff(ctx, `${gid}.green.patch`, ['diff', '-U10', baseDeps, snap, '--', ...g.tests, ...g.src]);
  const mut = plan.mutation ?? {}, kill = plan.killExits ? ['--kill-exits', plan.killExits.join(',')] : [];
  // the gate cache (PTDD_GATE_REUSE_ENABLED or --reuse): a full run stores its child results; --reuse takes them back when the snapshot, the group's bytes and these arguments match
  const store = mayStore(speedOf(plan.speed), reuse, quick), gate = `${gid}.green`;
  const key = store || reuse ? gateKey({ snapshot: `${treeOf(ctx, baseDeps)}:${treeOf(ctx, snap)}`, files: bytesOf(ctx, [...g.tests, ...g.src]), args: ['green', retest ? '--retest' : '', runArgs(ctx), JSON.stringify({ mutation: plan.mutation ?? null, killExits: plan.killExits ?? null, cover: plan.cover ?? null, coverMin: plan.coverMin ?? null, flake: FLAKE_RUNS, testQuality: ctx.tq })] }) : null;
  const hit = reuse ? readEntry(gatePath(ctx, cacheName(gate)), key) : null;
  // with reuse on, the test probe leaves its HEAD run for the next run and the mutation probe reads the one the last run left: on the same tree it skips its baseline run.
  // Read, not awaited: the two probes still start together, so the gate never waits longer than before (zero-trust-review checks that the file is from this exact tree).
  const headRun = speedOf(plan.speed).gateReuse ? gatePath(ctx, `${gate}.head.json`) : null;
  const mutTests = !mut.off && !quick && !hit ? [...g.tests, ...extraTests(ctx, snap, g.src)] : g.tests; // A21: the changed tests and the existing tests that reach a changed source
  const mutates = !mut.off && !quick, share = processShares(ctx.zt.testProcessMax, { mutate: mutates, cover: !!plan.cover });
  // Together, the mutation probe reads a copy taken before the probes start (#50, ADR 0018): the test probe rewrites the head file while it runs, and reading that
  // would make reuse depend on which probe is first. In turn, the test probe has always ended first, so its fresh head run is read (as before).
  const baselineFrom = headRun && share.together ? gatePath(ctx, `${gate}.head.prev.json`) : headRun;
  if (baselineFrom && baselineFrom !== headRun) { if (existsSync(headRun)) writeSafe(ctx.run, baselineFrom, readFileSync(headRun, 'utf8')); else rmSync(baselineFrom, { force: true }); }
  const parts = [
    () => child(ctx, 'testprobe.mjs', baseDeps, snap, g.tests, 'gp', ['--flake', String(FLAKE_RUNS), ...(g.src.some(f => !lib.isSource(f)) ? ['--src', g.src.join(',')] : []), ...(headRun ? ['--head-out', headRun] : [])], share.probe), // a config file the tests need is reverted too
    () => (mut.off ? { reason: 'switched off in the plan' } : quick ? { reason: QUICK_REASON } : child(ctx, 'mutate.mjs', baseDeps, snap, mutTests, 'gm', ['--max', String(mut.max ?? MUTATION.max), '--budget', String(mut.budget ?? MUTATION.budget), '--select', how.select === 'imports' ? 'all' : how.select, '--rounds', String(how.rounds), ...kill, ...(baselineFrom ? ['--baseline-from', baselineFrom] : [])], share.mutate)),
    () => coverage(ctx, g, snap, baseDeps),
    () => (!ctx.tq.enabled ? { off: true } : quick ? { reason: QUICK_REASON } : quality(ctx, baseDeps, snap, ['static', 'branch', ...(ctx.tq.condition ? ['condition'] : []), 'blank'])), // ADR 0028
  ];
  const inTurn = async () => { const r = []; for (const p of parts) r.push(await p()); return r; }; // a cap too small to split: one part after the other, each within it
  const [probe, mutants, cover, tq] = hit ? [await reflake(ctx, snap, hit.probe), hit.mutants, hit.cover, hit.tq ?? await parts[3]()] : share.together ? await Promise.all(parts.map(p => p())) : await inTurn();
  refuseStopped(ctx);
  if (store && !hit && !probe.error && !mutants.error && !tq.error) storeGate(ctx, gate, key, { probe, mutants, cover, tq });
  const tests = (probe.tests ?? []).map(t => { const cannotStart = t.verdict === 'fails-on-head' && t.head?.exit === 127; return { file: t.file, verdict: cannotStart ? 'unverifiable' : t.verdict, reason: cannotStart ? 'the test command cannot start (exit 127)' : t.reason, head: t.head?.exit, base: t.base?.exit, nondeterministic: t.flake?.nondeterministic }; }); // 127 is the environment, as at RED
  const judged = mutationReasons(mutants.mutants ?? [], ctx.mut.scoreMin, ''), survivors = judged.survivors;
  const noMutants = mutates && ctx.mut.scoreMin > 0 ? zeroMutantFiles(ctx, baseDeps, snap, g.src) : [];
  if (mutants.mutants) keepMutation(ctx, gate, snap, mutants.mutants);
  const reasons = [];
  if (probe.error) reasons.push(`test probe: ${probe.error}`);
  if (mutates && !hit && mutants.error && !legacyGate(ctx)) reasons.push(`mutation probe: ${mutants.error}`); // the mutants were due and never judged: no GREEN on an unrun probe
  if (!tests.length || tests.some(t => t.verdict !== 'exercises-change')) reasons.push('a test file does not pass and exercise the change');
  if (tests.some(t => t.nondeterministic)) reasons.push('flaky');
  if (!frozen) reasons.push('no RED gate on record for this group');
  else if (frozen.changed.length && !retest) reasons.push(`tests changed since RED: ${frozen.changed.join(', ')}`);
  reasons.push(...judged.reasons);
  if (noMutants.length) reasons.push(`changed code file(s) with no mutant: ${noMutants.join(', ')} (no mutator covers their language; only the user can accept one, by answer id: plan.mutation.accept {"${noMutants[0]}": "A<n>"})`);
  if (cover?.pct != null && cover.pct < cover.min) reasons.push(`changed-line coverage ${cover.pct}% < ${cover.min}%`);
  reasons.push(...qualityReasons(tq));
  const out = { kind: 'green', group: gid, base: baseDeps, snapshot: snap, retest: !!retest, ok: reasons.length === 0, reasons, tests, frozen, outOfScope: stray.files, strayScan: stray.error, mutation: { reason: mutants.reason ?? mutants.error, summary: mutants.summary, score: mutants.score, survivors, ...(mutants.mutants ? { scoreValue: judged.score.value, scoreMin: ctx.mut.scoreMin } : {}), ...(noMutants.length ? { noMutants } : {}), ...(mutants.baseline ? { baseline: mutants.baseline } : {}) }, coverage: cover, ...(tq.off ? {} : { testQuality: tq }), ...(quick ? { quick } : {}), ...(hit ? { reused: true } : {}) };
  writeGate(ctx, `${gid}.green.json`, out);
  say(ctx, [`GREEN ${gid} ok=${out.ok}${quick ? ' (quick: no mutants; the last run and the navigator\'s run mutate)' : ''} snapshot ${short(snap)} patch ${patch}${reasons.length ? `\n  not ok: ${reasons.join('; ')}` : ''}`,
    ...(hit ? [`  reused: test probe, mutants and coverage of the last full run on these exact files; flake check re-run (${FLAKE_RUNS} run(s) per test file)`] : []),
    ...tests.map(t => `  ${t.file}: ${t.verdict}${t.reason ? ` (${t.reason})` : ''}, exit on HEAD ${t.head}, with the group's code reverted ${t.base}${t.nondeterministic ? ', FLAKY' : ''}`),
    stray.files.length ? `  note: files outside the plan exist in the shared tree: ${stray.files.slice(0, 5).join(', ')} (judge from the patch whether this group made them; \`final\` blocks on them)` : '',
    `  tests since RED: ${frozen ? (frozen.changed.length ? `CHANGED ${frozen.changed.join(', ')} (${frozen.removed} line(s) removed)${retest ? ' [--retest: sanctioned]' : ''}` : 'unchanged') : 'unknown'}`,
    `  ${mutants.summary ?? `mutation: ${mutants.reason ?? mutants.error ?? 'not run'}`}${mutants.mutants?.length ? ` (score ${pct(judged.score.value)}, min ${ctx.mut.scoreMin}%; tests ${mutTests.length})` : ''}`,
    ...survivors.slice(0, 3).map(s => `  survivor ${s.id} ${s.file}:${s.line} ${s.op}: ${s.before.slice(0, 50)} -> ${s.after.slice(0, 50)} (${s.run ? `run ${s.run}; quote "${s.quote}"` : s.reason ?? 'no run'})`),
    cover ? `  coverage: ${cover.error ?? `${cover.pct ?? 'n/a'}% of ${cover.total} changed line(s), min ${cover.min}%${cover.noData.length ? `, no data for ${cover.noData.join(', ')}` : ''}${Object.keys(cover.uncovered).length ? `; uncovered ${spread(Object.entries(cover.uncovered))}` : ''}`}` : '  coverage: not configured',
    ...qualityRows(tq)]);
}

// ---------------------------------------------------------------- the test-quality check (ADR 0028): GREEN runs static, branch, condition, blank; final runs kill
const TQ_SHOWN = 8;
/** the check on the commit `head` against `base`, in a throwaway repo under the scratch folder (quality.mjs). The plan's env and links are the commands'. */
async function quality(ctx, base, head, stages, mutation) { // the caller runs refuseStopped before it uses the result
  if (ctx.stopped) return { error: stoppedText(ctx.command) };
  const { plan } = ctx;
  if (stages.includes('branch') && !plan.cover) return { error: `plan.cover is missing: the test-quality check needs a cover command writing lcov to {out} (run plan again with it), or ${TQ_FLAGS.enabled}=false` };
  const env = { ...ctx.env, ...Object.fromEntries(ctx.probe.env.map(e => [e.slice(0, e.indexOf('=')), e.slice(e.indexOf('=') + 1)])) };
  const tq = await loadTestQuality(ctx.env, HERE);
  return checkQuality({ tq, repo: plan.repo, base, head, scratch: plan.scratch, cmd: plan.cmd, cover: plan.cover, stages, branchMin: ctx.tq.branchMin, mutation, links: (plan.link ?? []).map((n, i) => [n, ctx.linked[i]]), env, signal: ctx.halted.signal });
}
/** a gate reason for each test-quality problem: the skill missing or a usage error, and the findings (each one closes the gate) */
const qualityReasons = tq => (tq.error ? [tq.error] : tq.findings?.length ? [`test-quality: ${tq.findings.length} finding(s): fix each one (testQuality.findings)`] : []);
const qualityRows = tq => (tq.off ? [`  ${TQ_OFF}`] : tq.reason ? [`  test-quality: ${tq.reason}`] : tq.error ? [`  test-quality: ${tq.error}`]
  : [`  test-quality (${tq.stages.join(', ')}): ${tq.findings.length} finding(s)${tq.branch?.pct != null ? `; branches on changed lines ${Math.floor(tq.branch.pct * 100) / 100}%, min ${tq.branch.min}%` : ''}${tq.skipped?.length ? `; skipped ${tq.skipped.map(x => `${x.file} (${x.reason})`).join(', ')}` : ''}`,
    ...tq.findings.slice(0, TQ_SHOWN).map(f => `    TQ ${f.check} ${f.file}:${f.line} ${f.message}; fix: ${f.fix}`)]);

const escapeRe = t => String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * ADR 0019: the `<Id> / <kind>` tags in a group's test files at `rev` -> { rows, bad, tagged (Set of file::test::dod::kind) }, or null with PTDD_DOD_TAG_ENABLED=false.
 * A tag is a fact read from the file, so its row needs no agent's claim.
 */
function tagsOf(ctx, g, rev, claimed = []) {
  if (!ctx.dodTag) return null;
  const ids = ctx.plan.dod.map(d => d.id), pair = r => `${r.file}::${r.dod}::${r.kind}`;
  const read = at => {
    const rows = [], bad = [];
    for (const file of g.tests) {
      const t = readTags(file, showText(ctx, ctx.plan.repo, at, file), ids);
      for (const { dod, kind, test, file: f, line } of t.tags) {
        if (g.dod.includes(dod)) rows.push({ dod, kind, test, file: f });
        else bad.push({ file: f, line, text: `${dod} / ${kind}`, why: 'id belongs to another group' });
      }
      bad.push(...t.bad);
    }
    return { rows, bad };
  };
  const { rows, bad } = read(rev);
  // a test that did not stand for its pair at RED cannot have failed for it: like a `late` row, its tag credits nothing (the RED snapshot had no tag and no named row for that pair)
  const redSnap = readGate(ctx, `${g.id}.red.json`)?.snapshot;
  if (redSnap && redSnap !== rev) {
    const atRed = new Set([...read(redSnap).rows, ...claimed.filter(r => r && !r.late && isNamed(ctx, ctx.plan.repo, redSnap, r))].map(pair));
    for (const r of rows) if (!atRed.has(pair(r))) r.late = true;
  }
  return { rows, bad, tagged: new Set(rows.map(r => `${r.file}::${r.test}::${r.dod}::${r.kind}`)) };
}
/** The matrix resume hands the next run: the saved rows (rows.json), the last return's rows and the tag rows at `rev`, each once. A row stays only while its test is in its file at `rev`; a late row stays anyway (it credits nothing). */
function resumeMatrix(ctx, g, prev, rev) {
  const saved = [...(readGate(ctx, `${g.id}.rows.json`)?.rows ?? []), ...(prev?.matrix ?? [])];
  const tags = tagsOf(ctx, g, rev, saved)?.rows ?? [];
  const seen = new Set();
  return [...saved, ...tags].filter(r => {
    const live = r.late || isNamed(ctx, ctx.plan.repo, rev, r);
    if (!live || seen.has(rowKey(r))) return false;
    seen.add(rowKey(r));
    return true;
  });
}
const badTagText = b => `${b.file}:${b.line} ${b.text}: ${b.why}`;
/** The claimed rows that still name a test, plus the tag rows. A claimed row whose test is gone is a phantom, unless a tag in the same file now closes its pair (a rename). */
function withTags(claimed, tags, named, phantom) {
  const tagPair = new Set((tags?.rows ?? []).map(r => `${r.file}::${r.dod}::${r.kind}`)), seen = new Set();
  const kept = claimed.filter(r => named(r) || (!tagPair.has(`${r.file}::${r.dod}::${r.kind}`) && phantom.push(`${r.dod}/${r.kind}: ${r.test} is not in ${r.file}`), false));
  return [...kept, ...(tags?.rows ?? [])].filter(r => !seen.has(rowKey(r)) && seen.add(rowKey(r)));
}
const isNamed = (cx, repo, rev, r) => typeof r.test === 'string' && r.test !== '' && new RegExp(`(?<![A-Za-z0-9_])${escapeRe(r.test)}(?![A-Za-z0-9_])`).test(showText(cx, repo, rev, r.file));

/** A gate file only speaks for the tree it ran on: the files it judged, as they are now, against the snapshot it ran. -> { gate, cur (a snapshot of those files now), stale (the files edited since) } */
function gateAge(ctx, g, stage) {
  const { plan } = ctx, gate = readGate(ctx, `${g.id}.${stage}.json`), files = stage === 'red' ? g.tests : [...g.tests, ...g.src], cur = snapOf(ctx, files);
  let stale = [];
  if (gate?.snapshot) { try { stale = parseNumstat(git(ctx, plan.repo, ['diff', '--numstat', gate.snapshot, cur, '--', ...files])).changed; } catch { stale = ['(the gate snapshot is gone)']; } } // a pruned snapshot is a stale gate, not a crash
  return { gate, cur, stale };
}
const isTimeout = t => t.verdict === 'timeout' || (t.verdict === 'unverifiable' && t.reason === 'timeout'); // the GREEN probe reports a timeout as unverifiable (timeout)
const mtime = f => { try { return statSync(f).mtimeMs; } catch { return 0; } };
const rowText = r => [r.dod, r.kind, r.test, r.file].join(':');

/**
 * The DoD pairs of ONE group while it is built: no test is run, so a driver can ask after every edit. The rows are a claim; the facts are the working tree (is the test
 * named in its file?) and the gate file (did the file fail at RED, pass at GREEN, is the gate ok?). A gate file only speaks for the tree it ran on: edited since, it is stale.
 */
function dodCheck(ctx, gid, stage, rowTexts) {
  const { plan } = ctx, g = group(plan, gid);
  if (stage !== 'red' && stage !== 'green') fail(2, 'dod needs --stage red|green');
  const parsed = rowTexts.map(parseRow), { gate, cur, stale } = gateAge(ctx, g, stage), reasons = [], phantom = [];
  const saved = readGate(ctx, `${gid}.rows.json`)?.rows ?? [], tags = tagsOf(ctx, g, cur, [...parsed.filter(Boolean), ...saved]), rows = withTags(parsed.filter(Boolean), tags, r => isNamed(ctx, plan.repo, cur, r), phantom);
  const verdicts = name => Object.fromEntries((readGate(ctx, name)?.tests ?? []).map(t => [t.file, t.verdict]));
  const greenGate = readGate(ctx, `${gid}.green.json`);
  const c = groupClosure(plan, gid, rows, verdicts(`${gid}.red.json`), verdicts(`${gid}.green.json`), greenGate?.ok === true && !greenGate.quick, stage, tags?.tagged); // a quick run skipped the mutants: it closes nothing
  const unreadable = rowTexts.length - parsed.filter(Boolean).length;
  if (unreadable) reasons.push(`${unreadable} --row not in the form ID:kind:test:file`);
  if (!gate) reasons.push(`no ${stage.toUpperCase()} gate on record: run \`tdd.mjs ${stage}\` first`);
  else if (stale.length) reasons.push(`the ${stage.toUpperCase()} gate ran before ${stale.join(', ')} changed: run it again`);
  else if (stage === 'green' && !gate.ok) reasons.push('the GREEN gate said not ok');
  else if (stage === 'green' && gate.quick) reasons.push('the GREEN gate is quick (--quick: no mutants), not final: run it without --quick');
  if (phantom.length) reasons.push(`rows with no such test: ${phantom.join('; ')}`);
  if (c.gaps.length) reasons.push(`DoD gaps: ${c.gaps.join(', ')}`);
  return { ok: reasons.length === 0, reasons, c, rows, cur, badTags: tags?.bad }; // a bad tag is reported, never a reason: the gap it leaves already is one
}
const rowKey = r => [r.file, r.test, r.dod, r.kind].join('::');
function dod(ctx, gid, stage, rowTexts) {
  const { ok, reasons, c, rows, cur, badTags } = dodCheck(ctx, gid, stage, rowTexts);
  if (rows.length) { // the matrix survives an agent that dies or a run that is killed: `resume` reads it back. Only rows that name a real test, merged with the earlier rows that still do (a partial call must not shrink it)
    const kept = (readGate(ctx, `${gid}.rows.json`)?.rows ?? []).filter(r => isNamed(ctx, ctx.plan.repo, cur, r)), seen = new Set();
    writeGate(ctx, `${gid}.rows.json`, { stage, rows: [...kept, ...rows].filter(r => !seen.has(rowKey(r)) && seen.add(rowKey(r))) });
  }
  say(ctx, [`DOD ${gid} stage=${stage} ok=${ok} covered ${c.covered}/${c.total}${c.shared.length ? ` (also owned by another group: ${c.shared.join(', ')})` : ''}`, ...(ok ? [] : [`  not ok: ${reasons.join('; ')}`]),
    ...c.items.map(i => `  ${i.id}: ${Object.entries(i.kinds).map(([k, v]) => `${k} ${v.status}${v.tests.length ? ` (${v.tests.join(', ')})` : ''}`).join(', ')}`),
    ...(badTags?.length ? [`  bad tags: ${badTags.map(badTagText).join('; ')}`] : [])]);
}

/**
 * Where does each group stand, from the gate files and the working tree alone (no agent's word, no token spent)? Writes RUN/continue.json, which the lead hands to the
 * Workflow as args.resume so a failed, blocked, paused or killed run continues instead of starting over:
 *   done = judged PASS last run (needs --ret) and its gates are fresh and ok and its DoD pairs close;  green-check = gates fresh and ok, nobody judged them;
 *   green-fix = the GREEN gate is fresh and not ok (its defects are read off the gate);  green = RED passed, no code yet;  red-fix / red-check / red likewise for RED.
 *   env = the live gate says unverifiable (or timeout, when plan never proved the sandbox): the sandbox, not the code; no agent is spent until a gate runs again;
 *   hold = the same defects stalled the last run and nothing changed since: the same repair would stall again; --retry G, --hint G=text or --escalate G spends on purpose.
 * With --group it only prints that group (an agent that replaces a dead one runs it first, instead of exploring the tree).
 * The next run's repair budget is decided HERE (--max-repairs N, else LIM.repairs per group that still has work) and travels in continue.json, not in the plan.
 */
function resume(ctx, retPath, only, flags = {}) {
  const { plan } = ctx, retry = new Set(flags.retry ?? []), escalate = new Set(flags.escalate ?? []), hints = flags.hints ?? {};
  for (const id of [...retry, ...escalate, ...Object.keys(hints)]) group(plan, id);
  const preOk = readGate(ctx, 'preflight.json')?.verdict === 'ok'; // plan proved the sandbox runs this repo's tests: a timeout after that is the code's
  let ret = null;
  const retTime = retPath ? mtime(abs(ctx, retPath)) : 0;
  if (retPath) { try { ret = JSON.parse(readFileSync(abs(ctx, retPath), 'utf8')); } catch (e) { fail(2, `--ret must be the Workflow return as JSON: ${e.message}`); } }
  const groups = {}, lines = [], warnings = [];
  const merge = (...lists) => { const seen = new Set(); return lists.flat().filter(d => !seen.has(d.what) && seen.add(d.what)).slice(0, 6); };
  for (const g of only ? [group(plan, only)] : plan.groups) {
    const prev = ret?.groups?.[g.id], red = gateAge(ctx, g, 'red'), green = gateAge(ctx, g, 'green');
    // the matrix: what the gates saw (rows.json, refreshed by every dod call) and the last return's rows (late ones too), each only while its test still exists in its file
    const matrix = resumeMatrix(ctx, g, prev, green.cur);
    const fz = green.gate?.frozen, retest = !!prev?.retest || !!green.gate?.retest || (!!fz?.changed?.length && fz.removed === 0); // tests only GREW since RED: a strengthening, which --retest sanctions
    // what the last NAVIGATOR said is evidence the gates cannot give (a tautology, a token edge test): it stands while the files the gate judged have not changed since
    const knownRed = prev?.red?.verdict === 'FAIL' ? prev.red.defects ?? [] : [], knownGreen = prev?.green?.verdict === 'FAIL' ? prev.green.defects ?? [] : [], redPassed = prev?.red?.verdict === 'PASS';
    const staleRed = red.stale.length ? (matrix.length ? 'red-check' : 'red') : null;
    const live = green.gate && !green.stale.length ? green : red, liveStage = live === green ? 'green' : 'red'; // the gate that speaks for the tree now
    const env = !live.stale.length && (live.gate?.tests ?? []).some(t => (isTimeout(t) ? !preOk : t.verdict === 'unverifiable'));
    let next, why, defects = [];
    // A fresh GREEN verdict outranks a stale RED one: the tests grow after GREEN on purpose (a strengthening), so the RED gate file is out of date in every healthy run.
    if (env) { next = 'env'; why = `the ${liveStage.toUpperCase()} gate says unverifiable${preOk ? '' : ' or timeout'}: the sandbox, not the code. Fix it, then run \`node ${join(HERE, 'tdd.mjs')} ${liveStage} --run ${ctx.run} --group ${g.id}\` again; no agent is spent until a gate has run`; warnings.push(`${g.id}: ${why}`); }
    else if (!red.gate) { next = 'red'; why = 'no RED gate on record'; }
    else if (green.gate && !green.stale.length) {
      defects = merge(knownGreen, green.gate.ok ? [] : defectsFromGreen(green.gate).filter(d => !(retest && /^tests changed since RED/.test(d.what))));
      if (defects.length || !green.gate.ok) { next = 'green-fix'; why = knownGreen.length ? 'the last navigator reported defects the gate cannot see' : 'the GREEN gate is fresh and not ok'; }
      else if (prev?.state === 'done' && !green.gate.quick && matrix.length && dodCheck(ctx, g.id, 'green', matrix.filter(r => !r.late).map(rowText)).ok) { next = 'done'; why = 'judged PASS last run; gates fresh and ok; DoD pairs closed'; }
      else { next = 'green-check'; why = 'gates fresh and ok, not judged yet'; }
    } else if (!red.gate.ok) {
      if (staleRed) { next = staleRed; why = `tests edited since the RED gate: ${red.stale.join(', ')}`; } else { next = 'red-fix'; why = 'the RED gate is not ok'; defects = merge(knownRed, defectsFromRed(red.gate)); }
    } else if (parseNumstat(git(ctx, plan.repo, ['diff', '--numstat', plan.base, snapOf(ctx, g.src), '--', ...g.src])).changed.length > 0) { next = 'green-check'; why = 'code exists, no fresh GREEN gate'; }
    else if (staleRed) { next = staleRed; why = `tests edited since the RED gate: ${red.stale.join(', ')}`; }
    else if (knownRed.length) { next = 'red-fix'; why = 'the last navigator reported defects the gate cannot see'; defects = merge(knownRed); }
    else if (redPassed) { next = 'green'; why = 'RED passed (a navigator said so), no code yet'; }
    else { next = 'red-check'; why = 'the RED gate is ok but no navigator has passed it'; }
    // the same defects came back after a repair and the files are still what that run left: the same repair would stall again, so the lead decides to spend (a change by hand
    // makes the gate stale, which routes elsewhere and never reaches this)
    const note = {}, stalled = /made no progress/.test(prev?.reason ?? '');
    const edited = stalled && [...g.tests, ...g.src].some(f => mtime(join(plan.repo, f)) > retTime); // a file touched after the return was saved: someone changed something, whatever the gate says now
    if (stalled && /-fix$/.test(next) && !edited) {
      if (retry.has(g.id) || escalate.has(g.id) || hints[g.id]) note.stalled = true; // the repair is told the last one changed nothing
      else { next = 'hold'; why = `STALLED last run (made no progress): the same defects came back after a repair and no file was touched since, so the same repair would stall again. Change something, or spend on purpose: --hint ${g.id}="..." | --escalate ${g.id} (one opus maker) | --retry ${g.id}`; }
    } else if (stalled) why += edited ? '; STALLED last run, but files were edited since: a repair may work now' : '; STALLED last run: read the defects before spending';
    if (hints[g.id]) note.hint = hints[g.id];
    if (escalate.has(g.id)) note.escalate = true;
    // merged: a one-driver group of the last (fast) run keeps its navigator's RED duty. The return says so; with no return (or none for this group) a fast plan's group without `after`
    // that already has a GREEN gate is one: no RED navigator ever saw its tests (a group the script moved to the default RED stage is judged by the return, which then exists).
    const oneDriver = plan.mode === 'fast' && !(g.after ?? []).length && !prev && (next === 'green-check' || next === 'green-fix');
    groups[g.id] = { next, why, matrix, files: prev?.files ?? [], defects, retest, ...(prev?.red?.merged || oneDriver ? { merged: true } : {}), ...note };
    lines.push(`  ${g.id}: ${next}${note.escalate ? ' [opus]' : ''}${note.hint ? ' [hint]' : ''} (${why})${defects.length ? `; ${defects.length} defect(s), first: ${defects[0].what.slice(0, 140)}` : ''}`);
  }
  const todo = Object.entries(groups).filter(([, v]) => v.next !== 'done').length, working = Object.values(groups).filter(v => !['done', 'env', 'hold'].includes(v.next)).length;
  const maxRepairs = flags.maxRepairs ?? LIM.repairs * working;
  if (!only) writeSafe(ctx.run, join(ctx.run, 'continue.json'), `${JSON.stringify({ version: 1, base: plan.base, run: ctx.run, maxRepairs, groups, warnings })}\n`);
  say(ctx, [`RESUME ${only ?? 'run'}: ${todo} of ${Object.keys(groups).length} group(s) need work${only ? '' : `; ${join(ctx.run, 'continue.json')} written: pass its content as args.resume to the Workflow`}`,
    ...(only ? [] : [working ? `  next run: repair budget ${maxRepairs}${flags.maxRepairs === undefined ? ` (${LIM.repairs} for each of the ${working} group(s) that still work)` : ''}, at most ${worst(working, plan.rounds ?? LIM.rounds, maxRepairs)} build agents; the plan's own maxRepairs no longer applies; change it: --max-repairs N` : '  next run: no group spends an agent until a hold or an env stop is cleared']),
    ...lines]);
}

async function coverage(ctx, g, snap, base) {
  const { plan } = ctx;
  if (!plan.cover) return null;
  const dir = await tree(ctx, snap, 'cov'), out = 'zt-coverage.lcov', min = plan.coverMin ?? 80;
  const r = await runProbe(ctx, dir, plan.cover.replaceAll('{files}', g.tests.map(lib.shq).join(' ')).replaceAll('{out}', out));
  const f = join(dir, out), st = lstatSync(f, { throwIfNoEntry: false });
  const cleanup = () => discard(dir);
  if (!st?.isFile()) return cleanup(), { error: `cover command wrote no ${out} (exit ${r.exit}, run ${r.run})`, min, noData: [], uncovered: {} };
  const changed = changedLines(git(ctx, plan.repo, ['diff', '-U0', '--no-color', '--no-ext-diff', base, snap, '--', ...g.src]));
  const cov = { ...changedCoverage(parseLcov(readFileSync(f, 'utf8')), changed), min, run: r.run };
  cleanup();
  return cov;
}

async function final(ctx, quiet, again, reuse = false) {
  const { plan } = ctx, own = new Set(plan.groups.flatMap(g => g.tests)), snap = snapOf(ctx, planFiles(plan));
  // the gate cache (PTDD_GATE_REUSE_ENABLED): every final run stores what its tests said; verify takes it back when the snapshot and the plan's bytes are unchanged since
  const key = speedOf(plan.speed).gateReuse ? gateKey({ snapshot: treeOf(ctx, snap), files: bytesOf(ctx, planFiles(plan)), args: ['final', runArgs(ctx)] }) : null;
  const hit = reuse && key ? readEntry(gatePath(ctx, cacheName('final')), key) : null;
  // the full mutation run starts beside the tests (ADR 0011 A6): never cached, its kills are reused from the gates on the same bytes
  const [{ together, existing }, mutation] = await Promise.all([hit ?? finalTests(ctx, snap, own), finalMutation(ctx, snap)]);
  refuseStopped(ctx);
  // the time of each plan test file (retro P3) runs after the mutation run, so its load does not slow the timed runs; a cache hit takes the stored times
  const timed = await finalTimes(ctx, snap, [...own], hit);
  refuseStopped(ctx);
  // testKeys and cmd: the next final run then checks an old survivor only against new or changed test files
  if (mutation && !mutation.error) keepMutation(ctx, 'final', snap, mutation.mutants, mutation.testKeys ? { testKeys: mutation.testKeys, cmd: mutation.cmd } : {});
  const { regressions } = existing;
  const stray = strayFiles(ctx), patch = writeDiff(ctx, 'final.patch', ['diff', '-U15', plan.base, snap]), reasons = []; // the scope scan reads the whole working tree: never reused
  if (together.some(r => r.exit !== 0)) reasons.push(`group tests fail together: ${together.filter(r => r.exit !== 0).map(r => r.file).join(', ')}`);
  if (regressions.length) reasons.push(`existing tests broken by the change: ${regressions.map(r => r.file).join(', ')}`);
  if (stray.files.length) reasons.push(`files outside the plan changed: ${stray.files.slice(0, 5).join(', ')}`);
  const mut = mutationOf(ctx, mutation);
  reasons.push(...mut.reasons);
  reasons.push(...timed.errors);
  // ADR 0028: each added test kills at least one mutant of the final mutation run (stage kill); no mutation run, nothing to kill against
  const tq = !ctx.tq.enabled ? { off: true } : !mutation || mutation.error ? { reason: 'kill not run: the final gate ran no mutation' } : await quality(ctx, plan.base, snap, ['kill'], mutationFile(ctx, 'final'));
  reasons.push(...qualityReasons(tq));
  const out = { kind: 'final', base: plan.base, snapshot: snap, ok: !reasons.length, reasons, together, existing, outOfScope: stray.files, strayScan: stray.error, ...(mut.gate ? { mutation: mut.gate } : {}), ...(tq.off ? {} : { testQuality: tq }), testTime: timed };
  refuseStopped(ctx);
  if (key && !hit) storeGate(ctx, 'final', key, { together, existing, testTime: timed });
  writeGate(ctx, 'final.json', out);
  if (!quiet && !again && !readGate(ctx, 'reviewed.json')) writeGate(ctx, 'reviewed.json', out); // the FIRST final run is the reviewer's view: its proofs are checked against that tree, not the post-fix one (--again: a re-run after fixes never is)
  if (!quiet) say(ctx, [`FINAL ok=${out.ok} snapshot ${short(snap)} patch ${patch}${reasons.length ? `\n  not ok: ${reasons.join('; ')}` : ''}`,
    `  group tests together: ${together.filter(r => r.exit === 0).length}/${together.length} pass`,
    `  existing tests that mention the changed modules: ${existing.ran.length} run${existing.more ? ` (+${existing.more} not run)` : ''}, ${regressions.length} broken by this change, ${existing.preexisting.length} already failing before`,
    ...regressions.slice(0, 3).map(r => `    ${r.file} exit ${r.exit} run ${r.run}: ...${r.tail}`), ...mut.rows, ...qualityRows(tq), ...timed.notes.map(n => `  ${n}`)]);
  return { snap, reused: !!hit };
}

/** retro P3: each of the plan's test files runs once more, one at a time, through the plan's runner, timed against the CI per-file cap
 *  (CHECKS_TEST_FILE_SECONDS_MAX: over it is a reason; CHECKS_TEST_FILE_WARN_SECONDS_MAX: a note). hit: a gate cache hit, whose stored times are used;
 *  tt: the test-time module (null: not installed).
 *  -> { errors, notes, files: [{file, ms}] } */
export async function finalTimes(ctx, snap, files, hit, tt = testTime) {
  if (!tt) return { errors: [], notes: ['test time: not checked (rules/checks/test-time.mjs is not installed beside this skill)'], files: [] };
  let caps;
  try { caps = tt.readCaps(ctx.env); } catch (e) { fail(2, e.message); }
  const stored = hit?.testTime?.files ?? [];
  if (stored.length) return { ...tt.gateLines(stored, caps), files: stored }; // the gate cache's times of the same bytes, against today's caps
  if (!files.length || (caps.file === null && caps.fileWarn === null)) return { errors: [], notes: [], files: [] };
  const dir = await tree(ctx, snap, 'time'), timed = [];
  try { for (const file of files) timed.push({ file, ms: Math.round((await runFile(ctx, dir, file)).sec * 1000) }); } finally { discard(dir); }
  return { ...tt.gateLines(timed, caps), files: timed };
}

/** every changed line mutated once (A6, A10): PTDD_MUTATION_MAX caps the count, no time budget, the gates' kills reused, the judge's marks applied.
 *  With PTDD_MUTATION_SELECT_MODE=coverage a mutant runs only the test files that ran its line, the survivors run once against the others, and an old survivor
 *  runs only against new or changed test files (ADR 0042, 0046). null: off by the user's answer, or PTDD_MUTATION_SCORE_MIN=0 ("All flags off": final runs no mutation step, as on main) */
async function finalMutation(ctx, snap) {
  const { plan } = ctx;
  if (plan.mutation?.off || ctx.mut.scoreMin === 0) return null;
  const tests = plan.groups.flatMap(g => g.tests), src = plan.groups.flatMap(g => g.src), scratch = mkdtempSync(join(plan.scratch, 'fm-'));
  const reuse = [...plan.groups.map(g => mutationFile(ctx, `${g.id}.green`)), mutationFile(ctx, 'final')].filter(f => existsSync(f)), { select } = selectOf(ctx);
  const how = select === 'coverage' ? { select, hangLimit: 'baseline', jobs: Math.ceil(JOBS_PER_CORE * availableParallelism()) } : {};
  try {
    const r = await runMutation({ repo: plan.repo, base: plan.base, head: snap, tests: [...tests, ...extraTests(ctx, snap, src)], cmd: plan.cmd, runner: ctx.probe.runner, scratch,
      max: ctx.mut.max ?? 'unlimited', budget: 'none', timeout: ctx.probe.timeout, ...(plan.killExits ? { killExits: plan.killExits } : {}), link: plan.link ?? [], ro: (plan.ro ?? []).map(p => abs(ctx, p)),
      env: ctx.probe.env, slots: ctx.probe.slots ?? null, scoreMin: ctx.mut.scoreMin, reuse, equivalent: join(ctx.run, EQUIV_FILE), procEnv: ctx.env, procCwd: ctx.cwd, signal: ctx.halted.signal, ...(ctx.probe.inproc ? { inproc: runDirect } : {}), ...how });
    if (r.interrupted) halt(ctx);
    return r;
  } catch (e) { return { error: e.message.slice(0, 300) }; } finally { discard(scratch); }
}
const EQUIV_FILE = 'mutation-equivalent.json';
const NAMED = 10;
const firstOf = list => `${list.slice(0, NAMED).join(', ')}${list.length > NAMED ? ` and ${list.length - NAMED} more` : ''}`;
/** what a final run that chose the tests by coverage did beside its verdicts (ADR 0046): the mutants that hung, the test files with no coverage, the last check */
function selectNotes(r) {
  const hung = r.mutants.filter(m => m.result === 'timeout').map(m => ({ id: m.id, file: m.file, line: m.line, by: m.by, limit: m.limit })), blind = r.noCoverage ?? [];
  const kept = r.mutants.filter(m => m.result === 'survived' && m.reused).length;
  return { gate: { hung, noCoverage: blind, ...(r.sweep ? { sweep: r.sweep } : {}) },
    rows: [...(hung.length ? [`    ${hung.length} mutant(s) hung and count as caught: ${firstOf(hung.map(m => `${m.id} ${m.file}:${m.line} (${m.by})`))}`] : []),
      ...(blind.length ? [`    ${blind.length} test file(s) gave no coverage and were picked by their imports: ${firstOf(blind)}`] : []),
      ...(kept ? [`    ${kept} survivor(s) not run again: their test files did not change`] : []),
      ...(r.sweep ? [`    ${r.sweep.survivors} survivor(s) checked against ${r.sweep.tests} test file(s) that were left out: ${r.sweep.found} found`] : [])] };
}
/** the final gate's mutation verdict: { reasons, rows (the report lines), gate (what final.json keeps) } */
function mutationOf(ctx, r) {
  if (!r) return { reasons: [], rows: [ctx.plan.mutation?.off ? '  mutation: off (plan.mutation.off, by the user\'s answer)' : '  mutation: off at the final gate (PTDD_MUTATION_SCORE_MIN=0)'], gate: null };
  if (r.error) return { reasons: [`mutation run: ${r.error}`], rows: [], gate: { error: r.error } };
  const { survivors, score, reasons } = mutationReasons(r.mutants, ctx.mut.scoreMin, ' at the final gate (every changed line)');
  const count = Object.entries(r.mutants.reduce((m, x) => ({ ...m, [x.result]: (m[x.result] ?? 0) + 1 }), {})).map(([k, n]) => `${n} ${k}`).join(', ');
  const marks = (() => { try { return JSON.parse(readFileSync(join(ctx.run, EQUIV_FILE), 'utf8')).marks ?? []; } catch { return []; } })();
  const equivalent = r.mutants.filter(m => m.result === 'equivalent').map(m => ({ id: m.id, file: m.file, line: m.line, reason: marks.find(k => k.id === m.id)?.reason ?? '' }));
  const reused = r.mutants.filter(m => m.reused && m.result !== 'survived').length, seen = selectOf(ctx).select === 'coverage' ? selectNotes(r) : { gate: {}, rows: [] };
  return { reasons, gate: { score: score.value, scoreMin: ctx.mut.scoreMin, counted: score.counted, total: r.mutants.length, available: r.available, reused, reason: r.reason, survivors, equivalent, ...seen.gate },
    rows: [`  mutation (every changed line${ctx.mut.max ? `, at most ${ctx.mut.max}` : ''}): ${r.mutants.length ? `${r.mutants.length} mutant(s): ${count}; ${reused} kill(s) reused from the gates; score ${pct(score.value)}, min ${ctx.mut.scoreMin}%` : r.reason ?? 'no mutant'}`,
      ...seen.rows,
      ...survivors.slice(0, 5).map(m => `    survivor ${m.id} ${m.file}:${m.line} ${m.op}: ${String(m.before).trim().slice(0, 50)} -> ${String(m.after).trim().slice(0, 50)} (${m.run ? `run ${m.run}` : m.reason ?? 'no run'})`),
      ...equivalent.map(m => `    equivalent ${m.id} ${m.file}:${m.line} (judge: ${clipTail(m.reason).slice(0, 160)})`)] };
}

async function finalTests(ctx, snap, own) {
  const { plan } = ctx;
  // the integration test needs its real dependency, which the sandbox has not: its agent runs it for real and reports the exit code (verify reads it)
  const skip = new Set([...own, ...(plan.integration?.file ? [plan.integration.file] : [])]);
  const listed = names(git(ctx, plan.repo, ['ls-tree', '-r', '--name-only', '-z', snap])).filter(f => lib.TEST.test(f) && !lib.DOC.test(f));
  const texts = new Map(), textOf = p => { if (!texts.has(p)) texts.set(p, showText(ctx, plan.repo, snap, p)); return texts.get(p); };
  const affected = pickAffected(listed.filter(p => !skip.has(p)), textOf, plan.groups.flatMap(g => g.src), skip);
  const dir = await tree(ctx, snap, 'fin');
  const verdict = async file => { const r = await runFile(ctx, dir, file); return { file, exit: r.exit, run: r.run, tail: clipTail(r.tail) }; };
  const [together, existing] = await Promise.all([lib.pool([...own], ctx.jobs, verdict), lib.pool(affected.run, ctx.jobs, verdict)]);
  const broken = existing.filter(r => r.exit !== 0);
  let regressions = broken, preexisting = [];
  if (broken.length) { // fails now: new, or did it already fail before this change?
    const baseDir = await tree(ctx, plan.base, 'finb'), before = await lib.pool(broken, ctx.jobs, r => runFile(ctx, baseDir, r.file));
    discard(baseDir);
    regressions = broken.filter((_, i) => before[i].exit === 0);
    preexisting = broken.filter((_, i) => before[i].exit !== 0).map(r => r.file);
  }
  discard(dir);
  return { together, existing: { ran: affected.run, more: affected.more, regressions, preexisting } };
}

/** fast plans -> { merged: the groups that had ONE driver (no RED navigator ever saw their tests first), redNotes: what the one navigator said about their RED tests, by group } */
function fastReport(ret) {
  const groups = Object.entries(ret.groups ?? {}), notes = Object.fromEntries(groups.filter(([, v]) => v.green?.redNotes?.length).map(([k, v]) => [k, v.green.redNotes]));
  return { merged: groups.filter(([, v]) => v.red?.merged).map(([k]) => k), ...(Object.keys(notes).length ? { redNotes: notes } : {}) };
}

async function verify(ctx, retPath) {
  const { plan } = ctx;
  clearFence(ctx.run, markerDir(ctx.env)); // the run's agents are done: lift the file fence
  let ret;
  try { ret = JSON.parse(readFileSync(abs(ctx, retPath), 'utf8')); } catch (e) { fail(2, `--ret must be the Workflow return as JSON: ${e.message}`); }
  const fileMap = (gid, stage) => Object.fromEntries((readGate(ctx, `${gid}.${stage}.json`)?.tests ?? []).map(t => [t.file, t.verdict]));
  // the post-fix state first (tests together, regressions, scope): with the courier skipped it decides which GREEN gates still count
  const reviewed = readGate(ctx, 'reviewed.json')?.snapshot;
  const { snap, reused: finalReused } = await final(ctx, true, false, verifyReuses(speedOf(plan.speed)));
  const fin = readGate(ctx, 'final.json'), untrusted = untrustedByFinal(plan, speedOf(plan.speed), ret.courierSkipped, fin);
  const rows = {}, redMap = {}, greenMap = {}, greenOk = {}, phantom = [], tagged = new Set(), badTags = [];
  const snapNow = snapOf(ctx, planFiles(plan)); // a claimed test must exist by name in its file now: a row is a claim, the file is the fact
  const named = r => isNamed(ctx, plan.repo, snapNow, r);
  for (const g of plan.groups) {
    const tags = tagsOf(ctx, g, snapNow, [...(ret.groups?.[g.id]?.matrix ?? []), ...(readGate(ctx, `${g.id}.rows.json`)?.rows ?? [])]);
    rows[g.id] = withTags(ret.groups?.[g.id]?.matrix ?? [], tags, named, phantom);
    for (const k of tags?.tagged ?? []) tagged.add(k);
    badTags.push(...(tags?.bad ?? []).map(badTagText));
    redMap[g.id] = fileMap(g.id, 'red'); greenMap[g.id] = fileMap(g.id, 'green');
    const gate = readGate(ctx, `${g.id}.green.json`);
    greenOk[g.id] = gate?.ok === true && !gate.quick && !untrusted?.groups.includes(g.id); // flaky, changed-since-RED or surviving-mutant groups credit nothing, nor a run that skipped the mutants, nor a gate the final contradicts
  }
  const c = closure(plan, rows, redMap, greenMap, greenOk, ctx.dodTag ? tagged : null);
  writeSafe(ctx.run, join(ctx.run, 'dod-matrix.md'), `${closureMarkdown(c)}\n`);
  const overridden = plan.groups.flatMap(g => ['red', 'green'].flatMap(stage => {
    const gate = readGate(ctx, `${g.id}.${stage}.json`);
    if (ret.groups?.[g.id]?.[stage]?.verdict !== 'PASS') return [];
    return !gate ? [`${g.id}/${stage}: PASS with no gate on record`] : gate.ok ? [] : [`${g.id}/${stage}: PASS although the gate said not ok (${(gate.reasons ?? []).join('; ') || 'a test file did not fail'})`];
  }));
  const squash = s => String(s ?? '').replace(/\s+/g, ' ').trim();
  const stillThere = cl => { const q = squash(cl.quote); return q !== '' && squash(showText(ctx, plan.repo, snap, cl.file)).includes(q); };
  const open = (ret.clusters ?? []).filter(cl => !/^(refuted|out-of-scope|unverified-nit)$/.test(cl.status)); // a nit is reported, never sent to a fixer
  const unfixed = open.filter(stillThere).map(cl => `${cl.id} ${cl.severity} ${cl.file}:${cl.startLine} ${cl.title}`);
  let proof = null;
  if ((ret.clusters ?? []).length && existsSync(join(ZT, 'proofcheck.mjs'))) {
    const text = await new Promise(done => { const p = spawn(process.execPath, [join(ZT, 'proofcheck.mjs'), '--ret', abs(ctx, retPath), '--repo', plan.repo, '--head', reviewed ?? snap, '--run', ctx.run], { cwd: ctx.cwd, env: { ...ctx.env, ...MUTATION_ENV }, stdio: ['ignore', 'pipe', 'pipe'] }); let out = '', err = ''; p.stdout.on('data', d => (out += d)); p.stderr.on('data', d => (err += d)); p.on('close', code => done({ out, err, code })); });
    try { const parsed = JSON.parse(text.out); proof = (parsed.clusters ?? parsed).reduce((m, x) => ({ ...m, [x.status]: (m[x.status] ?? 0) + 1 }), {}); } catch { proof = `proofcheck exited ${text.code}: ${text.err.trim().split('\n')[0]}`; }
  }
  const integration = plan.integration?.file ? (ret.integration ? (ret.integration.exit === 0 ? 'ok' : `${plan.integration.file} exited ${ret.integration.exit}`) : 'not run') : undefined;
  const fast = plan.mode === 'fast' ? fastReport(ret) : undefined; // fast plans only: the default output has no such key
  // courier skipped (PTDD_COURIER_SKIP_ENABLED): verify is the check, so a failing final is work left, whatever state the fixers' own gates gave the groups
  const finalLeft = !untrusted ? [] : untrusted.run ? [`run: final gate not ok: ${(fin.reasons ?? []).join('; ')}`]
    : untrusted.groups.map(id => `${id}: final gate not ok (its tests fail with the whole change: ${fin.together.filter(r => r.exit !== 0 && group(plan, id).tests.includes(r.file)).map(r => r.file).join(', ')})`);
  const res = { integration, dod: { covered: c.covered, total: c.total, gaps: c.gaps, phantom, ...(ctx.dodTag ? { badTags } : {}) }, final: readGate(ctx, 'final.json')?.ok, overridden, unfixed, notDone: Object.entries(ret.groups ?? {}).filter(([, v]) => v.state !== 'done').map(([k, v]) => `${k}: ${v.state}`).concat(integration && integration !== 'ok' ? [`integration: ${integration}`] : [], finalLeft), ...(fast ? { fast } : {}), ...(finalReused ? { finalReused } : {}), proofcheck: proof, snapshot: snap, report: join(ctx.run, 'dod-matrix.md') };
  const counted = mutantsOf(fin?.mutation);
  if (counted) res.mutants = counted;
  refuseStopped(ctx);
  writeGate(ctx, 'verify.json', res);
  emit(ctx, 1, `${JSON.stringify(res)}\n`);
}

/**
 * `equivalent --add ID --reason TEXT`: the judge marks a survivor equivalent (ADR 0011 A16), checked by equivalent.mjs against the last final result (else the green results);
 * a refusal exits 1 and writes nothing. The mark applies only while the mutant id (file, line and edit) stays the same.
 */
function equivalent(ctx, id, reason, judge) {
  if (!id || reason === undefined) fail(2, 'equivalent needs --add <mutant id> --reason <text>');
  const read = f => { try { return JSON.parse(readFileSync(f, 'utf8')).mutants ?? []; } catch { return null; } };
  const fin = read(mutationFile(ctx, 'final'));
  const mutants = fin ?? ctx.plan.groups.flatMap(g => read(mutationFile(ctx, `${g.id}.green`)) ?? []);
  const m = mutants.find(x => x.id === id && x.result === 'survived') ?? mutants.find(x => x.id === id) ?? { file: '-', line: 1 };
  // retro P4: the run's code and tests are written by its drivers (every driver role of every mode); none of them judges
  const author = ['tdd-driver', 'red-driver', 'green-driver', 'test-writer', 'code-driver'];
  try { addMarks(join(ctx.run, EQUIV_FILE), [{ id, file: m.file, line: m.line, reason, judge }], { mutants }, { author }); } catch (e) { fail(1, e.message); }
  say(ctx, [`EQUIVALENT ${id} ${m.file}:${m.line} marked (checked against the ${fin ? 'final' : 'green'} result); run \`tdd.mjs final --run ${ctx.run} --again\` to apply it`]);
}

/** ADR 0011 A13: a fast plan with the test writer on needs the ADR (dodFile) with a non-empty `## Interface` section, which the test writer reads */
function interfaceOf(cx, repo, plan, fromAdr) { // -> { error } | { text }
  const off = 'or set PTDD_TEST_WRITER_ENABLED=false to run the one tdd-driver without a test writer';
  if (!fromAdr || !plan.dodFile) return { error: `fast mode with the test writer needs the API from an ADR: set dodFile to the ADR whose \`## Interface\` section (names, inputs, outputs, errors) the test writer reads, instead of an inline dod[]; ${off}` };
  const text = showText(cx, repo, 'HEAD', plan.dodFile), m = /^## Interface[ \t]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(text);
  return m && m[1].trim() ? { text: m[1].trim() } : { error: `${plan.dodFile} has no \`## Interface\` section with text under it: the test writer writes the tests against that API (names, inputs, outputs, errors, a diagram). Write it in the ADR and commit it, ${off}` };
}

// ---------------------------------------------------------------- plan command
async function cmdPlan(cx, o) {
  // flags first: a value that is not valid, or an old name, stops the plan before any work
  let fence, cap, speed, mutFlags, tagFlag, tqFlags;
  try {
    speed = readSpeed(cx.env); // ADR 0001: PTDD_PIPELINE_MODE and the four speed switches, read once here and carried in the args and plan.json
    fence = enabled(cx.env, FENCE_ENV, false, { renamedFrom: OLD_FENCE_ENV }); // opt-in: hooks/ptdd-guard.mjs fences the subagents to their group's files
    cap = positiveInt(cx.env, 'PTDD_AGENT_MAX', { renamedFrom: 'PTDD_AGENT_CAP' }); // opt-in hard ceiling, enforced by workflow.js
    mutFlags = mutationFlags(cx.env); // ADR 0011: read again by every gate from its own env
    inprocessRunner(cx.env); // read again where each command runs its tests: it changes how a command starts, never a result
    tagFlag = dodTag(cx.env); // ADR 0019: the Workflow's own matrix check needs it (it cannot read files); tdd.mjs commands read it again
    tqFlags = testQualityFlags(cx.env); // ADR 0028: plan.cover is required while the check is on; every gate reads the flags again
  } catch (e) { if (e instanceof FlagError) fail(2, e.message); throw e; }
  readZt(cx); // and zero-trust-review's probe flags, which every gate passes on to its probes
  let plan;
  try { plan = JSON.parse(readFileSync(abs(cx, o.plan ?? ''), 'utf8')); } catch (e) { fail(2, `--plan must be a plan.json file: ${e.message}`); }
  const fromDod = await resolveDod(plan, { env: cx.env, here: HERE }); // a plan with dod[] comes back untouched
  if (fromDod.error) fail(2, `invalid plan:\n  ${fromDod.error}`);
  plan = fromDod.plan;
  for (const w of fromDod.warnings ?? []) emit(cx, 2, `plan warning: ${w}\n`);
  let ticket;
  // with an ADR, checkAdr already checked its quotes and ticket.md would not hold them
  if (plan.ticket && !fromDod.fromAdr) { try { ticket = readFileSync(abs(cx, plan.ticket), 'utf8'); } catch (e) { fail(2, `ticket not readable: ${e.message}`); } }
  const errors = validatePlan(plan, ticket, { testQuality: tqFlags.enabled });
  if (errors.length) fail(2, `invalid plan:\n  ${errors.join('\n  ')}`);
  let repo;
  try { repo = realpathSync(abs(cx, plan.repo)); git(cx, repo, ['rev-parse', '--git-dir']); } catch { fail(2, `repo is not a git repository: ${plan.repo}`); }
  if (git(cx, repo, ['rev-parse', '--show-prefix']).trim()) fail(2, `repo must be the top level of its work tree, not a subdirectory (${plan.repo}): snapshots are tree-relative`);
  const testLike = plan.groups.flatMap(g => g.src.filter(f => lib.TEST.test(f)).map(f => `${g.id}: ${f}`)); // config and data files are fine as src (green passes them to the probe); a test-like path would be counted as a test
  if (testLike.length) fail(2, `src files with a test-like path: ${testLike.join(', ')}; the probes would count them as tests and the group could never be judged green. Move them out of src.`);
  const mode = pipelineOf(speed.pipeline, plan.mode), testWriter = mode === 'fast' && mutFlags.testWriter;
  const iface = testWriter ? interfaceOf(cx, repo, plan, fromDod.fromAdr) : {};
  if (iface.error) fail(2, iface.error);
  const marker = readMarker({ env: cx.env });
  if (marker) fail(3, `a zero-trust-review run is still active (${marker}): its guard hook would deny the test commands of the agents that write code. Finish it or run: node ${join(ZT, 'note.mjs')} deactivate`);
  const runner = runnerOf(cx, plan, o), backend = lib.backendOf(runner, cx.env, { inprocess: inprocOf(cx, runner) });
  if (backend === 'none') fail(3, `no usable runner (${runner} --check failed): every gate would be unverifiable.${plan.sandbox ? ' plan.sandbox is true: fix the sandbox (see zero-trust-review) or drop plan.sandbox to run the tests directly.' : ''} Fix it and run plan again`);
  const scratch = plan.scratch ? abs(cx, plan.scratch) : join(realpathSync(tmpOf(cx.env)), `pat-${process.pid}-${Date.now().toString(36)}`);
  mkdirSync(scratch, { recursive: true, mode: 0o700 });
  const real = realpathSync(scratch);
  if (real === repo || real.startsWith(repo + sep)) fail(2, 'scratch must be outside the repo');
  let base;
  try { base = plan.base ? git(cx, repo, ['rev-parse', '--verify', `${plan.base}^{commit}`]).trim() : baseSnapshot(cx, real, repo); } catch (e) { fail(2, `base is not a commit: ${e.message}`); } // a full sha: a branch name would move when an agent commits
  let run;
  if (o.run) { run = trustedRun(cx, o.run); if (!run) fail(3, '--run must be a run folder under the per-user zt-review base; omit it and plan creates one'); }
  else { try { run = createRunDir(`pat-${short(base)}-${Date.now().toString(36)}`, { tmp: tmpOf(cx.env) }); } catch (e) { fail(3, `cannot create the run folder: ${e.message}`); } }
  const { speed: _userSpeed, ...userPlan } = plan; // only the flags set the speed policy, never a key of the user's plan.json
  const spArgs = speedForArgs(speed);
  const full = { ...userPlan, ...(mode === 'fast' ? { mode } : {}), repo, scratch: real, base, run, ...(spArgs ? { speed: spArgs } : {}) };
  mkdirSync(join(run, 'gates'), { recursive: true, mode: 0o700 });
  writeSafe(run, join(run, 'plan.json'), `${JSON.stringify(full)}\n`);
  const pre = o['skip-preflight'] ? { ok: true, verdict: 'skipped', rows: ['PREFLIGHT skipped (--skip-preflight): a broken environment can look like a valid RED'] } : await preflight(load(cx, { run, runner: o.runner }, true));
  emit(cx, 2, `${pre.rows.join('\n')}\n`);
  if (!pre.ok) fail(3, `the sandbox cannot run this repo's tests, so no gate could be trusted. Fix it and run plan again (--run ${run} reuses this folder), or pass --skip-preflight to go on unproven`);
  // `fast` is set here and nowhere else, and only for mode "fast" (it survives the Workflow's own mode: "plan", a dry run, replaces args.mode). A `fast` key of the user's plan.json is
  // dropped from the args: it would switch the one-driver pipeline on while the gates stay standard (no firstSnapshot). Without mode "fast" the args are what they always were.
  const { fast: _userFast, ...fullArgs } = full;
  const args = { ...fullArgs, skillDir: HERE, ztDir: ZT, runDir: run, ...(tagFlag ? { dodTag: true } : {}), ...(tqFlags.enabled ? { testQuality: true } : {}), sandbox: backend, preflight: pre.verdict, ...(mode === 'fast' ? { fast: true } : {}), ...(testWriter ? { testWriter: true, interface: iface.text.slice(0, 4000) } : {}), ...(cap ? { agentCap: cap } : {}), ...(spArgs ? { speed: spArgs } : {}) };
  writeSafe(run, join(run, 'args.json'), `${JSON.stringify(args)}\n`);
  if (fence) writeFence(run, full, markerDir(cx.env));
  emit(cx, 2, `plan ok: ${plan.groups.length} group(s), ${fromDod.note ?? `${plan.dod.length} DoD item(s)`}, base ${short(base)}, sandbox ${backend}, preflight ${pre.verdict}, mode ${mode === 'fast' ? 'fast' : 'standard'};${spArgs ? ` speed flags ${Object.entries(spArgs).map(([k, v]) => `${k}=${v}`).join(' ')};` : ''} Workflow args in ${join(run, 'args.json')}\n`); // only the exact string "fast" selects fast: a typo ("Fast") is visibly standard
  emit(cx, 1, `${JSON.stringify(args)}\n`);
}

function resumeFlags(v) {
  const hints = {};
  for (const h of v.hint ?? []) { const i = h.indexOf('='); if (i < 1 || !h.slice(i + 1).trim()) fail(2, '--hint must be G=text (what the maker should know)'); hints[h.slice(0, i)] = h.slice(i + 1).trim().slice(0, 600); }
  const raw = v['max-repairs'];
  if (raw !== undefined && (!/^\d+$/.test(raw) || Number(raw) > 40)) fail(2, '--max-repairs must be an integer from 0 to 40');
  return { retry: v.retry ?? [], escalate: v.escalate ?? [], hints, maxRepairs: raw === undefined ? undefined : Number(raw) };
}

// ---------------------------------------------------------------- main
const OPTIONS = { plan: { type: 'string' }, run: { type: 'string' }, group: { type: 'string' }, ret: { type: 'string' }, on: { type: 'string' }, files: { type: 'string' }, runner: { type: 'string' }, retest: { type: 'boolean' }, rewrite: { type: 'boolean' }, add: { type: 'string' }, reason: { type: 'string' }, judge: { type: 'string' }, quick: { type: 'boolean' }, reuse: { type: 'boolean' }, again: { type: 'boolean' }, stage: { type: 'string' }, row: { type: 'string', multiple: true },
  'skip-preflight': { type: 'boolean' }, 'max-repairs': { type: 'string' }, retry: { type: 'string', multiple: true }, escalate: { type: 'string', multiple: true }, hint: { type: 'string', multiple: true } };

async function command(cx, argv) {
  const { values: v } = parseArgs({ options: OPTIONS, args: argv.slice(1), strict: true });
  const cmd = argv[0];
  cx.command = cmd;
  if (cmd === 'plan') await cmdPlan(cx, v);
  else if (['red', 'green', 'final', 'verify', 'snap', 'dod', 'resume', 'preflight', 'equivalent'].includes(cmd)) {
    const ctx = load(cx, v, ['red', 'green', 'final', 'verify', 'preflight'].includes(cmd)); // the commands that run tests read zero-trust-review's probe flags
    if (cmd === 'snap') emit(ctx, 1, `${snapOf(ctx, v.files === undefined ? undefined : v.files.split(',').filter(Boolean), v.on ?? ctx.plan.base)}\n`);
    else if (cmd === 'preflight') say(ctx, (await preflight(ctx)).rows);
    else if (cmd === 'resume') resume(ctx, v.ret, v.group, resumeFlags(v));
    else if (cmd === 'dod') dod(ctx, v.group ?? fail(2, 'dod needs --group'), v.stage, v.row ?? []);
    else if (cmd === 'final') await final(ctx, false, v.again);
    else if (cmd === 'verify') await verify(ctx, v.ret ?? fail(2, 'verify needs --ret'));
    else if (cmd === 'red') await red(ctx, v.group ?? fail(2, 'red needs --group'), !!v.rewrite);
    else if (cmd === 'equivalent') equivalent(ctx, v.add, v.reason, v.judge ?? 'judge');
    else await green(ctx, v.group ?? fail(2, 'green needs --group'), v.retest, { quick: !!v.quick, reuse: !!v.reuse });
  } else fail(2, 'usage: tdd.mjs plan|preflight|red|green|dod|final|verify|resume|snap (see the header of tdd.mjs)');
}

/**
 * One tdd.mjs command in this process: argv as after `node tdd.mjs`; env and cwd stand in for process.env and process.cwd() (their defaults; neither is ever changed).
 * -> { code, stdout, stderr, chunks }: the exit code the CLI gives, its output, and chunks ([1|2, text] in write order) so the CLI can replay stdout and stderr interleaved as before.
 */
const realCwd = c => { try { return realpathSync(c); } catch { return c; } }; // a started process sees its cwd as a real path (macOS /var -> /private/var, rules/paths.md)
export async function main(argv, { env = process.env, cwd, stop } = {}) { // cwd: default process.cwd(), read lazily as the CLI always did (a deleted cwd fails only the commands that resolve a path)
  const cx = { env: Object.fromEntries(Object.entries(env).filter(([, val]) => val !== undefined).map(([k, val]) => [k, String(val)])), cwd: cwd === undefined ? undefined : realCwd(resolve(cwd)), out: [], counter: 0, children: new Set(), halted: new AbortController() }; // env as a spawned process sees it
  // stop (AbortSignal, its reason a signal name): the CLI was told to end. The probes get the same signal.
  stop?.addEventListener('abort', () => halt(cx, stop.reason), { once: true });
  if (stop?.aborted) halt(cx, stop.reason);
  let code = 0;
  try { await command(cx, argv); } catch (e) { code = e instanceof ExitError ? e.code : 1; emit(cx, 2, `tdd: ${e.message}\n`); }
  const text = fd => cx.out.filter(([f]) => f === fd).map(([, t]) => t).join('');
  return { code, stdout: text(1), stderr: text(2), chunks: cx.out };
}

// the CLI: only when this file is the script node runs (an import, as the tests do, runs nothing)
const isMain = () => { try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } };
if (isMain()) {
  const stop = new AbortController(), text = `tdd: ${stoppedText(process.argv[2])}\n`;
  // said at once: when a command does not die by itself, direct-run.mjs ends this process by the signal and nothing after this runs
  for (const s of STOPS) process.once(s, () => { try { writeSync(2, text); } catch { /* stderr is closed: stop anyway */ } stop.abort(s); });
  const r = await main(process.argv.slice(2), { stop: stop.signal });
  for (const [fd, t] of r.chunks) if (t !== text || !stop.signal.aborted) (fd === 1 ? process.stdout : process.stderr).write(t);
  if (r.code) process.exit(r.code);
}
