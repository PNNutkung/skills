// Test helper, not part of the skill: a throwaway git repo (ADR with dod: demo, main and a feature branch, a tiny CLI, a fake gh) and the
// verify command on it with the flags of ADR 0052 at their defaults.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { markedSections } from '../marker.mjs';
import { main } from '../verify.mjs';

export const SLUG = 'demo';
export const ISSUE = 'https://github.com/o/r/issues/7';
export const CASES_BODY = `It breaks.

## Test cases
- unit: should refuse an unknown command name
- integration: should keep the file when the command is unknown
- e2e: should show the help when a user types a wrong command
`;

/** The CLI of the fixture: greet, save (a clear error), mute (an error that says nothing to do), crash (a stack trace). */
export const TOOL = `const cmd = process.argv[2] ?? 'greet';
const say = { greet: ['hello world', 0], save: ['cannot write /nope: choose a folder that exists', 1], mute: ['cannot write /nope', 1],
  crash: ['cannot write /nope: choose a folder that exists\\n    at main (/x/cli.mjs:12:3)', 1] }[cmd] ?? ['unknown command: ' + cmd, 2];
console.log(say[0]);
process.exitCode = say[1];
`;

export const greet = (id = 'AC1', more = {}) => ({ id, env: 'cloud', run: 'node tool.mjs greet', expect: 'hello world', alone: 'each person runs their own', ...more });
export const goodTries = () => [
  { id: 'T1', kind: 'wrong', run: 'node tool.mjs nope', want: 'a message that names the command' },
  { id: 'T2', kind: 'twice', run: 'node tool.mjs greet && node tool.mjs greet', want: 'the second run is the same' },
  { id: 'T3', kind: 'stop', run: 'node tool.mjs greet & wait $!', want: 'the run is complete' },
];
export const goodPlan = (items = [greet()], more = {}) => ({ items, tries: goodTries(), ...more });

export const job = (name, state = 'success') => ({
  name, status: state === 'in_progress' || state === 'queued' ? state : 'completed',
  conclusion: state === 'in_progress' || state === 'queued' ? null : state, html_url: `https://x/${name.replace(/\W+/g, '-')}`,
});

/** An injected gh (or glab): check runs from .jobs, commit statuses from .statuses, issue bodies from .issue; every call is in .calls. */
export function fakeGh({ jobs = [job('node 24')], statuses = [], issue = CASES_BODY } = {}) {
  const gh = args => {
    gh.calls.push(args);
    const path = args.at(-1);
    if (/check-runs/.test(path)) return JSON.stringify({ total_count: gh.jobs.length, check_runs: gh.jobs });
    if (/statuses/.test(path)) return JSON.stringify(gh.statuses);
    if (/issues\/\d+$/.test(path)) return JSON.stringify({ body: gh.issue });
    throw new Error(`unexpected gh call: ${args.join(' ')}`);
  };
  return Object.assign(gh, { jobs, statuses, issue, calls: [] });
}

const write = (root, files) => {
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    writeFileSync(join(root, f), text);
  }
};

const adr = (items, booked) => `---
dod: ${SLUG}
---
# 1. Demo

## Definition of done

${items.map(id => `- [ ] ${id} (happy): the tool does ${id} (A1)`).join('\n')}

- verify env: ${booked}
`;

const WORKFLOW = { github: { '.github/workflows/test.yml': 'on: push\n' }, gitlab: { '.gitlab-ci.yml': 'test:\n  script: true\n' }, none: {} };

/**
 * -> a repo with `files` on main and `branch` on the branch `feat`, removed after the test `t`.
 * env: extra variables for every command (the four flags of ADR 0052 stay unset unless given here).
 */
