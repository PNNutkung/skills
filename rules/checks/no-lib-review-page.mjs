#!/usr/bin/env node
// The page renderer moved from the repo-root lib folder into skills/review-page (ADR 0031): the skills CLI copies only skill
// folders, so a path to the old folder never resolves on an npx install. CI fails when a tracked file still names it.
// Usage: node rules/checks/no-lib-review-page.mjs [--root <repo>]   prints one JSON line { ok, hits: [{ file, line }] };
// exit 0: none; exit 1: a hit (each file:line and the fix go to stderr); exit 2: a bad argument.
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OLD = ['lib', 'review-page'].join('/'); // built, so this file does not name the old path itself
// The old path as a whole path part: not "xlib/...", not ".../review-pages" or ".../review-page-x".
const PATTERN = new RegExp(`(^|[^\\w-])${OLD}(?![\\w-])`);
// Records of past decisions, runs and test names: never rewritten.
const SKIP_DIRS = ['docs/adr/', 'docs/verify/'];
const SKIP_FILES = new Set(['rules/checks/test-merges.json']); // old test ids map to new ones; an old id keeps its old path
// Named exceptions, each with its reason.
const ALLOW = new Map([
  // the Tailwind input: page.css carries its sha256 into every page, so editing this comment changes every page's bytes (ADR 0031 Same)
  ['skills/review-page/page.tw.css', 2],
]);

/** -> [{ file, line }] for every tracked file under root that names the old path, sorted by file then line. */
export function findLibRefs(root) {
  const files = execFileSync('git', ['-C', root, 'ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  const hits = [];
  for (const file of files.sort()) {
    if (SKIP_FILES.has(file) || SKIP_DIRS.some(d => file.startsWith(d))) continue;
    let text;
    try { text = readFileSync(join(root, file), 'utf8'); } catch { continue; }
    text.split('\n').forEach((l, i) => {
      if (PATTERN.test(l) && ALLOW.get(file) !== i + 1) hits.push({ file, line: i + 1 });
    });
  }
  return hits;
}

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** -> { code, out, errors[] } for the CLI arguments (after the script path). */
export function main(argv) {
  let root = REPO;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--root' && argv[i + 1] !== undefined) root = resolve(argv[++i]);
    else return { code: 2, out: null, errors: [`usage: no-lib-review-page.mjs [--root <repo>] (bad argument ${argv[i]})`] };
  }
  const hits = findLibRefs(root);
  return { code: hits.length ? 1 : 0, out: { ok: !hits.length, hits }, errors: hits.map(h => `${h.file}:${h.line} names ${OLD}: point it to skills/review-page (ADR 0031)`) };
}

/** True when argv1 (node's process.argv[1]) is this file; false for a missing or other path. */
export function startedAsScript(argv1) {
  try { return realpathSync(argv1) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; }
}
if (startedAsScript(process.argv[1])) {
  const { code, out, errors } = main(process.argv.slice(2));
  for (const e of errors) process.stderr.write(`${e}\n`);
  if (out) process.stdout.write(`${JSON.stringify(out)}\n`);
  process.exitCode = code;
}
