// Shared by the end-to-end tests of gate.mjs (ADR 0036): the fixture of testkit.mjs with bare remotes, a clone that plays the developer and a
// fake `gh` program that keeps its pull requests, comments and statuses in gh.json. No network and no model.
import assert from 'node:assert/strict';
import { chmodSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashAt } from '../change.mjs';
import { RUN_USD, commitAll, expectCode, fixture, git, json, put, putCase } from './testkit.mjs';

export const GATE = join(dirname(fileURLToPath(import.meta.url)), '..', 'gate.mjs');
export const REPO = 'owner/skills';
const ALPHA = join('skills', 'alpha', 'SKILL.md');
const FILL = 'Filler text that no case asks for.\n';
export const FULL_USD = 12 * RUN_USD, PRACTICE_USD = 9 * RUN_USD; // alpha has 3 practice cases and 1 hidden one

// Knows `gh api [-X METHOD] <path> [-f k=v | -F body=@file]...`; anything else is an error. fail in gh.json: a part of a path that must fail.
const FAKE_GH = `#!/usr/bin/env node
const fs = require('node:fs'), path = require('node:path'), file = path.join(__dirname, 'gh.json');
const state = JSON.parse(fs.readFileSync(file, 'utf8')), args = process.argv.slice(2), fields = {};
const die = m => { console.error('fake gh: ' + m); process.exit(1); };
if (args.shift() !== 'api') die('only api');
let method = 'GET', url = null;
while (args.length) {
  const a = args.shift();
  if (a === '-X') method = args.shift();
  else if (a === '-f' || a === '-F') { const [, k, v] = /^(\\w+)=([\\s\\S]*)$/.exec(args.shift()); fields[k] = a === '-F' && v[0] === '@' ? fs.readFileSync(v.slice(1), 'utf8') : v; }
  else if (url === null) url = a; else die('unknown ' + a);
}
if (state.fail && url.includes(state.fail)) die('HTTP 502');
const [where, query = ''] = url.split('?'), q = new URLSearchParams(query), base = 'repos/${REPO}/';
if (!where.startsWith(base)) die('other repo ' + where);
const [kind, id, sub] = where.slice(base.length).split('/');
const page = list => { const n = Number(q.get('per_page')), p = Number(q.get('page')); if (!n || !p) die('no page'); return list.slice((p - 1) * n, p * n); };
const say = o => { fs.writeFileSync(file, JSON.stringify(state, null, 1)); console.log(JSON.stringify(o)); };
if (method === 'GET' && kind === 'pulls' && !id) say(page(state.pulls.filter(p => p.state === q.get('state') && (!q.get('base') || p.base.ref === q.get('base')))));
else if (method === 'GET' && kind === 'pulls') { const p = state.pulls.find(x => x.number === Number(id)); if (p) say(p); else die('HTTP 404'); }
else if (kind === 'issues' && sub === 'comments' && method === 'GET') say(page(state.comments[id] || []));
else if (kind === 'issues' && sub === 'comments' && method === 'POST') {
  const at = new Date(1.7e12 + 1000 * state.clock++).toISOString();
  const c = { user: { login: 'Owner' }, body: fields.body, created_at: at, updated_at: at };
  (state.comments[id] = state.comments[id] || []).push(c);
  say(c);
} else if (kind === 'statuses' && method === 'POST') { state.statuses.push({ sha: id, ...fields }); say({}); }
else die('unknown call ' + method + ' ' + url);
`;

/** The start of each gate fixture, made one time for each process and then copied: remotes, clone and baseline take about 50 git processes. */
let gateWorld = null;
async function makeGateWorld() {
  const fx = fixture(), { base, repo, hidden } = fx, fake = join(base, 'gh'), dev = join(base, 'dev');
  put(join(repo, ALPHA), `---\nname: alpha\ndescription: tiny\n---\nSee rules/r.md.\n${['one', 'two', 'three'].map(n => `Say alpha-${n}.\n`).join('')}${FILL}`);
  putCase(join(repo, 'evals'), 'alpha', 'four', 'alpha-four');
  const r = await fx.exam('run', '--commit', commitAll(repo, 'text'), '--hidden', hidden);
  expectCode(r, 0);
  const table = json(join(r.out.run, 'table.json'));
  put(join(repo, 'tools', 'exam', 'baseline.json'), table);
  commitAll(repo, 'baseline');
  const share = (folder, bare, branch) => {
    git(base, 'init', '-q', '--bare', '-b', 'main', bare);
    git(join(base, bare), 'config', 'receive.autogc', 'false');
    git(folder, 'remote', 'add', 'origin', join(base, bare));
    git(folder, 'push', '-q', '-u', 'origin', `${branch}:main`);
  };
  share(repo, 'skills.git', 'HEAD');
  share(hidden, 'exam.git', 'main');
  git(repo, 'config', 'branch.exam/work.exam', 'hidden');
  git(repo, 'config', 'branch.exam/work.examHidden', hidden);
  git(base, 'clone', '-q', join(base, 'skills.git'), 'dev');
  for (const [key, value] of [['user.name', 'd'], ['user.email', 'd@example.invalid'], ['commit.gpgsign', 'false'], ['maintenance.auto', 'false']]) git(dev, 'config', key, value);
  put(join(fake, 'package.json'), { type: 'commonjs' });
  put(join(fake, 'gh'), FAKE_GH);
  chmodSync(join(fake, 'gh'), 0o755);
  put(join(fake, 'gh.json'), { clock: 0, pulls: [], comments: {}, statuses: [] });
  // a copy starts with no exam run and no call of the fake
  rmSync(fx.cache, { recursive: true, force: true });
  rmSync(join(base, 'fake', 'calls.jsonl'));
  return { base, table };
}