export function makeRepo(t, { items = ['AC1'], booked = '[cloud] this container', files = {}, branch = { 'notes.txt': 'feature\n' }, ci = 'github', env: extra = {} } = {}) {
  const base = mkdtempSync(join(tmpdir(), 'verify-rr-'));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const repo = join(base, 'repo');
  mkdirSync(repo);
  const env = {
    PATH: process.env.PATH, HOME: base, VERIFY_CACHE_DIR: join(base, 'cache'), CLAUDE_CODE_SESSION_ID: 'sess-rr',
    VERIFY_REVIEW_HTML_ENABLED: 'false', VERIFY_FACTS_CHECK_ENABLED: 'false', REVIEW_PAGE_LANGUAGE: 'en', VERIFY_PERF_RUNS_MIN: '3',
    // a loaded machine must not call two equal commands "slower"; a test of a slower command sets its own limit
    VERIFY_PERF_P_MAX: '0.001', ...extra,
  };
  const git = (...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const commit = (changes, message) => { write(repo, changes); git('add', '-A'); git('commit', '-qm', message); return git('rev-parse', 'HEAD'); };
  git('init', '-q', '-b', 'main');
  commit({ 'docs/adr/0001-demo.md': adr(items, booked), 'tool.mjs': TOOL, ...WORKFLOW[ci], ...files }, 'init');
  git('checkout', '-qb', 'feat');
  commit(branch, 'feature');

  const fx = { base, repo, env, git, commit, gh: fakeGh(), run_dir: null };
  fx.cli = async argv => {
    const r = await main(argv, { env, cwd: repo, home: base, facts: null, gh: fx.gh });
    assert.equal(r.out.ok, r.code === 0, `${argv.join(' ')}: ok ${r.out.ok} with exit ${r.code}`);
    return r;
  };
  fx.open = async () => {
    const r = await fx.cli(['open', '--slug', SLUG]);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    fx.run_dir = r.out.run;
    return r;
  };
  fx.putPlan = plan => writeFileSync(join(fx.run_dir, 'plan.json'), JSON.stringify(plan));
  fx.answers = text => writeFileSync(join(fx.run_dir, 'answers.md'), text);
  fx.plan = plan => { fx.putPlan(plan); return fx.cli(['plan']); };
  fx.run = (...more) => fx.cli(['run', ...more]);
  /** open, put the plan and run everything. */
  fx.verify = async plan => { await fx.open(); fx.putPlan(plan); return fx.run(); };
  fx.find = (id, ...more) => fx.cli(['find', '--id', id, ...more]);
  fx.status = () => fx.cli(['status']);
  fx.close = () => fx.cli(['close']);
  fx.noneFound = async (ids = ['T1', 'T2', 'T3']) => {
    for (const id of ids) { const r = await fx.find(id, '--none'); assert.equal(r.code, 0, JSON.stringify(r.out)); }
  };
  /** The full list of the cases, in the run folder. */
  fx.allCases = () => readFileSync(join(fx.run_dir, 'cases.txt'), 'utf8');
  fx.md = () => readFileSync(join(repo, 'docs', 'verify', `${SLUG}.md`), 'utf8');
  /** The body of one section, after a check that its marker is intact. */
  fx.section = id => {
    const s = markedSections(fx.md()).get(id);
    assert.ok(s, `no section ${id} in:\n${fx.md()}`);
    assert.equal(s.intact, true, `section ${id} is not intact`);
    return s.body;
  };
  return fx;
}

/** A `gh` executable for a child process: answers check runs with `jobs` and appends its arguments to `log`. -> the bin folder. */
export function ghBin(base, jobs = [job('node 24')]) {
  const dir = join(base, 'bin');
  const log = join(base, 'gh.log');
  write(dir, {
    gh: `#!/usr/bin/env node
require('node:fs').appendFileSync(${JSON.stringify(log)}, JSON.stringify(process.argv.slice(2)) + '\\n');
console.log(${JSON.stringify(JSON.stringify({ total_count: jobs.length, check_runs: jobs }))});
`,
  });
  chmodSync(join(dir, 'gh'), 0o755);
  return { dir, log };
}
