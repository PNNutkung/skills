// End-to-end tests of exam.mjs: a temp repo with two tiny skills, a hidden folder that is its own git repo, and a fake `claude` program (ADR 0035).
// The fake passes a case when the skill text holds the token that the prompt asks for, so a damaged skill really scores lower. No model is called.
// Run: node --test tools/exam/exam.e2e.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EXAM = join(dirname(fileURLToPath(import.meta.url)), 'exam.mjs');
const TEMP = [], CHILDREN = new Set();
after(() => {
  for (const c of CHILDREN) c.kill('SIGKILL');
  for (const d of TEMP) rmSync(d, { recursive: true, force: true, maxRetries: 5 });
});
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_') && !k.startsWith('EXAM_')));
const git = (cwd, ...args) => execFileSync('git', args, { cwd, env: ENV, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const json = file => JSON.parse(readFileSync(file, 'utf8'));
const put = (file, data) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, typeof data === 'string' ? data : `${JSON.stringify(data, null, 2)}\n`); };

const SECRET = /velvet|WALRUS/; // a part of each hidden case name and of each hidden prompt
const PRACTICE = ['alpha/one', 'alpha/two', 'beta/one', 'beta/two'];
const RUN_USD = 0.01;
const SETTINGS = {
  model: 'fake-model-1', runsPerCase: 3, maxTurns: 15, practiceMin: 2, hiddenCount: 1, costMaxUsd: 7, concurrency: 2, examRepo: 'owner/skills-exam',
  judged: ['skills/**', 'rules/*.md'], locked: ['evals/**', 'tools/exam/**'],
};

// The fake reads control.json next to it: flaky {<dir>: [score per run] of the first time}, error {<dir>: text}, skip [<dir>], hold: <file>, crash: <exit code>.
// calls.jsonl gets one line per call. A flag that the contract does not name is an error.
const FAKE = `#!/usr/bin/env node
const fs = require('node:fs'), path = require('node:path');
const argv = process.argv.slice(2);
if (argv[0] === '--version') { console.log('2.1.357 (Claude Code)'); process.exit(0); }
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
const control = JSON.parse(fs.readFileSync(path.join(__dirname, 'control.json'), 'utf8'));
const log = path.join(__dirname, 'calls.jsonl');
const before = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').split('\\n').filter(Boolean).flatMap(l => JSON.parse(l).dirs) : [];
const dirs = ['practice', 'hidden'].flatMap(k => {
  const base = path.join(plugin, 'evals', k);
  return fs.existsSync(base) ? fs.readdirSync(base).sort().map(n => 'evals/' + k + '/' + n) : [];
});
if (!dirs.length) die('no eval cases');
fs.appendFileSync(log, JSON.stringify({ dirs, flags: o, pid: process.pid, rules: fs.existsSync(path.join(plugin, 'rules', 'r.md')) }) + '\\n');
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
  const known = fs.readFileSync(path.join(plugin, 'skills', skill, 'SKILL.md'), 'utf8').includes(/Token: (\\S+)/.exec(text)[1]);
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
  fs.writeFileSync(o['--json'], JSON.stringify({ schemaVersion: 1, claudeVersion: '2.1.357', costUsd, partial, partialReason: partial ? 'cost ceiling' : null, cases }));
  process.exit(partial ? 2 : cases.every(c => c.aggregates.passRate === 1) ? 0 : 1);
};
if (control.hold) { const t = setInterval(() => { if (!fs.existsSync(control.hold)) { clearInterval(t); finish(); } }, 20); } else finish();
`;

