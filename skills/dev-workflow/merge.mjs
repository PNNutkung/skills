// `workflow.mjs merge-check` (ADR 0044): may this commit merge on the approval that the user gave with the plan? It reads git, the run folder and the
// server, and it changes nothing there. Whatever is not true, or cannot be read, is a reason to ask the user.
import { execFileSync } from 'node:child_process';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { baseRef, between, branchCommits, mergeFiles, mergesOf } from './branch.mjs';
import { answerTimes, parseAnswers, parseVerify } from './check.mjs';
import { FLAG } from './flags.mjs';
import { approvedPlan, currentBranch, findAdr, keepPlan, planDiffers, planItems, prFromGh, savedAnswers, verifyPath } from './io.mjs';
import { REVIEW_FILE, isProduct, judgeReview, parseReview } from './review.mjs';

export const MERGE_FILE = 'merge.json';
const NET_TIMEOUT_MS = 30000;
const ATTEMPTS_MIN = 3; // the first try and 2 reruns
const PAGE = 100;
const SHA_RE = /^[0-9a-f]{7,40}$/;

const git = (root, args, opts = {}) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: Infinity, ...opts });
const says = (root, args) => { try { git(root, args); return true; } catch { return false; } };
const isAncestor = (root, a, b) => says(root, ['merge-base', '--is-ancestor', a, b]);
const cli = name => (args, cwd) => execFileSync(name, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: NET_TIMEOUT_MS, maxBuffer: Infinity });
const readOr = (f, d) => { try { return readFileSync(f, 'utf8'); } catch { return d; } };
const why = e => String(e.stderr || e.message).trim().split('\n').pop();
const short = sha => sha.slice(0, 7);

// ---------------------------------------------------------------- the checks of a commit

/** The reasons that the checks of the commit do not allow the merge. checks: [{ name, state: green | skipped | pending | failed, noMachine? }]. */
export function judgeChecks(checks, { choice, notCounted = [] }) {
  const counted = checks.filter(c => !(c.state === 'pending' && notCounted.includes(c.name)));
  const bad = counted.filter(c => c.state !== 'green' && c.state !== 'skipped');
  const leftOut = choice === 'B' && bad.every(c => c.state === 'failed' && c.noMachine === true);
  const reasons = counted.some(c => c.state === 'green') ? [] : ['CI: no check of this commit has a green result'];
  if (leftOut) return reasons;
  return [...reasons, ...bad.map(c => `CI: ${c.name} ${c.state === 'pending' ? 'has no result yet' : c.noMachine === true ? `never got a machine in ${ATTEMPTS_MIN} attempts` : `is not green${c.result ? ` (${c.result})` : ''}`}`)];
}

const RESULT = { success: 'green', neutral: 'skipped', skipped: 'skipped' };
/** Every entry of a paged GitHub list. */
function pages(gh, cwd, path, key) {
  const all = [];
  let r, page = 1;
  do {
    r = JSON.parse(gh(['api', `${path}${path.includes('?') ? '&' : '?'}per_page=${PAGE}&page=${page++}`], cwd));
    if (!Array.isArray(r[key])) throw new Error(`no ${key} in the answer`);
    all.push(...r[key]);
  } while (r[key].length && !(all.length >= r.total_count)); // no total: read on until a page is empty
  return all;
}

const neverRan = job => job?.conclusion === 'cancelled' && !job.runner_id && !job.runner_name && !job.steps?.length;

