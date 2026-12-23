// The kept result of the quick checks (retro of issue #55, P1): `next` runs them out of tdd and again out of review, 5 minutes each time on a large branch, also
// when nothing changed in between. A clean result is kept as RUN/quick-checks.json with a key of all that it depends on, and read back while the key is the same.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const QUICK_FILE = 'quick-checks.json';
const sha = data => createHash('sha256').update(data).digest('hex');
const git = (root, ...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).trim();

/** sha256 over the names and bytes of the given files and of the .mjs and .py files in the given folders: the checks themselves, so an updated skill checks again */
export function toolsSha(paths) {
  const files = paths.flatMap(p => (statSync(p).isDirectory() ? readdirSync(p, { recursive: true }).filter(f => /\.(mjs|py)$/.test(f)).sort().map(f => join(p, f)) : [p]));
  return sha(files.map(f => `${f}\n${sha(readFileSync(f))}`).join('\n'));
}

// variables that differ between two shells or sessions and say nothing about the tests
const VOLATILE = /^(_|PWD|OLDPWD|SHLVL|COLUMNS|LINES|TERM.*|SSH_.*|CLAUDE.*|.*SESSION.*)$/;
/** the environment the commands run in, without the volatile variables, as one hash: no value is written to disk */
export const envSha = env => sha(JSON.stringify(Object.entries(env).filter(([k]) => !VOLATILE.test(k)).sort(([a], [b]) => (a < b ? -1 : 1))));

/**
 * root: the repo; base: the default branch ref; tools: files and folders of the checks; inputs: the commands, limits and flags the checks take.
 * -> {key, head}, or null when a result cannot be tied to a commit: an uncommitted or untracked file, a file whose changes git is told to hide, no merge base, a tools path that is missing.
 */
export function quickKey({ root, base, tools, inputs }) {
  try {
    // the flags win over the user's git config, which can hide untracked files and submodule changes
    if (git(root, 'status', '--porcelain', '--untracked-files=all', '--ignore-submodules=none')) return null;
    // git status never lists a file marked assume-unchanged (a lowercase tag) or skip-worktree (S)
    if (/^([a-z]|S) /m.test(git(root, 'ls-files', '-v'))) return null;
    const head = git(root, 'rev-parse', 'HEAD'), since = git(root, 'merge-base', base, 'HEAD');
    return { head, key: sha(JSON.stringify([head, base, since, process.version, toolsSha(tools), inputs])) };
  } catch { return null; }
}

/** The kept result {key, at, head, notes, report}, or null. fileSha: the hash of the file as `next` wrote it (run state): a file an agent wrote is ignored. */
export function readQuick(run, fileSha, now) {
  if (!now || !fileSha) return null;
  let text;
  try { text = readFileSync(join(run, QUICK_FILE)); } catch { return null; }
  if (sha(text) !== fileSha) return null;
  const kept = JSON.parse(text);
  return kept.key === now.key ? kept : null;
}
