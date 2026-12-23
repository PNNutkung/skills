#!/usr/bin/env node
// One pull request never changes a skill or rule together with the exam that judges it (ADR 0035, LockCi).
// Usage: node lock.mjs --expect <n> < changed-paths   (one path per line; a rename gives both paths)
// --expect is the number of changed files GitHub reports; fewer lines mean a cut list, which is never a pass.
// Exit 0 ok, 1 both sides changed, 2 usage error or cut list. Runs from main in CI, so a pull request cannot change its own judge.
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSettings } from './settings.mjs';

const toRegExp = glob => new RegExp(`^${glob.split(/(\*\*|\*)/).map(part => {
  if (part === '**') return '.*';
  if (part === '*') return '[^/]*';
  return part.replace(/[\\^$.|?+()[\]{}]/g, '\\$&');
}).join('')}$`, 's');

export const matches = (path, globs) => globs.some(glob => toRegExp(glob).test(path));

/** A file on both lists counts as locked: the exam side is the stricter one. */
export function verdict(files, { judged, locked }) {
  const sorted = [...new Set(files)].sort();
  const lockedFiles = sorted.filter(f => matches(f, locked));
  const judgedFiles = sorted.filter(f => matches(f, judged) && !lockedFiles.includes(f));
  return { ok: !(judgedFiles.length && lockedFiles.length), judged: judgedFiles, locked: lockedFiles };
}

/** -> { code, out?, err? } */
export function main(args, input, settings) {
  const [flag, value, ...rest] = args;
  if (flag !== '--expect' || !/^\d+$/.test(value ?? '') || rest.length) return { code: 2, err: 'usage: lock.mjs --expect <number of changed files> < paths' };
  const files = [...new Set(input.split(/\r?\n/).filter(Boolean))];
  if (files.length < Number(value)) return { code: 2, err: `got ${files.length} paths for ${value} changed files: the list is cut, so nothing is proven` };
  const v = verdict(files, settings);
  if (v.ok) return { code: 0, out: JSON.stringify(v) };
  return { code: 1, out: JSON.stringify(v), err: ['This pull request changes skills or rules and also the exam that judges them.', `  skills and rules: ${v.judged.join(', ')}`,
    `  exam: ${v.locked.join(', ')}`, 'Move the exam change into its own pull request.'].join('\n') };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const file = join(dirname(fileURLToPath(import.meta.url)), 'settings.json');
  const r = main(process.argv.slice(2), readFileSync(0, 'utf8'), parseSettings(readFileSync(file, 'utf8'), file));
  if (r.out) console.log(r.out);
  if (r.err) console.error(r.err);
  process.exitCode = r.code;
}
