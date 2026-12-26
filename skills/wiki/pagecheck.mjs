// The checks over all pages of the wiki (ADR 0038): `wiki.mjs check` runs them on the disk, wiki-push-guard on the commit that a push sends.
import { basename, dirname } from 'node:path';
import { buildIndex, globMatch, parsePage } from './format.mjs';
import { WIKI, kindOf, lintPage } from './lint.mjs';
import { changes, coverHash, coversOf, diskFiles, git, textsOf } from './repo.mjs';

export const INDEX = `${WIKI}/index.md`;

/** The paths that a link can name: the files that git sees, and their folders. So a link out of the repo or to an ignored file is dead, as in a fresh clone. */
function pathsOf(files) {
  const paths = new Set(files.map(f => f.path));
  for (const p of paths) paths.add(dirname(p));
  return paths;
}
/** (file, text) -> the findings of one page, for this list of files */
export function linter(files) {
  const paths = pathsOf(files);
  return (file, text) => lintPage({ file, text, exists: p => paths.has(p.replace(/\/$/, '')) });
}
const parsed = pages => pages.filter(p => kindOf(p.file)).map(p => ({ file: p.file, kind: kindOf(p.file), ...parsePage(p.text) }));
/** The text that the index must have. pages: [{ file, text }] */
export const indexText = pages => buildIndex(parsed(pages).map(p => ({ file: p.file.slice(WIKI.length + 1), data: p.data })));
/** The topic pages with a covered file that changed after the page was checked. */
export const oldTopics = (files, pages) => parsed(pages).filter(p => p.kind === 'topic' && coverHash(files, coversOf(p.data)).hash !== p.data.hash);

/** files: the files of the repo; pages: [{ file, text }] of the wiki; touched: the paths that the branch changed. -> { errors, warnings } of { file, line, kind, message } */
export function checkPages({ files, pages, touched }) {
  const errors = [], warnings = [], lint = linter(files);
  for (const p of pages) {
    const r = lint(p.file, p.text);
    errors.push(...r.errors);
    warnings.push(...r.warnings);
  }
  if (pages.find(p => p.file === INDEX)?.text.replaceAll('\r\n', '\n') !== indexText(pages)) errors.push({ file: INDEX, line: 1, kind: 'index', message: 'not up to date: run wiki.mjs index' });
  for (const p of oldTopics(files, pages)) {
    const mine = touched.filter(f => coversOf(p.data).some(g => globMatch(g, f)));
    const what = mine.length ? `this branch changed ${mine.slice(0, 5).join(', ')}` : 'a file that it covers changed';
    (mine.length ? errors : warnings).push({ file: p.file, line: 1, kind: 'old', message: `${what}: read the page again, then run wiki.mjs page (new text) or wiki.mjs confirm ${basename(p.file)} (still right)` });
  }
  return { errors, warnings };
}

const isText = f => f.mode.startsWith('100'); // not a link and not a repo in the repo
/** The errors in the wiki of a commit; none from a time before the wiki. Private text has a guard of its own. A link is not read here, so then nobody can say if the index is right. */
function errorsIn(root, files, touched) {
  const wiki = files.filter(f => f.path.startsWith(`${WIKI}/`));
  if (!wiki.some(f => f.path === INDEX)) return [];
  const plain = wiki.filter(isText), texts = textsOf(root, plain), skip = plain.length < wiki.length ? ['private', 'index'] : ['private'];
  return checkPages({ files, pages: plain.map(f => ({ file: f.path, text: texts.get(f.sha) })), touched }).errors.filter(e => !skip.includes(e.kind));
}
const starts = new WeakMap(); // list of files -> its errors: `git push --all` asks for the same start many times
const same = (a, b) => a.file === b.file && a.kind === b.kind && (a.kind === 'size' || a.message === b.message); // the size message has the number of bytes
/** The errors of `wiki.mjs check` in the commit tip that are not in the commit where the branch started. files, base: the files of the two commits. */
export function branchErrors(root, { tip, base, files }) {
  if (!starts.has(base)) starts.set(base, errorsIn(root, base, []));
  const known = starts.get(base), touched = changes(base, files).map(f => f.path);
  const errors = errorsIn(root, files, touched), times = (list, e) => list.filter(x => same(x, e)).length;
  return errors.filter(e => times(errors, e) > times(known, e)).map(e => (e.kind === 'old' ? { ...e, message: notInCommit(root, tip, files, e.file) ?? e.message } : e));
}
/** `confirm` reads the disk: a page that is right for the disk and old for the commit needs the other files in the commit, not one more `confirm`. */
function notInCommit(root, tip, files, file) {
  if (git(root, ['rev-parse', tip]) !== git(root, ['rev-parse', 'HEAD'])) return null; // the disk has another branch
  const { data } = parsePage(git(root, ['show', `${tip}:${file}`])), covers = coversOf(data), disk = diskFiles(root);
  if (coverHash(disk, covers).hash !== data.hash) return null;
  const others = changes(files, disk).map(f => f.path).filter(f => !f.startsWith(`${WIKI}/`) && covers.some(g => globMatch(g, f)));
  return `it was confirmed with changes that are not in this commit (${others.slice(0, 5).join(', ')}): commit them too, or stash them (git stash -u) and run wiki.mjs confirm ${basename(file)} again`;
}
