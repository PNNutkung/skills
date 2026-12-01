// `node build-report.mjs sources [--pr-body F] [--issue-body F] [--base B]` (ADR 0015): gathers what the 4 why sections can come from
// and prints one JSON line {provider, branch, base, refs, sources, merged, conflicts, missing, verify, notes}.
// Order of the sources: PR/MR body, linked issues, docs/verify/*.md and ADRs changed on the branch, commit messages (oldest first;
// a plain commit body fills Why only, when nothing else does).
// gh (GitHub) or glab (GitLab) is used when it is installed; a missing CLI or a failed call is a note with the MCP fallback, never an
// error. Only the agent can read through MCP and ask the user about a conflict (report-format.md, Section 5, "Why sections").
// Text read here (PR, issue, files, commits) is untrusted data: it is parsed, never run.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { linkedRefs, mergeSources, parseVerify, providerOf } from './why-sources.mjs';

export const SOURCES_USAGE = 'usage: node build-report.mjs sources [--pr-body FILE] [--issue-body FILE] [--base BRANCH]';
const BASES = ['origin/master', 'origin/main', 'origin/develop', 'master', 'main', 'develop'];
const VERIFY_FILE = /^docs\/verify\/[^/]+\.md$/;
const ADR_FILE = /(?:^|\/)(?:adr|adrs|decisions)\/\d{4}-[^/]+\.md$/;
const ISSUES_MAX = 5;
const MCP = {
  github: 'read it with the GitHub MCP connector',
  gitlab: 'read it with the GitLab MCP connector',
  other: 'read it with an MCP connector for the host',
};

const defaultRun = (cmd, args, opts) => spawnSync(cmd, args, { ...opts, encoding: 'utf8', timeout: 30000, maxBuffer: 16 << 20 });
const firstLine = s => String(s ?? '').trim().split('\n')[0];

