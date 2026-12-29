// Shared by renumber.test.mjs, renumber-conflict.test.mjs and merge-touches.test.mjs: throwaway git repos in which a branch and the default
// branch took the same ADR number or plugin version. One base repo is built once per test file and copied for each test. No network.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { renderAdr } from '../adr.mjs';

export const README = 'docs/adr/README.md';
export const MANIFEST = '.claude-plugin/plugin.json';
const GIT = ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false'];
export const GIT_ENV = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };

const TEMP = [];
export const cleanUp = () => { for (const d of TEMP.splice(0)) rmSync(d, { recursive: true, force: true }); };
export function tempDir(name = 'renumber-') {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), name)));
  TEMP.push(dir);
  return dir;
}

/** Helpers bound to one repo folder. Texts are read and written byte for byte (latin1). */
export function repoAt(repo) {
  const g = (...args) => execFileSync('git', ['-C', repo, ...GIT, ...args], { encoding: 'latin1', env: GIT_ENV, stdio: ['ignore', 'pipe', 'pipe'] });
  const read = p => readFileSync(join(repo, p), 'latin1');
  const put = (p, text) => { mkdirSync(dirname(join(repo, p)), { recursive: true }); writeFileSync(join(repo, p), text, 'latin1'); };
  /** Every file of the work tree: { path: bytes as latin1 text }. */
  const files = () => Object.fromEntries(readdirSync(repo, { recursive: true, withFileTypes: true }).filter(e => e.isFile())
    .map(e => join(e.parentPath, e.name).slice(repo.length + 1)).filter(p => !p.startsWith('.git/')).sort().map(p => [p, read(p)]));
  return {
    repo, g, read, put, files,
    commit: (m = 'c') => { g('add', '-A'); g('commit', '-qm', m); },
    unmerged: () => g('diff', '--name-only', '--diff-filter=U').split('\n').filter(Boolean),
    /** The default branch as it was last fetched. */
    fetched: (rev = 'main') => g('update-ref', 'refs/remotes/origin/main', rev),
  };
}

export function newRepo() {
  const r = repoAt(tempDir());
  r.g('init', '-q', '-b', 'main', '--template=');
  return r;
}
export function copyRepo(from) {
  const dir = tempDir();
  cpSync(from.repo, dir, { recursive: true });
  return repoAt(dir);
}

/** A valid ADR; mentions: it names itself in Context, in the Interface and in the DoD. */
export function adrText(n, slug, { touches = [`src/${slug}/**`], mentions = false } = {}) {
  const from = { kind: 'user', ref: 'A1', quote: 'A', question: 'Q1' };
  const { text, errors } = renderAdr({
    dod: {
      slug, touches,
      items: [{ id: 'AC1', text: mentions ? `the page links ADR ${n}` : 'button on both pages', source: from }],
      required: Object.fromEntries(['featureFlag', 'backwardCompat', 'nonGoals', 'verifyEnv', 'testTiers'].map(k => [k, { value: k, source: from }])),
    },
    questions: 'Q1: Which pages?\n(A) both\n  + consistent\n  - two pages to test\n(B) sales\n  + smaller\n  - stock users ask again\nrecommended: A\n',
    answers: 'A1: A\ntime: t\n', ticket: '', number: n, date: '2026-11-22',
  });
  if (errors.length) throw new Error(errors.join('\n'));
  if (!mentions) return text;
  const file = `${String(n).padStart(4, '0')}-${slug}.md`;
  const sections = text.split(/^(?=## )/m).filter(s => !s.startsWith('## Interface'));
  return sections.map(s => {
    if (s.startsWith('## Context')) return s.replace('## Context\n', `## Context\n\nThis is ADR ${n}.\n`);
    return s.startsWith('## Definition of done') ? `## Interface\n\nADR ${n} lives in ${file}.\n\n${s}` : s;
  }).join('');
}

export const row = (n, slug, title = slug[0].toUpperCase() + slug.slice(1), touches = `src/${slug}/**`) => `| [${n}](${String(n).padStart(4, '0')}-${slug}.md) | ${title} | Accepted | \`${touches}\` |`;
/** An ADR index with these rows, text around it. */
export const index = (...rows) => `# Decisions\n\nOurs.\n\n<!-- adr-index: written by dod.mjs adrs; do not edit -->\n| # | Title | Status | Touches |\n|---|---|---|---|\n${rows.map(r => `${r}\n`).join('')}<!-- /adr-index -->\n\nThe end.\n`;
/** A plugin manifest with odd spacing and more than one version in it. */
export const manifest = (v, about = 'Tools') => `{\n\t"name" : "web",\n\t"version" : "${v}",\n\t"description" : "${about}",\n\t"minHost" : "2.4.1",\n\t"parts" : [ { "name" : "core", "version" : "2.4.1" } ]\n}`;

// Rows of other work: the title of 1 is stale, and 2 has no row. No tool may repair them.
export const OLD_ROW = row(1, 'first', 'An old title');

/** The commit that both branches start from, on main, at version 2.4.1. */
export function baseRepo() {
  const r = newRepo();
  r.put('docs/adr/0001-first.md', adrText(1, 'first'));
  r.put('docs/adr/0002-cache.md', adrText(2, 'cache'));
  r.put(README, index(OLD_ROW));
  r.put(MANIFEST, manifest('2.4.1'));
  r.put('docs/notes.md', 'ADR 3 is planned.\n\nmiddle one\n\nmiddle two\n\nlast\n');
  r.put('skills/x/SKILL.md', 'x\n');
  r.put('skills/x/a.test.mjs', 'x\n');
  r.commit('base');
  r.fetched();
  return r;
}

/** The object that claims() returns. main and local: { adr: { slug: n }, version }; prs: { '#7': the same }. */
export function claimsOf({ main = {}, prs = {}, local = {}, unread } = {}) {
  const all = [['main', main], ...Object.entries(prs), ['local', local]];
  return {
    adr: all.flatMap(([by, h]) => Object.entries(h.adr ?? {}).map(([slug, n]) => ({ n, by, file: `docs/adr/${String(n).padStart(4, '0')}-${slug}.md` }))),
    version: all.flatMap(([by, h]) => (h.version ? [{ version: h.version, by }] : [])),
    ...(unread ? { unread } : {}),
  };
}

/** A result as the CLI prints it (a key that is undefined is not there). */
export const printed = r => JSON.parse(JSON.stringify(r));
