#!/usr/bin/env node
// The gate and the budget of a loop round (ADR 0036): tries candidates on the practice exam, gives one of them the hidden exam, posts the
// result, and in CI calculates the verdict again from that comment. It never merges, and no command makes a limit or the cap higher.
// Usage: node tools/exam/gate.mjs start | try --commit <sha> [--cut-case <skill>/<case>] | final --commit <sha> | post --pr <n> | end | ci --pr <n> | ci --all
// Prints one JSON line. Exit 0 ok, 1 refused (reasons), 2 usage or settings error, 3 not complete: run the same command again.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAIN, capNow, changedFiles, commitOf, commitsOfText, exists, fetchMain, findCommit, hasTextOf, hashAt, isCaseNewer, practiceNames, readChange, textBytes, touches } from './change.mjs';
import { caseFacts, main as exam } from './exam.mjs';
import { UsageError, currentBranch, git, gitTry } from './git.mjs';
import { GitHubError, github } from './github.mjs';
import { PROPOSER } from './places.mjs';
import { acquire } from './runlock.mjs';
import { Refused, newRound, openLedger, readRounds, saveRound } from './rounds.mjs';
import { SettingsError, loadSettings } from './settings.mjs';
import { compareTables, isOlder, otherSetup } from './table.mjs';
import { RESULT_VERSION, judge, limitReasons, pickResult, renderComment } from './verdict.mjs';

const OK = 0, REFUSED = 1, USAGE = 2, INCOMPLETE = 3;
const SETS_MAX = 2; // an unstable case runs a second set (ADR 0035)
const MANIFEST = '.claude-plugin/plugin.json', WIKI = 'docs/wiki';

/** The exam did not finish: the same command goes on. */
class NotComplete extends Error {}

const cents = n => Math.round(n * 1e4) / 1e4;
const usd = n => `$${n.toFixed(2)}`;
const oneSkill = (table, skill) => ({ ...table, skills: { [skill]: table.skills[skill] } });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function loadBaseline(root) {
  try { return JSON.parse(readFileSync(join(root, 'tools', 'exam', 'baseline.json'), 'utf8')); } catch { throw new UsageError('tools/exam/baseline.json cannot be read'); }
}

/** The baseline as a table of one skill, when its row is the score of the text on main with this model and Claude Code; else null. */
function baselineRow(baseline, { skill, mainHash }, setup) {
  return baseline.skills[skill]?.hash === mainHash && !otherSetup(setup, baseline).length ? oneSkill(baseline, skill) : null;
}

/** Why the cases of an exam are not the ones that the baseline of main knows, or null. */
function caseReason(baseline, skill, caseHash) {
  const row = baseline.skills[skill];
  return row && row.caseHash !== caseHash ? `the cases of ${skill} are not the ones of the baseline on main: renew its baseline row first` : null;
}

// ---- a session command

/** The hidden folder that `exam.mjs open` named for this branch. */
function hiddenFolder(root) {
  const branch = currentBranch(root), mark = key => gitTry(root, ['config', `branch.${branch}.${key}`]).out?.trim();
  if (mark('exam') !== 'hidden') throw new UsageError('open the exam on this branch first: node tools/exam/exam.mjs open --hidden <folder>');
  return mark('examHidden');
}

/** Runs a round command alone: two at a time in one folder would overwrite each other's step. */
const alone = command => async ctx => {
  const hidden = hiddenFolder(ctx.root), gitDir = gitTry(hidden, ['rev-parse', '--absolute-git-dir']);
  if (!gitDir.ok) throw new UsageError('the hidden folder is not a git repo that can be read');
  const lock = acquire(join(gitDir.out.trim(), 'exam-gate.lock'));
  if (!lock.ok) throw new NotComplete(`another gate command is running (process ${lock.pid}): wait for it to end`);
  try { return await command({ ...ctx, hidden }); } finally { lock.release(); }
};