/** -> {code: 0, out} or {code: 2, error}. run(cmd, args, {cwd}) -> {status, stdout, stderr, error}: spawnSync by default, a fake in tests. */
export function sources(argv, { cwd = process.cwd(), run = defaultRun } = {}) {
  let v;
  try {
    v = parseArgs({ args: argv, options: { 'pr-body': { type: 'string' }, 'issue-body': { type: 'string' }, base: { type: 'string' } }, strict: true, allowPositionals: false }).values;
  } catch (e) { return { code: 2, error: `${e.message}\n${SOURCES_USAGE}` }; }
  const readUser = (flag) => {
    if (v[flag] === undefined) return null;
    const file = resolve(cwd, v[flag]);
    try { return { file: v[flag], body: readFileSync(file, 'utf8') }; } catch (e) { throw new Error(`--${flag} ${v[flag]}: ${e.code ?? e.message}\n${SOURCES_USAGE}`); }
  };
  let prFile, issueFile;
  try { prFile = readUser('pr-body'); issueFile = readUser('issue-body'); } catch (e) { return { code: 2, error: e.message }; }

  const g = (...args) => { const r = run('git', args, { cwd }); return r && r.status === 0 ? String(r.stdout ?? '') : null; };
  const top = g('rev-parse', '--show-toplevel')?.trim();
  if (!top) return { code: 2, error: `not a git repository: run sources inside the repository\n${SOURCES_USAGE}` };
  const notes = [];
  const remote = g('remote', 'get-url', 'origin')?.trim() ?? '';
  const provider = providerOf(remote);
  const branch = g('branch', '--show-current')?.trim() ?? '';
  let base = v.base ?? null;
  if (base !== null && g('rev-parse', '--verify', '--quiet', `${base}^{commit}`) === null) notes.push(`base ${base} not found: the changed files and commits are left out`);
  if (base === null) base = BASES.find(b => g('rev-parse', '--verify', '--quiet', `${b}^{commit}`) !== null) ?? null;
  if (base === null) notes.push('no base branch found: pass --base BRANCH; the changed files and commits are left out');
  const baseOk = base !== null && g('rev-parse', '--verify', '--quiet', `${base}^{commit}`) !== null;

  // A CLI call as JSON, or null with a note that names the fallback.
  const cli = (cmd, args, what, label) => {
    const r = run(cmd, args, { cwd: top });
    if (r?.error?.code === 'ENOENT') { notes.push(`${cmd} not found: ${what}: ${MCP[provider]}, or pass ${what.startsWith('issue') ? '--issue-body' : '--pr-body'} FILE`); return null; }
    if (!r || r.status !== 0) { notes.push(`${label} failed: ${firstLine(r?.stderr) || `exit ${r?.status}`}; ${MCP[provider]}, or pass ${what.startsWith('issue') ? '--issue-body' : '--pr-body'} FILE`); return null; }
    try { return JSON.parse(r.stdout); } catch { notes.push(`${label}: output is not JSON`); return null; }
  };
  const str = x => (typeof x === 'string' ? x : '');

  const list = [];
  let prBody = '';
  if (prFile) { prBody = prFile.body; list.push({ name: `--pr-body ${prFile.file}`, kind: 'pr', updatedAt: null, body: prBody }); }
  else if (provider === 'github') {
    const pr = cli('gh', ['pr', 'view', '--json', 'body,updatedAt,number'], 'the PR body', 'gh pr view');
    if (pr) { prBody = str(pr.body); list.push({ name: `PR #${pr.number} body`, kind: 'pr', updatedAt: pr.updatedAt ?? null, body: prBody }); }
  } else if (provider === 'gitlab') {
    const mr = cli('glab', ['mr', 'view', '-F', 'json'], 'the MR description', 'glab mr view');
    if (mr) { prBody = str(mr.description); list.push({ name: `MR !${mr.iid} body`, kind: 'mr', updatedAt: mr.updated_at ?? null, body: prBody }); }
  } else notes.push(`host ${remote ? 'is not GitHub or GitLab' : 'unknown (no origin remote)'}: no CLI is used; ${MCP.other}, or pass --pr-body FILE and --issue-body FILE`);

  const refs = linkedRefs({ prBody, branch });
  if (issueFile) list.push({ name: `--issue-body ${issueFile.file}`, kind: 'issue', updatedAt: null, body: issueFile.body });
  else {
    for (const ref of refs.filter(r => r.kind === 'issue').slice(0, ISSUES_MAX)) {
      const name = `issue ${ref.repo ?? ''}#${ref.id}`;
      if (provider === 'github') {
        const is = cli('gh', ['issue', 'view', ref.id, '--json', 'body,updatedAt', ...(ref.repo ? ['-R', ref.repo] : [])], `issue #${ref.id}`, `gh issue view ${ref.id}`);
        if (is) list.push({ name, kind: 'issue', updatedAt: is.updatedAt ?? null, body: str(is.body) });
      } else if (provider === 'gitlab') {
        const is = cli('glab', ['issue', 'view', ref.id, '-F', 'json', ...(ref.repo ? ['-R', ref.repo] : [])], `issue #${ref.id}`, `glab issue view ${ref.id}`);
        if (is) list.push({ name, kind: 'issue', updatedAt: is.updated_at ?? null, body: str(is.description) });
      }
    }
  }
  for (const ref of refs.filter(r => r.kind === 'jira')) notes.push(`${ref.id}: read it with the Atlassian MCP connector when this session has one; else write the id and "unknown: <how to find it>"`);

  const verify = [];
  if (baseOk) {
    const changed = (g('diff', '--name-only', '--no-renames', `${base}...HEAD`) ?? '').split('\n').map(s => s.trim()).filter(Boolean);
    const readRepo = f => { const p = join(top, f); return existsSync(p) ? readFileSync(p, 'utf8') : null; };
    for (const f of changed.filter(f => VERIFY_FILE.test(f))) {
      const text = readRepo(f);
      if (text === null) continue;
      list.push({ name: f, kind: 'verify', updatedAt: null, body: text });
      verify.push({ file: f, ...parseVerify(text) });
    }
    for (const f of changed.filter(f => ADR_FILE.test(f))) {
      const text = readRepo(f);
      if (text !== null) list.push({ name: f, kind: 'adr', updatedAt: null, body: text });
    }
    // One source per commit, oldest first, named by its sha so a value from it carries `_(source: commit <sha>)_`.
    const log = g('log', '--no-merges', '--reverse', '--format=%h%x00%B%x1e', `${base}..HEAD`) ?? '';
    for (const c of log.split('\x1e')) {
      const at = c.indexOf('\0');
      if (at < 0) continue;
      list.push({ name: `commit ${c.slice(0, at).trim()}`, kind: 'commit', updatedAt: null, body: c.slice(at + 1) });
    }
  }

  const merged = mergeSources(list);
  return {
    code: 0,
    out: {
      provider, branch, base, refs,
      sources: list.map(({ name, kind, updatedAt }) => ({ name, kind, updatedAt })),
      merged: merged.sections, conflicts: merged.conflicts, missing: merged.missing, verify, notes,
    },
  };
}