function githubChecks(gh, cwd, repo, sha) {
  const list = (path, key) => pages(gh, cwd, `repos/${repo}/${path}`, key);
  const checkRuns = list(`commits/${sha}/check-runs`, 'check_runs');
  const statuses = list(`commits/${sha}/status`, 'statuses');
  const runs = list(`actions/runs?head_sha=${sha}`, 'workflow_runs');
  const attempts = new Map();
  const jobs = (id, n) => {
    const key = `${id}/${n}`;
    if (!attempts.has(key)) attempts.set(key, list(`actions/runs/${id}/attempts/${n}/jobs`, 'jobs'));
    return attempts.get(key);
  };
  /** A job that GitHub cancelled with no runner in its 3 or more attempts: one that started in any of them never counts. */
  const noMachine = c => {
    if (c.conclusion !== 'cancelled' || c.app?.slug !== 'github-actions') return false;
    const run = runs.find(r => String(r.id) === /\/actions\/runs\/(\d+)/.exec(c.details_url ?? '')?.[1]);
    return run?.run_attempt >= ATTEMPTS_MIN && Array.from({ length: run.run_attempt }, (x, i) => jobs(run.id, i + 1).filter(j => j.name === c.name)).every(found => found.length > 0 && found.every(neverRan));
  };
  const stateOf = c => (c.status === 'completed' ? RESULT[c.conclusion] ?? 'failed' : 'pending');
  const shown = checkRuns.map(c => ({ name: c.name, state: stateOf(c), result: c.conclusion, suite: c.check_suite?.id, ...(noMachine(c) ? { noMachine: true } : {}) }));
  const isOf = (c, r) => c.suite !== undefined && c.suite === r.check_suite_id;
  const ofRun = r => shown.filter(c => isOf(c, r));
  const isNewer = (n, r) => n.workflow_id !== undefined && n.workflow_id === r.workflow_id && n.event === r.event && n.run_number > r.run_number;
  /** The checks of a cancelled run that ran again in a newer run of the same workflow and event on this commit: a skipped one did not run. */
  const replaced = r => (r.conclusion !== 'cancelled' ? [] : ofRun(r).filter(c => c.result === 'cancelled' && runs.some(n => isNewer(n, r) && ofRun(n).some(d => d.name === c.name && d.state !== 'skipped'))));
  const gone = runs.flatMap(replaced), ranAgain = r => replaced(r).length > 0 && ofRun(r).every(c => c.result !== 'cancelled' || gone.includes(c));
  return { shown: shown.filter(c => !gone.includes(c)), statuses, stateOf, ofRun, runs: runs.filter(r => !ranAgain(r)) };
}

/** The checks of a commit on GitHub, as judgeChecks reads them. A job that waits for another one is no check yet, so a run that is not over counts too. */
function readGithub(gh, cwd, repo, sha, notCounted) {
  const { shown, statuses, runs, ofRun, stateOf } = githubChecks(gh, cwd, repo, sha);
  const waitsOnly = r => { const open = ofRun(r).filter(c => c.state === 'pending'); return open.length > 0 && open.every(c => notCounted.includes(c.name)); };
  return [
    ...shown,
    ...statuses.map(s => ({ name: s.context, state: s.state === 'success' ? 'green' : s.state === 'pending' ? 'pending' : 'failed', result: s.state })),
    ...runs.filter(r => r.status !== 'completed' && !waitsOnly(r)).map(r => ({ name: r.name, state: 'pending' })),
    ...runs.filter(r => r.status === 'completed' && r.conclusion && stateOf(r) === 'failed' && !ofRun(r).some(c => c.state === 'failed')).map(r => ({ name: r.name, state: 'failed', result: r.conclusion })), // no check of it says why, as when it never started a job
  ];
}

const PIPELINE_WAITS = ['created', 'waiting_for_resource', 'preparing', 'pending', 'running', 'scheduled', 'manual'];
function readGitlab(glab, cwd, project, sha) {
  const status = JSON.parse(glab(['api', `projects/${project}/repository/commits/${sha}`], cwd)).last_pipeline?.status;
  return status ? [{ name: 'pipeline', state: status === 'success' ? 'green' : PIPELINE_WAITS.includes(status) ? 'pending' : 'failed', result: status }] : [];
}

