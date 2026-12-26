// The checks over all pages of the wiki (ADR 0038): `wiki.mjs check` runs them on the disk, wiki-push-guard on the commit that a push sends.
import { basename, dirname } from 'node:path';
import { buildIndex, globMatch, parsePage } from './format.mjs';
import { WIKI, kindOf, lintPage } from './lint.mjs';
import { changes, coverHash, coversOf, filesOf, forkPoint, git, textsOf } from './repo.mjs';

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

/** The errors that a branch brings to the wiki in the commit tip: a page that it made old, and errors in a wiki file that it changed. Private text has a guard of its own. */
export function branchErrors(root, tip) {
  const files = filesOf(root, tip), wiki = files.filter(f => f.path.startsWith(`${WIKI}/`));
  if (!wiki.some(f => f.path === INDEX)) return []; // the branch is from a time before the wiki
  const touched = changes(filesOf(root, forkPoint(root, tip)), files).map(f => f.path), texts = textsOf(root, wiki);
  const { errors } = checkPages({ files, pages: wiki.map(f => ({ file: f.path, text: texts.get(f.sha) })), touched });
  return errors.filter(e => e.kind !== 'private' && (e.kind === 'old' || touched.includes(e.file) || (e.kind === 'index' && touched.some(f => f.startsWith(`${WIKI}/`)))));
}
