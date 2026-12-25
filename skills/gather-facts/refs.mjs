// Checks a reference of a facts file against the files on disk (ADR 0041 A5): the file is in the repo, the line is there, and the line holds the quote.
import { readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, join, posix, sep } from 'node:path';
import { AT_RE } from './format.mjs';

const QUOTE_MIN = 8;

/** The file of `at`, from the repo root. */
export const fileOf = at => posix.normalize(AT_RE.exec(at)[1]);

/** What is wrong with one reference, or null. root: the real path of the repo. */
export function refProblem(root, { at, quote }) {
  const file = fileOf(at), line = Number(AT_RE.exec(at)[2]);
  if (isAbsolute(file) || file.startsWith('..')) return `${at}: use a path from the root of the repo`;
  if (/^\.git(?:\/|$)/.test(file)) return `${at}: a file of git is not a source`;
  let text;
  try {
    const real = realpathSync(join(root, file));
    if (!real.startsWith(root + sep)) return `${at}: this file is outside the repo`;
    text = readFileSync(real, 'utf8');
  } catch { return `${at}: there is no file ${file}`; }
  const lines = text.split(/\r?\n/), want = quote.trim();
  if (text.endsWith('\n')) lines.pop();
  if (line > lines.length) return `${at}: ${file} has only ${lines.length} lines`;
  const there = lines[line - 1].trim();
  if (there.includes(want)) return want.length >= QUOTE_MIN || want === there ? null : `${at}: the quote is too short to prove that you read the line: quote ${QUOTE_MIN} characters or more, or the whole line`;
  const found = lines.findIndex(l => l.includes(want));
  return `${at}: the line does not hold the quote${found < 0 ? '' : ` (line ${found + 1} does)`}`;
}

/** [{ field, at, quote }] -> [error] */
export const refProblems = (root, refs) => refs.map(r => [r.field, refProblem(root, r)]).filter(([, p]) => p).map(([field, p]) => `${field}: ${p}`);
