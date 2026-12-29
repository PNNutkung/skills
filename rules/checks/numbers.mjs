#!/usr/bin/env node
// Two ADRs with one number, or a change of files that users get with no new plugin version (ADR 0050). CI runs it on each pull request.
// Usage: node rules/checks/numbers.mjs [--root <repo>] [--base <ref>]   base: the default branch, origin/main when not given.
// Prints one JSON line { ok, errors }; exit 0: fine; exit 1: a clash, with the fix on stderr; exit 2: a bad argument, or a base that is not there.
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listAdrs, readAt } from '../../skills/definition-of-done/adrio.mjs';
import { versionIn } from '../../skills/definition-of-done/claims.mjs';
import { MANIFEST, judge } from '../../skills/definition-of-done/numbers.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const git = (root, args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28 });

/** -> { code, errors } for the CLI arguments (after the script path). */
export function main(argv) {
  let root = REPO, base = 'origin/main';
  for (let i = 0; i < argv.length; i += 2) {
    if (argv[i] === '--root' && argv[i + 1]) root = resolve(argv[i + 1]);
    else if (argv[i] === '--base' && argv[i + 1]) base = argv[i + 1];
    else return { code: 2, errors: [`usage: numbers.mjs [--root <repo>] [--base <ref>] (bad argument ${argv[i]})`] };
  }
  let changed;
  try {
    const fork = git(root, ['merge-base', '--end-of-options', base, 'HEAD']).trim();
    changed = git(root, ['diff', '--name-only', '--no-renames', '-z', fork, 'HEAD']).split('\0').filter(Boolean);
  } catch { return { code: 2, errors: [`the base ${base} cannot be compared with HEAD: run git fetch origin, or name another one with --base`] }; }
  let now = null;
  try { now = versionIn(readFileSync(join(root, MANIFEST), 'utf8')); } catch { /* not a plugin */ }
  const errors = judge({ names: listAdrs(root).map(a => a.file), changed, base: versionIn(readAt(root, base, MANIFEST)), now });
  return { code: errors.length ? 1 : 0, errors };
}

function startedAsScript() {
  try { return !!process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; }
}
if (startedAsScript()) {
  const { code, errors } = main(process.argv.slice(2));
  for (const e of errors) process.stderr.write(`${e}\n`);
  process.stdout.write(`${JSON.stringify({ ok: code === 0, errors })}\n`);
  process.exitCode = code;
}
