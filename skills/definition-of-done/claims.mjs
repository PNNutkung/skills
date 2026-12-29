// Who holds which ADR number and plugin version: the default branch, the local folder and the open pull requests (gh) or merge requests (glab).
// It only reads, except that it fetches the default branch. What it cannot read never stops the work: `unread` says it.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { adrDir, git, listAdrs, nul, readAt, tryGit } from './adrio.mjs';
import { MANIFEST, compareVersions } from './numbers.mjs';

const NET_TIMEOUT_MS = 30000;
const PAGE = 100;
const BASES = ['main', 'master'];
const ADR_FILE = /^(\d{4})-.+\.md$/;

const tryLine = (repo, args) => tryGit(repo, args)?.trim() ?? null;
const cli = (name, env) => (args, cwd) => execFileSync(name, args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: NET_TIMEOUT_MS, maxBuffer: Infinity });
const why = e => String(e.stderr || e.message).trim().split('\n').pop();

/** The version in the text of a manifest, or null. Any text can come from a pull request, so only a string counts. */
export function versionIn(text) {
  try { const { version } = JSON.parse(text); return typeof version === 'string' ? version : null; } catch { return null; }
}

/** The default branch as it was last fetched: { name, ref }, or null. */
export function defaultBranch(repo) {
  const head = tryLine(repo, ['symbolic-ref', '-q', '--short', 'refs/remotes/origin/HEAD'])?.slice('origin/'.length);
  const name = [head, ...BASES].filter(Boolean).find(n => tryLine(repo, ['rev-parse', '-q', '--verify', `refs/remotes/origin/${n}^{commit}`]));
  return name ? { name, ref: `refs/remotes/origin/${name}` } : null;
}

/** The URL of origin as the user wrote it (get-url would apply insteadOf), or null. */
const originOf = repo => tryLine(repo, ['config', '--get', 'remote.origin.url']);

/** The ADR files of a list of repo paths: [{ n, file }]. */
const adrsOf = (dir, paths) => paths.flatMap(file => {
  const m = file.startsWith(`${dir}/`) && ADR_FILE.exec(file.slice(dir.length + 1));
  return m ? [{ n: Number(m[1]), file }] : [];
});

