#!/usr/bin/env node
// PreToolUse hook (Edit|Write|MultiEdit|NotebookEdit|Bash) for the dev-workflow skill. On by default: WORKFLOW_GUARD_ENABLED=false turns it off.
// A value of WORKFLOW_GUARD_ENABLED that is not true or false denies every guarded tool with the fix: a typo never turns it off silently.
// While a dev-workflow run is open on the current branch (skills/dev-workflow, ~/.cache/dev-workflow), it:
//   - denies product-code changes (any file in the repo outside docs/) until the design is locked (step tdd or later),
//   - denies `gh pr merge` / `glab mr merge` until verify and retro are done (step done).
// With no open run on the branch it blocks nothing (A19). Like dod-guard it catches agent mistakes, not a determined attacker:
// pattern matching on the command text, no shell evaluation. Otherwise fail open: it always exits 0 and denies only through the JSON decision.
import { readFileSync, realpathSync } from 'node:fs';
import { basename, dirname, isAbsolute, join } from 'node:path';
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
const MERGES = { gh: ['pr', 'merge'], glab: ['mr', 'merge'] };
const VALUE_FLAGS = new Set(['-R', '--repo', '--hostname']);
// the shared shell reader (ADR 0041 A12); verify-guard takes these 2 from here
export const { stripHeredocs, writeTargets } = mods ?? {};

const positionals = args => { const out = []; for (let i = 0; i < args.length; i++) { if (VALUE_FLAGS.has(args[i])) { i++; continue; } if (!args[i].startsWith('-')) out.push(args[i]); } return out; };

/** 'gh pr merge' or 'glab mr merge' when the command line runs one, else null. */
export function mergeCommand(command, depth = 0) {
  const { SHELLS, segments, stripPrefix, tokenize } = mods;
  for (const seg of segments(stripHeredocs(command))) {
    const t = stripPrefix(tokenize(seg));
    const prog = basename(t[0] ?? '');
    const c = t.indexOf('-c');
    if (SHELLS.has(prog) && c > 0 && t[c + 1] && depth < 2) { const inner = mergeCommand(t[c + 1], depth + 1); if (inner) return inner; continue; }
    const want = MERGES[prog];
    if (!want) continue;
    const pos = positionals(t.slice(1));
    if (pos[0] === want[0] && pos[1] === want[1]) return `${prog} ${want.join(' ')}`;
  }
  return null;
}

/** A deny reason, or null. input: the PreToolUse payload. Throws FlagError on a bad flag value. */
export function verdict(input, env = process.env) {
  if (!mods) return null;
  const { FLAG, STEPS, enabled, isInside, openRuns, realPathLoose, repoRoot } = mods;
  const UNLOCKED_FROM = STEPS.indexOf('tdd');
  // only the guard's own flag: a bad value of another dev-workflow flag is the CLI's to report, not a reason to deny every tool
  if (!enabled(env, FLAG.guard, true)) return null;
  const { tool_name: tool, tool_input: ti, cwd } = input ?? {};
  const isFile = FILE_TOOLS.has(tool);
  if (!isFile && tool !== 'Bash') return null;
  const root = repoRoot(cwd ?? process.cwd());
  if (!root) return null;
  const runs = openRuns(env, root);
  if (!runs.length) return null;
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
  const command = String(ti?.command ?? '');
  const merge = mergeCommand(command);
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
