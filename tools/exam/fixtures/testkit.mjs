// Shared by the end-to-end tests of the exam tools: a temp repo with two tiny skills, a hidden folder that is its own git repo, and a fake
// `claude` program (ADR 0035). The fake passes a case when the skill text holds the token that the prompt asks for. No model is called.
import { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { hashCases, loadCases } from '../exam.mjs';

export const EXAM = join(dirname(fileURLToPath(import.meta.url)), '..', 'exam.mjs');
export const TEMP = [], CHILDREN = new Set();
after(() => {
  for (const c of CHILDREN) c.kill('SIGKILL');
  for (const d of TEMP) rmSync(d, { recursive: true, force: true, maxRetries: 5 });
});
export const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_') && !k.startsWith('EXAM_')));
export const git = (cwd, ...args) => execFileSync('git', args, { cwd, env: ENV, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
export const json = file => JSON.parse(readFileSync(file, 'utf8'));
export const put = (file, data) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, typeof data === 'string' ? data : `${JSON.stringify(data, null, 2)}\n`); };

export const SECRET = /velvet|WALRUS/; // a part of each hidden case name and of each hidden prompt
export const PRACTICE = ['alpha/one', 'alpha/two', 'beta/one', 'beta/two'];
export const RUN_USD = 0.01;
/** Tests of one file that run at the same time. With no limit they start so many programs that the other test files of a CI job get no CPU. */
export const TESTS_AT_ONCE = 3;
export const SETTINGS = {
  model: 'fake-model-1', runsPerCase: 3, maxTurns: 15, practiceMin: 2, hiddenCount: 1, costMaxUsd: 7, concurrency: 2, examRepo: 'owner/skills-exam',
  judged: ['skills/**', 'rules/*.md', '.claude/skills/improve/**'], locked: ['evals/**', 'tools/exam/**'], loop: { linesMax: 60, candidatesMax: 3, costMaxUsd: 20 }, textCapBytes: 100000, textRoomBytes: 5,
};

// The fake reads control.json next to it: flaky {<dir>: [score per run] of the first time}, error {<dir>: text}, skip [<dir>], hold: <file>, crash: <exit code>, result: {keys that replace those of the result}, version: text of --version.
// calls.jsonl gets one line per call. A flag that the contract does not name is an error.
const FAKE = `#!/usr/bin/env node
const fs = require('node:fs'), path = require('node:path');
const argv = process.argv.slice(2);
const control = JSON.parse(fs.readFileSync(path.join(__dirname, 'control.json'), 'utf8'));
if (argv[0] === '--version') { console.log(control.version || '2.1.357 (Claude Code)'); process.exit(0); }
const die = m => { console.error('fake claude: ' + m); process.exit(64); };
if (argv[0] !== 'plugin' || argv[1] !== 'eval') die('unknown command ' + argv.join(' '));
const plugin = argv[2], o = {}, WITH = ['--ablation', '--runs', '-j', '--model', '--max-cost-usd', '--json'], BARE = ['--trust-plugin', '--no-publish'];
for (let i = 3; i < argv.length; i++) {
  if (BARE.includes(argv[i])) o[argv[i]] = true;
  else if (WITH.includes(argv[i])) o[argv[i]] = argv[++i];
  else die('unknown flag ' + argv[i]);
}
for (const f of [...WITH, ...BARE]) if (o[f] === undefined) die('missing flag ' + f);
if (!fs.existsSync(path.join(plugin, '.claude-plugin', 'plugin.json'))) die('no plugin manifest');
const log = path.join(__dirname, 'calls.jsonl');
const before = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').split('\\n').filter(Boolean).flatMap(l => JSON.parse(l).dirs) : [];
const dirs = ['practice', 'hidden'].flatMap(k => {
  const base = path.join(plugin, 'evals', k);
  return fs.existsSync(base) ? fs.readdirSync(base).sort().map(n => 'evals/' + k + '/' + n) : [];
});
if (!dirs.length) die('no eval cases');
fs.appendFileSync(log, JSON.stringify({ dirs, skills: fs.existsSync(path.join(plugin, 'skills')), graders: Object.fromEntries(dirs.map(d => [d, fs.readdirSync(path.join(plugin, d, 'graders')).sort()])), flags: o, pid: process.pid, rules: fs.existsSync(path.join(plugin, 'rules', 'r.md')) }) + '\\n');
if (control.crash) process.exit(control.crash);
const runs = Number(o['--runs']), cases = [];
let costUsd = 0, partial = false;
for (const dir of dirs) {
  const text = fs.readFileSync(path.join(plugin, dir, 'prompt.md'), 'utf8');
  if (!fs.readdirSync(path.join(plugin, dir, 'graders')).some(f => f.endsWith('.md'))) die('no grader');
  console.log('running ' + dir + ' ' + text);
  console.error('graded ' + dir + ' ' + text);
  if ((control.skip || []).includes(dir)) { partial = true; continue; }
  const skill = path.basename(dir).split('.')[0];
  const file = path.join(plugin, 'skills', skill, 'SKILL.md'); // the empty plugin has none: then only control.flaky gives a pass
  const known = fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes(/Token: (\\S+)/.exec(text)[1]);
  const flaky = !before.includes(dir) && control.flaky && control.flaky[dir];
  const error = (control.error && control.error[dir]) || null;
  const list = Array.from({ length: runs }, (_, i) => {
    const score = error ? 0 : flaky ? flaky[i] : known ? 1 : 0;
    costUsd += ${RUN_USD};
    return { score, passed: score === 1, error, costUsd: ${RUN_USD} };
  });
  const score = list.reduce((n, r) => n + r.score, 0) / runs;
  cases.push({ name: path.basename(dir), dir, arms: { with: list }, aggregates: { score, passRate: list.filter(r => r.passed).length / runs } });
}
const finish = () => {
  fs.writeFileSync(o['--json'], JSON.stringify({ schemaVersion: 1, claudeVersion: '2.1.357', costUsd, partial, partialReason: partial ? 'cost ceiling' : null, cases, ...control.result }));
  process.exit(partial ? 2 : cases.every(c => c.aggregates.passRate === 1) ? 0 : 1);
};
if (control.hold) { const t = setInterval(() => { if (!fs.existsSync(control.hold)) { clearInterval(t); finish(); } }, 20); } else finish();
`;

/** Writes one case folder; its prompt asks for the token. */
export function putCase(base, skill, name, token, extra = '') {
  put(join(base, skill, name, 'prompt.md'), `---\nname: ${name}\nmax_turns: 5\n---\n${extra}Token: ${token}\nCase ${skill} ${name}\n`);
  put(join(base, skill, name, 'graders', 'g.md'), '---\ntype: regex\n---\nok\n');
}
export function repoAt(dir) {
  mkdirSync(dir, { recursive: true });
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'config', 'user.name', 't');
  git(dir, 'config', 'user.email', 't@example.invalid');
  git(dir, 'config', 'commit.gpgsign', 'false');
  git(dir, 'config', 'maintenance.auto', 'false'); // no extra process after each commit and fetch
}
export const commitAll = (dir, message) => { git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', message); return git(dir, 'rev-parse', 'HEAD'); };

export const tempDir = () => { const d = realpathSync(mkdtempSync(join(tmpdir(), 'exam-e2e-'))); TEMP.push(d); return d; };
const partsOf = base => ({ repo: join(base, 'repo'), hidden: join(base, 'skills-exam'), fake: join(base, 'fake'), cache: join(base, 'cache') });

/** tools/exam/bare.json as after a check in which no case passed with no skill (ADR 0045). */
export function goodResults(repo, hidden) {
  const { model, runsPerCase: runs } = SETTINGS, cases = loadCases(repo, hidden, ['alpha', 'beta']);
  const all = cases.filter(c => !c.hidden).map(c => [`${c.skill}/${c.name}`, { hash: hashCases([c]), model, runs, passed: 0 }]);
  const line = skill => ({ hash: hashCases(cases.filter(c => c.hidden && c.skill === skill)), model, cases: 1, weak: 0 });
  return { version: 1, practice: Object.fromEntries(all), hidden: { alpha: line('alpha'), beta: line('beta') } };
}

/** The files and repos of a fixture, made one time for each process and then copied: a copy starts no git process. */
let world = null;
function makeWorld() {
  const base = tempDir(), { repo, hidden, fake } = partsOf(base);
  repoAt(repo);
  put(join(repo, '.claude-plugin', 'plugin.json'), { name: 'tiny', version: '0.0.1' });
  put(join(repo, 'hooks', 'hooks.json'), { hooks: {} });
  put(join(repo, 'lib', 'x.mjs'), 'export {};\n');
  put(join(repo, 'rules', 'r.md'), '# rule\n');
  for (const skill of ['alpha', 'beta']) {
    put(join(repo, 'skills', skill, 'SKILL.md'), `---\nname: ${skill}\ndescription: tiny\n---\n${['one', 'two', 'three'].map(n => `Say ${skill}-${n}.\n`).join('')}`);
    for (const n of ['one', 'two']) putCase(join(repo, 'evals'), skill, n, `${skill}-${n}`);
    putCase(join(hidden, 'cases'), skill, `velvet-${skill}`, `${skill}-three`, 'WALRUS question. ');
  }
  put(join(repo, 'tools', 'exam', 'settings.json'), SETTINGS);
  put(join(repo, 'tools', 'exam', 'damage.json'), [
    { id: 'cut-one', skill: 'alpha', file: 'skills/alpha/SKILL.md', cut: 'Say alpha-one.\n' },
    { id: 'cut-gone', skill: 'alpha', file: 'skills/alpha/SKILL.md', cut: 'text that is not there' },
    { id: 'cut-twice', skill: 'alpha', file: 'skills/alpha/SKILL.md', cut: 'Say alpha-' },
  ]);
  put(join(repo, 'tools', 'exam', 'bare.json'), goodResults(repo, hidden));
  const sha = commitAll(repo, 'start');
  git(repo, 'update-ref', 'refs/remotes/origin/main', sha);
  git(repo, 'checkout', '-q', '-b', 'exam/work');
  repoAt(hidden);
  commitAll(hidden, 'hidden cases');
  const bin = join(fake, 'claude');
  put(bin, FAKE);
  put(join(fake, 'package.json'), { type: 'commonjs' });
  chmodSync(bin, 0o755);
  put(join(fake, 'control.json'), {});
  return { base, sha };
}

/** A repo on branch exam/work, the hidden repo, the fake program, and helpers bound to them. from: another folder to copy, with the same parts. */
export function fixture({ from = (world ??= makeWorld()).base } = {}) {
  const base = tempDir(), { repo, hidden, fake, cache } = partsOf(base), bin = join(fake, 'claude');
  cpSync(from, base, { recursive: true });
  const { sha } = world ??= makeWorld();
  const control = c => put(join(fake, 'control.json'), c);
  const env = { ...ENV, EXAM_CLAUDE_BIN: bin, EXAM_CACHE_DIR: cache };
  const start = (args, { program = EXAM, cwd = repo, more = {} } = {}) => {
    const child = spawn(process.execPath, [program, ...args], { cwd, env: { ...env, ...more }, stdio: ['ignore', 'pipe', 'pipe'] });
    CHILDREN.add(child);
    let stdout = '', stderr = '';
    child.stdout.on('data', d => { stdout += d; });
    child.stderr.on('data', d => { stderr += d; });
    const done = new Promise((resolve, reject) => {
      child.on('error', reject);
      child.on('close', code => { CHILDREN.delete(child); resolve({ code, stdout, stderr, all: stdout + stderr, out: parsed(stdout) }); });
    });
    return { child, done };
  };
  const calls = () => (existsSync(join(fake, 'calls.jsonl')) ? readFileSync(join(fake, 'calls.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : []);
  const exam = (...args) => start(args).done;
  return {
    base, repo, hidden, sha, cache, env, control, start, calls, exam,
    asked: (from = 0) => calls().slice(from).flatMap(c => c.dirs),
    run: (...args) => exam('run', '--commit', sha, '--hidden', hidden, ...args),
  };
}
function parsed(stdout) { try { return JSON.parse(stdout.trim().split('\n').at(-1)); } catch { return null; } }
export const tableOf = r => json(join(r.out.run, 'table.json'));
export const expectCode = (r, code) => assert.equal(r.code, code, `exit ${r.code}: ${r.all}`);
/** Polls until ready() is true; throws after the limit. */
export async function until(ready, what, limitMs = 15000) {
  const end = Date.now() + limitMs;
  while (!ready()) {
    if (Date.now() > end) throw new Error(`waited too long for ${what}`);
    await new Promise(r => setImmediate(r));
  }
}
export const dirOf = (kind, id) => `evals/${kind}/${id.replace('/', '.')}`;

