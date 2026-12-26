#!/usr/bin/env node
// PreToolUse(Bash) hook (ADR 0038 A15, A23): in a repo with a wiki, denies `git push`, `gh pr create` and `glab mr create` while the branch has product code
// that is newer than its work note (docs/wiki/log/), so the next agent can continue from the note, or while the branch made a wiki page old or broke
// one (the errors of `wiki.mjs check` in the commit, before CI finds them). On by default: WIKI_PUSH_GUARD_ENABLED=false turns it
// off; another value denies these commands with the fix. A push with only docs needs no note.
// It allows a push of the default branch, of tags, and a delete of a branch.
// Not in scope: a push inside a script, another tool than Claude Code. Fail open: it always exits 0 and denies only through the JSON decision.
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FLAG, enabled } from '../skills/wiki/flags.mjs';
import { readLine } from '../skills/wiki/pushes.mjs';
import { branchErrors } from '../skills/wiki/pagecheck.mjs';
import { hasRef, pushProblem, wikiOfLine } from '../skills/wiki/repo.mjs';
import { unwrap } from './wait-guard.mjs';
import { parse } from './zt-guard.mjs';

const WIKI = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'wiki', 'wiki.mjs');
const OFF = `${FLAG.push}=false turns this check off.`;
const REASONS = {
  missing: 'this branch has code and no work note. Write the note in a file (Goal; Done; Tried, and it failed; Left, and the next step; Skills to use), run',
  old: 'the code of this branch is newer than its work note. Write what changed, run',
  uncommitted: 'the work note is not in a commit, so the push would leave it behind.',
};
const denial = why => (why === 'uncommitted' ? `${REASONS[why]} Commit docs/wiki/, then push again.` : `${REASONS[why]} node ${WIKI} note --body <file>, commit docs/wiki/, then push again.`);
const SHOWN = 5;
const pageDenial = errors => `the commit holds ${errors.length} wiki ${errors.length === 1 ? 'error' : 'errors'} that CI would find: ${errors.slice(0, SHOWN).map(e => `${e.file}:${e.line}: ${e.message}`).join('; ')}${errors.length > SHOWN ? '; ...' : ''}. The tool is ${WIKI}. Then commit docs/wiki/ and push again.`;

/** The reason to deny the command, or null. dir: the folder of the session. */
export function judge(command, dir, env) {
  const roots = new Map(); // each folder is read once: a long line names the same ones again
  const wikiOf = d => { if (!roots.has(d)) roots.set(d, wikiOfLine(d, dir)); return roots.get(d); };
  const same = (a, b) => wikiOf(a) === wikiOf(b);
  const isRef = (d, name) => { const root = wikiOf(d); return root !== null && (hasRef(root, name) || hasRef(root, `origin/${name}`)); };
  const line = readLine(command, { parse, unwrap, same, isRef });
  const targets = line.targets.map(t => ({ ...t, root: wikiOf(t.dir) })).filter(t => t.root);
  if (!targets.length) return null;
  try { if (!enabled(env, FLAG.push, true)) return null; } catch (e) { return `${e.message} (shell or settings.json env)`; }
  if (targets.some(t => t.moved)) return `this line changes the branch or adds a commit before it pushes, so the work note cannot be checked yet. Run that part first, then the push alone. ${OFF}`;
  for (const t of new Map(targets.map(x => [`${x.root}\n${x.rev}`, x])).values()) {
    const problem = pushProblem(t.root, t.rev, branchErrors);
    if (problem) return `${problem.name}: ${problem.errors ? pageDenial(problem.errors) : denial(problem.why)} ${OFF}`;
  }
  return null;
}

/** raw: the PreToolUse payload as text. -> '' (allow) or one JSON deny line. */
export function respond(raw, env = process.env) {
  let reason = null;
  try {
    const input = JSON.parse(raw);
    if (input.tool_name === 'Bash') reason = judge(input.tool_input.command, input.cwd, env);
  } catch { /* fail open: a bug here never stops the work */ }
  return reason ? `${JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `wiki-push-guard: ${reason}` } })}\n` : '';
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) process.stdout.write(respond(readFileSync(0, 'utf8')));
