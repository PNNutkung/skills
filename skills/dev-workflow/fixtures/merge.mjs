// Shared fixture of the merge-check, one-page and guard tests (ADR 0044). Not a test file itself.
// mergeRepo(): a repo whose branch feat/x may merge: a bare `origin` beside it, a workflow run at the step done, the approved plan, a clean review, the
// verify file and a green CI. Each test changes one thing. One template is built per process and copied, because building it takes about 20 git processes.
// server(): the fake GitHub and GitLab: plain data, read through the API paths of the contract. No network, no gh.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { runDir } from '../io.mjs';
import { main } from '../workflow.mjs';

export const SLUG = 'demo';
export const BRANCH = 'feat/x';
export const PR = 'https://github.com/o/r/pull/11';
export const MR = 'https://gitlab.example.com/group/sub/proj/-/merge_requests/5';
export const PR_BODY = '## Why\n\nx\n\n## Expected outcome\n\nnot measurable: demo\n\n## If we do nothing\n\ny\n\n## How we know\n\nz\n';

// The order of the work: main, then the approval of the plan, then the code. A test puts its own commits after LATER.
export const T = { base: '2026-01-01T01:00:00Z', plan: '2026-01-02T00:00:00.000Z', code: '2026-01-03T00:00:00Z', docs: '2026-01-04T00:00:00Z', later: '2026-01-05T00:00:00Z' };

// ---------------------------------------------------------------- git
export const tempDir = prefix => realpathSync(mkdtempSync(join(tmpdir(), prefix)));
const GIT_CONFIG = '[gc]\n\tauto = 0\n[maintenance]\n\tauto = false\n[commit]\n\tgpgsign = false\n[core]\n\thooksPath = /dev/null\n';
/** The environment of each git process: a fixed identity and date, and nothing of the user's own config. */
export const gitEnv = (home, date = T.base) => ({
  PATH: process.env.PATH, HOME: home, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: join(home, 'gitconfig'), GIT_EDITOR: 'true', LC_ALL: 'C',
  GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.com', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.com', GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date,
});
export const putFiles = (root, files) => {
  for (const [p, text] of Object.entries(files)) {
    if (text === null) { unlinkSync(join(root, p)); continue; }
    mkdirSync(dirname(join(root, p)), { recursive: true });
    writeFileSync(join(root, p), text);
  }
};

