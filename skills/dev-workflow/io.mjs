// IO for dev-workflow: the run folder (~/.cache/dev-workflow, never in the repo), the repo and gh. The gates themselves are in steps.mjs.
// Importing this file never exits or throws: the hook imports it, and a PreToolUse hook that exits 2 blocks the user's tool call.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { adrItems, boardChoice, bookedEnvs, checkBoard, checkVerify, parseAnswers } from './check.mjs';
import { BASE_REF_NAMES, baseRef, branchCommits } from './branch.mjs';
import { readFlags } from './flags.mjs';
import { REVIEW_FILE, judgeReview, parseReview } from './review.mjs';
// ticket-writer is a sibling skill (ADR 0012). Installed alone (npx skills add), this skill still runs, without the 4 ticket sections.
let tw = null;
try { tw = await import('../ticket-writer/why.mjs'); } catch { tw = null; }
// gather-facts too (ADR 0041): with it, the facts of a run are the facts of its branch; without it, RUN/facts.md as before
export const loadOptional = async spec => { try { return await import(spec); } catch { return null; } };
export const FACTS_MJS = join(dirname(fileURLToPath(import.meta.url)), '..', 'gather-facts', 'facts.mjs');
// definition-of-done and review-page own the plan and the question file (ADR 0044); without them the old gates hold
const dodPlan = await loadOptional('../definition-of-done/plan.mjs');
const questionRules = await loadOptional('../review-page/questions.mjs');
export const factsStore = await loadOptional('../gather-facts/store.mjs');

const HERE = dirname(fileURLToPath(import.meta.url));
export const SIBLING_DOD = join(HERE, '..', 'definition-of-done', 'dod.mjs');
export const SIBLING_WIKI = join(HERE, '..', 'wiki', 'wiki.mjs');
export const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
export const STATE_FILE = 'state.json';
const FILE_LINE_RE = /\S+:\d+/;
const ADR_DIRS = ['docs/adr', 'docs/decisions', 'doc/adr', 'adr'];

const readOr = (p, d = '') => { try { return readFileSync(p, 'utf8'); } catch { return d; } };
const real = p => { try { return realpathSync(p); } catch { return resolve(p); } };

/** ~/.cache/dev-workflow, or $XDG_CACHE_HOME/dev-workflow: it outlives /tmp cleanup on the same machine (A18). */
export const cacheBase = (env = process.env) => join(env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'dev-workflow');

/** The repo root above dir (a .git folder or file), or null. No git process: the hook calls this on every tool call. */
export function repoRoot(dir) {
  let d = real(dir);
  for (;;) {
    if (existsSync(join(d, '.git'))) return d;
    const up = dirname(d);
    if (up === d) return null;
    d = up;
  }
}

/** The checked-out branch from .git/HEAD (worktrees: the gitdir file), or null when detached. */
export function currentBranch(root) {
  let git = join(root, '.git');
  try {
    if (statSync(git).isFile()) { const m = /^gitdir:\s*(.+)$/m.exec(readFileSync(git, 'utf8')); if (m) git = isAbsolute(m[1].trim()) ? m[1].trim() : resolve(root, m[1].trim()); }
  } catch { return null; }
  const m = /^ref: refs\/heads\/(.+)$/m.exec(readOr(join(git, 'HEAD')));
  return m ? m[1].trim() : null;
}

const repoKey = root => `${basename(root).replace(/[^A-Za-z0-9._-]/g, '_')}-${createHash('sha256').update(real(root)).digest('hex').slice(0, 12)}`;
export const runDir = (env, root, slug) => join(cacheBase(env), repoKey(root), slug);

