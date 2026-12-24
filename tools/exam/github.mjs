// The few GitHub calls of the gate (ADR 0036), all through `gh api`. EXAM_GH_BIN names another program, for tests.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { UsageError, git } from './git.mjs';

const PAGE = 100;
const TEXT_MAX = 140; // GitHub refuses a longer status description

export class GitHubError extends Error {}

export function repoName(root, env) {
  const name = env.GITHUB_REPOSITORY || /([^/:]+\/[^/:]+?)(?:\.git)?\/?$/.exec(git(root, 'remote', 'get-url', 'origin').trim())?.[1];
  if (!/^[\w.-]+\/[\w.-]+$/.test(name ?? '')) throw new UsageError('cannot tell the GitHub repo: set GITHUB_REPOSITORY to owner/name');
  return name;
}

export function github(root, env) {
  const repo = repoName(root, env);
  const api = (...args) => {
    let out;
    try { out = execFileSync(env.EXAM_GH_BIN || 'gh', ['api', ...args], { cwd: root, env, encoding: 'utf8', maxBuffer: Infinity, stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) {
      throw new GitHubError(`gh api ${args.find(a => a.startsWith('repos/'))} failed: ${String(e.stderr || e.message).trim().split('\n')[0]}`);
    }
    try { return JSON.parse(out); } catch { throw new GitHubError('gh api gave no JSON'); }
  };
  const all = path => {
    const found = [];
    for (let page = 1, part = null; !part || part.length === PAGE; page++) {
      part = api(`repos/${repo}/${path}${path.includes('?') ? '&' : '?'}per_page=${PAGE}&page=${page}`);
      found.push(...part);
    }
    return found;
  };
  const isLoop = pr => pr.head.ref.startsWith('loop/');
  return {
    repo,
    owner: repo.split('/')[0],
    isLoop,
    pull: n => api(`repos/${repo}/pulls/${n}`),
    /** Open loop pull requests, with any base: a base can move back to main and starts no workflow. */
    openLoops: () => all('pulls?state=open').filter(isLoop),
    /** Merged loop pull requests of this repo, the newest merge first. A fork cannot make one. */
    mergedLoops: () => all('pulls?state=closed&base=main').filter(p => p.merged_at && isLoop(p) && p.head.repo?.full_name?.toLowerCase() === repo.toLowerCase())
      .sort((a, b) => b.merged_at.localeCompare(a.merged_at)),
    comments: n => all(`issues/${n}/comments`),
    comment(n, body) {
      const dir = mkdtempSync(join(tmpdir(), 'exam-gate-')), file = join(dir, 'body.md');
      try {
        writeFileSync(file, body);
        api('-X', 'POST', `repos/${repo}/issues/${n}/comments`, '-F', `body=@${file}`);
      } finally { rmSync(dir, { recursive: true, force: true }); }
    },
    /** -> the description as GitHub shows it */
    status(sha, { state, description }) {
      const text = description.length > TEXT_MAX ? `${description.slice(0, TEXT_MAX - 1)}…` : description;
      api('-X', 'POST', `repos/${repo}/statuses/${sha}`, '-f', `state=${state}`, '-f', 'context=exam-gate', '-f', `description=${text}`);
      return text;
    },
  };
}
