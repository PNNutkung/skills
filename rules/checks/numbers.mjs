#!/usr/bin/env node
// Two ADRs with one number, or a change of files that users get with no new plugin version (ADR 0051). CI runs it on each pull request.
// Usage: node rules/checks/numbers.mjs [--root <repo>] [--base <ref>]   base: the default branch, origin/main when not given.
// Prints one JSON line { ok, errors }; exit 0: fine; exit 1: a clash, with the fix on stderr; exit 2: a bad argument, or a base that is not there.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { git, listAdrs, nul, readAt } from '../../skills/definition-of-done/adrio.mjs';
import { versionIn } from '../../skills/definition-of-done/claims.mjs';
import { MANIFEST, judge } from '../../skills/definition-of-done/numbers.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** -> { code, errors } for the CLI arguments (after the script path). */
function main(argv) {
  let opts;
  try { opts = parseArgs({ args: argv, options: { root: { type: 'string', default: REPO }, base: { type: 'string', default: 'origin/main' } } }).values; } catch (e) {
    return { code: 2, errors: [`usage: numbers.mjs [--root <repo>] [--base <ref>] (${e.message})`] };
  }
  const root = resolve(opts.root), { base } = opts;
  let changed;
  try {
    const fork = git(root, ['merge-base', '--end-of-options', base, 'HEAD']).trim();
    changed = nul(git(root, ['diff', '--name-only', '--no-renames', '-z', fork, 'HEAD']));
  } catch { return { code: 2, errors: [`the base ${base} cannot be compared with HEAD: run git fetch origin, or name another one with --base`] }; }
  let now = null;
  try { now = versionIn(readFileSync(join(root, MANIFEST), 'utf8')) ?? '(none)'; } catch { /* not a plugin */ }
  const errors = judge({ names: listAdrs(root).map(a => a.file), changed, base: versionIn(readAt(root, base, MANIFEST)), now });
  return { code: errors.length ? 1 : 0, errors };
}

const { code, errors } = main(process.argv.slice(2));
for (const e of errors) process.stderr.write(`${e.replace(/[\r\n]+/g, ' ')}\n`); // a file name can hold a line break, and CI reads a line that starts with ::
process.stdout.write(`${JSON.stringify({ ok: code === 0, errors })}\n`);
process.exitCode = code;
