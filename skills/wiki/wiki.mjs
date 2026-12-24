#!/usr/bin/env node
// The wiki that agents write and read (ADR 0038). Each command prints one JSON line.
//   init | decline | status | index | find <file>... | confirm <page>... | experiments [--skill NAME] | check [--base REF]
//   note [--body FILE] [--close --lessons a.md,b.md | --close --nothing "<reason>"]     the note of this branch: docs/wiki/log/<date>-<branch>.md
//   page --name NAME --body FILE                                                        a topic or experiment page, then the index
// Exit 0 ok, 1 a finding or a refusal, 2 a usage or flag error. Node 22+, no dependencies.
import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KINDS, buildIndex, globMatch, parsePage, writePage } from './format.mjs';
import { FlagError, readFlags } from './flags.mjs';
import { WIKI, lintPage } from './lint.mjs';
import {
  changes, codeHash, coverHash, coversOf, currentBranch, defaultBranch, diskTree, experiments, filesOf, findNote, findWiki, forkPoint, git, hasRef, noteState, readWiki, repoRoot, tryGit,
} from './repo.mjs';

export { experiments };
class Usage extends Error {}
class Refused extends Error { constructor(errors, more = {}) { super(); this.out = { ok: false, errors: [errors].flat(), ...more }; } }

const INDEX = `${WIKI}/index.md`, CONFIG = 'skills.wiki';
const README = `# Wiki

Notes that agents write for the next agent. Read [index.md](index.md) first, then only the pages that fit your work.

- **Topic page** (\`<name>.md\`): how a thing works now, what failed, the traps, the open work. One page for each topic, 6 KB at most.
- **Work note** (\`log/<date>-<branch>.md\`): what one branch did and what is left. One file for each branch, 2 KB at most.
- **Experiment page** (\`experiments/<id>.md\`): one try to improve a skill, with its result.

Rules:

- Write pages with the \`wiki\` skill (\`wiki.mjs page\`, \`wiki.mjs note\`), so the stamp and the index stay right.
- Give each paragraph and each list item of a topic page a source: a link to a file, a pull request, an issue or a commit.
- Update the page that is there. Do not add a second page on the same topic.
- One fact on each line. Use → for a result and ※ for a side note.
- Do not write private text: email addresses, keys, paths of a home folder, chat links.
- After a git conflict in \`index.md\`, run \`wiki.mjs index\`. In a page, keep the right text and remove the marks.
`;
const AGENTS = `## Wiki

This repo has a wiki that agents write and read: [${INDEX}](${INDEX}).

- Before you start, read the index and the pages that cover your files.
- Before you push code, write the note of your branch in \`${WIKI}/log/\`: goal, done, what failed, what is left.
- When you learn something that the next agent needs, update the topic page and link the source.
`;
const TEMPLATE = KINDS.note.sections.map(s => `## ${s}\n\n- ...\n`).join('\n');

// ---------------------------------------------------------------- arguments
const VALUES = { note: ['body', 'lessons', 'nothing'], page: ['name', 'body'], experiments: ['skill'], check: ['base'] };
function parseArgs([cmd, ...rest]) {
  if (!Object.hasOwn(COMMANDS, cmd ?? '')) throw new Usage(`usage: wiki.mjs ${Object.keys(COMMANDS).join('|')} [options]`);
  const v = { names: [] };
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i], name = a.slice(2);
    if (cmd === 'note' && a === '--close') v.close = true;
    else if (a.startsWith('--') && VALUES[cmd]?.includes(name) && rest[i + 1] !== undefined) v[name] = rest[++i];
    else if (!a.startsWith('-') && (cmd === 'find' || cmd === 'confirm')) v.names.push(a);
    else throw new Usage(`${cmd}: unknown or incomplete option ${a}`);
  }
  return { cmd, v };
}
const readBody = (cwd, file) => { try { return readFileSync(resolve(cwd, file), 'utf8'); } catch (e) { throw new Usage(`--body ${file}: cannot read it (${e.code})`); } };
const need = (value, message) => { if (!value?.length) throw new Usage(message); return value; };
const errorsOf = (root, file, text) => lintPage({ file, text, exists: p => existsSync(join(root, p)) });
const said = f => `${f.file}:${f.line}: ${f.message}`;

// ---------------------------------------------------------------- shared steps
const put = (root, file, text) => { mkdirSync(join(root, file, '..'), { recursive: true }); writeFileSync(join(root, file), text); };
const indexText = root => buildIndex(readWiki(root).map(p => ({ file: p.file.slice(WIKI.length + 1), data: p.data })));
const writeIndex = root => put(root, INDEX, indexText(root));
const shortHead = root => tryGit(root, ['rev-parse', '--short=9', 'HEAD']) ?? 'none';
const pageFile = name => `${WIKI}/${name.replace(/^(?:\.\/)?docs\/wiki\//, '').replace(/\.md$/, '')}.md`;
const topics = root => readWiki(root).filter(p => p.kind === 'topic');
/** The topic pages with a covered file that changed after the page was checked. */
const oldTopics = (root, files) => topics(root).filter(p => coverHash(files, coversOf(p.data)).hash !== p.data.hash);