/** settings: keys to change; the skill alpha of main fails its case `four`. */
export async function gateFixture({ settings = null } = {}) {
  const { base: from, table: start } = await (gateWorld ??= makeGateWorld()), table = structuredClone(start);
  const fx = fixture({ from }), { base, repo, hidden } = fx, fake = join(base, 'gh'), dev = join(base, 'dev'), alpha = ALPHA;
  for (const folder of [repo, hidden, dev]) { // the paths of the remotes and of the hidden folder
    const file = join(folder, '.git', 'config');
    put(file, readFileSync(file, 'utf8').replaceAll(from, base));
  }
  if (settings) {
    const file = join(repo, 'tools', 'exam', 'settings.json');
    put(file, { ...json(file), ...settings });
    commitAll(repo, 'settings');
    git(repo, 'push', '-q', 'origin', 'HEAD:main');
    git(dev, 'pull', '-q', '--ff-only');
  }
  const ghFile = join(fake, 'gh.json');
  const gh = change => { const s = json(ghFile); if (change) { change(s); put(ghFile, s); } return s; };
  const more = { EXAM_GH_BIN: join(fake, 'gh'), GITHUB_REPOSITORY: REPO };
  const gate = (...args) => fx.start(args, { program: GATE, more }).done;
  const gateWith = (env, ...args) => fx.start(args, { program: GATE, more: { ...more, ...env } }).done;
  const push = number => { git(dev, 'push', '-q', '--force', 'origin', `HEAD:refs/pull/${number}/head`); return git(dev, 'rev-parse', 'HEAD'); };
  const edit = files => { for (const [path, to] of Object.entries(files)) put(join(dev, path), typeof to === 'function' ? to(git(dev, 'show', `HEAD:${path}`) + '\n') : to); };

  return {
    ...fx, dev, gate, gateWith, gh, table, alpha,
    /** Opens a pull request with these files (text, or old text -> new text) -> { sha, number } */
    pull(ref, files, { full_name = REPO } = {}) {
      git(dev, 'checkout', '-q', '-B', ref, 'origin/main');
      edit(files);
      commitAll(dev, ref);
      const number = gh().pulls.length + 1, sha = push(number);
      gh(s => s.pulls.push({ number, state: 'open', merged_at: null, merge_commit_sha: null, head: { ref, sha, repo: { full_name } }, base: { ref: 'main' } }));
      return { sha, number };
    },
    /** One more commit on a pull request. */
    again(number, files) {
      git(dev, 'checkout', '-q', '--detach', gh().pulls[number - 1].head.sha);
      edit(files);
      commitAll(dev, 'more');
      const sha = push(number);
      gh(s => { s.pulls[number - 1].head.sha = sha; });
      return sha;
    },
    /** A commit on main -> its sha */
    onMain(files, message = 'main') {
      git(dev, 'checkout', '-q', '-B', 'main', 'origin/main');
      edit(files);
      const sha = commitAll(dev, message);
      git(dev, 'push', '-q', 'origin', 'main');
      return sha;
    },
    /** onMain(), then the exam branch takes it over. */
    onMainAndHere(files) {
      const sha = this.onMain(files);
      git(repo, 'pull', '-q', '--ff-only', 'origin', 'main');
      return sha;
    },
    /** Squash-merges a pull request -> the commit on main */
    merge(number, { isSquash = true, isRebase = false } = {}) {
      git(dev, 'checkout', '-q', '-B', 'main', 'origin/main');
      if (isRebase) git(dev, 'merge', '-q', '--ff-only', gh().pulls[number - 1].head.sha);
      else git(dev, 'merge', '-q', ...(isSquash ? ['--squash'] : ['--no-ff', '-m', `merge ${number}`]), gh().pulls[number - 1].head.sha);
      const sha = isSquash && !isRebase ? commitAll(dev, `merge ${number}`) : git(dev, 'rev-parse', 'HEAD');
      git(dev, 'push', '-q', 'origin', 'main');
      gh(s => Object.assign(s.pulls[number - 1], { state: 'closed', merged_at: new Date(1.8e12 + 1000 * s.clock++).toISOString(), merge_commit_sha: sha }));
      return sha;
    },
    close: number => gh(s => { s.pulls[number - 1].state = 'closed'; }),
    round: n => json(join(hidden, 'rounds', `${n}.json`)),
    /** The money that the round file held before a step of the exam ran. */
    reserved(step) {
      const line = git(hidden, 'log', '--format=%H %s').split('\n').find(l => l.includes(`start ${step}`));
      return JSON.parse(git(hidden, 'show', `${line.split(' ')[0]}:rounds/${/Round (\d+)/.exec(line)[1]}.json`)).reservedUsd;
    },
    /** A round as the remote has it: what survives a lost container. */
    remoteRound: n => JSON.parse(git(join(base, 'exam.git'), 'show', `main:rounds/${n}.json`)),
  };
}