function openSession({ root, env, settings, hidden }) {
  fetchMain(root);
  const isOther = !gitTry(root, ['diff', '--quiet', MAIN, '--', 'evals', 'tools/exam']).ok || git(root, 'ls-files', '--others', '--', 'evals', 'tools/exam').trim();
  if (isOther) throw new UsageError('the exam of this folder (evals/, tools/exam/) is not the one of main: update the branch first');
  const ledger = openLedger(hidden), rounds = readRounds(ledger);
  return { root, env, settings, hidden, ledger, rounds, gh: github(root, env), baseline: loadBaseline(root), round: rounds.find(r => r.state === 'open') ?? null };
}

/** The open round. Money that a lost session had reserved counts as spent. */
function openRound(s) {
  if (!s.round) throw new Refused('no round is open: run gate.mjs start first');
  if (s.round.reservedUsd) {
    s.round.spentUsd = cents(s.round.spentUsd + s.round.reservedUsd);
    s.round.reservedUsd = 0;
    saveRound(s.ledger, s.round, 'count the reserved money of a lost session as spent');
  }
  return s.round;
}

/** The open round, once its first step (the exam of the last merged loop change) is done. */
function readyRound(s) {
  const round = openRound(s);
  if (round.recheck && !round.recheck.result) throw new Refused(`the exam of merged pull request #${round.recheck.pr} is not done: run gate.mjs start again`);
  return round;
}

/** What the runs of so many cases can cost at most, from the mean price of a run in the baseline. */
function estimate({ baseline, settings }, cases) {
  const runs = Object.values(baseline.skills).reduce((n, row) => n + row.practice.runs + row.hidden.runs, 0);
  return cents((baseline.costUsd / runs) * cases * settings.runsPerCase * SETS_MAX);
}

function checkMoney({ settings, round }, needUsd) {
  const { costMaxUsd } = settings.loop, left = cents(costMaxUsd - round.spentUsd);
  if (needUsd > left) throw new Refused(`the next exam can cost ${usd(needUsd)}, the round has ${usd(Math.max(left, 0))} left of ${usd(costMaxUsd)}`);
  return left;
}

/** Runs the exam of one skill at one commit; the money is reserved in the round file before the first model call. */
async function pay(s, { commit, skill, cases, practiceOnly = false, step }) {
  const { round, ledger } = s, need = estimate(s, cases), left = checkMoney(s, need);
  round.reservedUsd = need;
  saveRound(ledger, round, `start ${step}`);
  const { code, out } = await exam(['run', '--commit', commit, '--skill', skill, '--hidden', s.hidden, '--cost-max', String(left), ...(practiceOnly ? ['--practice-only', 'true'] : [])], { cwd: s.root, env: s.env });
  round.spentUsd = cents(round.spentUsd + (out.spentUsd ?? need)); // no number: a call ended with no price, so the estimate counts
  round.reservedUsd = 0;
  if (code !== OK) {
    saveRound(ledger, round, `${step} stopped`);
    throw new NotComplete(out.reason);
  }
  return out;
}