// ---------------------------------------------------------------- commands
function init({ root }) {
  const created = [];
  const add = (file, text) => { if (!existsSync(join(root, file))) { put(root, file, text); created.push(file); } };
  add(`${WIKI}/README.md`, README);
  add(`${WIKI}/log/.gitkeep`, '');
  if (!existsSync(join(root, INDEX))) { writeIndex(root); created.push(INDEX); }
  const guide = ['AGENTS.md', 'CLAUDE.md'].find(f => existsSync(join(root, f))) ?? 'AGENTS.md';
  const text = existsSync(join(root, guide)) ? readFileSync(join(root, guide), 'utf8') : '';
  if (!text.includes(INDEX)) { appendFileSync(join(root, guide), `${!text ? '' : text.endsWith('\n') ? '\n' : '\n\n'}${AGENTS}`); created.push(guide); }
  tryGit(root, ['config', '--local', '--unset-all', CONFIG]);
  return { ok: true, created };
}

function decline({ root }) {
  git(root, ['config', '--local', CONFIG, 'declined']);
  return { ok: true, declined: true };
}

function status({ root }) {
  const wiki = findWiki(root) !== null;
  return {
    ok: true, wiki, declined: tryGit(root, ['config', '--local', '--get', CONFIG]) === 'declined',
    note: wiki ? noteState(root) : null, old: wiki ? oldTopics(root, filesOf(root, diskTree(root))).map(p => p.file) : [],
  };
}

/** What --close, --lessons and --nothing say about the lessons, or the values of the note that is there. */
function closing(root, v, before) {
  if (!v.close) {
    if (v.lessons || v.nothing) throw new Usage('note: --lessons and --nothing go with --close');
    return v.body || !before ? { state: 'open', lessons: '' } : { state: before.data.state, lessons: before.data.lessons ?? '' };
  }
  if (Boolean(v.lessons) === Boolean(v.nothing)) throw new Usage('note --close: give --lessons <page.md,...> or --nothing "<reason>"');
  if (v.nothing) {
    if (v.nothing.trim().split(/\s+/).length < 2) throw new Refused('--nothing: say why there is no lesson, in 2 words or more');
    return { state: 'closed', lessons: `none: ${v.nothing.trim()}` };
  }
  const pages = v.lessons.split(',').map(s => s.trim()).filter(Boolean).map(pageFile);
  const lost = pages.filter(p => !existsSync(join(root, p)));
  if (lost.length || !pages.length) throw new Refused(lost.length ? lost.map(p => `--lessons: ${p} does not exist: write it with wiki.mjs page`) : '--lessons: name a page');
  return { state: 'closed', lessons: pages.map(p => p.slice(WIKI.length + 1)) };
}

function freeName(root, date, branch) {
  const stem = `${WIKI}/log/${date}-${branch.replace(/[^\w.-]+/g, '-')}`;
  for (let n = 1; ; n++) { const file = `${stem}${n > 1 ? `-${n}` : ''}.md`; if (!existsSync(join(root, file))) return file; }
}

function note({ root, cwd, now, v }) {
  const branch = currentBranch(root);
  if (!branch) throw new Refused('no branch is checked out: a note belongs to a branch');
  if (branch === defaultBranch(root)) throw new Refused(`${branch} is the default branch: a note belongs to a work branch`);
  const base = forkPoint(root), before = findNote(root, branch, base);
  const { state, lessons } = closing(root, v, before);
  if (!v.body && !before) throw new Refused('this branch has no note yet: write the text in a file, then run note --body FILE', { template: TEMPLATE });
  const time = now.toISOString(), file = before?.file ?? freeName(root, time.slice(0, 10), branch);
  const data = { type: 'note', branch, written: `${time.slice(0, 16)}Z`, commit: shortHead(root), code: codeHash(root, base, diskTree(root)), state, lessons };
  const text = writePage(data, v.body ? parsePage(readBody(cwd, v.body)).body : before.body);
  const { errors, warnings } = errorsOf(root, file, text);
  if (errors.length) throw new Refused(errors.map(said), { template: TEMPLATE });
  put(root, file, text);
  return { ok: true, file, state, warnings: warnings.map(said) };
}