// the edits of alpha that the tests use
export const ADD = text => `${text}Say alpha-four.\n`;
export const CUT = text => text.replace(FILL, '');
export const BREAK = text => text.replace('Say alpha-one.\n', '');
/** Breaks only what the hidden case asks for, and helps the practice side. */
export const SPOIL = text => ADD(text).replace('Say alpha-three.\n', '');
export const plugin = version => ({ '.claude-plugin/plugin.json': { name: 'tiny', version } });

export const near = (got, want, label) => assert.ok(Math.abs(got - want) < 1e-6, `${label ?? 'cost'}: got ${got}, want ${want}`);
export const refused = (r, reason) => { expectCode(r, 1); assert.equal(r.out.ok, false); assert.match(r.out.reasons.join('\n'), reason); };
/** A fixture with an open round. */
export async function opened(options) {
  const fx = await gateFixture(options);
  expectCode(await fx.gate('start'), 0);
  return fx;
}
/** A fixture whose first round merged an add; -> { fx, number, merged } */
export async function mergedRound(how) {
  const fx = await opened(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD, ...plugin('0.0.2') });
  for (const args of [['try', '--commit', sha], ['final', '--commit', sha], ['post', '--pr', String(number)]]) expectCode(await fx.gate(...args), 0);
  return { fx, number, merged: fx.merge(number, how) };
}

/** A fixture on main, as CI has it: no exam mark. */
export async function ciFixture(options) {
  const fx = await gateFixture(options);
  git(fx.repo, 'checkout', '-q', '-b', 'ci');
  /** What the exam session would post for a commit; over changes the result. */
  const result = (sha, { scores = { four: 1, one: 1, two: 1 }, ...over } = {}) => {
    const row = fx.table.skills.alpha, list = Object.values(scores), one = r => ({ ...fx.table, skills: { alpha: r } });
    git(fx.repo, 'fetch', '-q', 'origin', sha);
    const now = { ...row, hash: hashAt(fx.repo, sha, 'alpha'), practice: { ...row.practice, score: Math.round((list.reduce((a, b) => a + b, 0) / list.length) * 1e4) / 1e4, cases: scores } };
    return { version: 1, round: 1, commit: sha, candidates: 1, spentUsd: 1, cutCase: null, before: one(row), after: { ...one(now), commit: sha }, ...over };
  };
  let clock = 0;
  const say = (number, body, over = {}) => fx.gh(s => {
    const at = `2026-01-01T00:00:${String(clock++).padStart(2, '0')}Z`;
    (s.comments[number] ??= []).push({ user: { login: 'owner' }, body, created_at: at, updated_at: at, ...over });
  });
  return {
    ...fx, result, say,
    /** The check of one pull request -> [state, description], or null when there is none. */
    async check(number) {
      const before = fx.gh().statuses.length, r = await fx.gate('ci', '--pr', String(number));
      expectCode(r, 0);
      const set = fx.gh().statuses.slice(before);
      assert.deepEqual(set.map(s => [s.sha, s.state, s.description]), r.out.checks.map(c => [c.commit, c.state, c.description]));
      assert.ok(set.every(s => s.context === 'exam-gate' && s.description.length <= 140));
      return set.length ? [set[0].state, set[0].description] : null;
    },
  };
}
/** Asserts that a check is red with this reason. */
export const red = ([state, description], reason, label) => { assert.equal(state, 'failure', label); assert.match(description, reason, label); };
