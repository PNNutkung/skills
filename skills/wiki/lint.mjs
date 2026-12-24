// The checks of one wiki file (ADR 0038): format, sources, links, size, conflict marks, private text. Pure: the caller says which files exist.
import { posix } from 'node:path';
import { KINDS, LIMITS, pageErrors, parsePage, sectionsOf } from './format.mjs';
import { findPrivate } from './private.mjs';

export const WIKI = 'docs/wiki';
/** topic, note, experiment, index, readme, or null for a file that has no place in the wiki */
export function kindOf(file) {
  const [, dir = '', name] = /^docs\/wiki\/(?:(log|experiments)\/)?([^/]+\.md)$/.exec(file) ?? [];
  if (!name) return null;
  if (dir) return dir === 'log' ? 'note' : 'experiment';
  return { 'index.md': 'index', 'README.md': 'readme' }[name] ?? 'topic';
}

const SOURCE_URL = /^https?:\/\/\S+\/(?:pull|issues|commit|merge_requests)\/\w+/;
// [text](<a b.md>), [text](a.md "title") or [text](a(1).md)
const LINK = /\[[^\]]*\]\(\s*(?:<([^>\n]*)>|((?:[^\s()]|\([^\s()]*\))+))(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g;
const linksOf = text => [...text.matchAll(LINK)].map(([, angle, bare]) => angle ?? bare);
const LIST_ITEM = /^\s*(?:[-*+]|\d+[.)])\s+/;
const NOTHING = /^(?:[-*+]\s+)?none\.?$/i;
const isUrl = target => /^[a-z][a-z\d+.-]*:/i.test(target);

/** The lines of a body with code fences and HTML comments blanked, and inline code taken out. */
function proseLines(body) {
  let fence = null;
  return body.replace(/<!--[\s\S]*?-->/g, c => c.replace(/[^\n]/g, '')).split('\n').map(line => {
    const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) { if (mark?.startsWith(fence)) fence = null; return ''; }
    if (mark) { fence = mark; return ''; }
    return line;
  });
}
/** a link target -> the path it names, with no #part and with %20 read; a broken % stays as it is */
const pathOf = target => { const p = target.replace(/[#?].*$/, ''); try { return decodeURI(p); } catch { return p; } };
const noCode = text => text.replace(/`[^`\n]*`/g, '');

/** The blocks that need a source: paragraphs, tables and list items: [{ line, text }], line from 0. */
function blocks(lines) {
  const out = [];
  let open = null;
  for (const [line, text] of lines.entries()) {
    if (!text.trim() || /^#{1,6}\s/.test(text)) { open = null; continue; }
    if (!open || LIST_ITEM.test(text)) out.push(open = { line, text });
    else open.text += `\n${text}`;
  }
  return out;
}

function sizeFinding(file, kind, text, body) {
  const limit = LIMITS[kind] ?? LIMITS.page, bytes = Buffer.byteLength(text);
  if (bytes <= limit) return [];
  const longest = sectionsOf(body).sort((a, b) => b.bytes - a.bytes)[0];
  const fix = kind === 'index' ? 'make the summaries shorter or join small pages' : `split or cut it${longest ? `; the longest section is "${longest.title}" (${longest.bytes} bytes)` : ''}`;
  return [{ file, line: 1, kind: 'size', message: `${bytes} bytes, the limit is ${limit}: ${fix}` }];
}

const privateFindings = (file, text) => findPrivate(text).map(p => ({ file, line: p.line, kind: 'private', message: `${p.kind}: remove it, this file is for everyone who can read the repo` }));
const lintOther = (file, text) => ({
  errors: privateFindings(file, text),
  warnings: file.endsWith('/.gitkeep') ? [] : [{ file, line: 1, kind: 'place', message: 'this file has no place in the wiki: use docs/wiki/<name>.md, log/<name>.md or experiments/<name>.md' }],
});

/** -> { errors, warnings } of { file, line, kind, message } */
export function lintPage({ file, text, exists }) {
  const kind = kindOf(file);
  if (!kind) return lintOther(file, text);
  const { data, body, bodyLine } = parsePage(text);
  const errors = [], warnings = [];
  const add = (list, line, what, message) => list.push({ file, line, kind: what, message });
  if (KINDS[kind]) for (const m of pageErrors(kind, data, body)) add(errors, 1, 'format', m);
  const lines = proseLines(body), needsSource = kind === 'topic' || kind === 'experiment';
  const found = target => exists(posix.normalize(posix.join(posix.dirname(file), pathOf(target))));
  const isSource = target => (isUrl(target) ? SOURCE_URL.test(target) : !target.startsWith('#') && found(target));
  for (const [i, line] of lines.entries()) {
    for (const target of linksOf(noCode(line))) {
      if (!isUrl(target) && !target.startsWith('#') && !found(target)) add(kind === 'topic' ? errors : warnings, bodyLine + i, 'link', `the link to ${target} goes to no file: fix or remove it`);
    }
  }
  for (const b of needsSource ? blocks(lines) : []) {
    const prose = noCode(b.text);
    if (NOTHING.test(b.text.trim()) || linksOf(prose).some(isSource) || (kind === 'experiment' && /\bround \d+/i.test(prose))) continue;
    add(errors, bodyLine + b.line, 'source', `no source: add a link to a file, a pull request, an issue or a commit${kind === 'experiment' ? ', or "round <n>"' : ''}`);
  }
  errors.push(...sizeFinding(file, kind, text, body));
  for (const [i, line] of text.split('\n').entries()) if (/^(?:<{7}|>{7})(?:\s|$)/.test(line)) add(errors, i + 1, 'conflict', kind === 'index' ? 'a git conflict mark: run wiki.mjs index' : 'a git conflict mark: keep the right text and remove the marks');
  errors.push(...privateFindings(file, text));
  return { errors, warnings };
}
