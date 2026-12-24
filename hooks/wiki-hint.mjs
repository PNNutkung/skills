#!/usr/bin/env node
// SessionStart hook (ADR 0038 A5): in a repo with a wiki, adds at most 2 lines to the session: the path of the index, and the note of this branch.
// On by default; WIKI_SESSION_HINT_ENABLED=false turns it off. Another value exits 2 with the fix. With no wiki it prints nothing.
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FLAG, enabled } from '../skills/wiki/flags.mjs';
import { currentBranch, findNote, findWiki, forkPoint } from '../skills/wiki/repo.mjs';

const INDEX = 'docs/wiki/index.md';

/** -> { code, stdout?: object, stderr?: string } for one hook event. */
export function handle(input, env = process.env) {
  if (input?.hook_event_name !== 'SessionStart') return { code: 0 };
  const root = findWiki(input.cwd ?? process.cwd());
  if (!root) return { code: 0 };
  try { if (!enabled(env, FLAG.hint, true)) return { code: 0 }; } catch (e) { return { code: 2, stderr: `wiki-hint: ${e.message}` }; }
  if (!existsSync(join(root, INDEX))) return { code: 0 };
  const branch = currentBranch(root), note = branch && findNote(root, branch, forkPoint(root));
  const lines = [`This repo has a wiki that agents write: read ${INDEX} before you start, then the pages that cover your files.`];
  if (note) lines.push(`The last work on this branch is in ${note.file}: continue from "Left, and the next step".`);
  return { code: 0, stdout: { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: lines.join('\n') } } };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  let out;
  try { out = handle(JSON.parse(readFileSync(0, 'utf8'))); } catch (e) { out = { code: 0, stderr: `wiki-hint: ${e.message}` }; }
  if (out.stdout) process.stdout.write(`${JSON.stringify(out.stdout)}\n`);
  if (out.stderr) process.stderr.write(`${out.stderr}\n`);
  process.exitCode = out.code;
}
