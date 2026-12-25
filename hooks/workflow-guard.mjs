#!/usr/bin/env node
// PreToolUse hook (Edit|Write|MultiEdit|NotebookEdit|Bash) for the dev-workflow skill. On by default: WORKFLOW_GUARD_ENABLED=false turns it off.
// A value of WORKFLOW_GUARD_ENABLED that is not true or false denies every guarded tool with the fix: a typo never turns it off silently.
// While a dev-workflow run is open on the current branch (skills/dev-workflow, ~/.cache/dev-workflow), it:
//   - denies product-code changes (any file in the repo outside docs/) until the design is locked (step tdd or later),
//   - denies a merge (`gh pr merge`, `glab mr merge`, or the same through `gh api` / `glab api`) until verify and retro are done (step done).
// At the step done it denies a merge until `workflow.mjs merge-check` passed for the commit that HEAD names (ADR 0044; WORKFLOW_EARLY_MERGE_ENABLED=false:
// it opens at the step done, as before). A closed run and a run that an older version opened need no merge-check.
// With no open run on the branch it blocks nothing (A19). Like dod-guard it catches agent mistakes, not a determined attacker:
// pattern matching on the command text, no shell evaluation. Otherwise fail open: it always exits 0 and denies only through the JSON decision.
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL = join(HERE, '..', 'skills', 'dev-workflow');
// A hook copied without its skill must not crash on import: verdict() then allows everything.
let mods = null;
try {
  const shared = join(HERE, '..', 'skills', 'gather-facts');
  mods = { ...(await import(join(shared, 'paths.mjs'))), ...(await import(join(shared, 'shell.mjs'))), ...(await import(join(SKILL, 'flags.mjs'))), ...(await import(join(SKILL, 'io.mjs'))), ...(await import(join(SKILL, 'steps.mjs'))) };
} catch { mods = null; }
const WORKFLOW_MJS = join(SKILL, 'workflow.mjs');

const FILE_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const MERGES = { gh: ['pr', ['merge']], glab: ['mr', ['merge', 'accept']] };
const VALUE_FLAGS = new Set(['-R', '--repo', '--hostname']);
const API_VALUE_FLAGS = new Set(['-X', '--method', '-H', '--header', '-f', '--raw-field', '-F', '--field', '-q', '--jq', '-t', '--template', '-p', '--preview', '--input', '--cache', '--hostname']);
const MERGE_PATH = { gh: /(^|\/)pulls\/[^/]+\/(.*\/)?(merge|auto_merge)$/, glab: /(^|\/)merge_requests\/[^/]+\/merge$/ };
const MERGE_MUTATION = /\b(mergePullRequest|enablePullRequestAutoMerge|enqueuePullRequest|mergeRequestAccept)\b/;
const MERGE_FILE = 'merge.json';
// the shared shell reader (ADR 0041 A12); verify-guard takes these 2 from here
export const stripHeredocs = command => mods.stripHeredocs(command);
export const writeTargets = command => mods.writeTargets(command);

const positionals = args => { const out = []; for (let i = 0; i < args.length; i++) { if (VALUE_FLAGS.has(args[i])) { i++; continue; } if (!args[i].startsWith('-')) out.push(args[i]); } return out; };

