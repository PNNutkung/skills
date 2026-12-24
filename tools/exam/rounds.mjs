// The memory of a loop round: rounds/<n>.json in the private exam repo, one commit and one push for each step (ADR 0036, Ledger).
// The push is the lock: when the remote refuses it, another session works on the round, and the step is taken back.
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { UsageError, currentBranch, git, gitTry } from './git.mjs';

export const ROUND_VERSION = 1;
export const STATES = ['open', 'posted', 'ended', 'reverted'];

/** A refusal: the command stops with exit 1 and shows the reasons. */
export class Refused extends Error {
  constructor(...reasons) { super(reasons.join('; ')); this.reasons = reasons; }
}

export const newRound = (id, recheck) => ({ version: ROUND_VERSION, id, state: 'open', spentUsd: 0, reservedUsd: 0, candidates: [], hiddenCommit: null, recheck, before: {}, result: null, verdict: null, pr: null });

const isAmount = v => Number.isFinite(v) && v >= 0;
const isObject = v => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const isCommit = v => typeof v === 'string' && /^[0-9a-f]{40,64}$/.test(v);
const isCandidate = c => isObject(c) && isCommit(c.commit) && typeof c.skill === 'string' && (c.table === null || isObject(c.table));

/** The round of a file's text; throws Refused when a part is missing or wrong, because a guess could forget money or a hidden exam. */
export function parseRound(text, id) {
  let r = null;
  try { r = JSON.parse(text); } catch { /* checked below */ }
  const isGood = isObject(r) && r.version === ROUND_VERSION && r.id === id && STATES.includes(r.state) && isAmount(r.spentUsd) && isAmount(r.reservedUsd)
    && Array.isArray(r.candidates) && r.candidates.every(isCandidate) && (r.hiddenCommit === null || isCommit(r.hiddenCommit))
    && (r.recheck === null || (isObject(r.recheck) && Number.isInteger(r.recheck.pr))) && isObject(r.before) && [r.result, r.verdict].every(v => v === null || isObject(v));
  if (!isGood) throw new Refused(`rounds/${id}.json is broken: repair it by hand, its cost and its hidden exam cannot be guessed`);
  return r;
}

/** Opens the hidden folder: it must be clean, on a branch with a remote, and not behind it. */
export function openLedger(dir) {
  if (!existsSync(join(dir, 'cases'))) throw new UsageError('the hidden folder has no cases/ folder that can be read');
  const branch = currentBranch(dir);
  const [remote, ref] = ['remote', 'merge'].map(key => { const r = gitTry(dir, ['config', `branch.${branch}.${key}`]); return r.ok ? r.out.trim() : null; });
  if (!remote || !ref) throw new UsageError(`branch ${branch} of the hidden folder has no remote branch: push it with -u first`);
  if (git(dir, 'status', '--porcelain').trim()) throw new Refused('the hidden folder has other changes: commit or remove them first');
  git(dir, 'fetch', '--quiet', remote, ref);
  if (Number(git(dir, 'rev-list', '--count', 'HEAD..FETCH_HEAD').trim())) throw new Refused('the hidden folder is behind its remote: another session worked there, pull first');
  return { dir, remote, ref };
}

export function readRounds({ dir }) {
  const folder = join(dir, 'rounds');
  const ids = (existsSync(folder) ? readdirSync(folder) : []).map(f => /^([1-9]\d*)\.json$/.exec(f)?.[1]).filter(Boolean).map(Number).sort((a, b) => a - b);
  return ids.map(id => parseRound(readFileSync(join(folder, `${id}.json`), 'utf8'), id));
}

export function saveRound({ dir, remote, ref }, round, step) {
  const path = `rounds/${round.id}.json`, file = join(dir, path);
  mkdirSync(join(dir, 'rounds'), { recursive: true });
  writeFileSync(`${file}.new`, `${JSON.stringify(round, null, 2)}\n`);
  renameSync(`${file}.new`, file);
  if (!git(dir, 'status', '--porcelain', '--', path).trim()) return; // the same step again
  const before = git(dir, 'rev-parse', 'HEAD').trim();
  git(dir, 'add', '--force', '--', path);
  git(dir, 'commit', '--quiet', '-m', `Round ${round.id}: ${step}`);
  if (gitTry(dir, ['push', '--quiet', remote, `HEAD:${ref}`]).ok) return;
  git(dir, 'reset', '--quiet', '--keep', before); // the step did not happen: the next start reads what the other session wrote
  throw new Refused(`the remote refused round ${round.id} (${step}): another session works on it, or the push failed`);
}