/** The pull request of a url: { head, into, state, open, tip(): the commit of the branch it goes into, checks(sha, notCounted) }. Throws when it cannot be read. */
function readPull(url, cwd, { gh, glab }) {
  const hub = /github\.com\/([^/\s]+\/[^/\s]+)\/pull\/(\d+)/.exec(url), lab = /^https?:\/\/[^/\s]+\/(.+?)\/-\/merge_requests\/(\d+)/.exec(url);
  if (hub) {
    const p = JSON.parse(gh(['api', `repos/${hub[1]}/pulls/${hub[2]}`], cwd));
    return { head: p.head?.sha, into: p.base?.ref, state: p.state, open: p.state === 'open', tip: () => JSON.parse(gh(['api', `repos/${hub[1]}/git/ref/heads/${p.base.ref}`], cwd)).object.sha, checks: (sha, notCounted) => readGithub(gh, cwd, hub[1], sha, notCounted) };
  }
  if (!lab) throw new Error('it is not a GitHub pull request or a GitLab merge request');
  const project = encodeURIComponent(lab[1]), p = JSON.parse(glab(['api', `projects/${project}/merge_requests/${lab[2]}`], cwd));
  return { head: p.sha, into: p.target_branch, state: p.state, open: p.state === 'opened', tip: () => JSON.parse(glab(['api', `projects/${project}/repository/branches/${encodeURIComponent(p.target_branch)}`], cwd)).commit.id, checks: sha => readGitlab(glab, cwd, project, sha) };
}

// ---------------------------------------------------------------- the history since the approval

/** The moves of the branch, newest first, from its reflog: [{ to, from (null: the oldest entry), at }]. */
function movesOf(root, branch) {
  const lines = git(root, ['reflog', 'show', '--no-show-signature', '--date=iso-strict', '--format=%H %gd', `refs/heads/${branch}`]).split('\n').filter(Boolean);
  return lines.map((l, i) => ({ to: l.slice(0, 40), from: lines[i + 1]?.slice(0, 40) ?? null, at: Date.parse(/@\{(.+)\}$/.exec(l)?.[1]) }));
}

/**
 * The product files that a person or an agent changed by hand while the default branch came in, after the ISO time since: in a merge commit, or in a rebase.
 * A rebase is judged as the merge that it stands for: the old tip of the branch with its new base. A merge counts also when a later rebase or squash
 * took it out of the history. unread: why the history cannot be judged, or null.
 */
export function handMade(root, base, since) {
  const from = Date.parse(since), branch = currentBranch(root);
  const unread = text => ({ files: [], unread: text });
  if (Number.isNaN(from)) return unread('the time of the approval is missing');
  if (!branch) return unread('no branch is checked out');
  try {
    const files = [], tips = ['HEAD'];
    const found = () => ({ files: product([...files, ...mergesOf(root, tips, base).filter(m => m.at > from).flatMap(m => mergeFiles(root, m.sha, m.parents))]), unread: null });
    for (const { to, from: old, at } of movesOf(root, branch)) {
      tips.push(to);
      if (at <= from) return found();
      if (!old) return isAncestor(root, to, base) ? found() : unread('the reflog of the branch starts after the approval');
      if (isAncestor(root, old, to)) continue; // a commit or a merge on top
      const onto = git(root, ['merge-base', to, base]).trim();
      if (!isAncestor(root, onto, old)) files.push(...mergeFiles(root, to, [old, onto]));
    }
    return unread('the branch has no reflog');
  } catch (e) { return unread(why(e)); }
}
const product = files => [...new Set(files.filter(isProduct))].sort();

// ---------------------------------------------------------------- the conditions