/** Writes one case folder; its prompt asks for the token. */
function putCase(base, skill, name, token, extra = '') {
  put(join(base, skill, name, 'prompt.md'), `---\nname: ${name}\nmax_turns: 5\n---\n${extra}Token: ${token}\nCase ${skill} ${name}\n`);
  put(join(base, skill, name, 'graders', 'g.md'), '---\ntype: regex\n---\nok\n');
}
function repoAt(dir) {
  mkdirSync(dir, { recursive: true });
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'config', 'user.name', 't');
  git(dir, 'config', 'user.email', 't@example.invalid');
  git(dir, 'config', 'commit.gpgsign', 'false');
}
const commitAll = (dir, message) => { git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', message); return git(dir, 'rev-parse', 'HEAD'); };

/** A repo on branch exam/work, the hidden repo, the fake program, and helpers bound to them. */
function fixture() {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'exam-e2e-')));
  TEMP.push(base);
  const repo = join(base, 'repo'), hidden = join(base, 'skills-exam'), fake = join(base, 'fake'), cache = join(base, 'cache');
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
  const sha = commitAll(repo, 'start');
  git(repo, 'update-ref', 'refs/remotes/origin/main', sha);
  git(repo, 'checkout', '-q', '-b', 'exam/work');
  repoAt(hidden);
  commitAll(hidden, 'hidden cases');
  const bin = join(fake, 'claude');
  put(bin, FAKE);
  put(join(fake, 'package.json'), { type: 'commonjs' });
  chmodSync(bin, 0o755);
  const control = c => put(join(fake, 'control.json'), c);
  control({});
  const env = { ...ENV, EXAM_CLAUDE_BIN: bin, EXAM_CACHE_DIR: cache };
  const start = args => {
    const child = spawn(process.execPath, [EXAM, ...args], { cwd: repo, env, stdio: ['ignore', 'pipe', 'pipe'] });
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
const tableOf = r => json(join(r.out.run, 'table.json'));
const expectCode = (r, code) => assert.equal(r.code, code, `exit ${r.code}: ${r.all}`);
/** Polls until ready() is true; throws after the limit. */
async function until(ready, what, limitMs = 15000) {
  const end = Date.now() + limitMs;
  while (!ready()) {
    if (Date.now() > end) throw new Error(`waited too long for ${what}`);
    await new Promise(r => setImmediate(r));
  }
}
const dirOf = (kind, id) => `evals/${kind}/${id.replace('/', '.')}`;

/** One pass through all commands; the tests below read its steps. */
let shared;
const flow = () => (shared ??= (async () => {
  const fx = fixture(), s = { fx };
  s.open = await fx.exam('open', '--hidden', fx.hidden);
  s.mark = git(fx.repo, 'config', 'branch.exam/work.exam');
  s.check = await fx.exam('check', '--hidden', fx.hidden);
  s.run = await fx.run();
  s.runCalls = fx.calls();
  s.early = await fx.exam('baseline', '--run', s.run.out.run);
  s.earlyFile = existsSync(join(fx.repo, 'tools', 'exam', 'baseline.json'));
  s.headBefore = git(fx.hidden, 'rev-parse', 'HEAD');
  s.save = await fx.exam('save', '--run', s.run.out.run);
  s.baseline = await fx.exam('baseline', '--run', s.run.out.run);
  s.same = await fx.exam('compare', '--run', s.run.out.run);
  s.fresh = await fx.exam('table-check', '--file', join(s.run.out.run, 'table.json'));
  s.damaged = await fx.run('--damage', 'cut-one');
  s.lower = await fx.exam('compare', '--run', s.damaged.out.run);
  const file = join(fx.repo, 'tools', 'exam', 'baseline.json');
  const kept = readFileSync(file, 'utf8');
  s.saveDamaged = await fx.exam('save', '--run', s.damaged.out.run);
  s.savedAs = git(fx.hidden, 'log', '-1', '--format=%s');
  s.badBaseline = await fx.exam('baseline', '--run', s.damaged.out.run);
  s.baselineKept = readFileSync(file, 'utf8') === kept;
  s.baselineText = kept;
  return s;
})());

describe('exam commands', { concurrency: true }, () => {
  describe('one whole exam', { concurrency: true }, () => {
    // LockHook / happy
    it('should mark the branch in the git config when the exam is opened', async () => {
      const s = await flow();
      expectCode(s.open, 0);
      assert.equal(s.mark, 'hidden');
      assert.equal(realpathSync(git(s.fx.repo, 'config', 'branch.exam/work.examHidden')), s.fx.hidden);
      assert.equal(git(s.fx.repo, 'status', '--porcelain', '--', 'skills', 'rules', 'evals'), '');
    });

    // Cases / happy
    it('should pass the check when each skill has its cases', async () => {
      const { check } = await flow();
      expectCode(check, 0);
      assert.equal(check.out.ok, true);
      assert.deepEqual(check.out.errors, []);
    });

    // Cases / edge
    it('should count the practice cases of each skill when the check has no hidden folder', async () => {
      const fx = fixture();
      putCase(join(fx.repo, 'evals'), 'alpha', 'extra', 'alpha-one');
      const r = await fx.exam('check');
      expectCode(r, 0);
      assert.deepEqual(r.out.skills, { alpha: { practice: 3, hidden: null }, beta: { practice: 2, hidden: null } });
    });

    // Run / edge
    it('should use the repo of the current folder when git variables name another one', async () => {
      const fx = fixture();
      fx.env.GIT_DIR = join(fx.base, 'nowhere');
      expectCode(await fx.exam('check'), 0);
    });

    // Run / edge
    it('should run nothing when another program imports the file', async () => {
      const r = spawnSync(process.execPath, ['--input-type=module', '-e', `const m = await import(${JSON.stringify(pathToFileURL(EXAM).href)}); console.log((await m.main(['check'])).out.skills.beta.practice);`], { cwd: fixture().repo, env: ENV, encoding: 'utf8' });
      assert.deepEqual([r.status, r.stdout, r.stderr], [0, '2\n', '']);
    });

    // Run / happy
    it('should score every skill for the commit when all cases ran', async () => {
      const { run, fx } = await flow();
      expectCode(run, 0);
      assert.equal(run.out.ok, true);
      assert.equal(run.stdout.trim().split('\n').length, 1);
      assert.deepEqual(readdirSync(join(run.out.run, 'raw')).sort(), ['1.json', '2.json']);
      const t = tableOf(run);
      assert.equal(t.complete, true);
      assert.equal(t.commit, fx.sha);
      for (const skill of ['alpha', 'beta']) {
        assert.deepEqual(t.skills[skill].practice, { score: 1, runs: 6, unstable: 0, cases: { one: 1, two: 1 } });
        assert.deepEqual(t.skills[skill].hidden, { score: 1, runs: 3, noise: 0 });
      }
    });

    // Run / edge
    it('should ask each case one time with the fixed settings when no case is unstable', async () => {
      const { runCalls } = await flow();
      const want = [...PRACTICE.map(id => dirOf('practice', id)), 'evals/hidden/alpha.velvet-alpha', 'evals/hidden/beta.velvet-beta'];
      assert.deepEqual(runCalls.flatMap(c => c.dirs).sort(), want.sort());
      for (const c of runCalls) {
        assert.deepEqual([c.flags['--ablation'], c.flags['--runs'], c.flags['-j'], c.flags['--model']], ['none', String(SETTINGS.runsPerCase), String(SETTINGS.concurrency), SETTINGS.model]);
        assert.ok(c.rules, 'the rules of the commit are in the temp plugin');
      }
    });

    // Model / happy
    it('should record the model and the Claude Code version when a table is written', async () => {
      const t = tableOf((await flow()).run);
      assert.equal(t.model, SETTINGS.model);
      assert.match(t.claudeVersion, /^\d+\.\d+\.\d+/);
    });

    // Hidden / fail
    it('should print no hidden case name and no hidden prompt when any command runs', async () => {
      const s = await flow();
      for (const step of ['open', 'check', 'run', 'save', 'baseline', 'same', 'fresh', 'damaged', 'lower']) assert.doesNotMatch(s[step].all, SECRET, step);
      assert.doesNotMatch(readFileSync(join(s.run.out.run, 'table.json'), 'utf8'), SECRET);
      assert.doesNotMatch(s.baselineText, SECRET);
    });

    // Proof / happy
    it('should commit the raw output to the hidden repo when a run is saved', async () => {
      const { save, fx, headBefore } = await flow();
      expectCode(save, 0);
      assert.ok(readdirSync(join(fx.hidden, 'results', fx.sha)).length > 0);
      assert.notEqual(git(fx.hidden, 'rev-parse', 'HEAD'), headBefore);
      assert.equal(git(fx.hidden, 'status', '--porcelain'), '');
      assert.match(git(fx.hidden, 'grep', '-l', 'aggregates', '--', 'results'), /results\//);
    });

    // Baseline / happy
    it('should write the commit, the hashes and the scores when a saved run becomes the baseline', async () => {
      const { baseline, baselineText, fx, run } = await flow();
      expectCode(baseline, 0);
      const b = JSON.parse(baselineText);
      assert.equal(b.commit, fx.sha);
      assert.deepEqual(b.skills, tableOf(run).skills);
    });

    // Baseline / fail
    it('should refuse the baseline when the run is not saved yet', async () => {
      const { early, earlyFile } = await flow();
      assert.notEqual(early.code, 0, early.all);
      assert.equal(earlyFile, false);
    });

    // Baseline / edge
    it('should refuse the baseline and keep the old one when the run used a damage', async () => {
      const { badBaseline, baselineKept } = await flow();
      assert.notEqual(badBaseline.code, 0);
      assert.match(badBaseline.all, /damage/i);
      assert.equal(baselineKept, true);
    });

    // Catch / edge
    it('should say same for every skill when an unchanged copy is compared', async () => {
      const { same } = await flow();
      expectCode(same, 0);
      assert.equal(same.out.ok, true);
      assert.deepEqual(Object.entries(same.out.skills).map(([n, s]) => [n, s.result]).sort(), [['alpha', 'same'], ['beta', 'same']]);
    });

    // Catch / happy
    it('should say lower for the skill when its text is damaged', async () => {
      const { damaged, lower, fx } = await flow();
      expectCode(damaged, 0);
      const t = tableOf(damaged);
      assert.equal(t.damage, 'cut-one');
      assert.deepEqual(Object.keys(t.skills), ['alpha']);
      expectCode(lower, 1);
      assert.equal(lower.out.skills.alpha.result, 'lower');
      assert.deepEqual(lower.out.skills.alpha.dropped, ['one']);
      assert.equal(git(fx.repo, 'status', '--porcelain', '--', 'skills'), '', 'the damage stays in the temp folder');
    });

    // Proof / edge
    it('should name the damage in the commit when a damaged run is saved', async () => {
      const { saveDamaged, savedAs } = await flow();
      expectCode(saveDamaged, 0);
      assert.match(savedAs, /with damage cut-one$/);
    });

    // Proof / happy
    it('should accept the table when the skills did not change', async () => {
      const { fresh } = await flow();
      expectCode(fresh, 0);
      assert.deepEqual(fresh.out.stale, []);
    });
  });

  describe('a table that no longer fits', { concurrency: true }, () => {
    // Proof / fail
    it('should name the stale skill when its text changed after the run', async () => {
      const fx = fixture();
      const r = await fx.run();
      expectCode(r, 0);
      put(join(fx.repo, 'skills', 'beta', 'SKILL.md'), 'Say beta-one, beta-two and beta-three.\n');
      put(join(fx.repo, 'skills', 'alpha', 'x.test.mjs'), '// a test is not a part of the hash\n');
      const c = await fx.exam('table-check', '--file', join(r.out.run, 'table.json'));
      expectCode(c, 1);
      assert.equal(c.out.ok, false);
      assert.deepEqual(c.out.stale, ['beta']);
    });

    // Model / fail
    it('should refuse the compare when the model in the settings changed after the baseline', async () => {
      const fx = fixture();
      const first = await fx.run();
      expectCode(first, 0);
      put(join(fx.repo, 'tools', 'exam', 'baseline.json'), tableOf(first));
      put(join(fx.repo, 'tools', 'exam', 'settings.json'), { ...SETTINGS, model: 'fake-model-2' });
      const before = fx.calls().length;
      const second = await fx.run();
      expectCode(second, 0);
      assert.ok(fx.calls().slice(before).length > 0, 'another model is another run');
      for (const c of fx.calls().slice(before)) assert.equal(c.flags['--model'], 'fake-model-2');
      const c = await fx.exam('compare', '--run', second.out.run);
      assert.notEqual(c.code, 0);
      assert.equal(c.out.ok, false);
      assert.match(c.all, /model/i);
    });
  });

  describe('a run that does not finish', { concurrency: true }, () => {
    // Partial / edge
    it('should ask only for the missing cases when a partial run is started again', async () => {
      const fx = fixture();
      const gone = ['evals/practice/alpha.two', 'evals/hidden/beta.velvet-beta'];
      fx.control({ skip: gone });
      const half = await fx.run();
      expectCode(half, 3);
      assert.equal(half.out.ok, false);
      // a run that stops at the first partial skill leaves more than the skipped cases, so the report is the measure
      assert.ok(half.out.missing.practice.includes('alpha/two'));
      assert.ok(!half.out.missing.practice.includes('alpha/one'), 'a finished case is not missing');
      assert.equal(half.out.missing.hidden.beta, 1);
      assert.ok(half.out.reason);
      assert.doesNotMatch(half.all, SECRET);
      const table = tableOf(half);
      assert.equal(table.complete, false);
      const before = fx.calls().length;
      fx.control({});
      const rest = await fx.run();
      expectCode(rest, 0);
      const again = fx.asked(before);
      assert.deepEqual(again.filter(d => d.includes('/practice/')).sort(), half.out.missing.practice.map(id => dirOf('practice', id)).sort());
      assert.deepEqual(again.filter(d => d.includes('/hidden/')), ['evals/hidden/beta.velvet-beta']);
      assert.equal(tableOf(rest).complete, true);
      const done = fx.calls().length;
      expectCode(await fx.run(), 0);
      assert.equal(fx.calls().length, done, 'a complete run calls the program no more');
    });

    // Partial / fail
    it('should never be complete when a run has an error', async () => {
      const fx = fixture();
      const dir = 'evals/practice/beta.one', secret = 'evals/hidden/alpha.velvet-alpha';
      fx.control({ error: { [dir]: 'exit 1: API Error 529', [secret]: 'exit 1: usage limit in velvet-alpha WALRUS' } });
      const r = await fx.run();
      expectCode(r, 3);
      assert.deepEqual(r.out.missing.practice, ['beta/one']);
      assert.equal(r.out.missing.hidden.alpha, 1);
      assert.doesNotMatch(r.all, SECRET);
      assert.equal(tableOf(r).complete, false);
      const saved = await fx.exam('save', '--run', r.out.run);
      assert.notEqual(saved.code, 0, 'a run that is not complete cannot be saved');
      const before = fx.calls().length;
      fx.control({});
      expectCode(await fx.run(), 0);
      assert.deepEqual(fx.asked(before).sort(), [dir, secret].sort());
    });

    // Partial / edge
    it('should count a failed answer and be complete when a case reached its turn limit', async () => {
      const fx = fixture();
      fx.control({ error: { 'evals/practice/beta.one': 'exit 1: Reached maximum number of turns (2)' } });
      const r = await fx.run();
      expectCode(r, 0);
      const { practice } = tableOf(r).skills.beta;
      assert.deepEqual(practice.cases, { one: 0, two: 1 });
      assert.equal(practice.score, 0.5);
    });

    // Partial / fail
    it('should exit 3 and say that the hidden cases did not run when --hidden is missing', async () => {
      const fx = fixture();
      const r = await fx.exam('run', '--commit', fx.sha);
      expectCode(r, 3);
      assert.match(r.out.reason, /hidden/i);
      assert.deepEqual(fx.asked().sort(), PRACTICE.map(id => dirOf('practice', id)).sort());
      const t = tableOf(r);
      assert.equal(t.complete, false);
      assert.equal(t.skills.alpha.hidden, null);
      assert.equal(t.skills.alpha.practice.score, 1);
    });

    // Partial / fail
    it('should exit 3 when the hidden folder cannot be read or a case folder is empty', async () => {
      const fx = fixture(), empty = fixture();
      rmSync(join(empty.repo, 'evals', 'beta'), { recursive: true });
      const [gone, bare] = await Promise.all([fx.exam('run', '--commit', fx.sha, '--hidden', join(fx.base, 'nowhere')), empty.run()]);
      expectCode(gone, 3);
      assert.match(gone.all, /hidden|nowhere/);
      expectCode(bare, 3);
      assert.match(bare.all, /beta/);
    });

    // Run / edge
    it('should ask an unstable case a second time and report the noise when its runs differ', async () => {
      const fx = fixture();
      const dir = 'evals/practice/alpha.one', secret = 'evals/hidden/beta.velvet-beta';
      fx.control({ flaky: { [dir]: [1, 0, 1], [secret]: [0, 1, 1] } });
      const r = await fx.run();
      expectCode(r, 0);
      const asked = fx.asked();
      for (const d of new Set(asked)) assert.equal(asked.filter(x => x === d).length, d === dir || d === secret ? 2 : 1, d);
      const { alpha, beta } = tableOf(r).skills;
      assert.equal(alpha.practice.runs, 9);
      assert.equal(alpha.practice.unstable, 1);
      assert.ok(alpha.noise > 0);
      assert.equal(beta.hidden.runs, 6);
      assert.doesNotMatch(r.all, SECRET);
    });
  });

  describe('the cost limit', { concurrency: true }, () => {
    // Run / edge
    it('should pass on what is left of the limit when each skill starts', async () => {
      const fx = fixture(), plain = fixture();
      const limit = 1.5;
      const [capped, usual] = await Promise.all([fx.run('--cost-max', String(limit)), plain.run()]);
      expectCode(capped, 0);
      expectCode(usual, 0);
      for (const [calls, max] of [[fx.calls(), limit], [plain.calls(), SETTINGS.costMaxUsd]]) {
        let spent = 0;
        assert.ok(calls.length >= 2);
        for (const c of calls) {
          const left = Number(c.flags['--max-cost-usd']);
          assert.ok(left > 0 && left <= max - spent + 1e-6, `${left} left of ${max} after ${spent}`);
          spent += c.dirs.length * SETTINGS.runsPerCase * RUN_USD;
        }
      }
      assert.ok(Math.abs(Number(fx.calls()[0].flags['--max-cost-usd']) - limit) < 1e-6);
      assert.ok(Math.abs(tableOf(capped).costUsd - 18 * RUN_USD) < 1e-6);
    });

    // Partial / fail
    it('should stop before the next skill when the limit is spent', async () => {
      const fx = fixture();
      const r = await fx.run('--cost-max', String(RUN_USD));
      expectCode(r, 3);
      assert.equal(fx.calls().length, 1);
      assert.match(r.out.reason, /cost/i);
    });

    // Partial / edge
    it('should name the cost limit only when all of it is spent', async () => {
      const spent = runs => Array.from({ length: runs }).reduce(n => n + RUN_USD, 0); // added up like the fake does, so nothing at all is left
      const [whole, cut, early] = [fixture(), fixture(), fixture()];
      for (const fx of [cut, early]) fx.control({ skip: [dirOf('practice', 'alpha/two')] });
      const [w, c, e] = await Promise.all([whole.run('--cost-max', String(spent(9))), cut.run('--cost-max', String(spent(6))), early.run('--cost-max', '0.5')]);
      for (const [fx, r, reason] of [[whole, w, /cost limit of .* is reached/], [cut, c, /cost limit of .* is reached/], [early, e, /stopped before the end/]]) {
        expectCode(r, 3);
        assert.match(r.out.reason, reason);
        assert.equal(fx.calls().length, 1);
      }
    });

    // Partial / fail
    it('should give the exit code and go on later when the program ends with no result', async () => {
      const fx = fixture();
      fx.control({ crash: 7 });
      const r = await fx.run();
      expectCode(r, 3);
      assert.match(r.out.reason, /gave no result \(exit 7\)/);
      assert.doesNotMatch(r.all, SECRET);
      fx.control({});
      expectCode(await fx.run(), 0);
    });
  });

  describe('two runs at the same time', { concurrency: true }, () => {
    /** A run that waits inside the fake program until the hold file is gone. */
    async function heldRun(fx) {
      const hold = join(fx.base, 'hold');
      put(hold, '');
      fx.control({ hold });
      const first = fx.start(['run', '--commit', fx.sha, '--hidden', fx.hidden]);
      await until(() => fx.calls().length > 0, 'the first model call');
      return { ...first, go: () => { fx.control({}); rmSync(hold, { force: true }); } };
    }

    // Busy / fail
    it('should refuse the second run with the process id of the first when one is open', async () => {
      const fx = fixture();
      const first = await heldRun(fx);
      const second = await fx.run();
      assert.notEqual(second.code, 0, second.all);
      assert.match(second.all, new RegExp(`\\b${first.child.pid}\\b`));
      assert.equal(fx.calls().length, 1, 'the second run asks nothing');
      first.go();
      expectCode(await first.done, 0);
    });

    // Busy / edge
    it('should take over the lock when the first run was killed', async () => {
      const fx = fixture();
      const first = await heldRun(fx);
      first.child.kill('SIGKILL');
      first.go();
      await first.done;
      expectCode(await fx.run(), 0);
    });
  });

  describe('commands that refuse', { concurrency: true }, () => {
    // Small / fail
    it('should fail the check and name the problem when a case has no grader or too many turns', async () => {
      const fx = fixture();
      rmSync(join(fx.repo, 'evals', 'alpha', 'one', 'graders'), { recursive: true });
      put(join(fx.hidden, 'cases', 'beta', 'velvet-beta', 'prompt.md'), '---\nmax_turns: 99\n---\nWALRUS Token: x\n');
      const r = await fx.exam('check', '--hidden', fx.hidden);
      expectCode(r, 1);
      assert.equal(r.out.ok, false);
      assert.match(r.out.errors.join('\n'), /grader/);
      assert.match(r.out.errors.join('\n'), /hidden case of beta: /);
      assert.doesNotMatch(r.all, SECRET);
    });

    // LockHook / fail
    it('should refuse to open the exam when the branch already changes a skill', async () => {
      const fx = fixture();
      put(join(fx.repo, 'skills', 'alpha', 'SKILL.md'), 'changed\n');
      commitAll(fx.repo, 'change a skill');
      const r = await fx.exam('open');
      expectCode(r, 1);
      assert.match(r.all, /skills\/alpha\/SKILL\.md/);
      assert.throws(() => git(fx.repo, 'config', 'branch.exam/work.exam'));
    });

    // LockHook / edge
    it('should compare with the last commit or ask for a branch when there is no main or no branch', async () => {
      const fx = fixture();
      git(fx.repo, 'update-ref', '-d', 'refs/remotes/origin/main');
      git(fx.repo, 'branch', '-q', '-D', 'main');
      expectCode(await fx.exam('open'), 0);
      put(join(fx.repo, 'skills', 'alpha', 'SKILL.md'), 'changed\n');
      const changed = await fx.exam('open');
      expectCode(changed, 1);
      assert.deepEqual(changed.out.judged, ['skills/alpha/SKILL.md']);
      git(fx.repo, 'checkout', '-q', '--detach');
      const loose = await fx.exam('open');
      expectCode(loose, 2);
      assert.match(loose.out.reason, /detached/);
    });

    // Cases / edge
    it('should only warn in the check when a skill with no cases is not in the baseline', async () => {
      const fx = fixture();
      put(join(fx.repo, 'tools', 'exam', 'baseline.json'), { skills: { alpha: {} } });
      rmSync(join(fx.repo, 'evals', 'beta'), { recursive: true });
      const r = await fx.exam('check');
      expectCode(r, 0);
      assert.match(r.out.warnings.join(), /^beta: 0 practice cases/);
    });

    // Partial / fail
    it('should exit 3 in the check when the hidden folder cannot be read', async () => {
      const fx = fixture();
      const r = await fx.exam('check', '--hidden', join(fx.base, 'nowhere'));
      expectCode(r, 3);
      assert.match(r.out.errors.join(), /hidden folder/);
    });

    // Partial / fail
    it('should refuse every next step when the run is not complete', async () => {
      const fx = fixture();
      const { out: { run } } = await fx.exam('run', '--commit', fx.sha);
      for (const command of ['save', 'baseline', 'compare']) {
        const r = await fx.exam(command, '--run', run);
        expectCode(r, 3);
        assert.match(r.out.reason, /not complete/, command);
      }
      const r = await fx.exam('table-check', '--file', join(run, 'table.json'));
      expectCode(r, 3);
      assert.deepEqual(r.out.stale, []);
    });

    // Proof / fail
    it('should name what is missing when the run, the baseline or the hidden folder is gone', async () => {
      const fx = fixture();
      const bogus = await fx.exam('save', '--run', join(fx.base, 'nowhere'));
      expectCode(bogus, 2);
      assert.match(bogus.out.reason, /not the folder of an exam run/);
      const r = await fx.run();
      const none = await fx.exam('compare', '--run', r.out.run);
      expectCode(none, 2);
      assert.match(none.out.reason, /no tools\/exam\/baseline\.json/);
      rmSync(join(fx.hidden, 'cases'), { recursive: true });
      const gone = await fx.exam('save', '--run', r.out.run);
      expectCode(gone, 3);
      assert.match(gone.out.reason, /hidden folder of this run/);
    });

    // Run / edge
    it('should use the claude of the PATH and the cache of the home folder when no variable is set', async () => {
      const fx = fixture();
      const { EXAM_CLAUDE_BIN: bin } = fx.env;
      delete fx.env.EXAM_CLAUDE_BIN;
      delete fx.env.EXAM_CACHE_DIR;
      Object.assign(fx.env, { HOME: fx.base, PATH: `${dirname(bin)}:${ENV.PATH}` });
      const r = await fx.run();
      expectCode(r, 0);
      assert.ok(r.out.run.startsWith(join(fx.base, '.cache', 'skills-exam-runs')), r.out.run);
      assert.ok(fx.calls().length > 0);
    });

    // Hidden / edge
    it('should tell the name of an error that has no code when a file has the wrong form', async () => {
      const fx = fixture();
      put(join(fx.repo, 'tools', 'exam', 'damage.json'), {});
      const r = await fx.run('--damage', 'cut-one');
      expectCode(r, 3);
      assert.equal(r.out.reason, 'unexpected error TypeError');
    });

    // LockHook / edge
    it('should mark for cases only and remove the mark when the exam is opened without hidden and closed', async () => {
      const fx = fixture();
      expectCode(await fx.exam('open'), 0);
      assert.equal(git(fx.repo, 'config', 'branch.exam/work.exam'), 'cases');
      expectCode(await fx.exam('close'), 0);
      assert.throws(() => git(fx.repo, 'config', 'branch.exam/work.exam'));
      expectCode(await fx.exam('close'), 0);
    });

    // Catch / fail
    it('should refuse the damage and ask nothing when its text is not there exactly once', async () => {
      const fx = fixture();
      for (const id of ['cut-gone', 'cut-twice', 'cut-unknown']) {
        const r = await fx.run('--damage', id);
        assert.notEqual(r.code, 0, id);
        assert.match(r.all, new RegExp(id));
      }
      assert.deepEqual(fx.calls(), []);
    });

    // Proof / fail
    it('should refuse to save when the hidden repo has other changes', async () => {
      const fx = fixture();
      expectCode(await fx.exam('open', '--hidden', fx.hidden), 0);
      const r = await fx.run();
      expectCode(r, 0);
      put(join(fx.hidden, 'cases', 'note.txt'), 'other work\n');
      const head = git(fx.hidden, 'rev-parse', 'HEAD');
      const s = await fx.exam('save', '--run', r.out.run);
      assert.notEqual(s.code, 0, s.all);
      assert.equal(git(fx.hidden, 'rev-parse', 'HEAD'), head);
    });

    // Proof / edge
    it('should leave no copy and refuse the baseline when the hidden repo refuses the commit', async () => {
      const fx = fixture();
      const r = await fx.run();
      expectCode(r, 0);
      const hook = join(fx.hidden, '.git', 'hooks', 'pre-commit');
      put(hook, '#!/bin/sh\nexit 1\n');
      chmodSync(hook, 0o755);
      const refused = await fx.exam('save', '--run', r.out.run);
      expectCode(refused, 1);
      assert.match(refused.out.reason, /refused the commit/);
      assert.equal(git(fx.hidden, 'status', '--porcelain'), '');
      expectCode(await fx.exam('baseline', '--run', r.out.run), 1);
      rmSync(hook);
      expectCode(await fx.exam('save', '--run', r.out.run), 0);
      expectCode(await fx.exam('baseline', '--run', r.out.run), 0);
    });

    // Hidden / edge
    it('should name no hidden case when one of them is broken', async () => {
      const fx = fixture();
      symlinkSync(join(fx.base, 'gone'), join(fx.hidden, 'cases', 'alpha', 'velvet-alpha', 'x.md'));
      const r = await fx.run();
      expectCode(r, 3);
      assert.match(r.all, /hidden case of alpha: has a symlink/);
      assert.doesNotMatch(r.all, SECRET);
      assert.deepEqual(fx.calls(), []);
    });

    // Hidden / fail
    it('should tell only the kind of the error when the cases cannot be read', async () => {
      const fx = fixture();
      rmSync(join(fx.hidden, 'cases'), { recursive: true });
      put(join(fx.hidden, 'cases'), 'velvet\n');
      const r = await fx.run();
      expectCode(r, 3);
      assert.match(r.out.reason, /ENOTDIR/);
      assert.doesNotMatch(r.all, SECRET);
    });

    // Partial / edge
    it('should start again when the saved state cannot be read', async () => {
      const fx = fixture();
      const first = await fx.run();
      put(join(first.out.run, 'state.json'), '{"sets": {');
      const again = await fx.run();
      expectCode(again, 0);
      assert.deepEqual(again.out.table.skills, first.out.table.skills);
    });

    // Partial / fail
    it('should stop the program that it started and release the lock when it gets a stop signal', async () => {
      const fx = fixture(), hold = join(fx.base, 'hold');
      put(hold, 'x');
      fx.control({ hold });
      const { child, done } = fx.start(['run', '--commit', fx.sha, '--hidden', fx.hidden]);
      await until(() => fx.calls().length === 1, 'the fake program');
      const [{ pid }] = fx.calls();
      child.kill('SIGTERM');
      const r = await done;
      expectCode(r, 3);
      assert.match(r.out.reason, /SIGTERM/);
      assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' });
      rmSync(hold);
      expectCode(await fx.run(), 0);
    });

    // Baseline / fail
    it('should refuse the baseline when the run has only one skill', async () => {
      const fx = fixture();
      expectCode(await fx.exam('open', '--hidden', fx.hidden), 0);
      const r = await fx.run('--skill', 'alpha');
      expectCode(r, 0);
      assert.deepEqual(Object.keys(tableOf(r).skills), ['alpha']);
      expectCode(await fx.exam('save', '--run', r.out.run), 0);
      const b = await fx.exam('baseline', '--run', r.out.run);
      assert.notEqual(b.code, 0);
      assert.match(b.all, /beta/);
      assert.equal(existsSync(join(fx.repo, 'tools', 'exam', 'baseline.json')), false);
    });

    // Run / fail
    it('should exit 2 when the command, a flag, the commit or a setting is wrong', async () => {
      const fx = fixture(), broken = fixture();
      put(join(broken.repo, 'tools', 'exam', 'settings.json'), { ...SETTINGS, runsPerCase: 0 });
      const at = ['run', '--commit', fx.sha];
      put(join(fx.repo, 'empty.json'), { skills: {} });
      put(join(fx.repo, 'other.json'), {});
      for (const args of [[], ['fly'], ['run'], ['run', '--commit', 'no-such-commit'], [...at, '--bogus'], [...at, '--skill', 'ghost'], [...at, '--bogus', 'x'], ['run', '--commit'], ['run', 'commit', fx.sha],
        ...['much', '0', '-1', 'Infinity'].map(n => [...at, '--cost-max', n]), ...['none.json', 'empty.json', 'other.json'].map(f => ['table-check', '--file', f])]) {
        const r = await fx.exam(...args);
        assert.equal(r.code, 2, `${args.join(' ')}: ${r.all}`);
      }
      const bad = await broken.run();
      expectCode(bad, 2);
      assert.match(bad.all, /runsPerCase/);
      assert.deepEqual([...fx.calls(), ...broken.calls()], []);
    });

    // Run / edge
    it('should read the skills of the named commit when the work tree has other text', async () => {
      const fx = fixture();
      put(join(fx.repo, 'skills', 'alpha', 'SKILL.md'), 'all rules are gone\n');
      const r = await fx.run('--skill', 'alpha');
      expectCode(r, 0);
      assert.equal(tableOf(r).skills.alpha.practice.score, 1);
    });
  });
});
