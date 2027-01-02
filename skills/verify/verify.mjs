#!/usr/bin/env node
// verify CLI (ADR 0009): the agent writes the plan; code checks it, runs it and writes the evidence. Prints one JSON line.
//   open --slug S [--repo DIR] [--dod ADR.md]   start a run: items, booked envs and new flags from the ADR; writes the session marker
//   claims --base REF                           no ADR: candidate flags, CLI options and config keys added on the branch
//   plan                                        check <run>/plan.json; print it with the preset expects and needsAsk
//   run [--only ID,...]                         run the plan and write docs/verify/<slug>.md sections from the real runs
//   record --id ID --from HOW --exit N [--file F]   a remote entry's output (stdin or --file), judged like a local run
//   seen --id ID --text TEXT                    an image item: what the image shows, after this session read it (ADR 0027); writes result: pass
//   find --id T1 --none|--bug TEXT|--use-case TEXT [--issue URL] [--issue-body FILE]   the verdict of a try outside the DoD (ADR 0052)
//   find --id ID --bug TEXT|--plan-mistake TEXT   the verdict of an item that failed before it passed; a bug has its tests in the plan
//   status                                      each item's written result and whether its section is intact; a changed image goes back to waiting
//   close                                       end the run (deletes the session marker)
// Exit 0 ok, 1 refused or an item failed, 2 usage or flag error. Node 22+, no dependencies.
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { availableParallelism, homedir } from 'node:os';
import { basename, dirname, join, normalize, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { adrItems, adrNumber, adrOutcomes, bookedEnvs, flagNames, newFlags, parseAnswers } from './adr.mjs';
import { ciCheck } from './ci.mjs';
import { candidatesFromDiff, claimItems } from './claims.mjs';
import { describeExpect, flagErrorShown, judge, presetOf } from './expect.mjs';
import { FlagError, bugTestsEnabled, casesCheckEnabled, checkRemoved, factsCheckEnabled, guardEnabled, imageSeenEnabled, perfCheckEnabled, perfPMax, perfRunsMin, presetTagEnabled, profileEnabled, realRunEnabled, reviewHtmlEnabled, sharedRunEnabled, timeoutMax } from './flags.mjs';
import { tagMap } from './tagmap.mjs';
import { FILES, SLUG_RE, findAdr, git, readJson, readOr, removeFile, repoRoot, verifyPath, writePrivateJson, writeText } from './io.mjs';
import { duplicateMarked, markedSections, splitSections } from './marker.mjs';
import { runDir, sessionMarker } from './paths.mjs';
import { KIND, checkPlan, flipped } from './plan.mjs';
import { CAP, capOutput, fileHeader, mergeSections, outcomesSection, placeOutcomes, renderSection, sectionFields, withSeen, withoutSeen } from './section.mjs';
import { readReads, sha256File } from './readlog.mjs';
import { checkSeenText, readOk, seenFix } from './seen.mjs';
import { acceptedLine } from '../../lib/outcome/outcome.mjs';
import { errorWhy } from './real.mjs';
import { caseRuns, caseTools, ciSection, countedIds, freshCi, historyLines, measure, noteFailures, openThings, runTries } from './realrun.mjs';
import { find } from './find.mjs';
import { runCommand, stopWithGroups } from './runner.mjs';
import { withService } from './users.mjs';
import { runGroups } from './shared.mjs';
import { baselineLine, judgedBase, readBaseline } from './baseline.mjs';
import { removeRunWorktrees, runPerf } from './perfrun.mjs';
import { changedSince, snapshot } from './snapshot.mjs';
// The shared page renderer at the plugin root (ADR 0025); installed alone, verify writes no page and says so.
/** The module at href, or null when it is not there (this skill installed without the review-page skill). */
export async function optionalModule(href) {
  try { return await import(href); } catch { return null; }
}
const reviewPage = await optionalModule(new URL('../review-page/page.mjs', import.meta.url).href);
const factsStore = await optionalModule(new URL('../gather-facts/store.mjs', import.meta.url).href);
const FACTS_MJS = fileURLToPath(new URL('../gather-facts/facts.mjs', import.meta.url));
/** The verify doc's page in the run folder: { page } | { pageWarning } | {} when VERIFY_REVIEW_HTML_ENABLED is false or no doc. */
function verifyPage(deps, file, run) {
  if (!deps.reviewHtml || !file || !existsSync(file)) return {};
  if (!reviewPage) {
    process.stderr.write('verify: warning: no HTML page: review-page skill not installed: npx skills add PNNutkung/skills --skill review-page\n');
    return { pageWarning: 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page' };
  }
  return reviewPage.pageFor(true, file, { outDir: run, lang: deps.pageLang });
}

class Usage extends Error {}
const COMMANDS = ['open', 'claims', 'plan', 'run', 'record', 'seen', 'find', 'status', 'close'];
const VALUE_OPTS = new Set(['--slug', '--repo', '--dod', '--base', '--only', '--id', '--from', '--exit', '--file', '--text', '--bug', '--use-case', '--plan-mistake', '--issue', '--issue-body']);
const SWITCHES = new Set(['--none']);
const VERIFY_MJS = fileURLToPath(import.meta.url);
const WAITING = 'waiting';
const INVALID_FLAG_VALUE = 'maybe';
const HOW = { run: 'local shell', ci: 'gh check runs', accept: 'accepted' };
const RESULT = { pass: 'pass', fail: 'fail' };

function parse(argv) {
  const [cmd, ...rest] = argv;
  if (!COMMANDS.includes(cmd)) throw new Usage(`usage: verify.mjs ${COMMANDS.join('|')} [options]`);
  const v = {};
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (SWITCHES.has(a)) { v[a.slice(2)] = true; continue; }
    if (!VALUE_OPTS.has(a) || rest[i + 1] === undefined) throw new Usage(`unknown or incomplete option ${a}`);
    v[a.slice(2)] = rest[++i];
  }
  return { cmd, v };
}

// A started process sees its cwd as a real path (macOS /var -> /private/var, rules/paths.md); in-process callers get the same.
const realCwd = p => { try { return realpathSync(p); } catch { return p; } };

/** The CLI as a function: Promise<{ code, out }>. deps: { env, cwd, gh, stdin, home, facts } (facts: tests only, the store of gather-facts or null). */
export async function main(argv, { env = process.env, cwd = process.cwd(), gh, stdin, home = homedir(), facts = factsStore } = {}) {
  try {
    cwd = realCwd(cwd);
    checkRemoved(env);
    guardEnabled(env);
    const timeoutSec = timeoutMax(env);
    // tags and imageSeen ride along: plan writes the expect line with tags and checks image entries with imageSeen (ADR 0027)
    const perf = { perfCheck: perfCheckEnabled(env), runsMin: perfRunsMin(env), pMax: perfPMax(env), tags: presetTagEnabled(env), imageSeen: imageSeenEnabled(env) };
    // ADR 0052: these four hold only for a run that `open` marked as the new kind
    const added = { real: realRunEnabled(env), profile: profileEnabled(env), cases: casesCheckEnabled(env), bugs: bugTestsEnabled(env) };
    const { cmd, v } = parse(argv);
    const deps = { env, cwd, gh, stdin, home, timeoutSec, perf, sharedRun: sharedRunEnabled(env), reviewHtml: reviewHtmlEnabled(env), facts: factsCheckEnabled(env) ? facts : null };
    if (deps.reviewHtml && reviewPage) { // REVIEW_PAGE_LANGUAGE (ADR 0026): a bad value stops the command like this skill's own flags
      try { deps.pageLang = reviewPage.pageLanguage(env); } catch (e) { throw new FlagError(e.message); }
    }
    if (cmd === 'open') return open(v, deps);
    if (cmd === 'claims') return claims(v, deps);
    const ctx = locate(v, deps);
    if (ctx.state.realRun) Object.assign(perf, added, { casesOptional: !ctx.state.cases });
    if (cmd === 'close') {
      removeRunWorktrees(ctx.state.repo, ctx.run);
      if (ctx.marker) removeFile(ctx.marker);
      const { c } = checked(ctx, perf);
      const stale = perf.imageSeen ? staleSeen(ctx, c) : [];
      const errors = [...productErrors(ctx, imageSkip(ctx, perf)), ...unhashedErrors(ctx, perf), ...stale.map(x => `${x.id}: image ${x.image} changed since seen: back to ${WAITING}; ${x.next}, Read it, then seen`), ...openThings(readOr(verifyPath(ctx.state.repo, ctx.state.slug), ''), planOf(ctx), perf, ctx.state.repo), ...planErrors(ctx, perf)];
      return { code: errors.length ? 1 : 0, out: { ok: !errors.length, closed: ctx.run, errors } };
    }
    if (cmd === 'status') return status(ctx, perf, deps);
    if (cmd === 'plan') return plan(ctx, perf);
    if (cmd === 'seen') return seen(v, ctx, deps);
    if (cmd === 'find') return await verdict(v, ctx, deps);
    if (cmd === 'run') return await run(v, ctx, deps);
    return record(v, ctx, deps);
  } catch (e) {
    if (e instanceof Usage || e instanceof FlagError || e.usage) return { code: 2, out: { ok: false, errors: [e.message] } };
    throw e;
  }
}

function open(v, { env, cwd, home, facts }) {
  const session = env.CLAUDE_CODE_SESSION_ID;
  const marker = sessionMarker(session, env, home);
  if (!marker) throw new Usage('no session id: CLAUDE_CODE_SESSION_ID is not set (the guard keys the run to the session)');
  if (!v.slug || !SLUG_RE.test(v.slug)) throw new Usage('open needs --slug S (lowercase letters, digits and -)');
  const repo = repoRoot(resolve(cwd, v.repo ?? '.'));
  if (!repo) throw new Usage('not inside a git repository');
  let adr = null;
  if (v.dod) {
    const p = resolve(cwd, v.dod);
    if (!existsSync(p)) throw new Usage(`--dod ${v.dod} does not exist`);
    adr = { path: p, text: readOr(p) };
  } else adr = findAdr(repo, v.slug);
  const run = runDir(repo, v.slug, env, home);
  const old = readJson(marker);
  if (old && old.run !== run) return { code: 1, out: { ok: false, errors: [`a verify run is open for ${old.slug} in this session: close it first (node verify.mjs close)`] } };
  const verifyFile = verifyPath(repo, v.slug);
  // a reopen of the open run keeps the first snapshot, so reopening never hides a change made since
  const last = readJson(join(run, FILES.state)), before = old ? last : null, kept = before?.snapshot;
  writePrivateJson(join(run, FILES.state), { slug: v.slug, repo, adr: adr?.path ?? null, opened: new Date().toISOString(), snapshot: kept ?? snapshot(repo), ...(facts ? { facts: true } : {}), ...(!before || before.realRun ? { realRun: true } : {}), ...(last?.cases ? { cases: true } : {}) }); // cases: also of a run that is closed or of another session, as the verify file is the same one; realRun: the rules of ADR 0052; a run that is open since before keeps its own
  writePrivateJson(marker, { run, repo, slug: v.slug, verifyFile, started: new Date().toISOString() });
  const c = context({ run, state: { slug: v.slug, repo, adr: adr?.path ?? null } });
  return { code: 0, out: { ok: true, run, slug: v.slug, adr: adr?.path ?? null, items: c.items, booked: c.booked, newFlags: c.newFlags, errors: c.errors, verifyFile, files: Object.fromEntries(['plan', 'answers', 'claims'].map(k => [k, join(run, FILES[k])])) } };
}

function claims(v, { cwd }) {
  if (!v.base) throw new Usage('claims needs --base REF');
  const repo = repoRoot(cwd);
  if (!repo) throw new Usage('not inside a git repository');
  let diff;
  try { diff = git(repo, ['diff', `${v.base}...HEAD`]); } catch (e) { return { code: 1, out: { ok: false, errors: [`git diff ${v.base}...HEAD failed: ${String(e.stderr || e.message).trim()}`] } }; }
  return { code: 0, out: { ok: true, base: v.base, ...candidatesFromDiff(diff), next: 'ask the user to confirm each claim; save the answers in answers.md and the claims in claims.json' } };
}

/** The run of this session (or --slug in this repo) and its state. */
function locate(v, { env, cwd, home }) {
  if (v.slug) {
    if (!SLUG_RE.test(v.slug)) throw new Usage('--slug: lowercase letters, digits and -');
    const repo = repoRoot(resolve(cwd, v.repo ?? '.'));
    if (!repo) throw new Usage('not inside a git repository');
    const run = runDir(repo, v.slug, env, home);
    const state = readJson(join(run, FILES.state));
    if (!state) throw new Usage(`no verify run for ${v.slug}: open --slug ${v.slug}`);
    // this session's marker, when it points at this run: close removes it, so the next open takes a new snapshot
    const own = sessionMarker(env.CLAUDE_CODE_SESSION_ID, env, home);
    return { run, state, marker: own && readJson(own)?.run === run ? own : null };
  }
  const marker = sessionMarker(env.CLAUDE_CODE_SESSION_ID, env, home);
  const m = marker ? readJson(marker) : null;
  const state = m ? readJson(join(m.run, FILES.state)) : null;
  if (!state) throw new Usage('no open verify run for this session: open --slug S');
  return { run: m.run, state, marker };
}

/** Items, booked envs, new flags and answers: from the ADR, or from the confirmed claims when there is none. */
function context({ run, state }) {
  const answers = parseAnswers(readOr(join(run, FILES.answers)));
  if (state.adr) {
    const text = readOr(state.adr);
    return { items: adrItems(text), booked: bookedEnvs(text), newFlags: newFlags(text), outcomes: adrOutcomes(text), answers, errors: [], adrNo: adrNumber(state.adr) };
  }
  const raw = readOr(join(run, FILES.claims), null);
  if (raw === null) return { items: [], booked: [], newFlags: [], answers, errors: [], adrNo: null };
  let list;
  try { list = JSON.parse(raw); } catch (e) { return { items: [], booked: [], newFlags: [], answers, errors: [`claims.json: ${e.message}`], adrNo: null }; }
  const c = claimItems(list, answers);
  return { items: c.items, booked: [], newFlags: flagNames(c.items.map(i => i.text).join('\n')), answers, errors: c.errors, adrNo: null };
}

const planOf = ctx => readJson(join(ctx.run, FILES.plan));

/** perf: { perfCheck, runsMin, pMax } from the flags (ADR 0014). */
function checked(ctx, perf) {
  const c = context(ctx);
  const text = readOr(join(ctx.run, FILES.plan), null);
  if (text === null) return { c, r: { ok: false, errors: [`${join(ctx.run, FILES.plan)} is missing: write the plan first`], entries: [], needsAsk: [] } };
  let p;
  try { p = JSON.parse(text); } catch (e) { return { c, r: { ok: false, errors: [`plan.json: ${e.message}`], entries: [], needsAsk: [] } }; }
  const r = checkPlan(p, { ...c, ...perf });
  return { c, r: { ...r, ok: r.ok && !c.errors.length, errors: [...c.errors, ...r.errors] } };
}

const shown = e => ({ id: e.id, env: e.env, kind: e.kind, run: e.run, ci: e.ci, flag: e.flag, image: e.image, accepted: e.accepted, missed: e.missed, approved: e.approved, perf: e.perf, number: e.number, expectLine: e.expectLine });

/** status and close ask for the Cases section only when the run folder says that the check was on for the plan (ADR 0054). */
function keepCases(ctx, perf) {
  if (perf.cases && !ctx.state.cases) writePrivateJson(join(ctx.run, FILES.state), { ...ctx.state, cases: true });
}

function plan(ctx, perf) {
  const { r } = checked(ctx, perf);
  keepCases(ctx, perf);
  return { code: r.ok ? 0 : 1, out: { ok: r.ok, errors: r.errors, plan: r.entries.map(shown), needsAsk: r.needsAsk } };
}

const realOr = p => { try { return realpathSync(p); } catch { return resolve(p); } };
const NO_SNAPSHOT = 'no snapshot of the work tree from open: close and open the run again';
/** Is a repo path one of verify's own files: the run folder or the session marker, when VERIFY_CACHE_DIR puts them in the repo; outside it (../..) they match no repo path. */
function ownFiles(ctx) {
  // realpath both sides: git gives the real repo path, the cache dir may come through a symlink (macOS /var -> /private/var)
  const repo = realOr(ctx.state.repo);
  const runRel = relative(repo, realOr(ctx.run));
  const markerRel = ctx.marker ? relative(repo, join(realOr(dirname(ctx.marker)), basename(ctx.marker))) : null;
  return p => p === runRel || p.startsWith(`${runRel}/`) || p === markerRel;
}
/** Product files changed since open (docs/verify, the run folder and skipped paths aside), or [NO_SNAPSHOT]. */
function productChanges(ctx, skip) {
  const before = ctx.state.snapshot;
  if (!before?.files) return [NO_SNAPSHOT];
  const own = ownFiles(ctx);
  return changedSince(before, snapshot(ctx.state.repo), p => own(p) || skip?.(p));
}
function productErrors(ctx, skip) {
  const changed = productChanges(ctx, skip);
  return changed[0] === NO_SNAPSHOT ? changed : changed.length ? [`product files changed since open: ${changed.join(', ')}`] : [];
}

/** Errors for a verify file whose code-written section has a second heading of its id. */
const duplicateErrors = (md, file) => duplicateMarked(md).map(d => `${d.id}: ${d.count} sections in ${file}; dev-workflow reads the last one, so only the section verify.mjs wrote may use that heading`);

/** The intact code-written sections of the verify file as [{ id, intact, ...sectionFields }]. */
const imageSections = ctx => [...markedSections(readOr(verifyPath(ctx.state.repo, ctx.state.slug), ''))].map(([id, m]) => ({ id, intact: m.intact, ...sectionFields(m.body) })).filter(x => x.intact && x.image);

/** With image seen on, an image a run made is run output, not a product file (ADR 0027): status and close leave a path out only while an intact
 *  section verify.mjs wrote names it with an image-sha256 equal to the file's hash now. plan.json can be edited after the run, so it is not trusted here. */
const imageSkip = (ctx, perf) => {
  if (!perf.imageSeen) return undefined;
  const made = new Set(imageSections(ctx).filter(x => x.imageSha && sha256File(join(ctx.state.repo, x.image)) === x.imageSha).map(x => normalize(x.image)));
  return p => made.has(p);
};

/** With image seen on: errors for passed or waiting image sections with no image-sha256 line, written while the flag was off (ADR 0027 A11). */
const unhashedErrors = (ctx, perf) => (perf.imageSeen ? imageSections(ctx) : [])
  .filter(x => !x.imageSha && (x.result === 'pass' || x.result === WAITING))
  .map(x => `${x.id}: the section of image ${x.image} has no image-sha256: line (written with VERIFY_IMAGE_SEEN_ENABLED=false): run --only ${x.id} again with the flag on, Read the image, then seen`);

/** Image sections whose image-sha256 is not the file's hash now (A9): a passed one is rewritten as waiting. -> [{ id, image, next }]. */
function staleSeen(ctx, c) {
  const file = verifyPath(ctx.state.repo, ctx.state.slug);
  const md = readOr(file, null);
  if (md === null) return [];
  const out = [], fresh = [];
  for (const { id, body, intact } of [...markedSections(md)].map(([id, m]) => ({ id, ...m }))) {
    const f = sectionFields(body);
    if (!intact || !f.image || !f.imageSha || (f.result !== 'pass' && f.result !== WAITING)) continue;
    if (sha256File(join(ctx.state.repo, f.image)) === f.imageSha) continue;
    out.push({ id, image: f.image, next: `node "${VERIFY_MJS}" run --only ${id}` });
    if (f.result === 'pass') fresh.push(withoutSeen(splitSections(md).find(p => p.id === id).text));
  }
  if (fresh.length) writeSections(ctx, c, fresh.filter(Boolean));
  return out;
}

/** A plan that lost an entry after the run no longer proves the item: its errors keep a new kind of run open. */
const planErrors = (ctx, perf) => (perf.real ? checked(ctx, perf).r.errors : []);

function status(ctx, perf, deps) {
  const { c } = checked(ctx, perf), thePlan = planOf(ctx);
  const stale = perf.imageSeen ? staleSeen(ctx, c) : null;
  const file = verifyPath(ctx.state.repo, ctx.state.slug);
  // a CI job can end after the run: read the jobs again while the section is not a pass
  const ci = perf.real && existsSync(file) ? freshCi(readOr(file, ''), thePlan, { repo: ctx.state.repo, gh: deps.gh }) : null;
  if (ci) writeSections(ctx, c, [ci]);
  const md = readOr(file, '');
  const marked = markedSections(md);
  const results = new Map(splitSections(md).filter(p => p.id).map(p => [p.id, /^result:\s*(.*)$/m.exec(p.text)?.[1].trim() ?? null]));
  const items = c.items.map(({ id }) => ({ id, result: results.get(id) ?? null, intact: marked.has(id) ? marked.get(id).intact : null }));
  const errors = [...c.errors, ...duplicateErrors(md, file), ...productErrors(ctx, imageSkip(ctx, perf)), ...unhashedErrors(ctx, perf), ...openThings(md, thePlan, perf, ctx.state.repo), ...planErrors(ctx, perf)];
  const bad = errors.length > c.errors.length || stale?.length > 0;
  return { code: bad ? 1 : 0, out: { ok: !bad, run: ctx.run, slug: ctx.state.slug, verifyFile: file, items, errors, ...(stale ? { staleSeen: stale } : {}) } };
}

/** Runs fn over items, at most `limit` at a time, results in item order. */
async function pool(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => { while (next < items.length) { const i = next++; out[i] = await fn(items[i]); } };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

const withFlag = (env, name, value) => { const e = { ...env }; if (value === undefined) delete e[name]; else e[name] = value; return e; };
const partCap = Math.floor(CAP / 3) - 100;

/** The number: and baseline: lines of a section (ADR 0032 A12, A20), inside its hashed body; [] with no number. */
const numberLines = (e, j, base) => (e.number === undefined ? [] : [j.numberLine, base && baselineLine(base)].filter(Boolean));

/** -> { pass, why[], output, extra } for one local entry; a flag entry runs three times (ADR 0009 A3).
 * A number baseline is read just before the entry's own command (ADR 0032 A7), so the command can make the change and then count.
 * ran: the result of a command that the items of a group share (ADR 0043); such an entry has no flag and no baseline. */
async function runLocal(e, { env, timeoutSec }, repo, titles, ran) {
  if (!e.flag) {
    const base = e.number?.baseline === undefined ? undefined : await readBaseline(e.number, { cwd: repo, env, timeoutSec });
    const r = ran ?? await runCommand(e.run, { cwd: repo, env, timeoutSec });
    const j = judge(e, r, { titles, baseline: judgedBase(base) });
    return { pass: j.pass, why: j.why, output: r.output, extra: numberLines(e, j, base) };
  }
  const name = e.flag.name, flip = flipped(e.flag);
  const runs = [
    { label: `1/3 ${name} unset (default ${e.flag.default})`, value: undefined },
    { label: `2/3 ${name}=${flip}`, value: flip },
    { label: `3/3 ${name}=${INVALID_FLAG_VALUE} (invalid)`, value: INVALID_FLAG_VALUE },
  ];
  const done = await Promise.all(runs.map(x => runCommand(e.run, { cwd: repo, env: withFlag(env, name, x.value), timeoutSec })));
  const why = [], parts = [];
  done.forEach((r, i) => {
    parts.push(`--- ${runs[i].label}: exit ${r.timedOut ? 'timeout' : r.code} ---\n${capOutput(r.output, partCap).replace(/\n+$/, '')}`);
    if (i < 2) { for (const w of judge(e, r, { titles }).why) why.push(`${runs[i].label}: ${w}`); return; }
    if (r.timedOut) why.push(`${runs[i].label}: timeout after ${timeoutSec}s`);
    else if (r.code === 0 || r.code === null) why.push(`${runs[i].label}: exit ${r.code}, expected non-zero`);
    if (!flagErrorShown(r.output, name, INVALID_FLAG_VALUE)) why.push(`${runs[i].label}: no line outside the test results names ${name} with ${INVALID_FLAG_VALUE} (the flag error must say which flag and which value)`);
  });
  return { pass: why.length === 0, why, output: parts.join('\n') };
}

function section(e, { env, run, pass, why, output, result, extra, imageSha, commit }) {
  const failed = !pass && !result;
  // why: only on a failed item; renderSection puts it inside the hashed body
  return renderSection({ id: e.id, env, run, result: result ?? (pass ? RESULT.pass : RESULT.fail), commit, expect: e.expectLine, image: e.image, want: imageSha ? e.want : undefined, imageSha, why: failed ? why.join('; ') : undefined, extra, output }); // extra: the perf and number lines; no other result has any
}

function writeSections(ctx, c, sections) {
  const f = verifyPath(ctx.state.repo, ctx.state.slug);
  const md = mergeSections(readOr(f, null), sections, fileHeader(ctx.state.slug, c.adrNo));
  // ADR 0012 VerifyOut: each expected outcome met or not from its items' results; an ADR with no outcomes table gets no section
  const outs = c.outcomes ?? [];
  const results = Object.fromEntries(splitSections(md).filter(p => p.id).map(p => [p.id, /^result:\s*(.*)$/m.exec(p.text)?.[1].trim()]));
  writeText(f, placeOutcomes(md, outs.length ? outcomesSection(outs, results) : null));
  return f;
}

/** The commit a run is about (ADR 0044): `<sha>`, or `<sha> with uncommitted changes`; undefined in a repo with no commit. own: the paths verify and its images write. */
function commitNow(repo, own) {
  let sha;
  try { sha = git(repo, ['rev-parse', '--verify', '--quiet', 'HEAD^{commit}']).trim(); } catch { return undefined; }
  const paths = git(repo, ['status', '--porcelain', '-z', '--no-renames', '--untracked-files=all']).split('\0').filter(Boolean).map(l => l.slice(3));
  return paths.every(own) ? sha : `${sha} with uncommitted changes`;
}

const isPerf = e => e.kind === KIND.run && e.perf !== undefined;

// ADR 0024: one tag map per distinct preset command (go has no tags); -> { titlesOf(e), warnings() }. With the flag off, nothing is read.
function presetTags(entries, repo, on) {
  const ids = entries.map(e => e.id), maps = new Map(), cache = new Map();
  const mapOf = e => {
    if (!on || !e.run || !presetOf(e.run) || presetOf(e.run) === 'go') return null;
    if (!maps.has(e.run)) maps.set(e.run, tagMap({ run: e.run, repo, ids, cache }));
    return maps.get(e.run);
  };
  return {
    titlesOf: e => { const m = mapOf(e); return m ? (m.titles.get(e.id) ?? new Set()) : undefined; },
    warnings: () => {
      const seen = new Set(), out = [];
      for (const m of maps.values()) for (const w of m.warnings) { const k = JSON.stringify(w); if (!seen.has(k)) { seen.add(k); out.push(w); } }
      for (const w of out) process.stderr.write(`warning: ${w.file}${w.line ? `:${w.line}` : ''}: ${w.why}\n`);
      return out.length ? { warnings: out } : {};
    },
  };
}

/** Why run must wait for the verify part of the branch's facts, or null (ADR 0041 A7). A run that an older version opened goes on; so does one with no branch checked out. */
function factsProblem({ state }, { facts, env }) {
  const branch = facts && state.facts ? facts.currentBranch(state.repo) : null;
  return branch && facts.state(state.repo, branch, env).verify === 'none'
    ? `no verify facts for ${branch}: save the verify part first (environments that answer, flags in the code, commands that exist) with the gather-facts skill: node ${FACTS_MJS} template --part verify` : null;
}

async function run(v, ctx, deps) {
  const wait = factsProblem(ctx, deps);
  if (wait) return { code: 1, out: { ok: false, errors: [wait] } };
  const { c, r } = checked(ctx, deps.perf);
  if (!r.ok) return { code: 1, out: { ok: false, errors: r.errors, needsAsk: r.needsAsk } };
  keepCases(ctx, deps.perf); // run reads the plan too, and the plan command may be left out
  let entries = r.entries;
  const flags = deps.perf, thePlan = planOf(ctx), tries = flags.real ? thePlan.tries.map(t => t.id) : [];
  const want = v.only?.split(',').map(s => s.trim()).filter(Boolean);
  if (want) {
    const unknown = want.filter(id => !tries.includes(id) && !entries.some(e => e.id === id));
    if (unknown.length) throw new Usage(`--only: not in the plan: ${unknown.join(', ')}`);
    entries = entries.filter(e => want.includes(e.id));
  }
  const repo = ctx.state.repo;
  const images = new Set(r.entries.filter(e => e.image).map(e => normalize(e.image))), mine = ownFiles(ctx);
  const commit = commitNow(repo, p => p.startsWith('docs/verify/') || images.has(p) || mine(p)); // before the commands: what they start with
  const tags = presetTags(r.entries, repo, deps.perf.tags);
  const cov = flags.cases ? caseRuns({ repo, runDir: ctx.run, tq: await caseTools(optionalModule) }) : null;
  const counted = id => (cov ? cov.env(deps.env, id) : deps.env); // the run counts of the untimed runs say which cases a real run reached
  let sha = null;
  const imageCheck = (e, r2) => {
    if (!e.image) return;
    const abs = join(repo, e.image);
    if (!existsSync(abs)) { r2.pass = false; r2.why.push(`image ${e.image} was not made by the run`); } else if (deps.perf.imageSeen && r2.pass && statSync(abs).size === 0) { r2.pass = false; r2.why.push(`image ${e.image} is empty`); } // A10
  };
  const groups = runGroups(entries, deps.sharedRun), shared = groups.filter(g => g.length > 1);
  const one = async (e, ran) => {
    if (e.kind === KIND.remote || isPerf(e)) return null;
    if (e.kind === KIND.accept) {
      return { e, pass: true, why: [], env: `${e.env} (${HOW.accept})`, run: '(none: accepted by the user)', result: acceptedLine(e.accepted, e.missed), output: `${e.accepted}: ${c.answers[e.accepted]}` };
    }
    if (e.kind === KIND.ci) {
      if (!sha) sha = git(repo, ['rev-parse', 'HEAD']).trim();
      const r2 = ciCheck(e.ci, { sha, cwd: repo, gh: deps.gh });
      return { e, ...r2, ...(flags.real ? { extra: [`inside: ${e.inside}`] } : {}), env: `${e.env} (${HOW.ci})`, run: `gh api repos/{owner}/{repo}/commits/${sha}/check-runs (check "${e.ci}")` };
    }
    const env = ran ? deps.env : counted(e.id);
    let r2;
    try { r2 = await withService(e.service, { cwd: repo, env }, () => runLocal(e, { env, timeoutSec: deps.timeoutSec }, repo, tags.titlesOf(e), ran)); } catch (err) { r2 = { pass: false, why: [err.message], output: '' }; }
    if (flags.real) { r2.why = [...r2.why, ...errorWhy(e, r2.output)]; r2.pass = !r2.why.length; }
    imageCheck(e, r2);
    return { e, ...r2, env: `${e.env} (${HOW.run})`, run: e.run };
  };
  const byEntry = new Map();
  const alone = g => g[0].service !== undefined; // a server has one port: its items run one after the other
  const runGroup = async group => {
    if (group.length > 1) tags.titlesOf(group[0]); // reads (and keeps) the tags of the command before it starts: it may write or remove its test files
    const ran = group.length > 1 ? await runCommand(group[0].run, { cwd: repo, env: counted(group[0].id), timeoutSec: deps.timeoutSec }) : undefined;
    for (const e of group) {
      const x = await one(e, ran);
      if (ran) x.extra = [`shared: one run for ${group.map(g => g.id).join(', ')}`, ...x.extra];
      if (ran && e !== group[0]) cov?.copy(group[0].id, e.id);
      byEntry.set(e, x);
    }
  };
  await pool(groups.filter(g => !alone(g)), availableParallelism(), runGroup);
  for (const g of groups.filter(alone)) await runGroup(g);
  const results = entries.map(e => byEntry.get(e));
  // perf entries run one at a time after every other entry ended, so no other work adds noise to the timings (ADR 0014 A9)
  for (const [i, e] of entries.entries()) {
    if (!isPerf(e)) continue;
    const r2 = await runPerf(e, { env: deps.env, timeoutSec: deps.timeoutSec, ...deps.perf, repo, runDir: ctx.run, titles: tags.titlesOf(e) });
    imageCheck(e, r2);
    results[i] = { e, ...r2, env: `${e.env} (${HOW.run})`, run: e.run };
  }
  if (flags.profile) await measure(results, { repo, runDir: ctx.run, env: deps.env, timeoutSec: deps.timeoutSec, runsMin: flags.runsMin, pMax: flags.pMax, cov, titlesOf: tags.titlesOf });
  const file = verifyPath(repo, ctx.state.slug);
  const more = flags.real ? await runTries(thePlan, want, { md: readOr(file, ''), repo, env: deps.env, timeoutSec: deps.timeoutSec, cov, commit, envName: HOW.run }) : [];
  if (flags.real && !want) more.push(ciSection(thePlan, { repo, gh: deps.gh }));
  if (cov) more.push(cov.section({ ids: countedIds(r.entries, thePlan), commit, plan: thePlan }));
  const done = results.filter(Boolean);
  if (flags.bugs) {
    noteFailures(ctx.run, done.filter(x => !x.pass), commit);
    for (const x of done) if (x.pass) x.extra = [...(x.extra ?? []), ...historyLines(ctx.run, x.e.id)];
  }
  // the backstop for a guard bypass: a run that changed product code proves nothing about the code it started with
  const changed = done.length ? productChanges(ctx, p => images.has(p)) : [];
  if (changed.length) {
    const why = changed[0] === NO_SNAPSHOT ? NO_SNAPSHOT : `changed product files: ${changed.join(', ')}`;
    for (const x of done) { x.pass = false; x.result = undefined; x.why = [...x.why, why]; }
  }
  // ADR 0027 A4: a passing image item waits for seen; the section holds the want and the hash of the image it must describe
  if (deps.perf.imageSeen) {
    // a failed item keeps the hash of an image it made too, so status and close know that file as run output
    for (const x of done) {
      if (!x.e.image) continue;
      x.imageSha = sha256File(join(repo, x.e.image)) ?? undefined;
      if (x.pass) x.result = WAITING;
    }
  }
  const f = done.length || more.length ? writeSections(ctx, c, [...done.map(x => section(x.e, { ...x, commit })), ...more]) : file;
  const failed = done.filter(x => !x.pass).map(x => ({ id: x.e.id, why: x.why }));
  const needsSeen = done.filter(x => x.result === WAITING).map(x => ({ id: x.e.id, image: x.e.image, want: x.e.want, next: `node "${VERIFY_MJS}" seen --id ${x.e.id} --text "<what the image shows>"` }));
  const errors = duplicateErrors(readOr(f, ''), f);
  const open = openThings(readOr(f, ''), thePlan, flags, repo); // an --only run names what is open but is not judged by it
  const bad = failed.length || errors.length || needsSeen.length || (!want && open.length);
  return { code: bad ? 1 : 0, out: { ok: !bad, errors, ran: done.map(x => x.e.id), passed: done.filter(x => x.pass && x.result !== WAITING).map(x => x.e.id), failed, waiting: entries.filter(e => e.kind === KIND.remote).map(e => e.id), ...(deps.perf.imageSeen ? { needsSeen } : {}), ...(open.length ? { open } : {}), ...(shared.length ? { shared: shared.map(g => ({ run: g[0].run, ids: g.map(e => e.id) })) } : {}), verifyFile: f, ...(cov?.listFile() ? { casesFile: cov.listFile() } : {}), ...tags.warnings(), ...verifyPage(deps, f, ctx.run) } };
}

/** find --id ID ...: the verdict of a try or of an item that failed before (ADR 0052). */
async function verdict(v, ctx, deps) {
  if (!deps.perf.real && !deps.perf.bugs) return { code: 1, out: { ok: false, errors: ['find is for a run with VERIFY_REAL_RUN_ENABLED or VERIFY_BUG_TESTS_ENABLED on, opened by this version: close and open the run again'] } };
  const { c, r } = checked(ctx, deps.perf);
  if (!r.ok) return { code: 1, out: { ok: false, errors: r.errors } };
  const repo = ctx.state.repo, file = verifyPath(repo, ctx.state.slug), thePlan = planOf(ctx);
  const f = await find(v, { md: readOr(file, ''), plan: thePlan, repo, runDir: ctx.run, answers: c.answers, env: deps.env, timeoutSec: deps.timeoutSec, gh: deps.gh, bugs: deps.perf.bugs });
  if (f.errors) return { code: 1, out: { ok: false, id: v.id, errors: f.errors } };
  writeSections(ctx, c, [f.section]);
  return { code: 0, out: { ok: true, id: v.id, verifyFile: file, open: openThings(readOr(file, ''), thePlan, deps.perf, repo), ...verifyPage(deps, file, ctx.run) } };
}

/** seen --id ID --text TEXT (ADR 0027 A3, A5, A6, A7): the item's section goes from waiting (or pass) to pass with seen: TEXT. */
function seen(v, ctx, deps) {
  if (!v.id || v.text === undefined) throw new Usage('seen needs --id ID --text "<what the image shows>"');
  const refuse = errors => ({ code: 1, out: { ok: false, id: v.id, errors } });
  if (!deps.perf.imageSeen) return refuse(['seen is off: VERIFY_IMAGE_SEEN_ENABLED=false (an image item passes when the file exists)']);
  const { c, r } = checked(ctx, deps.perf);
  if (!r.ok) return refuse(r.errors);
  const e = r.entries.find(x => x.id === v.id);
  if (!e?.image) return refuse([`${v.id} has no image entry in the plan`]);
  const repo = ctx.state.repo, file = verifyPath(repo, ctx.state.slug);
  const md = readOr(file, '');
  const m = markedSections(md).get(e.id);
  if (!m) return refuse([`${e.id}: no section in ${file}: run it first (node "${VERIFY_MJS}" run --only ${e.id})`]);
  if (!m.intact) return refuse([`${e.id}: the section in ${file} was edited by hand: run --only ${e.id} again`]);
  const f = sectionFields(m.body);
  if (f.result !== WAITING && f.result !== 'pass') return refuse([`${e.id}: result is ${f.result}, not ${WAITING} or pass: fix the run first`]);
  const image = normalize(f.image ?? e.image);
  const sha256 = sha256File(join(repo, image));
  if (!f.imageSha || sha256 !== f.imageSha) return refuse([`${e.id}: image ${image} changed since the run: run --only ${e.id} again, Read the new image, then seen`]);
  const errors = checkSeenText(v.text, f.want ?? e.want);
  const session = deps.env.CLAUDE_CODE_SESSION_ID;
  if (!session) errors.push(`${e.id}: no session id: CLAUDE_CODE_SESSION_ID is not set, so no Read record of this session can be found; run seen from the Claude Code session that read the image`);
  else if (!readOk(readReads(ctx.run), { session, path: image, sha256 })) errors.push(`${e.id}: this session has no Read of ${image} as it is now: ${seenFix(image)}`);
  if (errors.length) return refuse(errors);
  const text = withSeen(splitSections(md).find(p => p.id === e.id).text, { seen: v.text });
  const out = writeSections(ctx, c, [text]);
  return { code: 0, out: { ok: true, id: e.id, result: 'pass', verifyFile: out } };
}

function record(v, ctx, deps) {
  const { stdin } = deps;
  if (!v.id || !v.from) throw new Usage('record needs --id ID --from "<how it was run>" --exit N [--file OUT]');
  if (!/^\d{1,3}$/.test(String(v.exit ?? '')) || Number(v.exit) > 255) throw new Usage('--exit must be the exit code, 0 to 255');
  if (/[()\r\n]/.test(v.from)) throw new Usage('--from: one line with no parentheses, naming where the command ran (the env line is "<env> (relayed: <from>)")');
  const { c, r } = checked(ctx, deps.perf);
  if (!r.ok) return { code: 1, out: { ok: false, errors: r.errors, needsAsk: r.needsAsk } };
  const e = r.entries.find(x => x.id === v.id);
  if (!e) throw new Usage(`--id ${v.id} is not in the plan`);
  if (e.kind !== KIND.remote) return { code: 1, out: { ok: false, errors: [`${v.id} is not a remote entry: verify.mjs run runs it`] } };
  const output = v.file ? readOr(resolve(v.file), null) : typeof stdin === 'string' ? stdin : readFileSync(0, 'utf8');
  if (output === null) throw new Usage(`--file ${v.file} cannot be read`);
  const tags = presetTags(r.entries, ctx.state.repo, deps.perf.tags);
  // a remote entry takes a number baseline only (ADR 0032 A26): no command runs here for another machine's output
  const j = judge(e, { code: Number(v.exit), output, timedOut: false }, { titles: tags.titlesOf(e) });
  if (deps.perf.real) { j.why = [...j.why, ...errorWhy(e, output)]; j.pass = !j.why.length; }
  const base = typeof e.number?.baseline === 'number' ? { value: e.number.baseline, tries: [] } : undefined;
  const repo = ctx.state.repo, commit = commitNow(repo, p => p.startsWith('docs/verify/'));
  if (deps.perf.bugs && !j.pass) noteFailures(ctx.run, [{ e, why: j.why }], commit);
  const extra = [...numberLines(e, j, base), ...(deps.perf.bugs && j.pass ? historyLines(ctx.run, e.id) : [])];
  const f = writeSections(ctx, c, [section(e, { pass: j.pass, why: j.why, extra, env: `${e.env} (relayed: ${v.from})`, run: e.run, output })]);
  return { code: j.pass ? 0 : 1, out: { ok: j.pass, id: e.id, why: j.why, verifyFile: f, expect: describeExpect(e, { tags: deps.perf.tags }), ...tags.warnings(), ...verifyPage(deps, f, ctx.run) } };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  stopWithGroups();
  const { code, out } = await main(process.argv.slice(2));
  process.stdout.write(`${JSON.stringify(out)}\n`);
  process.exitCode = code === 0 && out.translate ? 3 : code; // exit 3: the review page waits for its copy in REVIEW_PAGE_LANGUAGE (ADR 0026)
}