/** The default branch on the server: { name, sha }. */
function serverDefault(root) {
  const out = git(root, ['ls-remote', '--symref', 'origin', 'HEAD'], { timeout: NET_TIMEOUT_MS, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
  const name = /^ref: refs\/heads\/(\S+)\s+HEAD$/m.exec(out)?.[1], sha = /^([0-9a-f]{40,64})\s+HEAD$/m.exec(out)?.[1];
  if (!name || !sha) throw new Error('origin names no default branch');
  return { name, sha };
}

/** Each item passed in a real run of the product code that HEAD has. */
function verifyReasons(root, head, adrText, text) {
  if (text === null) return ['verify: docs/verify has no file of this work in HEAD'];
  const sections = parseVerify(text), groups = new Map();
  const add = (reason, id) => groups.set(reason, [...(groups.get(reason) ?? []), id]);
  const items = planItems(adrText);
  if (!items.length) return ['verify: the ADR has no item in its Definition of done'];
  for (const id of items) {
    const { result, commit } = sections[id] ?? {};
    if (result !== 'pass') add(result ? `the result is "${result}", not pass` : 'no result', id);
    else if (!commit) add('no commit: line, so nothing shows which code was verified', id);
    else if (!SHA_RE.test(commit)) add(`verified on ${commit}`, id);
    else {
      let changed;
      try { changed = product(between(root, commit, head)); } catch { add(`commit ${short(commit)} cannot be read`, id); continue; }
      if (changed.length) add(`the code changed after the run on ${short(commit)} (${changed.join(', ')})`, id);
    }
  }
  return [...groups].map(([reason, ids]) => `verify: ${ids.join(', ')}: ${reason}`);
}

/** No review was skipped, no finding above low was waved through, and every product change of the branch is reviewed. */
function reviewReasons(run, commits, answers) {
  const { reviews, errors } = parseReview(readOr(join(run, REVIEW_FILE), null));
  const judged = judgeReview({ reviews, commits, answers });
  const loose = reviews.flatMap(r => (r.findings ?? []).filter(f => f.severity !== 'low' && f.state !== 'fixed').map(f => `review: ${f.id} (${f.severity}) is ${f.state}, not fixed`));
  return [
    ...(judged.ok ? [] : errors.length ? errors : judged.errors),
    ...reviews.filter(r => r.skipped).map(r => `review: the review of ${r.commit} was skipped (${r.skipped})`),
    ...loose,
  ];
}

/** The mutation gate passed, and no product commit of this branch came after it. */
function mutationReasons(root, state, commits) {
  const at = state.mutation?.commit;
  if (!at) return ['mutation gate: no passed run in this workflow run'];
  const later = commits.filter(c => c.files.some(isProduct) && !isAncestor(root, c.sha, at));
  return later.length ? [`mutation gate: ${later.map(c => short(c.sha)).join(', ')} changed product code after the gate passed on ${short(at)}`] : [];
}

/** Condition 1: { reasons, pull }; pull null when it cannot be read. */
function stepAndHead({ state, root, head, deps }) {
  const reasons = state.step === 'done' ? [] : [`the run is at the step ${state.step}, not done`];
  const url = state.pr ?? prFromGh(root, state.branch, { run: deps.gh });
  if (!url) return { reasons: [...reasons, 'no pull request of this branch is known'], pull: null };
  let pull;
  try { pull = readPull(url, root, deps); } catch (e) { return { reasons: [...reasons, `cannot read ${url}: ${why(e)}`], pull: null }; }
  if (!pull.open) reasons.push(`${url} is ${pull.state}, not open`);
  if (pull.head !== head) reasons.push(`the head of the pull request is ${short(String(pull.head))}, but HEAD is ${short(head)}: push first`);
  return { reasons, pull };
}

/** Conditions 2 to 7. */
function planReasons({ state, run, root, head, answers, pull }) {
  keepPlan(state, run);
  const { plan, why: noPlan } = approvedPlan(state, run);
  const reasons = noPlan ? [`${noPlan}: ask the user before the merge`] : [];
  const choice = ['A', 'B'].includes(plan?.merge) ? plan.merge : plan ? 'C' : null, notCounted = Array.isArray(plan?.notCounted) ? plan.notCounted : [];
  if (choice === 'C') reasons.push('the user chose to be asked before the merge (Merge C)');
  const inHead = file => { try { return git(root, ['show', `${head}:${file.slice(join(root, '/').length).split('\\').join('/')}`]); } catch { return null; } };
  const found = findAdr(root, state.slug), adr = found && inHead(found.path);
  if (!adr) reasons.push('no ADR of this work in HEAD');
  else {
    if (plan) reasons.push(...planDiffers(plan, adr).map(e => `plan: ${e}`));
    reasons.push(...verifyReasons(root, head, adr, inHead(verifyPath(root, state.slug))));
  }
  let base = baseRef(root);
  try {
    const server = serverDefault(root);
    if (isAncestor(root, server.sha, head)) base = server.sha;
    else reasons.push(`${server.name} on the server (${short(server.sha)}) is not in HEAD: fetch it and merge it in`);
    if (pull && pull.into !== server.name) reasons.push(`the pull request goes into ${pull.into}, not into ${server.name}`);
    else if (pull) { // origin can be a fork that is behind the repo of the pull request
      const tip = pull.tip();
      if (isAncestor(root, tip, head)) base = tip; // what the pull request adds is judged against the branch it goes into
      else if (tip !== server.sha) reasons.push(`${pull.into} in the repo of the pull request (${short(tip)}) is not in HEAD: fetch it and merge it in`);
    }
  } catch (e) { reasons.push(`cannot read the default branch on the server: ${why(e)}`); }
  if (base) {
    const commits = branchCommits(root, base);
    reasons.push(...reviewReasons(run, commits, answers), ...mutationReasons(root, state, commits));
    const hand = plan ? handMade(root, base, plan.time) : { files: [], unread: null };
    if (hand.unread) reasons.push(`cannot read the history since the approval: ${hand.unread}`);
    if (hand.files.length) reasons.push(`changed by hand while the default branch came in: ${hand.files.join(', ')}`);
  }
  if (pull) {
    try { reasons.push(...judgeChecks(pull.checks(head, notCounted), { choice, notCounted })); } catch (e) { reasons.push(`CI: cannot read the checks: ${why(e)}`); }
  }
  return { choice, reasons };
}

/** Why the user's later yes does not count for this commit, or null. before: merge.json of the last run of merge-check. */
function answerProblem(id, { answersText, head, before }) {
  const said = parseAnswers(answersText)[id], used = before?.answers?.[id];
  if (!said) return `${id} is not in answers.md of the run: save the user's answer word for word first`;
  if (used && used !== head) return `${id} was for commit ${short(used)}: ask the user again for ${short(head)}`;
  if (before?.commit !== head || !before.asked?.length) return `merge-check did not refuse ${short(head)} yet: run it without --answer, and ask the user with its reasons`;
  const at = Date.parse(answerTimes(answersText)[id]);
  // answers.md may keep whole seconds only
  return at >= Math.floor(Date.parse(before.at) / 1000) * 1000 ? null : `${id} is older than the refusal of ${short(head)} (${before.at}), or has no time: line: ask the user with the reasons`;
}

/** The command: { code, out }. gh, glab: (args, cwd) => text. */
export function mergeCheck({ state, run, root, flags, answer, gh = cli('gh'), glab = cli('glab'), now = new Date() }) {
  if (!flags.earlyMerge) return { code: 1, out: { ok: false, commit: null, choice: null, reasons: [`merge-check is off (${FLAG.earlyMerge}=false): ask the user before the merge, as before`] } };
  const head = git(root, ['rev-parse', '--verify', 'HEAD^{commit}']).trim(), file = join(run, MERGE_FILE);
  let before = null;
  try { before = JSON.parse(readFileSync(file, 'utf8')); } catch { /* the first time */ }
  const answersText = readOr(join(run, 'answers.md'), ''), used = before?.answers ?? {};
  const first = stepAndHead({ state, root, head, deps: { gh, glab } });
  const { choice, reasons } = planReasons({ state, run, root, head, pull: first.pull, answers: savedAnswers(state, run) });
  const all = [...first.reasons, ...reasons];
  // the user answers the reasons that were there when they were asked (`asked`, since `at`): one more reason is a new question
  const isNew = r => before?.commit !== head || !before.asked?.includes(r);
  const same = before?.commit === head && !all.some(isNew);
  const write = value => {
    const tmp = `${file}.${process.pid}.tmp`;
    writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
    renameSync(tmp, file);
  };
  const save = (ok, by, answers = used) => write({ ok, commit: head, choice: by, at: same ? before.at : now.toISOString(), asked: same ? before.asked : all, reasons: ok ? [] : all, answers });
  const end = (ok, by, why) => ({ code: ok ? 0 : 1, out: { ok, commit: head, choice: by, reasons: why } });
  if (!answer) {
    const ok = !all.length && ['A', 'B'].includes(choice);
    save(ok, choice);
    return end(ok, choice, all);
  }
  const problem = answerProblem(answer, { answersText, head, before });
  if (problem || first.reasons.length) {
    if (before?.ok) write({ ...before, ok: false }); // it keeps its time: this refusal shows not all reasons, so no answer may rest on it
    return end(false, answer, [...first.reasons, ...(problem ? [problem] : [])]);
  }
  if (!same) {
    save(false, choice);
    return end(false, answer, all.filter(isNew).map(r => `${answer} is older than this reason, so ask the user again: ${r}`));
  }
  save(true, answer, { ...used, [answer]: head });
  return end(true, answer, []);
}