/** Host and path of a remote URL (https, ssh, scp form), or null for a folder. */
export function remoteOf(url) {
  const m = /^(?:https?|ssh|git):\/\/(?:[^@/]*@)?([^/:]+)(?::\d+)?\/(.+?)(?:\.git)?\/*$/.exec(url) ?? /^(?:[^@/]+@)?([^/:]+):(?!\/\/)(.+?)(?:\.git)?\/*$/.exec(url);
  return m ? { host: m[1].toLowerCase(), path: m[2] } : null;
}

/** Every entry of a paged list. get: page path -> text. */
function pages(get, path) {
  const all = [];
  let part, page = 0;
  do {
    page += 1;
    part = JSON.parse(get(`${path}${path.includes('?') ? '&' : '?'}per_page=${PAGE}&page=${page}`));
    if (!Array.isArray(part)) throw new Error('the answer is not a list');
    all.push(...part);
  } while (part.length === PAGE);
  return all;
}

/** The open pull requests: [{ by, own, files(), manifest() }]. own: it is the one of this branch. */
function github({ host, path }, repo, gh, here) {
  const at = host === 'github.com' ? [] : ['--hostname', host], get = (p, ...more) => gh(['api', ...at, ...more, p], repo);
  return pages(get, `repos/${path}/pulls?state=open`).map(p => ({
    by: `#${p.number}`,
    own: here.owns(p.head.sha, p.head.ref, p.head.repo?.full_name === p.base.repo.full_name), // not the path of origin: a renamed repo still answers to it
    files: () => pages(get, `repos/${path}/pulls/${p.number}/files`).filter(f => f.status !== 'removed').map(f => f.filename),
    manifest: () => get(`repos/${path}/contents/${MANIFEST}?ref=${p.head.sha}`, '-H', 'Accept: application/vnd.github.raw'),
  }));
}
function gitlab({ path }, repo, glab, here) {
  const project = encodeURIComponent(path), get = p => glab(['api', p], repo);
  return pages(get, `projects/${project}/merge_requests?state=opened`).map(m => ({
    by: `!${m.iid}`,
    own: here.owns(m.sha, m.source_branch, m.source_project_id === m.target_project_id),
    files: () => pages(get, `projects/${project}/merge_requests/${m.iid}/diffs`).filter(f => !f.deleted_file).map(f => f.new_path),
    manifest: () => get(`projects/${m.source_project_id}/repository/files/${encodeURIComponent(MANIFEST)}/raw?ref=${m.sha}`),
  }));
}

/** This checkout: owns(sha, branch, same) says if an open request is its own. same: the request comes from the repo itself, not from a fork. */
function checkout(repo) {
  const head = tryLine(repo, ['rev-parse', 'HEAD']), branch = tryLine(repo, ['symbolic-ref', '-q', '--short', 'HEAD']);
  const upstream = tryLine(repo, ['rev-parse', '--abbrev-ref', '@{upstream}'])?.replace(/^origin\//, '');
  const under = sha => branch === null && tryGit(repo, ['merge-base', '--is-ancestor', sha, 'HEAD']) !== null; // a detached HEAD has no name to compare
  return { owns: (sha, ref, same) => sha === head || (same && [branch, upstream].includes(ref)) || under(sha) };
}

/** What each open request but the own one holds. missed(text): what cannot be read; the others still count. */
function openClaims(repo, dir, { gh, glab }, missed) {
  const url = originOf(repo), remote = remoteOf(url), found = [];
  if (!remote) throw new Error(`origin (${url}) is not on GitHub or GitLab`);
  const list = remote.host.includes('github') ? github(remote, repo, gh, checkout(repo)) : gitlab(remote, repo, glab, checkout(repo));
  for (const p of list.filter(r => !r.own)) {
    let part = 'the open pull request';
    try {
      const files = p.files(), held = { by: p.by, adr: adrsOf(dir, files), version: null };
      found.push(held);
      if (!files.includes(MANIFEST)) continue;
      part = 'the plugin version of';
      const version = versionIn(p.manifest());
      if (compareVersions(version, version) === null) throw new Error('it is not x.y.z');
      held.version = version;
    } catch (e) {
      missed(`${part} ${p.by} could not be read (${why(e)})`);
      if (e.code === 'ETIMEDOUT') { missed('the host does not answer, so the requests after it were not read'); break; }
    }
  }
  return found;
}

/**
 * { adr: [{ n, by, file }], version: [{ version, by }], unread? }. by: the default branch's name, `local`, or #12 (!12 on GitLab). An ADR file of the
 * default branch is not listed again for the folder or a pull request. The own pull request of the branch is left out.
 * online false (DOD_FREE_NUMBERS_ENABLED=false): only the local folder. gh, glab: (args, cwd) => text.
 */
export function claims({ repo, env = process.env, online = true, gh = cli('gh', env), glab = cli('glab', env) }) {
  const dir = adrDir(repo), adr = [], version = [], unread = [];
  const known = new Set();
  const add = (by, files, v) => {
    for (const a of files) if (!known.has(a.file)) adr.push({ n: a.n, by, file: a.file });
    if (v) version.push({ version: v, by });
  };
  if (online && originOf(repo)) {
    const base = defaultBranch(repo);
    if (base) {
      try { git(repo, ['fetch', '--quiet', 'origin', `+refs/heads/${base.name}:${base.ref}`], { timeout: NET_TIMEOUT_MS, env: { ...env, GIT_TERMINAL_PROMPT: '0' } }); } catch (e) { unread.push(`${base.name} could not be fetched (${why(e)})`); }
      const files = adrsOf(dir, nul(git(repo, ['ls-tree', '-r', '-z', '--name-only', base.ref])));
      add(base.name, files, versionIn(readAt(repo, base.ref, MANIFEST)));
      for (const a of files) known.add(a.file);
    } else unread.push('no default branch of origin is known: run git fetch origin');
    try { for (const p of openClaims(repo, dir, { gh, glab }, text => unread.push(text))) add(p.by, p.adr, p.version); } catch (e) { unread.push(`the open pull requests could not be read (${why(e)})`); }
  }
  let mine = null;
  try { mine = versionIn(readFileSync(join(repo, MANIFEST), 'utf8')); } catch { /* no plugin here */ }
  add('local', listAdrs(repo), mine);
  return { adr, version, ...(unread.length ? { unread: unread.join('; ') } : {}) };
}
