// Git calls of the exam tools: no shell, and no GIT_* variable of the caller that names another repo, so a hook never redirects them (ADR 0035, 0036).
import { execFileSync } from 'node:child_process';

const KEEP_RE = /^GIT_(SSL_|SSH|ASKPASS|CONFIG_|TERMINAL_PROMPT)/; // how to reach a remote

export class UsageError extends Error {}

/** -> { ok, out } or { ok: false, err }. encoding 'buffer' gives the raw bytes. */
export function gitTry(cwd, args, { input, encoding = 'utf8' } = {}) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_') || KEEP_RE.test(key)));
  try {
    return { ok: true, out: execFileSync('git', args, { cwd, env, input, encoding, maxBuffer: Infinity, stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'] }) };
  } catch (e) { return { ok: false, err: e.message.trim() }; }
}

export const git = (cwd, ...args) => gitWith({}, cwd, ...args);

/** git() with the options of gitTry(). */
export function gitWith(options, cwd, ...args) {
  const r = gitTry(cwd, args, options);
  if (!r.ok) throw new UsageError(`git ${args[0]} failed: ${r.err}`);
  return r.out;
}

export const lines = text => text.split('\0').filter(Boolean);

export function currentBranch(root) {
  const r = gitTry(root, ['symbolic-ref', '--quiet', '--short', 'HEAD']);
  if (!r.ok) throw new UsageError('HEAD is detached: check out a branch first');
  return r.out.trim();
}
