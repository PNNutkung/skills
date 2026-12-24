// Temp git repos with a bare origin for the wiki.mjs tests (ADR 0038): each test copies a template.
import { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { parsePage } from '../format.mjs';
import { main } from '../wiki.mjs';

export const TMP = realpathSync(mkdtempSync(join(tmpdir(), 'wiki main ')));
after(() => rmSync(TMP, { recursive: true, force: true }));
export const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
export const put = (root, file, text) => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), text); };
export const get = (root, file) => readFileSync(join(root, file), 'utf8');
export const commit = (root, message) => { git(root, 'add', '-A'); git(root, 'commit', '-qm', message); };
export const NOW = new Date('2026-03-04T12:00:00Z');
export const run = (root, argv, env = {}, now = NOW) => main(argv, { cwd: root, env, now });
export const ok = (root, ...argv) => { const r = run(root, argv); assert.equal(r.code, 0, `${argv}: ${JSON.stringify(r.out)}`); return r.out; };
export const refused = (r, code = 1) => { assert.equal(r.code, code, JSON.stringify(r.out)); assert.equal(r.out.ok, false); assert.ok(r.out.errors.length > 0); return JSON.stringify(r.out); };
// templates: a repo pushed to a bare origin, without and with a wiki
// maintenance off: git gc in the background changes .git while the test copies it
export const ORIGIN = join(TMP, 'origin.git');
export const BARE = join(TMP, 'no wiki');
git(TMP, 'init', '-q', '--bare', '-b', 'main', ORIGIN);
git(TMP, 'init', '-q', '-b', 'main', BARE);
appendFileSync(join(BARE, '.git/config'), '[user]\n\tname = Dev\n\temail = dev@example.com\n[commit]\n\tgpgsign = false\n[maintenance]\n\tauto = false\n');
put(BARE, 'src/a.js', 'a\n');
put(BARE, 'AGENTS.md', '# Agents\n\nKeep this text. ข้อความ\n');
commit(BARE, 'base');
git(BARE, 'remote', 'add', 'origin', ORIGIN);
git(BARE, 'push', '-q', 'origin', 'main');
git(BARE, 'remote', 'set-head', 'origin', 'main');
let count = 0;
export const fresh = name => join(TMP, `${name} ${++count}`);
export const copy = from => { const root = join(TMP, `r ${++count}`); cpSync(from, root, { recursive: true }); return root; };
export const WIKI = copy(BARE);
ok(WIKI, 'init');
commit(WIKI, 'wiki');
git(WIKI, 'update-ref', 'refs/remotes/origin/main', 'HEAD'); // as if the wiki were merged on the default branch
export const FEATURE = copy(WIKI);
git(FEATURE, 'checkout', '-qb', 'feat/x');
put(FEATURE, 'src/b.js', 'b\n');
commit(FEATURE, 'work');
export const feature = () => copy(FEATURE);
export const file = text => { const path = join(TMP, `body ${++count}.md`); writeFileSync(path, text); return path; };
export const NOTE_TITLES = ['Goal', 'Done', 'Tried, and it failed', 'Left, and the next step', 'Skills to use'];
export const noteBody = (first = 'x', titles = NOTE_TITLES) => titles.map((t, i) => `## ${t}\n\n${i === 0 ? first : 'x'}\n`).join('\n');
export const notes = root => readdirSync(join(root, 'docs/wiki/log')).filter(n => n.endsWith('.md')).sort();
export const noteData = root => { assert.equal(notes(root).length, 1); return parsePage(get(root, `docs/wiki/log/${notes(root)[0]}`)); };
export const pageText = ({ title = 'CI', summary = 'how CI runs', covers = '["src/**"]', link = '[a](../../src/a.js)', extra = '' } = {}) =>
  `---\ntitle: ${title}\nsummary: ${summary}\ncovers: ${covers}\n---\n## How it works now\n\nIt runs, see ${link}.${extra}\n\n## Tried, and it failed\n\nNone.\n\n## Traps\n\nNone.\n\n## Open work\n\nNone.\n`;
export const addPage = (root, name = 'ci', options) => ok(root, 'page', '--name', name, '--body', file(pageText(options)));
export const kindsOf = list => list.map(f => f.kind);
