// node --test skills/branch-summary/sources.test.mjs
// Integration tests of `build-report.mjs sources` (ADR 0015): a temp git repo, a fake runner for gh and glab (no network), the no-CLI path.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { before, describe, test } from 'node:test';

import { sources } from './sources.mjs';

const SCRIPT = fileURLToPath(new URL('./build-report.mjs', import.meta.url));
const GIT_ENV = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.com', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.com', GIT_CONFIG_NOSYSTEM: '1' };
const git = (cwd, ...args) => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', env: GIT_ENV });
  assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout;
};

const VERIFY = '# Verify: cache\n\n## Cache\nresult: pass\n\n## Outcomes: met or not\n| Metric | Today | Target | Proven by | Result |\n|---|---|---|---|---|\n| hits | 0 | 90% | Cache | met |\n';
const ADR = '# 1. Cache\n\n## Context\n\n### Why\n\nPages load slowly.\n\n### If we do nothing\n\nUsers leave.\n';

function repo(remote) {
  const dir = mkdtempSync(join(tmpdir(), 'branch-summary-sources-'));
  git(dir, 'init', '-q', '-b', 'main');
  writeFileSync(join(dir, 'a.txt'), 'a\n');
  mkdirSync(join(dir, 'docs', 'verify'), { recursive: true });
  writeFileSync(join(dir, 'docs', 'verify', 'old.md'), '## Old\nresult: pass\n');
  git(dir, 'add', '.');
  git(dir, 'commit', '-q', '-m', 'init');
  git(dir, 'checkout', '-q', '-b', 'feat/20-cache');
  mkdirSync(join(dir, 'docs', 'verify'), { recursive: true });
  mkdirSync(join(dir, 'docs', 'adr'), { recursive: true });
  writeFileSync(join(dir, 'docs', 'verify', 'cache.md'), VERIFY);
  writeFileSync(join(dir, 'docs', 'adr', '0001-cache.md'), ADR);
  git(dir, 'add', '.');
  git(dir, 'commit', '-q', '-m', 'feat: add a cache\n\nPages were slow.');
  if (remote) git(dir, 'remote', 'add', 'origin', remote);
  return dir;
}

// A runner that runs git for real and answers gh / glab from a table; a missing entry is "command not found".
function fakeRunner(answers = {}) {
  const calls = [];
  const run = (cmd, args, opts) => {
    if (cmd === 'git') return spawnSync(cmd, args, { ...opts, encoding: 'utf8', env: GIT_ENV });
    calls.push([cmd, ...args].join(' '));
    const key = Object.keys(answers).find(k => [cmd, ...args].join(' ').startsWith(k));
    if (!key) return { status: null, stdout: '', stderr: '', error: Object.assign(new Error(`spawn ${cmd} ENOENT`), { code: 'ENOENT' }) };
    const a = answers[key];
    return { status: a.status ?? 0, stdout: typeof a.json === 'string' ? a.json : JSON.stringify(a.json ?? {}), stderr: a.stderr ?? '' };
  };
  return { run, calls };
}

const body = why => `## Why\n\n${why}\n\n## Expected outcome\n\nnot measurable: a fixture\n\n## If we do nothing\n\nunknown: ask\n\n## How we know\n\n- tests\n\nCloses #20\n`;

