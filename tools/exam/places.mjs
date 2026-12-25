// Where the text of a skill lives, and which wiki files a loop change may have (ADR 0039). Pure, no I/O.
import { UsageError } from './git.mjs';

/** The proposer of the loop is a skill of this repo only: the plugin does not ship it, but the exam and the gate treat it like the others. */
export const PROPOSER = 'improve';
export const PROPOSER_FOLDER = `.claude/skills/${PROPOSER}`;
/** The folders that hold the text of the skills, the rules and the proposer. */
export const TEXT_FOLDERS = ['skills', 'rules', PROPOSER_FOLDER];
const SHIPPED = `skills/${PROPOSER}/`;

export const folderOf = name => (name === PROPOSER ? PROPOSER_FOLDER : `skills/${name}`);

/** The name of the skill whose SKILL.md this path is, or null. */
export function skillAt(path) {
  if (path === `${PROPOSER_FOLDER}/SKILL.md`) return PROPOSER;
  const name = /^skills\/([^/]+)\/SKILL\.md$/.exec(path)?.[1];
  return name && name !== PROPOSER ? name : null;
}

/** The skills of these paths, sorted. */
export function skillsIn(paths) {
  if (paths.some(p => p === SHIPPED.slice(0, -1) || p.startsWith(SHIPPED))) throw new UsageError(`${SHIPPED} has the name of the proposer (${PROPOSER_FOLDER}): give the skill another name`);
  return [...new Set(paths.map(skillAt).filter(Boolean))].sort();
}

/** The path in the repo of a file of the temporary plugin, where the proposer is a skill like the others. */
export const repoPath = path => (path.startsWith(SHIPPED) ? `${PROPOSER_FOLDER}/${path.slice(SHIPPED.length)}` : path);

/** Does the front matter hide the skill from `npx skills add`? That tool also lists the skills of .claude/skills/. */
export function isInternal(text) {
  const head = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text)?.[1] ?? '';
  const [, block = ''] = /^metadata:[ \t]*\r?\n((?:[ \t]+.*(?:\r?\n|$))+)/m.exec(head) ?? [], indent = /^[ \t]*/.exec(block)[0]; // a deeper key is not the mark
  return block.split(/\r?\n/).some(l => l.startsWith(`${indent}internal:`) && l.slice(`${indent}internal:`.length).trim() === 'true');
}

// ---- the wiki of ADR 0038

const INDEX = 'docs/wiki/index.md';
const KINDS = [[/^docs\/wiki\/experiments\/[^/"\\\p{Cc}]+\.md$/u, 'experiment page'], [/^docs\/wiki\/log\/[^/"\\\p{Cc}]+\.md$/u, 'work note']]; // no name that git log puts in quotes
const [PAGE_RE] = KINDS[0];
const INDEX_LOSS_MAX = 3; // `wiki.mjs index` writes the index again: a new page replaces at most a line such as "No page yet"

export const isWikiFile = path => path === INDEX || KINDS.some(([re]) => re.test(path));

/** A page about a subject, in the root of the wiki. A loop change may confirm one (`wiki.mjs confirm`), but not edit its text. */
export const isTopicPage = path => path !== INDEX && /^docs\/wiki\/[^/"\\\p{Cc}]+\.md$/u.test(path);

const STAMP_RE = /^(checked|hash): (?:[a-f\d]{4,40}|"[a-f\d]{4,40}")$/gm;
const withoutStamps = text => text.replace(/^---\n[\s\S]*?\n---\n/, head => head.replace(STAMP_RE, '$1:'));
/** Do two texts of a page differ only in the values that `wiki.mjs confirm` writes? */
export const isConfirmed = (old, now) => old !== now && withoutStamps(old) === withoutStamps(now);

/** Why the wiki files of a loop change ({path, status, removed, isLink}) are more than one new page, its line in the index and one new work note. */
export function wikiReasons(files) {
  const reasons = files.filter(f => f.isLink && isWikiFile(f.path)).map(f => `${f.path} is a link, not a text file`);
  for (const [re, what] of KINDS) {
    const found = files.filter(f => re.test(f.path));
    reasons.push(...found.filter(f => f.status !== 'A').map(f => `${f.path} is on main: a loop change only adds a new ${what}`));
    if (found.length > 1) reasons.push(`${found.length} new files of the kind "${what}", a loop change may have one`);
  }
  const index = files.find(f => f.path === INDEX);
  if (index && !(index.status === 'M' && files.some(f => PAGE_RE.test(f.path) && f.status === 'A'))) reasons.push(`${INDEX} may change only together with a new experiment page`);
  if (index?.removed > INDEX_LOSS_MAX) reasons.push(`${INDEX} loses ${index.removed} lines: write it again with wiki.mjs index`);
  return reasons;
}
