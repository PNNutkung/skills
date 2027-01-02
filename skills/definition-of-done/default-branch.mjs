// The default branch of a repo, the one lookup for every skill here (ADR 0054). The source is skills/wiki/default-branch.mjs; verify and definition-of-done
// hold a byte copy, so that each skill installs alone: change the source, then copy it (rules/checks/copies.mjs compares them in CI).
import { execFileSync } from 'node:child_process';

// origin first: a local main can be days old
const ORDER = ['origin/HEAD', 'origin/main', 'origin/master', 'main', 'master', 'origin/develop', 'origin/trunk', 'develop', 'trunk'];
const ORIGIN = 'refs/remotes/origin/';

/** { name, ref } of the default branch, such as main and refs/remotes/origin/main; null when there is none. remote: only the branches of origin. It uses no network. */
export function defaultBranchOf(root, { remote = false } = {}) {
  const git = (...args) => { try { return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };
  for (const short of ORDER) {
    const own = short.startsWith('origin/');
    if (remote && !own) continue;
    const full = own ? ORIGIN + short.slice('origin/'.length) : `refs/heads/${short}`;
    const ref = short === 'origin/HEAD' ? git('symbolic-ref', '--quiet', full) : full;
    if (ref?.startsWith(own ? ORIGIN : 'refs/heads/') && git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`) !== null) return { name: ref.slice((own ? ORIGIN : 'refs/heads/').length), ref };
  }
  return null;
}
