// Shared by numbers.cli.test.mjs, claims.test.mjs and index-row.test.mjs (ADR 0050): throwaway repos with a remote that never leaves the machine,
// and one fake of GitHub and GitLab that the tests call in the process (`fakeApi`) or start as `gh` / `glab` from PATH (`fakeBin`).
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const DOD_MJS = join(HERE, '..', 'dod.mjs');
export const GITHUB = 'https://github.com/acme/web.git';
export const GITLAB = 'https://gitlab.com/acme/web.git';

let root = null;
let count = 0;
/** A new path in this process's temp folder; `cleanup` removes them all. */
export function tempPath(name) {
  root ??= realpathSync(mkdtempSync(join(tmpdir(), 'dod-numbers-')));
  count += 1;
  return join(root, `${name}-${count}`);
}
export function cleanup() { if (root) rmSync(root, { recursive: true, force: true }); root = null; }

/** Small seeded random source (mulberry32): next() in [0, 1), int(n) in [0, n), pick(list). */
export function seeded(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = n => Math.floor(next() * n);
  return { next, int, pick: list => list[int(list.length)] };
}

export function write(dir, path, text) {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), text);
}
export const manifest = version => `${JSON.stringify({ name: 'web', version }, null, 2)}\n`;
export const adrFile = (n, title, touches = 'src/x/**') => `---\ntouches:\n  - "${touches}"\n---\n# ${n}. ${title}\n\nDate: 2026-12-01\nStatus: Accepted\n`;

// ---------------------------------------------------------------- repos
const GIT = ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false'];
export const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...GIT, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const QUIET = '[gc]\n\tauto = 0\n[maintenance]\n\tauto = false\n';
const remoteConfig = (url, bare) => `[remote "origin"]\n\turl = ${url}\n\tfetch = +refs/heads/*:refs/remotes/origin/*\n[url "${bare}"]\n\tinsteadOf = ${url}\n`;

/** The README of the base repo: the row of ADR 3 is stale and ADR 7 has no row. */
export const README = `# Decisions

Ours.

<!-- adr-index: written by dod.mjs adrs; do not edit -->
| # | Title | Status | Touches |
|---|---|---|---|
| [3](0003-old.md) | A stale title | Proposed | \`gone/**\` |
<!-- /adr-index -->

The end.
`;
const BASE_FILES = { 'docs/adr/0003-old.md': adrFile(3, 'Old'), 'docs/adr/0007-base.md': adrFile(7, 'Base'), 'docs/adr/README.md': README };

const bases = new Map();
/** One base per branch name and file set: `origin.git` (bare) and `work`, on the branch `feat` at the commit of the default branch. */
function baseOf(branch, files) {
  const key = JSON.stringify([branch, files]);
  if (bases.has(key)) return bases.get(key);
  const dir = tempPath('base'), work = join(dir, 'work'), bare = join(dir, 'origin.git');
  mkdirSync(work, { recursive: true });
  git(work, 'init', '-q', '-b', branch, '--template=');
  appendFileSync(join(work, '.git', 'config'), QUIET);
  for (const [p, t] of Object.entries({ 'src/x/a.js': 'a\n', ...files })) write(work, p, t);
  git(work, 'add', '-A');
  git(work, 'commit', '-qm', 'base');
  git(work, 'clone', '-q', '--bare', '--template=', work, bare);
  git(work, 'fetch', '-q', bare, `+refs/heads/${branch}:refs/remotes/origin/${branch}`);
  git(work, 'checkout', '-q', '-b', 'feat');
  bases.set(key, dir);
  return dir;
}

/**
 * A fresh repo on the branch `feat`. The base holds ADR 3 and 7 and the plugin version 2.45.0 (version: null = no manifest; adrs: false = no ADR).
 * url: the URL of `origin` (null = no remote). originHead: false = no refs/remotes/origin/HEAD.
 */
export function newRepo({ url = GITHUB, branch = 'main', version = '2.45.0', adrs = true, originHead = true } = {}) {
  const files = { ...(adrs ? BASE_FILES : {}), ...(version === null ? {} : { '.claude-plugin/plugin.json': manifest(version) }) };
  const dir = tempPath('repo');
  cpSync(baseOf(branch, files), dir, { recursive: true });
  const repo = join(dir, 'work'), bare = join(dir, 'origin.git');
  if (url) {
    appendFileSync(join(repo, '.git', 'config'), remoteConfig(url, bare));
    if (originHead) write(repo, '.git/refs/remotes/origin/HEAD', `ref: refs/remotes/origin/${branch}\n`);
  } else rmSync(join(repo, '.git', 'refs', 'remotes'), { recursive: true, force: true });
  return {
    dir, repo, bare,
    git: (...a) => git(repo, ...a),
    put: (p, t) => write(repo, p, t),
    read: p => readFileSync(join(repo, p), 'utf8'),
    has: p => existsSync(join(repo, p)),
    head: () => git(repo, 'rev-parse', 'HEAD').trim(),
    seenMain: () => git(repo, 'rev-parse', `refs/remotes/origin/${branch}`).trim(),
    /** Another person's commit on the default branch of the remote; this repo has not fetched it. */
    pushToMain(changes) {
      for (const [p, t] of Object.entries(changes)) write(repo, p, t);
      git(repo, 'add', '-A');
      git(repo, 'commit', '-qm', 'other work');
      git(repo, 'push', '-q', bare, `HEAD:refs/heads/${branch}`);
      git(repo, 'reset', '-q', '--hard', 'HEAD~1');
    },
    /** From now on the remote cannot be fetched. */
    breakRemote: () => rmSync(bare, { recursive: true, force: true }),
  };
}