describe('Provider', () => {
  test('should read the PR and its linked issue through gh when the remote is GitHub', () => {
    const dir = repo('git@github.com:acme/web.git');
    const { run, calls } = fakeRunner({
      'gh pr view': { json: { body: body('Pages are slow.'), updatedAt: '2026-12-01T10:00:00Z', number: 5 } },
      'gh issue view 20': { json: { body: body('Pages are slow.'), updatedAt: '2026-11-30T10:00:00Z' } },
    });
    const r = sources(['--base', 'main'], { cwd: dir, run });
    assert.equal(r.code, 0, r.error);
    assert.equal(r.out.provider, 'github');
    assert.deepEqual(calls, ['gh pr view --json body,updatedAt,number', 'gh issue view 20 --json body,updatedAt']);
    assert.deepEqual(r.out.refs, [{ kind: 'issue', id: '20', from: 'pr-body' }]);
    assert.deepEqual(r.out.merged.why, { text: 'Pages are slow.', source: 'PR #5 body' });
    assert.deepEqual(r.out.sources.map(s => s.name), ['PR #5 body', 'issue #20', 'docs/verify/cache.md', 'docs/adr/0001-cache.md', `commit ${git(dir, 'rev-parse', '--short', 'HEAD').trim()}`]);
    assert.deepEqual(r.out.notes, []);
  });

  test('should read the MR and the issue through glab when the remote is a GitLab host', () => {
    const dir = repo('https://gitlab.acme.io/team/web.git');
    const { run, calls } = fakeRunner({
      'glab mr view': { json: { description: body('Builds are slow.'), updated_at: '2026-12-01T10:00:00Z', iid: 3 } },
      'glab issue view 20': { json: { description: body('Builds are slow.'), updated_at: '2026-11-01T10:00:00Z' } },
    });
    const r = sources(['--base', 'main'], { cwd: dir, run });
    assert.equal(r.out.provider, 'gitlab');
    assert.deepEqual(calls, ['glab mr view -F json', 'glab issue view 20 -F json']);
    assert.deepEqual(r.out.merged.why, { text: 'Builds are slow.', source: 'MR !3 body' });
    assert.equal(r.out.sources[1].name, 'issue #20');
  });

  test('should call no CLI and say how to read the PR when the host is neither GitHub nor GitLab', () => {
    const dir = repo('https://bitbucket.org/acme/web.git');
    const { run, calls } = fakeRunner();
    const r = sources(['--base', 'main'], { cwd: dir, run });
    assert.equal(r.out.provider, 'other');
    assert.deepEqual(calls, []);
    assert.match(r.out.notes.join('\n'), /--pr-body/);
  });

  test('should note the Atlassian MCP when the branch or the PR names a Jira id', () => {
    const dir = repo('https://bitbucket.org/acme/web.git');
    const file = join(dir, 'pr.md');
    writeFileSync(file, 'Ticket PROJ-12.\n');
    const r = sources(['--base', 'main', '--pr-body', file], { cwd: dir, run: fakeRunner().run });
    assert.deepEqual(r.out.refs.filter(x => x.kind === 'jira'), [{ kind: 'jira', id: 'PROJ-12', from: 'pr-body' }]);
    assert.match(r.out.notes.join('\n'), /PROJ-12.*Atlassian MCP/);
  });
});

describe('NoPr', () => {
  test('should build from docs/verify, the ADR and commits and point to the MCP when gh is not installed', () => {
    const dir = repo('https://github.com/acme/web.git');
    const r = sources(['--base', 'main'], { cwd: dir, run: fakeRunner().run });
    assert.equal(r.code, 0);
    assert.match(r.out.notes.join('\n'), /gh not found.*GitHub MCP.*--pr-body/);
    assert.deepEqual(r.out.merged.why, { text: 'Pages load slowly.', source: 'docs/adr/0001-cache.md' });
    assert.deepEqual(r.out.merged.cost, { text: 'Users leave.', source: 'docs/adr/0001-cache.md' });
    assert.deepEqual(r.out.missing, ['outcome', 'how']);
    assert.deepEqual(r.out.refs, [{ kind: 'issue', id: '20', from: 'branch' }]);
  });

  test('should record a failed gh call as a note, not an error, when there is no PR for the branch', () => {
    const dir = repo('https://github.com/acme/web.git');
    const { run } = fakeRunner({ 'gh pr view': { status: 1, stderr: 'no pull requests found for branch "feat/20-cache"\n' }, 'gh issue view': { status: 1, stderr: 'HTTP 401' } });
    const r = sources(['--base', 'main'], { cwd: dir, run });
    assert.equal(r.code, 0);
    assert.match(r.out.notes.join('\n'), /gh pr view failed: no pull requests found/);
    assert.match(r.out.notes.join('\n'), /gh issue view 20 failed/);
  });

  test('should read the PR and the issue through gh api REST when gh pr view and gh issue view fail with the GraphQL 403', () => {
    const dir = repo('https://github.com/acme/web.git');
    const forbidden = { status: 1, stderr: 'GraphQL: Resource not accessible by integration (repository.pullRequest)\nHTTP 403\n' };
    const { run, calls } = fakeRunner({
      'gh pr view': forbidden,
      'gh issue view': forbidden,
      'gh api repos/acme/web/pulls?head=acme%3Afeat%2F20-cache&state=open': { json: [{ number: 7, body: body('Pages are slow.'), updated_at: '2026-12-01T10:00:00Z' }] },
      'gh api repos/acme/web/issues/20': { json: { number: 20, body: body('Pages are slow.'), updated_at: '2026-11-30T10:00:00Z' } },
    });
    const r = sources(['--base', 'main'], { cwd: dir, run });
    assert.equal(r.code, 0, r.error);
    assert.deepEqual(calls, [
      'gh pr view --json body,updatedAt,number',
      'gh api repos/acme/web/pulls?head=acme%3Afeat%2F20-cache&state=open',
      'gh issue view 20 --json body,updatedAt',
      'gh api repos/acme/web/issues/20',
    ]);
    assert.deepEqual(r.out.sources.slice(0, 2), [
      { name: 'PR #7 body', kind: 'pr', updatedAt: '2026-12-01T10:00:00Z' },
      { name: 'issue #20', kind: 'issue', updatedAt: '2026-11-30T10:00:00Z' },
    ]);
    assert.deepEqual(r.out.merged.why, { text: 'Pages are slow.', source: 'PR #7 body' });
    assert.match(r.out.notes.join('\n'), /gh pr view failed: GraphQL: Resource not accessible.*read through gh api/);
  });

  test('should use the user files and call no CLI when --pr-body and --issue-body are given', () => {
    const dir = repo('https://github.com/acme/web.git');
    writeFileSync(join(dir, 'pr.md'), body('From the file.'));
    writeFileSync(join(dir, 'issue.md'), body('From the issue file.'));
    const { run, calls } = fakeRunner();
    const r = sources(['--base', 'main', '--pr-body', join(dir, 'pr.md'), '--issue-body', join(dir, 'issue.md')], { cwd: dir, run });
    assert.deepEqual(calls, []);
    assert.deepEqual(r.out.merged.why, { text: 'From the file.', source: `--pr-body ${join(dir, 'pr.md')}` });
    assert.equal(r.out.conflicts.length, 1);
  });
});

