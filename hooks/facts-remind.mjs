#!/usr/bin/env node
// SessionStart and PostToolUse(Bash) hook of the gather-facts skill (ADR 0041 A2): tells the agent to gather the facts before it brainstorms, grills or designs.
// At session start on a branch with no passing facts, and after a command that makes a new branch. At most 2 lines. FACTS_GUARD_ENABLED=false turns it
// off; another value exits 2 with the fix. With no git repo, no known default branch or no branch it prints nothing.
import { readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'gather-facts');
/** The modules of the skill, or null when the hook was copied without it: handle() then says nothing. */
export async function loadMods(skill = SKILL) {
  try { return Object.assign({}, ...await Promise.all(['flags.mjs', 'shell.mjs', 'store.mjs'].map(f => import(join(skill, f))))); } catch { return null; }
}
const mods = await loadMods();
const STATUS = `node "${join(SKILL, 'facts.mjs')}" status`;

const DO = 'gather the facts with the gather-facts skill before you brainstorm, grill, design or change code';
const FOUND = { none: 'has no facts yet', incomplete: 'has facts with a missing part', stale: 'has facts that the default branch made old' };

/** The text for the branch that is checked out in dir, or null. want: only when this branch is checked out. */
function textFor(dir, env, want = null) {
  const root = mods.repoRoot(dir), branch = root && mods.currentBranch(root), main = branch && mods.mainBranch(root);
  if (!main || (want && !want.includes('$') && want !== branch)) return null;
  if (branch === main) return want ? null : `${branch} is the default branch: for new work make a new branch first, then ${DO}.`;
  const { state } = mods.state(root, branch, env);
  return FOUND[state] ? `The branch ${branch} ${FOUND[state]}: ${DO}.\nWhat is missing: ${STATUS}` : null;
}

/** -> { code, stdout?: object, stderr?: string } for one hook event. */
export function handle(input, env = process.env, loaded = mods) {
  const event = input?.hook_event_name;
  if (!loaded) return { code: 0 };
  const made = event === 'PostToolUse' && input.tool_name === 'Bash' ? mods.newBranch(input.tool_input.command) : null;
  if (event !== 'SessionStart' && !made) return { code: 0 };
  const text = textFor(made?.dir ? resolve(input.cwd, made.dir.replace(/^~(?=\/|$)/, homedir())) : input.cwd, env, made?.name);
  if (!text) return { code: 0 };
  try { if (!mods.guardEnabled(env)) return { code: 0 }; } catch (e) { return { code: 2, stderr: `facts-remind: ${e.message}` }; }
  return { code: 0, stdout: { hookSpecificOutput: { hookEventName: event, additionalContext: text } } };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  let out;
  try { out = handle(JSON.parse(readFileSync(0, 'utf8'))); } catch (e) { out = { code: 0, stderr: `facts-remind: ${e.message}` }; }
  if (out.stdout) process.stdout.write(`${JSON.stringify(out.stdout)}\n`);
  if (out.stderr) process.stderr.write(`${out.stderr}\n`);
  process.exitCode = out.code;
}
