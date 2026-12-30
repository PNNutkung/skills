// A [ci]-type env (ADR 0009 A5): the check runs of HEAD through gh's REST API (GraphQL is blocked in cloud sessions). gh is injected for tests.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { renderSection } from './section.mjs';

const GH_TIMEOUT_MS = 30000;
// the plugin's wait script (ADR 0030 A5): a check run that is not done is waited on in the background, never with a sleep
const WAIT_FOR = fileURLToPath(new URL('../../lib/wait-for/wait-for.mjs', import.meta.url));
export const defaultGh = (args, cwd) => execFileSync('gh', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: GH_TIMEOUT_MS });

export const defaultGlab = (args, cwd) => execFileSync('glab', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: GH_TIMEOUT_MS });

/** -> { pass, output, why[] } for the check run named `name` on commit `sha`. Never throws. */
export function ciCheck(name, { sha, cwd, gh = defaultGh }) {
  let list;
  try {
    list = JSON.parse(gh(['api', `repos/{owner}/{repo}/commits/${sha}/check-runs?per_page=100`], cwd)).check_runs;
    if (!Array.isArray(list)) throw new Error('no check_runs in the answer');
  } catch (e) {
    const msg = String(e.stderr || e.message).trim().split('\n').pop();
    return { pass: false, output: '', why: [`gh api failed: ${msg}`] };
  }
  const run = list.find(r => r?.name === name);
  if (!run) {
    const why = [`no check run named "${name}" on ${sha}`, ...conflicts(sha, cwd, gh)];
    return { pass: false, output: `checks on ${sha}: ${list.map(r => r?.name).join(', ') || '(none)'}`, why };
  }
  const output = ['name', 'status', 'conclusion', 'html_url'].map(k => `${k}: ${run[k] ?? ''}`).join('\n');
  const why = [];
  if (run.status !== 'completed') why.push(`check run is ${run.status}, not completed: run node ${WAIT_FOR} --ci ${sha} in the background, then verify run again`);
  else if (run.conclusion !== 'success') why.push(`conclusion ${run.conclusion}, expected success`);
  return { pass: why.length === 0, output, why };
}

const ghJson = (gh, path, cwd) => { try { return JSON.parse(gh(['api', path], cwd)); } catch { return null; } };
/** A check that is not there may mean CI never started: GitHub runs no pull_request workflow on a PR with a merge conflict. Never throws. */
function conflicts(sha, cwd, gh) {
  const prs = ghJson(gh, `repos/{owner}/{repo}/commits/${sha}/pulls`, cwd);
  if (!Array.isArray(prs)) return [];
  return prs.filter(p => p?.state === 'open' && Number.isInteger(p.number))
    .filter(p => ghJson(gh, `repos/{owner}/{repo}/pulls/${p.number}`, cwd)?.mergeable_state === 'dirty')
    .map(p => `PR #${p.number} has a merge conflict with its base: CI does not run until it is fixed`);
}

// ---- every CI job of a commit (ADR 0052): the tests run there, so an open job keeps the verify run open ----
export const TESTS_ID = 'Tests:';
const PER_PAGE = 100;
const FINE = new Set(['success', 'neutral', 'skipped']);
const WAITS = new Set(['neutral', 'action_required']);
const short = sha => sha.slice(0, 7);

function checkRuns(sha, cwd, gh) {
  const all = [];
  let total, page = 0, list;
  do {
    page++;
    ({ total_count: total, check_runs: list } = JSON.parse(gh(['api', `repos/{owner}/{repo}/commits/${sha}/check-runs?per_page=${PER_PAGE}&page=${page}`], cwd)));
    if (!Array.isArray(list)) throw new Error('no check_runs in the answer');
    all.push(...list);
  } while (list.length && all.length < total);
  return all;
}

// GitLab has one word for the state and the result of a job
const GITLAB_DONE = { success: 'success', failed: 'failure', canceled: 'cancelled', skipped: 'skipped', manual: 'action_required' };
/** The jobs of a commit on GitLab, in the shape of GitHub's check runs. */
function gitlabJobs(sha, cwd, glab) {
  const all = [];
  for (let page = 1; ; page++) {
    const list = JSON.parse(glab(['api', `projects/:id/repository/commits/${sha}/statuses?per_page=${PER_PAGE}&page=${page}`], cwd));
    all.push(...list.map(j => ({ name: j.name, status: GITLAB_DONE[j.status] ? 'completed' : j.status, conclusion: GITLAB_DONE[j.status], html_url: j.target_url })));
    if (list.length < PER_PAGE) return all;
  }
}

/** -> { jobs: [{ name, state, url }], open: [why], none }. notCounted: { name: reason } for a job that waits for a person. hasCi: the repo has a CI file; gitlab: its jobs are read with glab. Never throws. */
export function ciAll({ sha, cwd, gitlab = false, gh = gitlab ? defaultGlab : defaultGh, notCounted = {}, hasCi }) {
  let list;
  try { list = gitlab ? gitlabJobs(sha, cwd, gh) : checkRuns(sha, cwd, gh); } catch (e) { return hasCi === false ? { jobs: [], open: [], none: true } : { jobs: [], open: [`CI cannot be read: ${String(e.stderr || e.message).trim().split('\n').pop()}`], none: false }; }
  const jobs = list.map(r => ({ name: r.name, state: r.status === 'completed' ? r.conclusion : r.status, url: r.html_url }));
  const left = r => Object.hasOwn(notCounted, r.name) && (r.status !== 'completed' || WAITS.has(r.conclusion));
  const open = jobs.filter((j, i) => !FINE.has(j.state) && !left(list[i])).map(j => `${j.name}: ${j.state}`);
  if (!jobs.length && hasCi) open.push(`no CI job has started on ${short(sha)}: push the commit first`);
  return { jobs, open, none: !jobs.length && !hasCi };
}

/** The Tests section: one line per job. */
export function testsSection({ jobs, open, none }, { sha, notCounted = {}, gitlab = false }) {
  const lines = jobs.map(j => `${j.name}: ${j.state}${Object.hasOwn(notCounted, j.name) ? ` (not counted: ${notCounted[j.name]})` : ''}`);
  const rest = open.filter(o => !lines.includes(o));
  return renderSection({
    id: TESTS_ID, env: `ci (${gitlab ? 'glab commit statuses' : 'gh check runs'})`, run: gitlab ? `glab api projects/:id/repository/commits/${sha}/statuses` : `gh api repos/{owner}/{repo}/commits/${sha}/check-runs`, result: open.length ? 'fail' : 'pass', commit: sha,
    why: open.length ? open.join('; ') : undefined, output: none ? 'no CI in this repository: run the tests by hand' : [...lines, ...rest].join('\n'),
  });
}
