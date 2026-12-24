#!/usr/bin/env node
// PreToolUse hook (Edit|Write|MultiEdit|NotebookEdit|Bash) of the gather-facts skill (ADR 0041). On by default: FACTS_GUARD_ENABLED=false turns it off.
// It denies a change of product code on a branch whose facts are not there, and always on the default branch. Free: docs/, Markdown in the root, tests,
// files that git ignores, and files outside the repo of the session. A branch that had product commits before its first facts gets one warning, no denial.
// It reads the text of a command, no shell evaluation: a path with a variable, or a write inside a script, passes.
// Fail open: it always exits 0 and denies only through the JSON decision.
import { mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'gather-facts');
/** The modules of the skill, or null: a hook copied without its skill must not crash on import, judge() then allows everything. */
export async function loadMods(skill = SKILL) {
  try { return Object.assign({}, ...await Promise.all(['flags.mjs', 'paths.mjs', 'shell.mjs', 'store.mjs', '../wiki/repo.mjs'].map(f => import(join(skill, f))))); } catch { return null; }
}
const mods = await loadMods();
const FACTS = `node "${join(SKILL, 'facts.mjs')}"`;

const FILE_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const TEST_RE = /(^|\/)(?:tests?|__tests__|spec|e2e)\/|(?:^|\/)test_[^/]*\.py$|[._](?:test|spec)\.[^./]+$/;
/** A file that needs no facts, from the repo root. */
export const isFree = file => /^docs\/|^[^/]+\.(?:md|markdown)$/i.test(file) || TEST_RE.test(file);

const isFolder = p => { try { return statSync(p).isDirectory(); } catch { return p.endsWith('/'); } };
/** The files that the tool writes, as real paths; in a command, a path with a variable is not known, so it is left out. */
function targetsOf({ tool_name: tool, tool_input: ti, cwd }) {
  const { realPathLoose, writes } = mods;
  const at = p => resolve(cwd, p.replace(/^~(?=\/|$)/, homedir()));
  if (FILE_TOOLS.has(tool)) return [ti.file_path ?? ti.notebook_path].filter(Boolean).map(p => realPathLoose(at(p)));
  const known = p => !p.includes('$');
  if (tool !== 'Bash') return [];
  return writes(ti.command).filter(w => known(w.path))
    .flatMap(({ path, from }) => (isFolder(at(path)) ? from.filter(known).map(f => join(path, basename(f))) : [path]))
    .map(p => realPathLoose(at(p)));
}

/** The files of a repo that git ignores: Set of names from its root. */
function ignored(root, names) {
  try { return new Set(mods.git(root, ['check-ignore', '-z', '--stdin'], names.join('\0')).split('\0')); } catch { return new Set(); } // exit 1: none of them
}

/** The repo of a file when the session works there (its folder, or its project folder), else null: a copy or a worktree elsewhere is free. */
function repoOf(file, cwd, env) {
  const { isInside, realPathLoose, repoRoot } = mods;
  const root = repoRoot(isFolder(file) ? file : dirname(file));
  const homes = [cwd, env.CLAUDE_PROJECT_DIR].filter(Boolean).map(d => repoRoot(d) ?? realPathLoose(d));
  return root && !isInside(file, join(root, '.git')) && homes.some(h => isInside(root, h)) ? root : null;
}

/** true once for each branch. */
function firstTime(root, branch, env) {
  const dir = mods.branchDir(root, branch, env);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  try { writeFileSync(join(dir, 'warned'), '', { flag: 'wx' }); return true; } catch { return false; }
}

const MISSING = {
  none: () => 'has no facts yet',
  incomplete: s => `has facts, but this part is missing: ${s.missing.join(', ')}`,
  stale: s => `has old facts: the default branch changed ${[...new Set(s.stale.map(x => x.file))].join(', ')}`,
};
const NEXT = {
  none: () => `Use the gather-facts skill first: ${FACTS} template --part common, then save`,
  incomplete: s => `Gather it first: ${FACTS} template --part ${s.missing[0]}, then save`,
  stale: s => `Read these files again. When the facts are still right: ${FACTS} recheck --part ${s.stale[0].part} --rev ${s.revs[s.stale[0].part]}, else save the part again`,
};

/** What one product file needs: null (allowed), { deny } or { warn }. */
function judgeRepo(root, name, command, env) {
  const { FLAG, currentBranch, mainBranch, newBranch, state } = mods;
  const branch = currentBranch(root), main = mainBranch(root), off = `${FLAG.guard}=false turns this guard off.`;
  if (!branch || !main) return null;
  if (branch === main) {
    const both = command && newBranch(command) ? ' This line makes a branch and writes at once: run the branch command alone first.' : '';
    return { deny: `${name} is product code, and ${branch} is the default branch. Make a new branch first (git switch -c <name>), then gather the facts.${both} ${off}` };
  }
  const s = state(root, branch, env);
  if (s.state === 'ok' || s.state === 'skipped') return null;
  if (s.state === 'none' && mods.ownFiles(root).some(f => !isFree(f))) {
    return firstTime(root, branch, env) ? { warn: `the branch ${branch} has product commits and no facts, so it goes on without them. Before new work here, use the gather-facts skill. This is the only warning. ${off}` } : null;
  }
  return { deny: `${name} is product code, and the branch ${branch} ${MISSING[s.state](s)}. ${NEXT[s.state](s)}. Only the user can skip this. ${off}` };
}

/** input: the PreToolUse payload. -> null (allow), { deny } or { warn }. */
export function judge(input, env = process.env, loaded = mods) {
  if (!loaded) return null;
  const cwd = input.cwd ?? process.cwd(), repos = new Map();
  for (const file of new Set(targetsOf({ ...input, cwd }))) {
    const root = repoOf(file, cwd, env), name = root && (file.slice(root.length + 1) || '.');
    if (root && !isFree(name) && !(isFolder(file) && isFree(`${name}/`))) repos.set(root, [...(repos.get(root) ?? []), name]);
  }
  let warn = null;
  for (const [root, names] of repos) {
    const skip = ignored(root, names), name = names.find(n => !skip.has(n)); // the answer is the same for each product file of a repo
    if (!name) continue;
    try { if (!mods.guardEnabled(env)) return null; } catch (e) { return { deny: `${e.message} (shell or settings.json env)` }; }
    const found = judgeRepo(root, name, input.tool_name === 'Bash' ? input.tool_input.command : null, env);
    if (found?.deny) return found;
    warn ??= found;
  }
  return warn;
}

/** raw: the PreToolUse payload as text. -> '' (allow) or one JSON line. */
export function respond(raw, env = process.env) {
  let found = null;
  try { found = judge(JSON.parse(raw), env); } catch { /* fail open: a bug here never stops the work */ }
  if (!found) return '';
  const text = `facts-guard: ${found.deny ?? found.warn}`;
  const decision = found.deny ? { permissionDecision: 'deny', permissionDecisionReason: text } : { additionalContext: text };
  return `${JSON.stringify({ ...(found.warn ? { systemMessage: text } : {}), hookSpecificOutput: { hookEventName: 'PreToolUse', ...decision } })}\n`;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) process.stdout.write(respond(readFileSync(0, 'utf8')));
