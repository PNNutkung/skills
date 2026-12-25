// Reads a loop change from git, only as data (ADR 0036): its files, the hashes of the skill before and after, the text size and the cap.
import { matches } from './lock.mjs';
import { UsageError, git, gitTry, gitWith, lines } from './git.mjs';
import { PROPOSER_FOLDER, TEXT_FOLDERS, folderOf, isConfirmed, isTopicPage, isWikiFile } from './places.mjs';
import { hashSkill } from './table.mjs';
import { lowerCap, skillOf } from './verdict.mjs';

export const MAIN = 'refs/remotes/origin/main';
const MANIFEST = '.claude-plugin/plugin.json';
const SETTINGS = 'tools/exam/settings.json';
const BASELINE = 'tools/exam/baseline.json';
const LINK_MODES = ['120000', '160000']; // a symlink, a submodule
const isText = path => (/^skills\/.*\.md$/.test(path) || /^rules\/[^/]+\.md$/.test(path) || (path.startsWith(`${PROPOSER_FOLDER}/`) && path.endsWith('.md'))) && !/(^|\/)fixtures\//.test(path);

export function fetchMain(root) {
  git(root, 'fetch', '--quiet', 'origin', `+refs/heads/main:${MAIN}`);
}

export const commitOf = (root, name) => git(root, 'rev-parse', '--verify', '--end-of-options', `${name}^{commit}`).trim();

/** The commit of a candidate; one that is not here yet comes from the remote, where a loop/ branch was pushed. */
export function findCommit(root, name) {
  if (/^[a-f\d]{40}$/.test(name) && !exists(root, name)) gitTry(root, ['fetch', '--quiet', 'origin', name]);
  return commitOf(root, name);
}

const blob = (root, commit, path) => { const r = gitTry(root, ['cat-file', 'blob', `${commit}:${path}`], { encoding: 'buffer' }); return r.ok ? r.out : null; };
export const exists = (root, commit, path) => gitTry(root, ['cat-file', '-e', path === undefined ? `${commit}^{commit}` : `${commit}:${path}`]).ok;

/** The bytes of all .md text of the skills, the rules and the proposer at a commit. */
export function textBytes(root, commit) {
  return lines(git(root, 'ls-tree', '-r', '-l', '-z', commit, '--', ...TEXT_FOLDERS))
    .map(l => /^\S+ blob \S+ +(\d+)\t([\s\S]+)$/.exec(l)).filter(m => m && isText(m[2])).reduce((n, m) => n + Number(m[1]), 0);
}

/** The files that the exam hashes for a skill, as { path, data }, read with one git call. */
function entriesOf(root, commit, skill) {
  const files = lines(git(root, 'ls-tree', '-r', '-l', '-z', commit, '--', folderOf(skill), 'rules')).map(l => /^\S+ blob (\S+) +(\d+)\t([\s\S]+)$/.exec(l)).filter(Boolean);
  const out = gitWith({ input: Buffer.from(files.map(([, id]) => `${id}\n`).join('')), encoding: 'buffer' }, root, 'cat-file', '--batch');
  let at = 0;
  return files.map(([, id, size, path]) => {
    const start = at + `${id} blob ${size}\n`.length, end = start + Number(size);
    at = end + '\n'.length;
    return { path, data: out.subarray(start, end) };
  });
}

export const hashAt = (root, commit, skill) => hashSkill(skill, entriesOf(root, commit, skill));

function isVersionOnly(root, base, commit) {
  try {
    const [old, now] = [base, commit].map(c => JSON.parse(blob(root, c, MANIFEST)));
    return typeof now.version === 'string' && JSON.stringify({ ...old, version: '' }) === JSON.stringify({ ...now, version: '' });
  } catch { return false; }
}

/** Does a commit only confirm this topic page of the base? */
function isConfirm(root, base, commit, path) {
  const [old, now] = [base, commit].map(c => blob(root, c, path));
  return Boolean(old && now) && isConfirmed(String(old), String(now));
}

/** The files that a commit changes since it left main: [{path, status, added, removed, isLink?, versionOnly?, confirmed?}]; a rename is a D and an A. */
export function changedFiles(root, commit) {
  const from = gitTry(root, ['merge-base', MAIN, commit]);
  if (!from.ok) throw new UsageError(`${commit.slice(0, 12)} has no common commit with main`);
  const base = from.out.trim(), diff = kind => lines(git(root, 'diff', '--no-ext-diff', '--no-textconv', '--no-renames', kind, '-z', base, commit));
  const states = diff('--raw'), found = new Map();
  while (states.length) {
    const [state, path] = states.splice(0, 2), [, mode, , , status] = state.split(' ');
    found.set(path, { status, ...(LINK_MODES.includes(mode) && { isLink: true }) });
  }
  return diff('--numstat').map(l => /^(\S+)\t(\S+)\t([\s\S]+)$/.exec(l)).map(([, added, removed, path]) => {
    const count = n => (n === '-' ? Infinity : Number(n)); // git counts no lines in a binary file, so it is never under the limit
    return { path, ...found.get(path), added: count(added), removed: count(removed), ...(path === MANIFEST && { versionOnly: isVersionOnly(root, base, commit) }),
      ...(isTopicPage(path) && { confirmed: !found.get(path).isLink && isConfirm(root, base, commit, path) }) };
  });
}