describe('Results', () => {
  test('should parse only the docs/verify files the branch changed when it reads results', () => {
    const dir = repo('');
    const r = sources(['--base', 'main'], { cwd: dir, run: fakeRunner().run });
    assert.deepEqual(r.out.verify, [{ file: 'docs/verify/cache.md', items: { Cache: 'pass' }, outcomes: [{ metric: 'hits', today: '0', target: '90%', provenBy: 'Cache', result: 'met' }] }]);
  });
});

describe('Conflict', () => {
  test('should list the conflict with both dates when the PR body and the issue disagree', () => {
    const dir = repo('https://github.com/acme/web.git');
    const { run } = fakeRunner({
      'gh pr view': { json: { body: body('Pages are slow.'), updatedAt: '2026-12-01T10:00:00Z', number: 5 } },
      'gh issue view 20': { json: { body: body('Builds are slow.'), updatedAt: '2026-12-02T10:00:00Z' } },
    });
    const r = sources(['--base', 'main'], { cwd: dir, run });
    assert.deepEqual(r.out.conflicts, [{ key: 'why', values: [
      { source: 'PR #5 body', updatedAt: '2026-12-01T10:00:00Z', text: 'Pages are slow.' },
      { source: 'issue #20', updatedAt: '2026-12-02T10:00:00Z', text: 'Builds are slow.' },
    ] }]);
  });
});

