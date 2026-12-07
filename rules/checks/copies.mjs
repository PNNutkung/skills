#!/usr/bin/env node
// Byte copies of a skill module kept in another skill, so each skill installs alone (ADR 0024 A2). CI fails when a copy differs from its source.
// Usage: node rules/checks/copies.mjs [--root <repo>]   exit 0: all the same; exit 1: a copy differs or a file is missing (the fix is printed).
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** [source, copy] pairs, paths from the repo root. */
export const COPIES = [
  ['skills/paired-agent-tdd/tags.mjs', 'skills/verify/tags.mjs'],
  ['skills/paired-agent-tdd/testlines.mjs', 'skills/verify/testlines.mjs'],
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

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const at = process.argv.indexOf('--root');
  const root = at > 0 ? process.argv[at + 1] : join(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const r = checkCopies(root);
  for (const d of r.diffs) console.error(`${d.copy} differs from ${d.source}: cp ${d.source} ${d.copy}`);
  process.exit(r.ok ? 0 : 1);
}
