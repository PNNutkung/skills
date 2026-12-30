// The test-quality check of the paired-agent-tdd gates (ADR 0028 Callers, paired-agent-tdd row). The GREEN gate checks one group's snapshot (stages
// static, branch, condition, blank) and the final gate the whole plan's snapshot after the mutation run (stage kill). The check is the sibling test-quality skill
// (TEST_QUALITY_DIR overrides; a missing one fails the gate with the install command, never a skip). It reads `git diff <base>...HEAD` plus a work tree,
// so each call builds a throwaway git repo in the scratch folder: its objects come from the user's repo (alternates, nothing copied or written there),
// HEAD is the snapshot, the work tree its files, and the plan's linked folders (node_modules ...) are links git ignores. The repo is removed after the call.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/** The test-quality skill: TEST_QUALITY_DIR, else the folder beside this skill. -> {main} (cli.mjs main) or {error} naming how to install it. */
export async function loadTestQuality(env, here) {
  const dir = resolve(env.TEST_QUALITY_DIR || join(here, '..', 'test-quality'));
  if (!existsSync(join(dir, 'cli.mjs'))) return { error: `the test-quality skill is not at ${dir}: install it next to paired-agent-tdd (npx skills add PNNutkung/skills --skill test-quality) or set TEST_QUALITY_DIR` };
  return { main: (await import(pathToFileURL(join(dir, 'cli.mjs')).href)).main };
}

const gitIn = (dir, env) => args => execFileSync('git', ['-C', dir, '-c', 'core.quotePath=false', ...args], { env: { ...env, GIT_OPTIONAL_LOCKS: '0' }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28 }).trim();

/** A git repo at dir whose HEAD is `head` (a commit of repo), checked out, with links [[name, real target]] git ignores. -> dir */
export function snapshotRepo({ repo, head, dir, links = [], env = process.env }) {
  const objects = join(realpathSync(resolve(repo, gitIn(repo, env)(['rev-parse', '--git-common-dir']))), 'objects');
  const g = gitIn(dir, env);
  g(['init', '-q']);
  writeFileSync(join(dir, '.git', 'objects', 'info', 'alternates'), `${objects}\n`);
  g(['update-ref', '--no-deref', 'HEAD', head]);
  g(['read-tree', '-u', '--reset', 'HEAD']);
  for (const [name, target] of links) {
    rmSync(join(dir, name), { recursive: true, force: true });
    symlinkSync(target, join(dir, name));
    appendFileSync(join(dir, '.git', 'info', 'exclude'), `/${name}\n`);
  }
  return dir;
}

/**
 * tq: loadTestQuality's result; repo: the user's repo; base, head: the commits the change runs between (head a child of base); scratch: where the throwaway
 * repo goes; cmd: the plan's test command ({file}); cover: plan.cover ({out}, {files}); stages: the stages to run; branchMin: PTDD_BRANCH_COVERAGE_MIN;
 * mutation: the mutation Result file (stage kill); links: [[name, real target]]; env: the env of the commands; signal (an AbortSignal):
 * it ends the command that runs, and the caller must not use the result.
 * -> {ok, findings, skipped, notChecked, notes, branch, stages} or {error}
 */
export async function checkQuality({ tq, repo, base, head, scratch, cmd, cover, stages, branchMin, mutation, links = [], env, signal }) {
  if (tq.error) return { error: tq.error };
  const dir = mkdtempSync(join(scratch, 'tq-'));
  try {
    snapshotRepo({ repo, head, dir, links, env });
    const argv = ['check', '--repo', dir, '--base', base, '--stage', stages.join(','), '--test-cmd', cmd, '--branch-min', String(branchMin),
      ...(stages.includes('branch') ? ['--cover-cmd', cover ?? ''] : []), ...(mutation ? ['--mutation', mutation] : [])];
    const r = await tq.main(argv, { cwd: dir, env, signal });
    if (r.code === 2) return { error: `test-quality: ${r.out.error}` };
    return { ...r.out, stages };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