const claudeVersion = env => {
  try { return /\d+\.\d+\.\d+/.exec(execFileSync(env.EXAM_CLAUDE_BIN || 'claude', ['--version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }))[0]; } catch { throw new UsageError('claude --version gave no version'); }
};

const setupOf = s => ({ model: s.settings.model, claudeVersion: claudeVersion(s.env) });

/** The table of main that the round has for this skill, or null when main must be examined first. */
function knownBefore(s, change, facts) {
  const reason = caseReason(s.baseline, change.skill, facts.hash);
  if (reason) throw new Refused(reason);
  const setup = setupOf(s), row = baselineRow(s.baseline, change, setup);
  if (row) return row;
  const table = s.round.before[change.skill], own = table?.skills[change.skill];
  return own && own.hash === change.mainHash && own.caseHash === facts.hash && !otherSetup(setup, table).length ? table : null;
}

async function examineMain(s, change, facts) {
  const known = knownBefore(s, change, facts);
  if (known) return known;
  const { table } = await pay(s, { commit: commitOf(s.root, MAIN), skill: change.skill, cases: facts.practice + facts.hidden, step: `exam of ${change.skill} on main` });
  s.round.before[change.skill] = table;
  saveRound(s.ledger, s.round, `exam of ${change.skill} on main`);
  return table;
}

const capOf = s => capNow(s.root, s.settings, s.gh.mergedLoops().map(p => p.merge_commit_sha));

/** Throws every reason that needs no exam. */
function checkLimits(change, limits, cap) {
  const reasons = [...limitReasons(change, limits, cap), ...(change.stale ? [change.stale] : [])];
  if (reasons.length) throw new Refused(...reasons);
}

// ---- commands of the exam session

/** The change of a merged loop pull request scored `after`; is that still so? The exam runs on the merge commit, against the posted result.
 *  -> what makeRevert() gives when it scores lower, else {} */
async function recheck(s, pull) {
  const { round, ledger, rounds } = s, saved = resultOf(rounds, pull), old = saved?.after;
  const skill = old && Object.keys(old.skills)[0], facts = old && caseFacts(s.root, s.hidden, skill);
  let result = 'unknown'; // no saved result, or other cases, model or Claude Code: nothing to compare with
  if (old && facts.hash === old.skills[skill].caseHash && !otherSetup(setupOf(s), old).length) {
    const { table } = await pay(s, { commit: pull.merge_commit_sha, skill, cases: facts.practice + facts.hidden, step: `exam of merged pull request ${pull.number}` });
    result = compareTables(table, old).skills[skill].result;
  }
  round.recheck = { pr: pull.number, result };
  const revert = result === 'lower' ? makeRevert(s.root, pull, saved) : {}; // before the save: a lost session makes it again
  if (result === 'lower') round.state = 'reverted';
  saveRound(ledger, round, `merged pull request ${pull.number} scores ${result}`);
  return revert;
}

/** Makes the local branch revert/loop-<pr>: main with one commit that takes the change back and raises the patch version. -> { branch } or { reason } */
function makeRevert(root, pull, result) {
  const branch = `revert/loop-${pull.number}`, sha = pull.merge_commit_sha, [[skill, old]] = Object.entries(result.before.skills);
  if (hashAt(root, `${sha}^`, skill) !== old.hash) return { reason: `the merge of #${pull.number} is not one commit (${sha.slice(0, 12)} holds only a part): make the revert by hand` };
  const tmp = mkdtempSync(join(tmpdir(), 'exam-revert-')), tree = join(tmp, 'tree');
  try {
    git(root, 'worktree', 'add', '--quiet', '--detach', tree, MAIN);
    const isMerge = gitTry(root, ['rev-parse', '--verify', '--quiet', `${sha}^2`]).ok;
    gitTry(tree, ['revert', '--no-commit', ...(isMerge ? ['-m', '1'] : []), sha]);
    gitTry(tree, ['checkout', 'HEAD', '--', WIKI]); // what the loop learned stays; an error: main has no wiki
    git(tree, 'checkout', 'HEAD', '--', MANIFEST); // the old version number never comes back: users would not get the revert
    if (git(tree, 'diff', '--name-only', '--diff-filter=U').trim()) return { reason: `the revert of ${sha.slice(0, 12)} has conflicts: make it by hand` };
    if (gitTry(tree, ['diff', '--quiet', 'HEAD']).ok) return { reason: `the revert of ${sha.slice(0, 12)} changes nothing: main took it back already` };
    const file = join(tree, MANIFEST), text = readFileSync(file, 'utf8');
    if (skill !== PROPOSER) writeFileSync(file, text.replace(/("version"\s*:\s*"\d+\.\d+\.)(\d+)"/, (_, head, patch) => `${head}${Number(patch) + 1}"`));
    git(tree, 'commit', '--quiet', '--all', '-m', `Revert loop change #${pull.number}\n\nIts exam scores lower than the result it was merged with.\nThis reverts commit ${sha}.`);
    git(root, 'branch', '--force', branch, git(tree, 'rev-parse', 'HEAD').trim());
    return { branch };
  } finally {
    gitTry(root, ['worktree', 'remove', '--force', tree]);
    rmSync(tmp, { recursive: true, force: true });
  }
}

const resultOf = (rounds, pull) => rounds.findLast(r => r.pr === pull.number)?.result; // the last one: a pull request that is closed and opened again can have two rounds

/** A change that scored lower stays the text of main until the revert is merged: no candidate may build on it. */
function refuseWhileOnMain(s, pull) {
  const result = resultOf(s.rounds, pull), [skill] = Object.keys(result.after.skills), { branch, reason } = makeRevert(s.root, pull, result);
  // no clean revert: the text was taken back or written again by hand, unless it is still the merged one
  if (!branch && !hasTextOf(s.root, pull.merge_commit_sha, skill)) return;
  throw new Refused(`main still has loop change #${pull.number}, which scored lower: ${branch ? `merge ${branch} first` : reason}`);
}

async function start(ctx) {
  const s = openSession(ctx), isResumed = Boolean(s.round);
  const last = s.gh.mergedLoops()[0] ?? null;
  if (isResumed) openRound(s);
  else {
    const open = s.gh.openLoops().filter(p => p.head.repo?.full_name?.toLowerCase() === s.gh.repo.toLowerCase());
    if (open.length) throw new Refused(...open.map(p => `loop pull request #${p.number} is still open: merge or close it first`));
    const done = last && s.rounds.find(r => r.recheck?.pr === last.number && r.recheck.result)?.recheck;
    if (done?.result === 'lower') refuseWhileOnMain(s, last);
    s.round = newRound((s.rounds.at(-1)?.id ?? 0) + 1, last && !done ? { pr: last.number, result: null } : null);
    saveRound(s.ledger, s.round, 'open');
  }
  const { round } = s;
  const more = round.recheck && !round.recheck.result ? await recheck(s, s.gh.pull(round.recheck.pr)) : {};
  return [OK, { round: round.id, state: round.state, resumed: isResumed, spentUsd: round.spentUsd, recheck: round.recheck, roomBytes: capOf(s) - textBytes(s.root, MAIN), ...more }];
}

function readCandidate(s, flags) {
  const commit = findCommit(s.root, flags.commit), saved = s.round.candidates.find(c => c.commit === commit) ?? null;
  const cutCase = flags['cut-case'] ?? saved?.cutCase ?? null, change = { ...readChange(s.root, commit, { cutCase }), spentUsd: s.round.spentUsd };
  const cases = change.skill && caseFacts(s.root, s.hidden, change.skill).hash;
  const isSame = c => { const row = c.table?.skills[change.skill]; return c.table && (c.commit === commit || (row?.hash === change.hash && row?.caseHash === cases)); };
  const earlier = s.rounds.find(r => r.candidates.some(c => c !== saved && isSame(c)));
  if (earlier) throw new Refused(`the text of ${commit.slice(0, 12)} was examined in round ${earlier.id}: a new try needs a new text`);
  return { commit, saved, change };
}

async function tryOne(ctx) {
  const s = openSession(ctx), round = readyRound(s), { loop } = s.settings;
  const { commit, saved, change } = readCandidate(s, ctx.flags), cap = capOf(s);
  change.candidates = round.candidates.length + Number(!saved);
  checkLimits(change, loop, cap);
  const { skill, cutCase } = change, facts = caseFacts(s.root, s.hidden, skill);
  const candidate = saved ?? { commit, skill, cutCase, table: null, practice: null };
  if (!candidate.table) {
    const mainCases = knownBefore(s, change, facts) ? 0 : facts.practice + facts.hidden;
    checkMoney(s, estimate(s, facts.practice + mainCases)); // before the first model call, for both exams
  }
  const before = await examineMain(s, change, facts);
  if (!saved) round.candidates.push(candidate);
  if (!candidate.table) {
    const out = await pay(s, { commit, skill, cases: facts.practice, practiceOnly: true, step: `practice exam of ${commit.slice(0, 12)}` });
    Object.assign(candidate, { table: out.table, run: out.run });
  }
  candidate.cutCase = cutCase;
  // the money was checked before the exam: what this exam did cost never refuses its own result
  candidate.practice = judge({ change, before, after: candidate.table, limits: loop, cap, practiceOnly: true });
  saveRound(s.ledger, round, `practice result of ${commit.slice(0, 12)}`);
  return [candidate.practice.ok ? OK : REFUSED, { round: round.id, commit, skill, practice: candidate.practice, reasons: candidate.practice.reasons, spentUsd: round.spentUsd }];
}

/** The whole table with the practice scores that `try` measured: a second draw of them never counts. */
function withPractice(table, tried, skill) {
  const now = table.skills[skill], old = tried.skills[skill];
  if (old.caseHash !== now.caseHash || otherSetup(table, tried).length) return table;
  return { ...table, skills: { [skill]: { ...now, noise: old.noise, practice: old.practice } } };
}

async function final(ctx) {
  const s = openSession(ctx), round = readyRound(s), { loop } = s.settings;
  const { commit, saved, change } = readCandidate(s, ctx.flags);
  const answer = () => [round.verdict.ok ? OK : REFUSED, { round: round.id, commit, verdict: round.verdict, reasons: round.verdict.reasons, spentUsd: round.spentUsd }];
  if (round.hiddenCommit && round.hiddenCommit !== commit) throw new Refused(`${round.hiddenCommit.slice(0, 12)} already took the hidden exam of round ${round.id}: one candidate a round`);
  if (round.verdict) return answer();
  if (!saved?.practice) throw new Refused(`${commit.slice(0, 12)} has no practice result in round ${round.id}: run gate.mjs try first`);
  if (!saved.practice.ok) throw new Refused(`${commit.slice(0, 12)} did not pass the practice exam`, ...saved.practice.reasons);
  const { skill, cutCase } = change, cap = capOf(s), candidates = round.candidates.length;
  change.candidates = candidates;
  checkLimits(change, loop, cap);
  const facts = caseFacts(s.root, s.hidden, skill), before = await examineMain(s, change, facts);
  // the runs of `try` are gone with a lost container, and the exam throws them away for another Claude Code
  const isKept = existsSync(join(saved.run, 'practice.json')) && setupOf(s).claudeVersion === saved.table.claudeVersion, cases = facts.hidden + (isKept ? 0 : facts.practice);
  checkMoney(s, estimate(s, cases));
  round.hiddenCommit = commit; // saved with the reserved money, before the first hidden run
  const out = await pay(s, { commit, skill, cases, step: `hidden exam of ${commit.slice(0, 12)}` });
  const table = withPractice(out.table, saved.table, skill);
  round.verdict = judge({ change: { ...change, spentUsd: round.spentUsd }, before, after: table, limits: loop, cap });
  round.result = { version: RESULT_VERSION, round: round.id, commit, candidates, spentUsd: round.spentUsd, cutCase, before, after: table };
  saveRound(s.ledger, round, `verdict of ${commit.slice(0, 12)}`);
  return answer();
}

function post(ctx) {
  const s = openSession(ctx), round = readyRound(s), pull = s.gh.pull(ctx.flags.pr);
  if (!round.result) throw new Refused(`round ${round.id} has no result: run gate.mjs final first`);
  if (!s.gh.isLoop(pull)) throw new Refused(`#${pull.number} is from ${pull.head.ref}: a loop pull request comes from a loop/ branch`);
  if (pull.state !== 'open') throw new Refused(`#${pull.number} is not open`);
  const isExamined = pull.head.sha === round.hiddenCommit || commitsOfText(s.root, findCommit(s.root, pull.head.sha)).includes(round.hiddenCommit);
  if (!isExamined) throw new Refused(`the newest commit of #${pull.number} is ${pull.head.sha.slice(0, 12)}, the exam was on ${round.hiddenCommit.slice(0, 12)}`);
  s.gh.comment(pull.number, renderComment(round.result));
  Object.assign(round, { state: 'posted', pr: pull.number });
  saveRound(s.ledger, round, `posted on pull request ${pull.number}`);
  return [OK, { round: round.id, pr: pull.number }];
}

function end(ctx) {
  const s = openSession(ctx), round = openRound(s);
  round.state = 'ended';
  saveRound(s.ledger, round, 'end');
  return [OK, { round: round.id, spentUsd: round.spentUsd }];
}

// ---- the check, in CI with the code of main

/** Why the posted tables are not the ones of this commit and of main, or null. */
function proofReason({ before, after }, change, { root, settings, baseline }) {
  const { skill, mainHash, hash } = change, old = before.skills[skill], now = after.skills[skill];
  if (!now) return `the exam result is not the one of ${skill}`;
  if (now.hash !== hash) return 'the exam result is not the one of this text';
  if (old.hash !== mainHash) return `${skill} changed on main after the exam: examine it again`;
  if (before.model !== settings.model) return `the exam used ${before.model}, main names ${settings.model}`;
  if (!same(Object.keys(now.practice.cases).sort(), practiceNames(root, skill))) return `the practice cases of ${skill} are not the ones on main: examine it again`;
  if (isCaseNewer(root, skill)) return `a practice case of ${skill} changed on main after the baseline: renew its row, then examine again`;
  const reason = caseReason(baseline, skill, old.caseHash);
  if (reason) return reason;
  if (baseline.skills[skill]?.hash !== mainHash) return null; // main has a newer text than the baseline: the exam ran main itself
  // a baseline of an older setup: the exam ran main itself. A newer one replaced the old scores of this result
  if (isOlder(before.claudeVersion, baseline.claudeVersion)) return `the baseline of main is newer (Claude Code ${baseline.claudeVersion}, the exam used ${before.claudeVersion}): examine it again`;
  if (otherSetup(before, baseline).length) return null;
  return same(baseline.skills[skill], old) ? null : 'the old scores are not the ones of the baseline';
}

function loopCheck(ctx, pull) {
  const { root, settings, gh, cap } = ctx;
  const commit = pull.head.sha, red = description => ({ state: 'failure', description });
  if (pull.base.ref !== 'main') return red('the base is not main: push a commit after you change it');
  const picked = pickResult(gh.comments(pull.number), { owner: gh.owner, commits: commitsOfText(root, commit) });
  if (!picked) return red('no exam result for this commit');
  if (picked.edited) return red('a posted exam result was edited: delete that comment, then examine a new text');
  const { candidates, spentUsd, cutCase, before, after } = picked.payload;
  const change = { ...readChange(root, commit, { cutCase }), candidates, spentUsd };
  const broken = limitReasons(change, settings.loop, cap())[0] ?? change.stale ?? proofReason(picked.payload, change, ctx);
  if (broken) return red(broken);
  const v = judge({ change, before, after, limits: settings.loop, cap: cap() });
  return v.ok ? { state: 'success', description: v.kind === 'add' ? `add: ${change.skill} scores higher` : `cut: same scores, less text (${cutCase})` } : red(v.reasons[0]);
}

/** The check that a pull request needs, or null. One that git cannot compare is red. */
function checkOf(ctx, pull) {
  const { root, settings, gh } = ctx;
  if (!gh.isLoop(pull)) return touches(changedFiles(root, pull.head.sha), settings.judged) ? { state: 'pending', description: 'not examined' } : null;
  try { return loopCheck(ctx, pull); } catch (e) {
    if (e instanceof UsageError) return { state: 'failure', description: `cannot be read: ${e.message}` };
    throw e;
  }
}

function ci({ root, env, settings, flags }) {
  if (Boolean(flags.pr) === Boolean(flags.all)) throw new UsageError('ci needs --pr <n> or --all');
  fetchMain(root);
  const gh = github(root, env), checks = [], problems = [];
  let known = null;
  const cap = () => (known ??= capNow(root, settings, gh.mergedLoops().map(p => p.merge_commit_sha)));
  const ctx = { root, settings, gh, baseline: loadBaseline(root), cap };
  const pulls = flags.all ? gh.openLoops() : [gh.pull(flags.pr)].filter(p => p.state === 'open'); // a closed one keeps its last check
  for (const pull of pulls) {
    const commit = pull.head.sha;
    try {
      git(root, 'fetch', '--quiet', 'origin', `refs/pull/${pull.number}/head`);
      if (!exists(root, commit)) throw new NotComplete('it got a new commit just now');
      const check = checkOf(ctx, pull);
      if (check) checks.push({ pr: pull.number, commit, state: check.state, description: gh.status(commit, check) });
    } catch (e) { // the others still get their check
      problems.push(`#${pull.number}: ${e.message}`);
      if (gh.isLoop(pull)) try { gh.status(commit, { state: 'error', description: 'could not be checked: run the exam-gate job again' }); } catch { /* the job is red */ } // an old green must not stay
    }
  }
  return problems.length ? [INCOMPLETE, { checks, reason: problems.join('; ') }] : [OK, { checks }];
}

// ---- command line

const COMMANDS = {
  start: { run: alone(start) },
  try: { run: alone(tryOne), must: ['commit'], may: ['cut-case'] },
  final: { run: alone(final), must: ['commit'] },
  post: { run: alone(post), must: ['pr'] },
  end: { run: alone(end) },
  ci: { run: ci, may: ['pr'], bare: ['all'] },
};

function parseFlags(name, args) {
  const command = Object.hasOwn(COMMANDS, name ?? '') ? COMMANDS[name] : null;
  if (!command) throw new UsageError(`usage: gate.mjs ${Object.keys(COMMANDS).join('|')}`);
  const { must = [], may = [], bare = [] } = command, flags = {}, rest = [...args];
  while (rest.length) {
    const arg = rest.shift(), key = arg.replace(/^--/, '');
    if (!arg.startsWith('--') || ![...must, ...may, ...bare].includes(key)) throw new UsageError(`${name} does not know ${arg}`);
    if (bare.includes(key)) { flags[key] = true; continue; }
    if (!rest[0] || rest[0].startsWith('--')) throw new UsageError(`${arg} needs a value`);
    flags[key] = rest.shift();
  }
  for (const key of must) if (!flags[key]) throw new UsageError(`${name} needs --${key}`);
  if (flags.pr !== undefined && !/^[1-9]\d*$/.test(flags.pr)) throw new UsageError('--pr must be the number of a pull request');
  return { command, flags };
}

/** The exit code and the object to print for an error. */
function failure(e) {
  if (e instanceof Refused) return [REFUSED, { reasons: e.reasons }];
  if (e instanceof UsageError || e instanceof SettingsError) return [USAGE, { reason: e.message }];
  if (e instanceof NotComplete || e instanceof GitHubError) return [INCOMPLETE, { reason: e.message }];
  return [INCOMPLETE, { reason: `unexpected ${[e.name, e.code].filter(Boolean).join(' ')}` }]; // its message can hold the path of a hidden case
}

async function answer(argv, { cwd = process.cwd(), env = process.env } = {}) {
  try {
    const { command, flags } = parseFlags(argv[0], argv.slice(1));
    const root = git(cwd, 'rev-parse', '--show-toplevel').trim();
    return await command.run({ root, env, flags, settings: loadSettings(root) });
  } catch (e) { return failure(e); }
}

/** -> { code, out }: the exit code and the object to print. */
export async function main(...args) {
  const [code, out] = await answer(...args);
  return { code, out: { ok: code === OK, ...out } };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const { code, out } = await main(process.argv.slice(2));
  console.log(JSON.stringify(out));
  const why = out.reason ?? out.reasons?.join('\n');
  if (why) console.error(why);
  process.exitCode = code;
}