/** Helpers of one work tree: git(date, ...args) -> stdout, commit(files, date) -> sha, merge(ref, files, date) and rebase(ref, files, date), which close a conflict with `files`. */
export function gitTree(repo, home) {
  const at = date => ({ cwd: repo, env: gitEnv(home, date), encoding: 'utf8' });
  const git = (date, ...a) => execFileSync('git', a, { ...at(date), stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const head = () => git(T.base, 'rev-parse', 'HEAD');
  const commit = (files, date = T.later) => { putFiles(repo, files); git(date, 'add', '-A'); git(date, 'commit', '-q', '--allow-empty', '-m', 'change'); return head(); };
  const merge = (ref, files = {}, date = T.later) => {
    spawnSync('git', ['merge', '--no-ff', '--no-commit', ref], at(date)); // it may stop at a conflict: `files` close it
    return commit(files, date);
  };
  const rebase = (ref, files = null, date = T.later) => {
    const r = spawnSync('git', ['rebase', ref], at(date));
    if (files === null) { if (r.status !== 0) throw new Error(`the rebase stopped: ${r.stdout}${r.stderr}`); return head(); }
    if (r.status === 0) throw new Error('the rebase had no conflict');
    putFiles(repo, files); git(date, 'add', '-A'); git(date, 'rebase', '--continue');
    return head();
  };
  return { git, head, commit, merge, rebase };
}

/** A small repo with `base` on main and HEAD on feat/x. -> gitTree plus { dir, repo, onMain, done } */
export function historyRepo(base) {
  const dir = tempDir('dw-hist-'), repo = join(dir, 'repo');
  mkdirSync(repo);
  writeFileSync(join(dir, 'gitconfig'), GIT_CONFIG);
  const t = gitTree(repo, dir);
  t.git(T.base, 'init', '-q', '--template=', '-b', 'main');
  t.commit(base, T.base);
  t.git(T.base, 'checkout', '-q', '-b', BRANCH);
  const onMain = (files, date = T.later) => { t.git(date, 'checkout', '-q', 'main'); const sha = t.commit(files, date); t.git(date, 'checkout', '-q', BRANCH); return sha; };
  return { ...t, dir, repo, onMain, done: () => rmSync(dir, { recursive: true, force: true }) };
}

// ---------------------------------------------------------------- the texts of the passing repo
export const CALC = 'src/calc.mjs';
export const CALC_SRC = 'export const isBig = n => n >= 10;\n';
export const ADR_FILE = 'docs/adr/0001-demo.md';
export const VERIFY_FILE = 'docs/verify/demo.md';
export const LOG_FILE = 'docs/retro/log.md';
export const ADR = `---\ntouches:\n  - "src/**"\ndod: ${SLUG}\n---\n# 1. Demo\n\n## Interface\n\n\`isBig(n)\` returns a boolean.\n\n## Consequences\n\n- none\n\n## Definition of done\n\n- [ ] Calc (happy): big numbers are found (A1)\n- [ ] Edge (happy): ten is big (A1)\n`;
const section = (adr, name) => new RegExp(`^## ${name}\\n([^]*?)(?=^## |$(?![^]))`, 'm').exec(adr)[1].trim();
const code = text => createHash('sha256').update(text).digest('hex').slice(0, 12);

/** plan.json as `dod.mjs approval` writes it for this ADR (the Interface of ADR 0044). */
export const planOf = (adr, more = {}) => ({
  code: '0123456789ab', dod: code(section(adr, 'Definition of done')), interface: code(section(adr, 'Interface')), ticket: null, merge: 'A', notCounted: [],
  line: 'Plan A #0123456789ab, Merge A #0123456789ab', time: T.plan, ...more,
});
export const TAKEN_BACK = { takenBack: true, line: 'Plan B #0123456789ab: other names', time: T.later };

/** docs/verify/demo.md: each item passed in a real run of `sha`; more: { Calc: { result, commit } } changes one item, a null field leaves the line out, a null item the section. */
export function verifyDoc(sha, more = {}) {
  const one = id => {
    if (more[id] === null) return '';
    const f = { env: 'cloud', run: 'node --test', result: 'pass', commit: sha, ...more[id] };
    return `## ${id}\n${['env', 'run', 'result', 'commit'].filter(k => f[k] !== null).map(k => `${k}: ${f[k]}\n`).join('')}\`\`\`\n# pass 1\n\`\`\`\n\n`;
  };
  return `# Verify: ${SLUG} (ADR 1)\n\n${one('Calc')}${one('Edge')}`;
}
const LOG_HEAD = '# Retro log\n\n| date | work | sessions | tokens | findings | passed | approved | ratchetRules |\n|---|---|---|---|---|---|---|---|\n';
export const retroLogText = (approved = 0) => `${LOG_HEAD}| 2026-01-04 | ${BRANCH} | 1 | 10 | 2 | 2 | ${approved} | 0 |\n`;
export const cleanRound = commit => ({ commit, reviewer: 'an independent reviewer', findings: [], noFindings: true });

// ---------------------------------------------------------------- the repo that may merge
let template = null;
/** -> { dir, codeSha }: repo/ on feat/x (code, then the docs commit), origin.git with main. Built once per process. */
function buildTemplate() {
  const dir = tempDir('dw-merge-tpl-'), repo = join(dir, 'repo');
  process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(repo);
  writeFileSync(join(dir, 'gitconfig'), GIT_CONFIG);
  const t = gitTree(repo, dir);
  t.git(T.base, 'init', '-q', '--bare', '--template=', '-b', 'main', join(dir, 'origin.git'));
  t.git(T.base, 'init', '-q', '--template=', '-b', 'main');
  t.commit({ 'README.md': 'demo\n', [CALC]: 'export const isBig = n => n > 10;\n', 'src/other.mjs': 'export const two = 2;\n', 'docs/notes.md': 'notes\n' }, T.base);
  t.git(T.base, 'remote', 'add', 'origin', join(dir, 'origin.git'));
  t.git(T.base, 'push', '-q', 'origin', 'main');
  t.git(T.base, 'remote', 'set-head', 'origin', 'main');
  t.git(T.base, 'checkout', '-q', '-b', BRANCH);
  const codeSha = t.commit({ [CALC]: CALC_SRC, 'test/calc.test.mjs': '// the test of calc\n' }, T.code);
  t.commit({ [ADR_FILE]: ADR, [VERIFY_FILE]: verifyDoc(codeSha), [LOG_FILE]: retroLogText() }, T.docs);
  return { dir, codeSha };
}

/**
 * A copy of the template with its run folder. fx.check(argv, { env }) runs `merge-check` in-process against fx.server.
 * run: the workflow run; dodRun: the folder of the DoD JSON, where `dod.mjs approval` wrote plan.json.
 */
export function mergeRepo({ merge = 'A', notCounted = [], pr = PR } = {}) {
  template ??= buildTemplate();
  const { codeSha } = template;
  const dir = tempDir('dw-merge-'), repo = join(dir, 'repo');
  cpSync(template.dir, dir, { recursive: true });
  const t = gitTree(repo, dir);
  t.git(T.base, 'remote', 'set-url', 'origin', join(dir, 'origin.git'));
  const env = { ...gitEnv(dir), XDG_CACHE_HOME: join(dir, 'cache'), DOD_MARKER_DIR: join(dir, 'dodm'), DOD_RUN_BASE: join(dir, 'dodr'), REVIEW_PAGE_LANGUAGE: 'en', CLAUDE_CODE_SESSION_ID: 'sess-merge' };
  const run = runDir(env, repo, SLUG), dodRun = join(dir, 'dodr', SLUG);
  mkdirSync(run, { recursive: true, mode: 0o700 }); mkdirSync(dodRun, { recursive: true, mode: 0o700 });
  const json = (d, name, value) => writeFileSync(join(d, name), typeof value === 'string' ? value : `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
  const read = (d, name) => (existsSync(join(d, name)) ? JSON.parse(readFileSync(join(d, name), 'utf8')) : null);

  json(run, 'state.json', { slug: SLUG, repo, branch: BRANCH, step: 'done', measure: false, skipped: {}, opened: T.base, reviewed: true, onePage: true, earlyMerge: true, dod: join(dodRun, 'dod.json'), pr, mutation: { commit: codeSha } });
  json(run, 'review.json', { reviews: [cleanRound(codeSha)] });
  json(run, 'answers.md', '');
  json(dodRun, 'dod.json', { slug: SLUG, items: [{ id: 'Calc' }, { id: 'Edge' }], unconfirmed: [] });
  json(dodRun, 'answers.md', `A1: A\ntime: ${T.base}\n\nA3: leave it as it is for now\ntime: ${T.docs}\n`);

  const fx = { ...t, dir, repo, env, run, dodRun, codeSha, server: server(t.head, () => t.git(T.base, '--git-dir', join(dir, 'origin.git'), 'rev-parse', 'main')), done: () => rmSync(dir, { recursive: true, force: true }) };
  fx.setPlan = (more = {}) => { const plan = planOf(ADR, { merge, notCounted, ...more }); json(dodRun, 'plan.json', plan); json(run, 'plan.json', plan); };
  fx.setPlan();
  fx.write = (d, name, value) => json(d, name, value);
  fx.setState = more => json(run, 'state.json', Object.fromEntries(Object.entries({ ...read(run, 'state.json'), ...more }).filter(([, v]) => v !== undefined)));
  fx.review = (...reviews) => json(run, 'review.json', { reviews });
  fx.mergeJson = () => read(run, 'merge.json');
  fx.verify = (sha, more) => t.commit({ [VERIFY_FILE]: verifyDoc(sha, more) });
  /** product code moved to HEAD: the review, the mutation gate and verify ran again for it, as the workflow asks */
  fx.redo = () => { const sha = t.head(); fx.review(cleanRound(sha)); fx.setState({ mutation: { commit: sha } }); fx.verify(sha); return sha; };
  /** another pull request merges first: a commit on main of the server, from another clone; this repo does not know it until fx.fetch() */
  fx.serverMain = (files, date = T.later) => {
    const other = join(dir, 'other');
    t.git(date, 'clone', '-q', '--template=', join(dir, 'origin.git'), other);
    const o = gitTree(other, dir), sha = o.commit(files, date);
    o.git(date, 'push', '-q', 'origin', 'main');
    return sha;
  };
  fx.fetch = () => t.git(T.later, 'fetch', '-q', 'origin');
  fx.call = (argv, { env: more = {}, ...deps } = {}) => main(argv, { env: { ...env, ...more }, cwd: repo, gh: fx.server.gh, glab: fx.server.glab, dodMjs: '/none', ...deps });
  fx.check = (argv = [], deps) => fx.call(['merge-check', ...argv], deps);
  /** the exit code and the output of merge-check, and saved: the commit that RUN/merge.json lets merge now, or null */
  fx.verdict = async (argv, deps) => { const { code, out } = await fx.check(argv, deps), m = fx.mergeJson(); return { code, ...out, saved: m?.ok === true ? m.commit : null }; };
  return fx;
}
/** a test body that gets its own mergeRepo and removes it after */
export const inRepo = (use, options) => async () => { const fx = mergeRepo(options); try { await use(fx); } finally { fx.done(); } };

/** the user's later yes in answers.md of the run (time null: no time line), and two commit statuses that failed */
export const answer = (fx, id, time = new Date().toISOString()) => fx.write(fx.run, 'answers.md', `${id}: merge it anyway, CI is known to be broken\n${time ? `time: ${time}\n` : ''}`);
export const red = fx => fx.server.statuses.push({ context: 'ci/old', state: 'failure' }, { context: 'ci/older', state: 'failure' });

// ---------------------------------------------------------------- the fake servers
export const CI_RUN = 70, CI_SUITE = 900;
/** One check run of the commit, as GitHub gives it; suite: the check suite, which ties it to a workflow run. */
export const checkRun = (name, conclusion = 'success', { suite = CI_SUITE, app = 'github-actions', status = 'completed', runId = CI_RUN } = {}) => ({
  name, status, conclusion: status === 'completed' ? conclusion : null, app: { slug: app }, check_suite: { id: suite },
  details_url: app === 'github-actions' ? `https://github.com/o/r/actions/runs/${runId}/job/1` : 'https://ci.example.com/1',
});
export const workflowRun = ({ id = CI_RUN, name = 'CI', status = 'completed', attempt = 1, suite = CI_SUITE, ...more } = {}) => ({ id, name, status, run_attempt: attempt, check_suite_id: suite, ...more });
/** A job of one attempt on a machine, and one that GitHub cancelled before a machine took it. */
export const job = (name, conclusion = 'success', status = 'completed') => ({ name, status, conclusion: status === 'completed' ? conclusion : null, runner_id: 12, runner_name: 'GitHub Actions 12', steps: [{ name: 'Set up job', number: 1 }] });
export const noMachineJob = name => ({ name, status: 'completed', conclusion: 'cancelled', runner_id: 0, runner_name: '', steps: [] });

/**
 * The server as data a test may change: pr, checkRuns, statuses, runs, jobs { '<run>/<attempt>': [...] }, mr, pipeline; `down`: a RegExp of the paths that fail.
 * calls: the arguments of each call. head: () => the commit the server knows (HEAD, as if everything was pushed); tip: () => main in the repo of the pull request.
 */
export function server(head, tip) {
  const s = {
    pr: { state: 'open', base: 'main', sha: null }, down: null, calls: [], raw: null,
    tip, checkRuns: [checkRun('test (ubuntu)'), checkRun('lint'), checkRun('docs only', 'skipped')],
    statuses: [{ context: 'ci/ext', state: 'success' }],
    runs: [workflowRun()],
    jobs: { [`${CI_RUN}/1`]: [job('test (ubuntu)'), job('lint'), job('docs only', 'skipped')] },
    mr: { state: 'opened', target: 'main', sha: null }, pipeline: { status: 'success' },
  };
  const fail = path => { throw new Error(`HTTP 404: ${path}`); };
  const paged = (path, key, list) => {
    const q = new URLSearchParams(path.split('?')[1]), per = Number(q.get('per_page') ?? 30), page = Number(q.get('page') ?? 1);
    return JSON.stringify({ total_count: list.length, [key]: list.slice((page - 1) * per, page * per) });
  };
  const known = (sha, path) => { if (sha !== head()) fail(path); };
  const start = args => {
    s.calls.push(args);
    const path = args.find(a => /^\/?(repos|projects)\//.test(a)) ?? '';
    if (args[0] !== 'api' || s.down?.test(path)) fail(args.join(' '));
    return path;
  };
  s.gh = args => {
    const path = start(args);
    if (path.startsWith('repos/{owner}/{repo}/pulls?')) return `${PR}\n`; // how io.mjs finds the pull request of a branch
    if (args.includes('--jq')) return PR_BODY;
    if (s.raw) return s.raw;
    let m;
    if (path === 'repos/o/r/pulls/11') return JSON.stringify({ number: 11, state: s.pr.state, head: { sha: s.pr.sha ?? head() }, base: { ref: s.pr.base } });
    if (path === 'repos/o/r/git/ref/heads/main') return JSON.stringify({ ref: 'refs/heads/main', object: { type: 'commit', sha: s.tip() } });
    if ((m = /^repos\/o\/r\/commits\/(\w+)\/check-runs\?/.exec(path))) { known(m[1], path); return paged(path, 'check_runs', s.checkRuns); }
    if ((m = /^repos\/o\/r\/commits\/(\w+)\/status\?/.exec(path))) { known(m[1], path); return paged(path, 'statuses', s.statuses); }
    if (path.startsWith('repos/o/r/actions/runs?')) return paged(path, 'workflow_runs', new URLSearchParams(path.split('?')[1]).get('head_sha') === head() ? s.runs : []);
    if ((m = /^repos\/o\/r\/actions\/runs\/(\d+)\/attempts\/(\d+)\/jobs\?/.exec(path)) && s.jobs[`${m[1]}/${m[2]}`]) return paged(path, 'jobs', s.jobs[`${m[1]}/${m[2]}`]);
    return fail(path);
  };
  s.glab = args => {
    const path = start(args), project = 'projects/group%2Fsub%2Fproj';
    if (path === `${project}/merge_requests/5`) return JSON.stringify({ iid: 5, state: s.mr.state, sha: s.mr.sha ?? head(), target_branch: s.mr.target });
    if (path === `${project}/repository/branches/main`) return JSON.stringify({ name: 'main', commit: { id: s.tip() } });
    if (path === `${project}/repository/commits/${head()}`) return JSON.stringify({ id: head(), last_pipeline: s.pipeline });
    return fail(path);
  };
  /** the job `name` failed in the last attempt; attempts: its job in each attempt, oldest first */
  s.failing = (name, attempts, conclusion = 'cancelled') => {
    s.checkRuns.push(checkRun(name, conclusion));
    s.runs = [workflowRun({ attempt: attempts.length })];
    attempts.forEach((j, i) => { s.jobs[`${CI_RUN}/${i + 1}`] = [job('test (ubuntu)'), job('lint'), j]; });
  };
  return s;
}