export function readState(run) {
  try { return JSON.parse(readFileSync(join(run, STATE_FILE), 'utf8')); } catch { return null; }
}
export function writeState(run, state) {
  mkdirSync(run, { recursive: true, mode: 0o700 });
  const file = join(run, STATE_FILE), tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(state, null, 2)}\n`, { mode: 0o600 });
  renameSync(tmp, file); // whole or not at all: a state that cannot be read is a run that nothing guards
}

/** The run folders of this repo. */
function runFolders(env, root) {
  const dir = join(cacheBase(env), repoKey(root));
  try { return readdirSync(dir).map(n => join(dir, n)); } catch { return []; }
}
/** Every run of this repo: [{ run, state }]. */
export const runsOf = (env, root) => runFolders(env, root).map(run => ({ run, state: readState(run) })).filter(r => r.state);
/** The run folders of this repo whose state is there and cannot be read: nothing says what they guard. */
export const brokenRuns = (env, root) => runFolders(env, root).filter(run => existsSync(join(run, STATE_FILE)) && !readState(run));

/** Runs open on this repo's current branch (not closed, not done). The hook guards only these (A19). */
export function openRuns(env, root) {
  const branch = currentBranch(root);
  return runsOf(env, root).filter(({ state }) => !state.closed && state.step !== 'done' && state.branch === branch);
}

/** The finished runs of this repo's current branch that need `merge-check` before the merge (ADR 0044); a closed run and one of an older version need none. */
export function doneRuns(env, root) {
  const branch = currentBranch(root);
  return runsOf(env, root).filter(({ state }) => !state.closed && state.step === 'done' && state.earlyMerge && state.branch === branch);
}

const PLAN_FILE = 'plan.json';
const dodPlanFile = state => (state.dod ? join(dirname(resolve(state.dod)), PLAN_FILE) : null);
/** Copies the plan of the DoD run, which is in /tmp, into this run. */
export function keepPlan(state, run) {
  const from = dodPlanFile(state), to = join(run, PLAN_FILE);
  if (!from || !existsSync(from) || resolve(from) === resolve(to)) return;
  writeFileSync(to, readFileSync(from), { mode: 0o600 });
}
/**
 * The plan the user approved (dod.mjs approval), next to the DoD, else the copy of the run: a later approval counts, and so does one taken back.
 * -> { plan } or { why[, takenBack: the time] }
 */
export function approvedPlan(state, run) {
  const file = [dodPlanFile(state), join(run, PLAN_FILE)].find(f => f && existsSync(f));
  if (!file) return { why: 'no approved plan' };
  let plan;
  try { plan = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { return { why: `cannot read ${file}: ${e.message}` }; }
  if (!plan || typeof plan !== 'object') return { why: `${file} holds no plan` };
  return plan.takenBack ? { why: `the user took the approval of the plan back (${plan.time})`, takenBack: plan.time } : { plan };
}

/** The ids of the DoD items in the section that the approval covers. */
export const planItems = (adrText, plans = dodPlan) => (plans ? adrItems(`## Definition of done\n\n${plans.dodOf(adrText)}`) : []);

/** Why the approved plan does not cover this ADR: [reason]; [] when the DoD section and the Interface have the approved hash. */
export function planDiffers(plan, adrText, plans = dodPlan) {
  if (!plans) return ['cannot compare the plan with the ADR: the definition-of-done skill is not installed next to dev-workflow'];
  const now = plans.adrHashes(adrText);
  return [['dod', 'the Definition of done'], ['interface', 'the Interface']].filter(([k]) => plan[k] !== now[k]).map(([, what]) => `${what} of the ADR changed after the user approved the plan`);
}

/** The gate out of lock of a run with one plan page (ADR 0044 A2): { errors }; none for an older run, or with the flag off. */
function planEvidence(state, run, adr, flags) {
  if (!state.onePage || !flags.onePage || !dodPlan || !adr) return { errors: [] };
  const how = `run dod.mjs plan --dod ${state.dod ?? '<file>'}${flags.earlyMerge ? ' --merge' : ''}, send the user its page, then dod.mjs approval --line '<the line they send>'`;
  const { plan, why } = approvedPlan(state, run);
  const errors = why ? [why] : planDiffers(plan, adr.text);
  return { errors: errors.map(e => `${e}: ${how}`) };
}