describe('Sources', () => {
  let dir;
  before(() => { dir = repo('https://git.example.com/acme/web.git'); });

  test('should print one JSON line and exit 0 when run as a CLI in a repository', () => {
    const r = spawnSync(process.execPath, [SCRIPT, 'sources', '--base', 'main'], { cwd: dir, encoding: 'utf8', env: GIT_ENV });
    assert.equal(r.status, 0, r.stderr);
    const lines = r.stdout.trim().split('\n');
    assert.equal(lines.length, 1);
    const out = JSON.parse(lines[0]);
    for (const k of ['provider', 'refs', 'merged', 'conflicts', 'missing', 'verify', 'notes']) assert.ok(k in out, k);
  });

  test('should exit 2 with the usage when an option is unknown or a file cannot be read', () => {
    for (const args of [['--bogus'], ['--pr-body', join(dir, 'nope.md')], ['--base']]) {
      const r = spawnSync(process.execPath, [SCRIPT, 'sources', ...args], { cwd: dir, encoding: 'utf8', env: GIT_ENV });
      assert.equal(r.status, 2, args.join(' '));
      assert.match(r.stderr, /usage: node build-report\.mjs sources/);
    }
  });

  test('should exit 2 when it is not run inside a git repository', () => {
    const r = sources([], { cwd: mkdtempSync(join(tmpdir(), 'branch-summary-nogit-')), run: fakeRunner().run });
    assert.equal(r.code, 2);
    assert.match(r.error, /not a git repository/);
  });

  test('should find the base itself when no --base is given and no origin branch exists', () => {
    const r = sources([], { cwd: dir, run: fakeRunner().run });
    assert.equal(r.code, 0);
    assert.equal(r.out.base, 'main');
  });

  // A branch with only plain commits: no PR, issue, docs/verify or ADR (the RealRun target B).
  function plain(...messages) {
    const d = mkdtempSync(join(tmpdir(), 'branch-summary-plain-'));
    git(d, 'init', '-q', '-b', 'main');
    writeFileSync(join(d, 'a.txt'), 'a\n');
    git(d, 'add', '.');
    git(d, 'commit', '-q', '-m', 'init');
    git(d, 'checkout', '-q', '-b', 'chore/ignore');
    messages.forEach((m, i) => {
      writeFileSync(join(d, `f${i}.txt`), `${i}\n`);
      git(d, 'add', '.');
      git(d, 'commit', '-q', '--cleanup=verbatim', '-m', m);
    });
    return d;
  }
  const sha = (d, rev) => git(d, 'rev-parse', '--short', rev).trim();
  const TRAILERS = '\n\nCo-Authored-By: A <a@example.com>\nSigned-off-by: B <b@example.com>\nClaude-Session: https://example.com/s/1\n';

  test('should fill Why from the commit body tagged with the commit sha when no earlier source fills Why', () => {
    const d = plain(`gitignore: ignore node_modules\n\nLocal npm installs showed up in git status.${TRAILERS}`);
    const r = sources(['--base', 'main'], { cwd: d, run: fakeRunner().run });
    assert.equal(r.code, 0, r.error);
    assert.deepEqual(r.out.merged.why, { text: 'Local npm installs showed up in git status.', source: `commit ${sha(d, 'HEAD')}` });
    assert.ok(!r.out.missing.includes('why'), r.out.missing.join());
  });

  test('should leave Expected outcome, If we do nothing and How we know empty when a plain commit body has no heading for them', () => {
    const d = plain('fix: retry\n\nThe job fails on a slow network. It will probably save an hour a week.');
    const r = sources(['--base', 'main'], { cwd: d, run: fakeRunner().run });
    for (const k of ['outcome', 'cost', 'how']) assert.equal(r.out.merged[k], null, k);
    assert.deepEqual(r.out.missing, ['outcome', 'cost', 'how']);
  });

  test('should leave Why empty when every commit body holds only trailers', () => {
    const d = plain(`chore: bump${TRAILERS}`, 'chore: tidy');
    const r = sources(['--base', 'main'], { cwd: d, run: fakeRunner().run });
    assert.equal(r.out.merged.why, null);
    assert.ok(r.out.missing.includes('why'));
  });

  test('should take the oldest commit body with text when several commits have a body', () => {
    const d = plain('feat: a\n\nThe first reason.', 'feat: b\n\nA later note.');
    const r = sources(['--base', 'main'], { cwd: d, run: fakeRunner().run });
    assert.deepEqual(r.out.merged.why, { text: 'The first reason.', source: `commit ${sha(d, 'HEAD~1')}` });
  });

  test('should keep the PR body Why when the PR body fills Why and a commit has a plain body', () => {
    const d = plain('fix: retry\n\nFrom the commit.');
    writeFileSync(join(d, 'pr.md'), body('From the PR.'));
    const r = sources(['--base', 'main', '--pr-body', join(d, 'pr.md')], { cwd: d, run: fakeRunner().run });
    assert.deepEqual(r.out.merged.why, { text: 'From the PR.', source: `--pr-body ${join(d, 'pr.md')}` });
  });

  test('should keep the commit Why heading over a plain body when a commit message has a Why heading', () => {
    const d = plain('feat: a\n\nPlain text.', 'feat: b\n\n## Why\n\nThe stated reason.\n');
    const r = sources(['--base', 'main'], { cwd: d, run: fakeRunner().run });
    assert.equal(r.out.merged.why.text, 'The stated reason.');
  });
});