/** All that judge() needs to know of a commit, and { skill, mainHash, hash }: the hash the skill gets once the commit is merged.
 *  stale: why the exam of this commit would not measure the text that main gets, or null. */
export function readChange(root, commit, { cutCase = null } = {}) {
  const files = changedFiles(root, commit), skill = skillOf(files), total = textBytes(root, MAIN);
  const isCutCaseOnMain = /^[\w.-]+\/[\w.-]+$/.test(cutCase ?? '') && exists(root, MAIN, `evals/${cutCase}/prompt.md`);
  const facts = { files, skill, cutCase, isCutCaseOnMain, textBytes: total, isSmaller: false, mainHash: null, hash: null, stale: null };
  if (!skill) return facts;
  const path = `${folderOf(skill)}/SKILL.md`, old = blob(root, MAIN, path), now = blob(root, commit, path);
  if (!old) return { ...facts, stale: `main has no ${path}` };
  const start = blob(root, git(root, 'merge-base', MAIN, commit).trim(), path);
  const entries = entriesOf(root, MAIN, skill), mainHash = hashSkill(skill, entries);
  const hash = hashSkill(skill, entries.map(e => (e.path === path ? { path, data: now } : e)));
  const isStale = !start.equals(old) || hash !== hashAt(root, commit, skill);
  return { ...facts, textBytes: total - old.length + now.length, isSmaller: now.length < old.length, mainHash, hash,
    stale: isStale ? `main changed ${skill} after this branch started: merge main into the branch first` : null };
}

const WALK_MAX = 50; // a pull request with thousands of commits must not fill the time of the CI job

/** The newest commits of a range (first parents) up to the one that last changed more than files of the wiki and the stamps of its topic pages: all of them hold the same text. */
function sameText(root, range) {
  const log = git(root, '-c', 'core.quotePath=false', 'log', '--first-parent', '-m', '--no-renames', '--no-ext-diff', '--name-only', `--max-count=${WALK_MAX}`, '--format=%x00%H', range);
  const commits = lines(log).map(l => l.split('\n').filter(Boolean)).map(([id, ...paths]) => ({ id, isWiki: paths.every(p => isWikiFile(p) || (isTopicPage(p) && isConfirm(root, `${id}^`, id, p))) }));
  const last = commits.findIndex(c => !c.isWiki);
  return (last < 0 ? commits : commits.slice(0, last + 1)).map(c => c.id);
}

/** A commit and the older ones of its branch that differ from it only in wiki files: an exam of one of them is an exam of this text. */
export const commitsOfText = (root, commit) => [...new Set([commit, ...sameText(root, `${MAIN}..${commit}`)])];

/** The cap of today: the setting, or less when a loop change that was merged after the last edit of the setting made the text smaller.
 *  First parents only: the order in which the changes reached main. */
export function capNow(root, settings, mergeCommits) {
  const edit = git(root, 'log', '-1', '--first-parent', '-m', '--format=%H', '-G"textCapBytes"', MAIN, '--', SETTINGS).trim();
  const after = new Set(git(root, 'rev-list', '--first-parent', `${edit}..${MAIN}`).split('\n'));
  const start = c => sameText(root, `${edit}..${c}`).at(-1); // a rebase merge can end with the commit of the wiki page
  const sizes = mergeCommits.filter(c => after.has(c)).map(c => [textBytes(root, `${start(c)}^`), textBytes(root, c)]).filter(([old, now]) => now < old).map(([, now]) => now);
  return lowerCap(settings.textCapBytes, sizes, settings.textRoomBytes);
}

/** The names of the practice cases of a skill on main, sorted. */
export const practiceNames = (root, skill) => lines(git(root, 'ls-tree', '-z', '--name-only', MAIN, '--', `evals/${skill}/`)).map(p => p.split('/').at(-1)).sort();

/** Is the baseline row of the skill still the one from before the last change of its practice cases on main? An edit of another row does not count. */
export function isCaseNewer(root, skill) {
  const commit = git(root, 'log', '-1', '--first-parent', '-m', '--format=%H', MAIN, '--', `evals/${skill}/`).trim();
  const row = ref => JSON.stringify(JSON.parse(blob(root, ref, BASELINE)).skills[skill]);
  return exists(root, `${commit}^`, BASELINE) && row(`${commit}^`) === row(MAIN);
}

/** Is the SKILL.md of main the one of that commit? Its hash also holds other files, so an edit of a linked rule would hide it. */
export const hasTextOf = (root, commit, skill) => gitTry(root, ['diff', '--quiet', commit, MAIN, '--', `${folderOf(skill)}/SKILL.md`]).ok;

export const touches = (files, globs) => files.some(f => matches(f.path, globs));
