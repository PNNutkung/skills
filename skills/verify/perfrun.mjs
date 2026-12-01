// The perf phase of verify.mjs run (ADR 0014): one perf entry at a time, a warm-up per side, then counted runs with the sides alternated.
// The before side is a `before` command in the repo root, or the same command in a git worktree of a base ref in the run folder.
// The statistics and the section lines come from perf.mjs; this file only times the runs and handles the worktree.
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { judge } from './expect.mjs';
import { git } from './io.mjs';
import { median, perfLines, targetMet, verdict } from './perf.mjs';
import { runCommand } from './runner.mjs';

const MS_PER_SEC = 1000;
const WARMUP_RUNS = 1;
const P_FLOOR = 0.001;
const ORIGIN_HEAD = 'refs/remotes/origin/HEAD';
const FALLBACK_BRANCHES = ['main', 'master'];
const NO_VERDICT = 'perf: not judged: a side has no successful counted run';

const secs = x => (Math.abs(x) < 1 ? x.toFixed(2) : x.toFixed(1));
const pText = p => (p < P_FLOOR ? `p < ${P_FLOOR}` : `p = ${p.toFixed(3)}`);
const gitErr = e => String(e.stderr || e.message).trim().split('\n')[0];

/** The default branch: the origin/HEAD target, else main, else master; null when none exists. */
export function defaultBranch(repo) {
  try { return git(repo, ['symbolic-ref', '--quiet', '--short', ORIGIN_HEAD]).trim(); } catch { /* no remote default */ }
  for (const b of FALLBACK_BRANCHES) {
    try { git(repo, ['rev-parse', '--verify', '--quiet', `refs/heads/${b}`]); return b; } catch { /* try the next */ }
  }
  return null;
}

/** The base ref of a comparison: perf.base, else the merge base of HEAD and the default branch. Throws an Error naming what is missing. */
export function baseRef(repo, perf) {
  if (perf.base !== undefined) return perf.base;
  const branch = defaultBranch(repo);
  if (!branch) throw new Error('perf base: no origin/HEAD, main or master to take the merge base with: set perf.base');
  try { return git(repo, ['merge-base', 'HEAD', branch]).trim(); } catch (e) { throw new Error(`perf base: git merge-base HEAD ${branch} failed: ${gitErr(e)}`); }
}

function removeWorktree(repo, dir) {
  try { git(repo, ['worktree', 'remove', '--force', dir]); } catch { /* not registered */ }
  rmSync(dir, { recursive: true, force: true });
  try { git(repo, ['worktree', 'prune']); } catch { /* nothing to prune */ }
}

function addWorktree(repo, dir, ref) {
  removeWorktree(repo, dir); // left over from a run that was killed
  try { git(repo, ['worktree', 'add', '--detach', dir, ref]); } catch (e) { throw new Error(`perf base: git worktree add of ${ref} failed: ${gitErr(e)}`); }
}

const side = (cmd, cwd) => ({ cmd, cwd, times: [], errors: 0, firstWhy: null });

function claimWhy(v, claim) {
  const what = v.direction ? `${v.direction} by ${secs(Math.abs(v.gapSec))} s` : 'no measurable difference';
  return `${what} (${pText(v.p)}) for a ${claim} claim`;
}

/** -> { pass, why[], output, extra } for one perf entry. opts: { env, timeoutSec, runsMin, pMax, repo, runDir }. Never rejects. */
export async function runPerf(e, { env, timeoutSec, runsMin, pMax, repo, runDir }) {
  const p = e.perf, comparison = p.claim !== undefined;
  const runs = Math.max(p.runs ?? 0, runsMin);
  const after = side(e.run, repo);
  let before = null, worktree = null, output = '';
  const once = s => runCommand(s.cmd, { cwd: s.cwd, env, timeoutSec });
  try {
    if (comparison && p.before !== undefined) before = side(p.before, repo);
    else if (comparison) {
      worktree = join(runDir, `perf-${e.id}-base`);
      addWorktree(repo, worktree, baseRef(repo, p));
      before = side(e.run, worktree);
    }
    const order = before ? [before, after] : [after];
    for (let i = 0; i < WARMUP_RUNS; i++) for (const s of order) await once(s);
    for (let i = 0; i < runs; i++) {
      for (const s of order) {
        const r = await once(s);
        const j = judge(e, r);
        if (j.pass) s.times.push(r.ms / MS_PER_SEC);
        else { s.errors++; s.firstWhy ??= `${s === before ? 'before' : 'after'}: ${j.why.join('; ')}`; }
        output = r.output;
      }
    }
  } catch (err) {
    return { pass: false, why: [err.message], output, extra: [] };
  } finally {
    if (worktree) removeWorktree(repo, worktree);
  }
  const sides = before ? [before, after] : [after];
  const why = [];
  const errors = sides.reduce((n, s) => n + s.errors, 0);
  if (errors) why.push(`${errors} of ${runs * sides.length} runs failed (first: ${sides.find(s => s.errors).firstWhy})`);
  const judged = sides.every(s => s.times.length);
  let v;
  if (comparison && judged) {
    v = verdict({ before: before.times, after: after.times, claim: p.claim, pMax });
    if (!v.pass) why.push(claimWhy(v, p.claim));
  }
  if (p.target !== undefined && after.times.length && !targetMet(after.times, p.target)) why.push(`median ${secs(median(after.times))} s above target ${p.target} s`);
  let extra = perfLines({
    claim: p.claim, target: p.target, before: before?.times, after: after.times, v: v ?? { p: 1, direction: null },
    warmup: WARMUP_RUNS, errors: { before: before?.errors ?? 0, after: after.errors }, limiter: p.limiter, matters: p.matters,
  });
  if (comparison && !v) extra = [NO_VERDICT, ...extra.slice(1)];
  return { pass: why.length === 0, why, output, extra };
}
