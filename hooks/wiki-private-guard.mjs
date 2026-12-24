#!/usr/bin/env node
// PreToolUse(Bash) hook (ADR 0038 A11): in a repo with a wiki, denies `git commit` while a wiki file on disk holds private text (an email address, a key,
// a path of a home folder or of project files, a claude.ai link), and `git push` while a commit that is not on the remote yet holds it.
// It names the file, the line and the kind, never the value. On by default: WIKI_PRIVATE_GUARD_ENABLED=false turns it off; another value denies these
// commands with the fix. Fail open: it always exits 0 and denies only through the JSON decision.
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FLAG, enabled } from '../skills/wiki/flags.mjs';
import { findPrivate } from '../skills/wiki/private.mjs';
import { readLine } from '../skills/wiki/pushes.mjs';
import { findWiki, unpushedWiki, wikiFiles } from '../skills/wiki/repo.mjs';
import { unwrap } from './wait-guard.mjs';
import { parse } from './zt-guard.mjs';

const SHOWN = 10;
const found = (files, where = () => '') => files.flatMap(f => findPrivate(f.text).map(p => `${f.file}:${p.line} ${p.kind}${where(f)}`));

/** The reason to deny the command, or null. dir: the folder of the session. */
export function judge(command, dir, env) {
  const line = readLine(command, { parse, unwrap });
  const wikiOf = d => findWiki(d ?? '.', dir);
  const commits = [...new Set(line.commits.map(wikiOf))].filter(Boolean), pushes = line.targets.filter(t => t.kind === 'push').map(t => ({ rev: t.rev, root: wikiOf(t.dir) })).filter(t => t.root);
  if (!commits.length && !pushes.length) return null;
  try { if (!enabled(env, FLAG.private, true)) return null; } catch (e) { return `${e.message} (shell or settings.json env)`; }
  const onDisk = commits.flatMap(root => found(wikiFiles(root)));
  const inCommits = pushes.flatMap(t => found(unpushedWiki(t.root, t.rev), f => ` in commit ${f.commit}`));
  const all = [...new Set([...onDisk, ...inCommits])];
  if (!all.length) return null;
  const more = all.length > SHOWN ? ` and ${all.length - SHOWN} more` : '';
  const fix = inCommits.length ? 'Remove the text, then rewrite the commits that are not pushed yet (git commit --amend or git rebase), so it is not in the history.' : 'Remove the text, then commit again.';
  return `private text in the wiki, which everyone who can read the repo can read: ${all.slice(0, SHOWN).join('; ')}${more}. ${fix} ${FLAG.private}=false turns this check off.`;
}

/** raw: the PreToolUse payload as text. -> '' (allow) or one JSON deny line. */
export function respond(raw, env = process.env) {
  let reason = null;
  try {
    const input = JSON.parse(raw);
    if (input.tool_name === 'Bash') reason = judge(input.tool_input.command, input.cwd, env);
  } catch { /* fail open: a bug here never stops the work */ }
  return reason ? `${JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `wiki-private-guard: ${reason}` } })}\n` : '';
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) process.stdout.write(respond(readFileSync(0, 'utf8')));