// ---------------------------------------------------------------- the fake hosts
/**
 * What the host answers. state: { requests: [request], text?, listError?, name? (the repo's name now) }
 * request: { number, files: [path or { path, removed }], version?, sha?, ref?, repo? (GitHub: full name, null = deleted fork),
 *            project? (GitLab: source project id; the target is 1), filesError?, manifestText? }
 * A request with a version changed the manifest, so the manifest is among its files, as on the real hosts.
 * text: the answer to every call. Any path that the contract does not name fails, as an unknown address does.
 */
export function answer(host, state, args) {
  if (args[0] !== 'api') throw new Error(`unknown command ${JSON.stringify(args)}`);
  const address = args.find(a => /^\/?(repos|projects)\//.test(a));
  if (!address) throw new Error('no address in the arguments');
  if (state.text !== undefined) return state.text;
  const [path, query = ''] = address.replace(/^\//, '').split('?');
  const q = new URLSearchParams(query);
  const paged = list => { const size = Math.min(100, Number(q.get('per_page') ?? 20)), at = Number(q.get('page') ?? 1); return JSON.stringify(list.slice((at - 1) * size, at * size)); };
  const missing = () => { throw new Error(`HTTP 404: Not Found (${address})`); };
  const shaOf = r => r.sha ?? `${r.number}`.padStart(40, '0');
  const requests = state.requests ?? [];
  const listed = open => { if (state.listError) throw new Error(state.listError); if (q.get('state') !== open) throw new Error('HTTP 422: state'); };
  const filesOf = (number, shape) => {
    const r = requests.find(x => x.number === Number(number)) ?? missing();
    if (r.filesError) throw r.filesError instanceof Error ? r.filesError : new Error(r.filesError);
    return paged([...(r.files ?? []), ...(r.version === undefined && r.manifestText === undefined ? [] : ['.claude-plugin/plugin.json'])].map(f => (typeof f === 'string' ? { path: f, removed: false } : f)).map(shape));
  };
  const manifestOf = found => {
    if (!found || (found.version === undefined && found.manifestText === undefined)) return missing();
    return found.manifestText ?? manifest(found.version);
  };
  let m;
  if (host === 'gh') {
    if (path === 'repos/acme/web/pulls') {
      listed('open');
      return paged(requests.map(r => ({ number: r.number, head: { sha: shaOf(r), ref: r.ref ?? `branch-${r.number}`, repo: r.repo === null ? null : { full_name: r.repo ?? state.name ?? 'acme/web' } }, base: { repo: { full_name: state.name ?? 'acme/web' } } })));
    }
    if ((m = /^repos\/acme\/web\/pulls\/(\d+)\/files$/.exec(path))) return filesOf(m[1], f => ({ filename: f.path, status: f.removed ? 'removed' : 'added' }));
    if (path === 'repos/acme/web/contents/.claude-plugin/plugin.json') {
      if (!args.some(a => /raw/.test(a))) return JSON.stringify({ name: 'plugin.json', encoding: 'base64' });
      return manifestOf(requests.find(r => shaOf(r) === q.get('ref')));
    }
    return missing();
  }
  const project = encodeURIComponent(state.project ?? 'acme/web');
  if (path === `projects/${project}/merge_requests`) {
    listed('opened');
    return paged(requests.map(r => ({ iid: r.number, sha: shaOf(r), source_branch: r.ref ?? `branch-${r.number}`, source_project_id: r.project ?? 1, target_project_id: 1 })));
  }
  if (path.startsWith(`projects/${project}/merge_requests/`) && (m = /\/merge_requests\/(\d+)\/diffs$/.exec(path))) return filesOf(m[1], f => ({ new_path: f.path, deleted_file: !!f.removed }));
  if ((m = /^projects\/(\d+)\/repository\/files\/\.claude-plugin%2Fplugin\.json\/raw$/.exec(path))) {
    return manifestOf(requests.find(r => shaOf(r) === q.get('ref') && (r.project ?? 1) === Number(m[1])));
  }
  return missing();
}

/** The fake as a function `(args, cwd) => text`; `.calls` keeps [args, cwd] of each call. */
export function fakeApi(host, state) {
  const calls = [];
  return Object.assign((args, cwd) => { calls.push([args, cwd]); return answer(host, state, args); }, { calls });
}

/**
 * A PATH folder with git, node and the fake CLIs in `hosts` ({ gh: state, glab: state }); no other gh or glab can be found through it.
 * -> { path, calls() }: calls() lists what the fakes were started with.
 */
export function fakeBin(hosts = {}) {
  const dir = tempPath('bin'), log = join(dir, 'calls.jsonl');
  mkdirSync(dir, { recursive: true });
  const realGit = process.env.PATH.split(delimiter).map(d => join(d, 'git')).find(f => existsSync(f));
  writeFileSync(join(dir, 'git'), `#!/bin/sh\nexec "${realGit}" "$@"\n`, { mode: 0o755 });
  symlinkSync(process.execPath, join(dir, 'node'));
  for (const [host, state] of Object.entries(hosts)) {
    writeFileSync(join(dir, `${host}.json`), JSON.stringify(state));
    writeFileSync(join(dir, host), `#!/usr/bin/env node
const fs = require('node:fs');
const args = process.argv.slice(2);
fs.appendFileSync(${JSON.stringify(log)}, JSON.stringify([${JSON.stringify(host)}, ...args]) + '\\n');
import(${JSON.stringify(import.meta.url)}).then(kit => {
  try { process.stdout.write(kit.answer(${JSON.stringify(host)}, JSON.parse(fs.readFileSync(${JSON.stringify(join(dir, `${host}.json`))}, 'utf8')), args)); }
  catch (e) { process.stderr.write(e.message + '\\n'); process.exitCode = 1; }
});
`, { mode: 0o755 });
  }
  return { path: dir, calls: () => (existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n').map(l => JSON.parse(l)) : []) };
}

// ---------------------------------------------------------------- dod.mjs
/** Runs dod.mjs in the repo with only `bin` on PATH. -> { code, out, err, json } */
export function runDod(world, bin, args, { env = {}, cwd = world.repo } = {}) {
  const clean = { ...process.env };
  for (const k of ['DOD_FREE_NUMBERS_ENABLED', 'CLAUDE_CODE_SESSION_ID', 'DOD_GUARD']) delete clean[k];
  const r = spawnSync(process.execPath, [DOD_MJS, ...args], {
    cwd, encoding: 'utf8',
    env: { ...clean, REVIEW_PAGE_LANGUAGE: 'en', DOD_MARKER_DIR: join(world.dir, 'm'), DOD_RUN_BASE: join(world.dir, 'r'), DOD_CONFIG_DIR: join(world.dir, 'c'), DOD_ADR_PRECOMMIT_HOOK_ENABLED: 'false', PATH: bin.path, ...env },
  });
  return { code: r.status, out: r.stdout, err: r.stderr, json: (() => { try { return JSON.parse(r.stdout); } catch { return null; } })() };
}

const QUESTIONS = `Q1: Which pages get the button?
(A) both
  + one consistent feature
  - two pages to test
(B) sales only
  + smaller change
  - stock users ask again
recommended: A
time: t
`;
/** Opens a DoD session for the slug `report-export` and gives the command that writes its ADR: adr([...more args], opts). */
export function openSession(world, bin) {
  const session = ['--session', 'numbers-kit'];
  const opened = runDod(world, bin, ['open', '--repo', world.repo, '--slug', 'report-export', ...session]);
  if (opened.code !== 0) throw new Error(`open failed: ${opened.out}${opened.err}`);
  const { run } = opened.json, u = { kind: 'user', ref: 'A1', quote: 'A', question: 'Q1' };
  writeFileSync(join(run, 'ticket.md'), 'title: Export reports\n');
  writeFileSync(join(run, 'questions.md'), QUESTIONS);
  writeFileSync(join(run, 'answers.md'), 'A1: A\ntime: t\n');
  writeFileSync(join(run, 'dod.json'), JSON.stringify({
    slug: 'report-export', title: 'Report export', touches: ['src/**'],
    items: [{ id: 'AC1', text: 'the export button is on both pages', source: u }],
    required: { featureFlag: { value: 'none', source: u }, backwardCompat: { value: 'no API change', source: u }, nonGoals: { value: ['xlsx'], source: u }, verifyEnv: { value: '[cloud]', source: u }, testTiers: { value: ['e2e'], source: u } },
    why: { text: 'users cannot download the report', source: { kind: 'ticket', ref: '#42', quote: 'title: Export reports' } },
    outcomes: [{ id: 'O1', metric: 'reports that download', baseline: '0', target: 'sales', provenBy: ['AC1'], source: u }],
    costOfInaction: { text: 'reports are copied by hand', source: u },
    unconfirmed: [],
  }));
  return (more = [], opts) => runDod(world, bin, ['adr', '--dod', join(run, 'dod.json'), ...session, ...more], opts);
}