/** The ADR that definition-of-done wrote for this slug (frontmatter `dod: <slug>`), or null. */
export function findAdr(root, slug) {
  const custom = readOr(join(root, '.adr-dir')).trim();
  for (const d of [...(custom ? [custom] : []), ...ADR_DIRS]) {
    let names = [];
    try { names = readdirSync(join(root, d)); } catch { continue; }
    for (const n of names.filter(x => /^\d{4}-.*\.md$/.test(x)).sort()) {
      const text = readOr(join(root, d, n));
      if (new RegExp(`^dod:\\s*${slug}\\s*$`, 'm').test(text.split(/^---\s*$/m)[1] ?? '')) return { path: join(root, d, n), text };
    }
  }
  return null;
}

/** The user's answers: the DoD run's answers.md (next to the DoD JSON) holds the board choice and skips, so the ADR keeps them; the run's own file may add more. */
export const savedAnswers = (state, run) => ({ ...(state.dod ? parseAnswers(readOr(join(dirname(resolve(state.dod)), 'answers.md'))) : {}), ...parseAnswers(readOr(join(run, 'answers.md'))) });

export const verifyPath = (root, slug) => join(root, 'docs', 'verify', `${slug}.md`);
export const retroLog = root => join(root, 'docs', 'retro', 'log.md');

