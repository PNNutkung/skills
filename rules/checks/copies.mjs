#!/usr/bin/env node
// Byte copies of a skill module kept in another skill, so each skill installs alone (ADR 0024 A2). CI fails when a copy differs from its source.
// Usage: node rules/checks/copies.mjs [--root <repo>]   prints one JSON line; exit 0: all the same; exit 1: a copy differs or a file is missing (the fix goes to stderr); exit 2: a bad argument.
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** [source, copy] pairs, paths from the repo root. */
export const COPIES = [
  ['skills/paired-agent-tdd/tags.mjs', 'skills/verify/tags.mjs'],
  ['skills/paired-agent-tdd/testlines.mjs', 'skills/verify/testlines.mjs'],
  ['skills/review-page/words.mjs', 'skills/ticket-writer/words.mjs'],
  ['skills/wiki/default-branch.mjs', 'skills/verify/default-branch.mjs'],
  ['skills/wiki/default-branch.mjs', 'skills/definition-of-done/default-branch.mjs'],
];

const bytes = f => { try { return readFileSync(f); } catch { return null; } };

/** -> { ok, diffs: [{ source, copy }] }; a missing source or copy is a diff. */
export function checkCopies(root) {
  const diffs = COPIES.filter(([s, c]) => {
    const a = bytes(join(root, s)), b = bytes(join(root, c));
    return !a || !b || !a.equals(b);
  }).map(([source, copy]) => ({ source, copy }));
  return { ok: diffs.length === 0, diffs };
}

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** -> { code, out, errors[] } for the CLI arguments (after the script path). */
export function main(argv) {
  let root = REPO;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--root' && argv[i + 1] !== undefined) root = resolve(argv[++i]);
    else return { code: 2, out: { ok: false, error: `usage: copies.mjs [--root <repo>] (bad argument ${argv[i]})` }, errors: [] };
  }
  const r = checkCopies(root);
  return { code: r.ok ? 0 : 1, out: r, errors: r.diffs.map(d => `${d.copy} differs from ${d.source}: cp ${d.source} ${d.copy}`) };
}

function startedAsScript() {
  try { return !!process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; }
}
if (startedAsScript()) {
  const { code, out, errors } = main(process.argv.slice(2));
  for (const e of errors) process.stderr.write(`${e}\n`);
  process.stdout.write(`${JSON.stringify(out)}\n`);
  process.exitCode = code;
}