function page({ root, cwd, v }) {
  const name = need(v.name, 'page: give --name NAME').replace(/\.md$/, '');
  if (!/^[a-z0-9][a-z0-9.-]*$/.test(name) || name === 'index' || name === 'readme') throw new Usage(`--name ${name}: use small letters, digits, "-" and ".", and not index or readme`);
  const { data: given, body } = parsePage(readBody(cwd, need(v.body, 'page: give --body FILE')));
  const experiment = given.type === 'experiment';
  let data;
  if (experiment) data = { ...given, id: given.id ?? name };
  else {
    const covers = coversOf(given), { count, hash } = coverHash(filesOf(root, diskTree(root)), covers);
    if (covers.length && !count) throw new Refused(`covers matches no file: ${covers.join(', ')}`);
    const { type, title, summary, checked, ...more } = given;
    data = { type: 'topic', title: title ?? '', summary: summary ?? '', ...more, covers, checked: shortHead(root), hash };
  }
  const file = `${WIKI}/${experiment ? 'experiments/' : ''}${name}.md`, text = writePage(data, body);
  const { errors, warnings } = errorsOf(root, file, text);
  if (errors.length) throw new Refused(errors.map(said));
  put(root, file, text);
  writeIndex(root);
  return { ok: true, file, warnings: warnings.map(said) };
}

function confirm({ root, v }) {
  const files = filesOf(root, diskTree(root)), all = topics(root);
  const pages = need(v.names, 'confirm: name the pages that you read again').map(n => all.find(p => p.file === pageFile(n)) ?? pageFile(n));
  const lost = pages.filter(p => typeof p === 'string');
  if (lost.length) throw new Refused(lost.map(p => `${p} is not a topic page`));
  for (const p of pages) put(root, p.file, writePage({ ...p.data, checked: shortHead(root), hash: coverHash(files, coversOf(p.data)).hash }, p.body));
  return { ok: true, confirmed: pages.map(p => p.file) };
}

function index({ root }) {
  writeIndex(root);
  return { ok: true, file: INDEX };
}

function find({ root, cwd, v }) {
  const prefix = tryGit(cwd, ['rev-parse', '--show-prefix']) ?? '';
  const paths = need(v.names, 'find: name the files of your work').map(n => (n.startsWith(`${root}/`) ? n.slice(root.length + 1) : posix.join(prefix, n)));
  const old = new Set(oldTopics(root, filesOf(root, diskTree(root))).map(p => p.file));
  const pages = topics(root).filter(p => coversOf(p.data).some(g => paths.some(f => globMatch(g, f))));
  return { ok: true, pages: pages.map(p => ({ file: p.file, title: p.data.title, summary: p.data.summary, old: old.has(p.file) })) };
}

function check({ root, v }) {
  if (v.base && !hasRef(root, v.base)) throw new Usage(`--base ${v.base}: git does not know it`);
  const tree = diskTree(root), touched = changes(root, forkPoint(root, 'HEAD', v.base), tree);
  const errors = [], warnings = [];
  for (const p of readWiki(root)) {
    const r = errorsOf(root, p.file, p.text);
    errors.push(...r.errors);
    warnings.push(...r.warnings);
  }
  if (!existsSync(join(root, INDEX)) || readFileSync(join(root, INDEX), 'utf8') !== indexText(root)) errors.push({ file: INDEX, line: 1, kind: 'index', message: 'not up to date: run wiki.mjs index' });
  for (const p of oldTopics(root, filesOf(root, tree))) {
    const mine = touched.map(f => f.path).filter(f => coversOf(p.data).some(g => globMatch(g, f)));
    const what = mine.length ? `this branch changed ${mine.slice(0, 5).join(', ')}` : 'a file that it covers changed';
    (mine.length ? errors : warnings).push({ file: p.file, line: 1, kind: 'old', message: `${what}: read the page again, then run wiki.mjs page (new text) or wiki.mjs confirm ${basename(p.file)} (still right)` });
  }
  return { ok: !errors.length, errors, warnings };
}

const COMMANDS = {
  init, decline, status, note, page, confirm, index, find, check,
  experiments: ({ root, v }) => experiments(root, v.skill),
};
const NO_WIKI_NEEDED = new Set(['init', 'decline', 'status']);

/** -> { code, out } */
export function main(argv, { cwd = process.cwd(), env = process.env, now = new Date() } = {}) {
  try {
    readFlags(env);
    const { cmd, v } = parseArgs(argv), root = repoRoot(cwd);
    if (!root) throw new Usage(`${cwd} is not in a git repo`);
    if (!NO_WIKI_NEEDED.has(cmd) && !findWiki(root)) throw new Refused('this repo has no wiki: ask the user, then run wiki.mjs init (yes) or wiki.mjs decline (no)');
    const out = COMMANDS[cmd]({ root, cwd: realpathSync(cwd), now, v });
    return { code: out.ok === false ? 1 : 0, out };
  } catch (e) {
    if (e instanceof Refused) return { code: 1, out: e.out };
    if (e instanceof Usage || e instanceof FlagError) return { code: 2, out: { ok: false, errors: [e.message] } };
    throw e;
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const { code, out } = main(process.argv.slice(2));
  process.stdout.write(`${JSON.stringify(out)}\n`);
  process.exitCode = code;
}
