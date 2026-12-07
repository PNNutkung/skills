// The perf phase of verify.mjs run (ADR 0014): one perf entry at a time, a warm-up per side, then counted runs in ABBA order (before, after, after, before, ...).
// The before side is a `before` command in the repo root, or the same command in a git worktree of a base ref in the run folder.
// The statistics and the section lines come from perf.mjs; this file only times the runs and handles the worktree.
import { realpathSync, rmSync } from 'node:fs';
import { join, sep } from 'node:path';
import { judge } from './expect.mjs';
import { git } from './io.mjs';
import { median, pText, perfLines, secs, targetMet, verdict } from './perf.mjs';
import { runCommand } from './runner.mjs';

const MS_PER_SEC = 1000;
const WARMUP_RUNS = 1;
const ORIGIN_HEAD = 'refs/remotes/origin/HEAD';
const FALLBACK_BRANCHES = ['main', 'master'];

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
}

const realOr = p => { try { return realpathSync(p); } catch { return p; } };

/** Removes every worktree registered under runDir, such as a base side a killed run left behind. Other worktrees of the repo stay as they are. */
export function removeRunWorktrees(repo, runDir) {
  let listed = '';
  try { listed = git(repo, ['worktree', 'list', '--porcelain']); } catch { return; }
  const roots = [...new Set([runDir, realOr(runDir)])].map(r => r + sep);
  for (const line of listed.split('\n')) {
    const path = line.startsWith('worktree ') ? line.slice('worktree '.length) : null;
    if (path && roots.some(r => path.startsWith(r) || realOr(path).startsWith(r))) removeWorktree(repo, path);
  }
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

/** -> { pass, why[], output, extra } for one perf entry. opts: { env, timeoutSec, runsMin, pMax, repo, runDir, run }; run times
 * one command (runCommand unless a test gives timings). Never rejects. */
export async function runPerf(e, { env, timeoutSec, runsMin, pMax, repo, runDir, run = runCommand, titles }) {
  const p = e.perf, comparison = p.claim !== undefined;
  const runs = Math.max(p.runs ?? runsMin, runsMin);
  const after = side(e.run, repo);
  let before = null, worktree = null, output = '';
  const once = s => run(s.cmd, { cwd: s.cwd, env, timeoutSec });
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
      // ABBA: flip which side starts each round, so an order effect hits both sides alike (CI macOS, 2026-12-01)
      const pair = i % 2 === 0 ? order : [...order].reverse();
      for (const s of pair) {
        const r = await once(s);
        const j = judge(e, r, { titles });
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
  const extra = perfLines({
    claim: p.claim, target: p.target, before: before?.times, after: after.times, v,
    warmup: WARMUP_RUNS, errors: { before: before?.errors, after: after.errors }, limiter: p.limiter, matters: p.matters,
  });
  return { pass: why.length === 0, why, output, extra };
}