/** The text of each file that the command names and that is there now: a body can come from `--input FILE`, `-F query=@FILE`, `< FILE` or `cat FILE |`. */
const namedFiles = (command, dirs) => [...new Set(command.split(/[\s'"`=@<>()|;&]+/).filter(Boolean).flatMap(w => dirs.map(d => resolve(d, w))))]
  .map(f => { try { return statSync(f).isFile() ? readFileSync(f, 'utf8') : ''; } catch { return ''; } });

/** Does `gh api` or `glab api` with these arguments merge: a PUT of the merge path, or a GraphQL merge? A GET of that path only asks.
 * A GraphQL text can come from a variable, a heredoc or a file, so the whole command and the files it names are searched; a file that is not there yet is not seen. */
function apiMerges(prog, args, command, dirs) {
  let method = '', path = null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i], own = /^(?:-i?X=?|--method=)(.*)$/.exec(a); // -i takes no value, so it can stand before X
    if (own) method = own[1] || (args[++i] ?? '');
    else if (API_VALUE_FLAGS.has(a)) { i++; if (a === '--method') method = args[i] ?? ''; }
    else if (!a.startsWith('-')) path ??= a;
  }
  if (/(^|\/)graphql$/.test(path ?? '')) return MERGE_MUTATION.test(command) || namedFiles(command, dirs).some(text => MERGE_MUTATION.test(text));
  return method.toUpperCase() === 'PUT' && MERGE_PATH[prog].test((path ?? '').replace(/[?#].*$/, '').replace(/\/$/, ''));
}

/** 'gh pr merge', 'glab mr merge', 'gh api merge' or 'glab api merge' when the command line runs one, else null. */
export function mergeCommand(command, cwd = process.cwd()) {
  for (const { words: t, dir } of mods.commands(command)) {
    const prog = basename(t[0] ?? '');
    const want = MERGES[prog];
    if (!want) continue;
    const pos = positionals(t.slice(1));
    if (pos[0] === 'api' && apiMerges(prog, t.slice(t.indexOf('api') + 1), command, [cwd, resolve(cwd, dir ?? '')])) return `${prog} api merge`;
    if (pos[0] === want[0] && want[1].includes(pos[1])) return `${prog} ${want[0]} ${pos[1]}`;
  }
  return null;
}

/** The pull request of a url: two spellings of one url are one pull request; null when it is not known. */
const pullOf = url => /^https?:\/\/(.+?)\/(?:pull|-\/merge_requests)\/(\d+)/.exec(url ?? '')?.slice(1).join('#').toLowerCase() ?? null;

/** At the step done: the reason that a merge waits for merge-check, or null. Reads the early merge flag only here, so a bad value of it stops no other command. */
function waitsForCheck(root, merge, env) {
  const { FLAG, approvedPlan, doneRuns, enabled } = mods, runs = doneRuns(env, root);
  if (!runs.length || !enabled(env, FLAG.earlyMerge, true)) return null;
  let head = null;
  try { head = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { /* no commit: nothing passed */ }
  /** The user did not change their mind after merge-check: the choice of the plan is still the same, or, after a later yes, the plan was not taken back since. */
  const stands = (m, { plan, takenBack }) => (['A', 'B'].includes(m.choice) ? plan?.merge === m.choice : !(Date.parse(takenBack) > Date.parse(m.at)));
  const passed = ({ run, state }) => { try { const m = JSON.parse(readFileSync(join(run, MERGE_FILE), 'utf8')); return m.ok === true && m.commit === head && stands(m, approvedPlan(state, run)); } catch { return false; } };
  const ok = head ? runs.filter(passed) : [];
  // a run of an earlier pull request of this branch has nothing to say here; two runs of one pull request must both pass
  const other = r => ok.length > 0 && pullOf(r.state.pr) !== null && ok.every(o => ![null, pullOf(r.state.pr)].includes(pullOf(o.state.pr)));
  const waits = runs.filter(r => !ok.includes(r) && !other(r));
  if (!waits.length) return null;
  const { slug } = waits[0].state;
  return `dev-workflow run ${slug} is done, but ${merge} waits for merge-check on this commit: node "${WORKFLOW_MJS}" merge-check --slug ${slug}. When it gives reasons, ask the user with them (${FLAG.earlyMerge}=false turns this check off)`;
}

/** A deny reason, or null. input: the PreToolUse payload. Throws FlagError on a bad flag value. */
export function verdict(input, env = process.env) {
  if (!mods) return null;
  const { FLAG, STEPS, brokenRuns, enabled, isInside, openRuns, realPathLoose, repoRoot } = mods;
  const UNLOCKED_FROM = STEPS.indexOf('tdd');
  // only the guard's own flag: a bad value of another dev-workflow flag is the CLI's to report, not a reason to deny every tool
  if (!enabled(env, FLAG.guard, true)) return null;
  const { tool_name: tool, tool_input: ti, cwd } = input ?? {};
  const isFile = FILE_TOOLS.has(tool);
  if (!isFile && tool !== 'Bash') return null;
  const root = repoRoot(cwd ?? process.cwd());
  if (!root) return null;
  const command = isFile ? '' : String(ti?.command ?? ''), merge = isFile ? null : mergeCommand(command, cwd);
  const broken = merge ? brokenRuns(env, root) : [];
  if (broken.length && enabled(env, FLAG.earlyMerge, true)) return `${merge} waits: the state of a dev-workflow run cannot be read (${broken.join(', ')}), so nothing says if this merge may run. Ask the user; after their yes, move that folder away`;
  const runs = openRuns(env, root);
  if (!runs.length) return merge && waitsForCheck(root, merge, env);
  const locked = runs.every(r => STEPS.indexOf(r.state.step) >= UNLOCKED_FROM);
  const first = runs.find(r => STEPS.indexOf(r.state.step) < UNLOCKED_FROM) ?? runs[0];
  const where = `dev-workflow run ${first.state.slug} is at step ${first.state.step} (${FLAG.guard}=false turns this guard off)`;
  const docs = join(root, 'docs');
  const product = p => { const abs = realPathLoose(isAbsolute(p) ? p : join(cwd ?? root, p)); return isInside(abs, root) && !isInside(abs, docs) && !isInside(abs, join(root, '.git')); };
  const notLocked = p => `${where}: the design is not locked, so ${p} (product code) stays untouched. Finish the concept board and the ADR, then: node "${WORKFLOW_MJS}" next`;

  if (isFile) {
    const p = ti?.file_path ?? ti?.notebook_path;
    return !locked && typeof p === 'string' && product(p) ? notLocked(p) : null;
  }
  if (merge) return `${where}: ${merge} waits for verify and retro (status: node "${WORKFLOW_MJS}" status). To stop the workflow instead: node "${WORKFLOW_MJS}" close`;
  if (!locked) for (const p of writeTargets(command)) if (product(p)) return notLocked(p);
  return null;
}

async function main() {
  try {
    let reason;
    try { reason = verdict(JSON.parse(readFileSync(0, 'utf8'))); } catch (e) {
      if (!(mods && e instanceof mods.FlagError)) throw e;
      reason = `dev-workflow guard: ${e.message}. Fix the flag where it is set (shell or settings.json env) and start again`;
    }
    if (reason) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }));
  } catch { /* fail open: no output */ }
  process.exit(0);
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) await main();