/** The DoD gate: dod.mjs check when definition-of-done sits next to this skill, else the JSON itself (items, nothing unconfirmed). */
export function dodEvidence(dodFile, { env = process.env, dodMjs = SIBLING_DOD, cwd } = {}) {
  if (!dodFile) return { ok: false, errors: ['no DoD file: next --dod <path to the DoD JSON>'] };
  if (!existsSync(dodFile)) return { ok: false, errors: [`${dodFile} does not exist`] };
  if (existsSync(dodMjs)) {
    try {
      const out = execFileSync(process.execPath, [dodMjs, 'check', '--dod', dodFile], { env, cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      const r = JSON.parse(out.trim().split('\n').pop());
      return r.ok ? { ok: true, errors: [] } : { ok: false, errors: r.errors ?? ['dod.mjs check failed'] };
    } catch (e) {
      const msg = String(e.stderr || e.stdout || e.message).trim().split('\n').pop();
      return { ok: false, errors: [`dod.mjs check: ${msg}`] };
    }
  }
  let dod;
  try { dod = JSON.parse(readFileSync(dodFile, 'utf8')); } catch (e) { return { ok: false, errors: [`cannot read ${dodFile}: ${e.message}`] }; }
  const errors = [];
  if (!Array.isArray(dod.items) || !dod.items.length) errors.push('the DoD has no items');
  if (Array.isArray(dod.unconfirmed) && dod.unconfirmed.length) errors.push(`${dod.unconfirmed.length} unconfirmed item(s)`);
  return { ok: !errors.length, errors };
}

/** A pull request for the branch through gh's REST API (GraphQL is blocked in some sessions), or null. */
export function prFromGh(root, branch, { run = defaultGh } = {}) {
  if (!branch) return null;
  try {
    const out = run(['api', `repos/{owner}/{repo}/pulls?state=all&per_page=1&head={owner}:${branch}`, '--jq', '.[0].html_url // ""'], root);
    return String(out).trim() || null;
  } catch { return null; }
}
const PR_URL_RE = /github\.com\/([^/\s]+)\/([^/\s]+)\/pull\/(\d+)/;
/** The body of a GitHub pull request through gh's REST API, or null when it cannot be read. */
export function prBodyFromGh(root, prUrl, { run = defaultGh } = {}) {
  const m = PR_URL_RE.exec(String(prUrl ?? ''));
  if (!m) return null;
  try { return String(run(['api', `repos/${m[1]}/${m[2]}/pulls/${m[3]}`, '--jq', '.body // ""'], root)); } catch { return null; }
}

/** The PR body check of ADR 0012 (WorkflowPr): { checked, errors }. body: the text, or null when it could not be read. */
export function prWhyEvidence(on, pr, body) {
  if (!on || !pr) return { checked: false, errors: [] };
  if (body === null || body === undefined) return { checked: true, errors: [`cannot read the body of ${pr}: pass next --pr-body <file> with the body, or check that gh works (WORKFLOW_PR_WHY_CHECK_ENABLED=false turns this check off)`] };
  if (!tw) return { checked: true, errors: ['PR body: cannot check it: the ticket-writer skill is not installed next to dev-workflow (install it, or WORKFLOW_PR_WHY_CHECK_ENABLED=false turns this check off)'] };
  const errors = tw.checkBody(String(body));
  return { checked: true, errors: errors.map(e => `PR body: ${e} (dod.mjs render --pr writes the 4 sections; WORKFLOW_PR_WHY_CHECK_ENABLED=false turns this check off)`) };
}
const defaultGh = (args, cwd) => execFileSync('gh', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 15000 });

/** The review of this branch (ADR 0034): { ok, errors, notes }, ok null: not checked. Checked in the step review, and in verify for a run that came through it (A9). */
function reviewEvidence(state, run, root, answers) {
  if (state.step !== 'review' && !(state.step === 'verify' && state.reviewed)) return { ok: null, errors: [], notes: [] };
  const refused = errors => ({ ok: false, errors, notes: [] });
  const base = baseRef(root);
  if (!base) return refused([`review: no default branch to compare with: none of ${BASE_REF_NAMES} exists`]);
  let commits;
  try { commits = branchCommits(root, base); } catch (e) { return refused([`review: cannot read the commits of this branch: ${e.message}`]); }
  const { reviews, errors } = parseReview(readOr(join(run, REVIEW_FILE), null));
  const judged = judgeReview({ reviews, commits, answers });
  // a branch with no product code needs no record (A4); else a record that cannot be read says why, not only that it is not there
  return errors.length && !judged.ok ? refused(errors) : judged;
}

/** One command of the wiki skill: its JSON line, also when it exits 1 or 2. */
function runWiki(wikiMjs, root, env, args) {
  try { return JSON.parse(execFileSync(process.execPath, [wikiMjs, ...args], { cwd: root, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })); } catch (e) {
    try { return JSON.parse(e.stdout); } catch { return { ok: false, errors: [String(e.stderr || e.message).trim()] }; }
  }
}
/** The wiki before the merge (ADR 0038 A6): a closed note of this branch with no newer code, and a clean check. { errors, notes }; no errors: the gate is open. */
export function wikiEvidence(root, { env = process.env, wikiMjs = SIBLING_WIKI } = {}) {
  if (!existsSync(wikiMjs)) return { errors: [], notes: ['wiki: not checked: the wiki skill is not installed (npx skills add PNNutkung/skills --skill wiki)'] };
  const run = (...args) => runWiki(wikiMjs, root, env, args), node = `node ${wikiMjs}`;
  const status = run('status');
  if (!status.ok) return { errors: status.errors.map(e => `wiki: ${e}`), notes: [] };
  if (!status.wiki) {
    return { errors: status.declined ? [] : [`wiki: this repo has no wiki: ask the user once if agents may keep one in docs/wiki/ (yes: ${node} init, then write the note; no: ${node} decline)`], notes: [] };
  }
  const { note } = status;
  const why = !note ? 'this branch has no work note' : note.state !== 'closed' ? 'the work note of this branch is open' : !note.fresh ? 'the code is newer than the work note' : null;
  const checked = run('check'), late = status.uncommitted;
  return {
    errors: [
      ...(why ? [`wiki: ${why}: put the lessons in the topic pages, then run ${node} note${note ? '' : ' --body <file>'} --close --lessons <page.md,...> (or --nothing "<reason>")`] : []),
      ...(!why && late.length ? [`wiki: not in a commit yet: ${late.join(', ')}: commit docs/wiki/, so the merge has it`] : []),
      ...checked.errors.map(e => `wiki: ${e.file ? `${e.file}:${e.line}: ${e.message}` : e}`),
    ],
    notes: (checked.warnings ?? []).map(w => `wiki: ${w.file}:${w.line}: ${w.message}`),
  };
}

/** The facts of a run: { ok, why }. A run that `open` marked reads the facts of its branch (ADR 0041 A9); an older one, or one without gather-facts, RUN/facts.md. */
function factsEvidence(state, run, root, env, facts) {
  if (!state.sharedFacts || !facts) return { ok: FILE_LINE_RE.test(readOr(join(run, 'facts.md'))), why: null };
  if (!state.branch) return { ok: false, why: 'facts: no branch is checked out: make a branch, then run this again with --slug' };
  const f = facts.state(root, state.branch, env), what = f.state === 'stale' ? [...new Set(f.stale.map(s => s.file))].join(', ') : f.missing.join(', ');
  return { ok: ['ok', 'skipped'].includes(f.state), why: `facts of the branch ${state.branch}: ${f.state} (${what}): use the gather-facts skill (node ${FACTS_MJS} status) before the first question` };
}

/** Everything the gates read, for one run. */
export function evidence(state, run, root, { env = process.env, dodMjs, gh, wikiMjs, facts = factsStore } = {}) {
  const answers = savedAnswers(state, run);
  let board = { ok: false, errors: ['board.json is missing: the subagent writes it with the concept board'], choice: null };
  const boardText = readOr(join(run, 'board.json'), null);
  if (boardText !== null) {
    try { const b = JSON.parse(boardText); board = { ...checkBoard(b), choice: boardChoice(b, answers) }; } catch (e) { board = { ok: false, errors: [`board.json: ${e.message}`], choice: null }; }
  }
  const flags = readFlags(env);
  if (state.onePage && flags.onePage && questionRules && state.dod && board.ok) {
    const asked = questionRules.readQuestions(readOr(join(dirname(resolve(state.dod)), 'questions.md')), 'md').questions;
    board.differs = questionRules.boardErrors(asked, JSON.parse(boardText));
  }
  const adr = findAdr(root, state.slug);
  const verifyText = readOr(verifyPath(root, state.slug), null);
  const verify = verifyText === null ? { ok: false, errors: [`${verifyPath(root, state.slug)} is missing`], tickable: [] }
    : !adr ? { ok: false, errors: ['no ADR to verify against'], tickable: [] }
      : checkVerify(verifyText, adrItems(adr.text), answers, { booked: flags.verifyEnv ? bookedEnvs(adr.text) : null });
  const branch = state.branch;
  const pr = state.pr ?? (gh === false ? null : prFromGh(root, branch, gh ? { run: gh } : {}));
  const prOn = flags.prWhy;
  const prBody = !prOn || !pr ? null : state.prBodyFile ? readOr(state.prBodyFile, null) : gh === false ? null : prBodyFromGh(root, pr, gh ? { run: gh } : {});
  const gathered = factsEvidence(state, run, root, env, facts);
  const retro = Boolean(branch) && readOr(retroLog(root)).split('\n').some(l => l.split('|').map(c => c.trim())[2] === branch);
  return {
    facts: gathered.ok,
    factsWhy: gathered.why,
    measure: readOr(join(run, 'measure.md')).trim() !== '',
    dod: dodEvidence(state.dod, { env, dodMjs, cwd: root }),
    board,
    adr: Boolean(adr),
    plan: planEvidence(state, run, adr, flags),
    pr,
    prWhy: prWhyEvidence(prOn, pr, prBody),
    review: reviewEvidence(state, run, root, answers),
    verify,
    retro,
    wiki: state.step === 'retro' && flags.wiki ? wikiEvidence(root, { env, wikiMjs }) : { errors: [], notes: [] },
    answers,
  };
}
