// Tests for github.mjs: the repo name and the errors of `gh` (integration with a tiny fake gh; ADR 0036). The calls themselves: gate-ci.e2e.test.mjs.
// Run: node --test tools/exam/github.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { UsageError, git } from './git.mjs';
import { GitHubError, github, repoName } from './github.mjs';

const TEMP = [];
after(() => { for (const d of TEMP) rmSync(d, { recursive: true, force: true }); });
/** A repo whose origin is url, with a program `gh` that runs the shell line. */
function repo(url, line = 'exit 1') {
  const root = mkdtempSync(join(tmpdir(), 'exam-github-'));
  TEMP.push(root);
  git(root, 'init', '-q');
  git(root, 'remote', 'add', 'origin', url);
  writeFileSync(join(root, 'gh'), `#!/bin/sh\n${line}\n`);
  chmodSync(join(root, 'gh'), 0o755);
  return { root, env: { PATH: `${root}:${process.env.PATH}` } };
}

describe('GitHub calls', () => {
  // Status / happy
  it('should read the repo name from the remote when no variable names it', () => {
    for (const url of ['https://github.com/o/n', 'https://github.com/o/n.git', 'git@github.com:o/n.git', 'http://local@127.0.0.1:9/git/o/n/']) {
      const { root, env } = repo(url);
      assert.equal(repoName(root, env), 'o/n', url);
      assert.equal(repoName(root, { ...env, GITHUB_REPOSITORY: 'a/b' }), 'a/b');
    }
  });

  // Status / fail
  it('should throw a usage error when no repo name can be read', () => {
    const { root, env } = repo('nowhere');
    assert.throws(() => repoName(root, env), UsageError);
    assert.throws(() => repoName(root, { ...env, GITHUB_REPOSITORY: 'a/b c' }), UsageError);
  });

  // Status / fail
  it('should throw with the path and the first line of the error when gh fails or gives no JSON', () => {
    const failing = (line, reason, more = {}) => {
      const { root, env } = repo('https://github.com/o/n', line);
      assert.throws(() => github(root, { ...env, ...more }).pull(7), e => e instanceof GitHubError && reason.test(e.message), line);
    };
    failing('echo "HTTP 502" >&2; echo more >&2; exit 1', /^gh api repos\/o\/n\/pulls\/7 failed: HTTP 502$/);
    failing('exit 0', /gave no JSON/);
    failing('exit 0', /failed: .*ENOENT/, { EXAM_GH_BIN: '/no/such/gh' });
  });

  // Ledger / edge
  it('should drop the variables that name another repo and keep the ones that reach a remote when git runs', () => {
    const { root } = repo('https://github.com/o/n'), set = { GIT_DIR: '/no/such', GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'exam.kept', GIT_CONFIG_VALUE_0: 'yes', HOME: root };
    writeFileSync(join(root, '.gitconfig'), '[exam]\nhome = yes\n');
    const old = Object.fromEntries(Object.keys(set).map(key => [key, process.env[key]]));
    Object.assign(process.env, set);
    try { assert.deepEqual(['exam.kept', 'exam.home'].map(key => git(root, 'config', key).trim()), ['yes', 'yes']); } finally {
      for (const [key, value] of Object.entries(old)) if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  });

  // Status / happy
  it('should send one status and one comment with the whole text when the gate answers', () => {
    const { root, env } = repo('https://github.com/Owner/n', 'for a in "$@"; do case "$a" in body=@*) cat "${a#body=@}" >> sent; echo "${a#body=@}" > file ;; *) echo "$a" >> sent ;; esac; done; echo {}');
    const gh = github(root, env), sent = () => { const text = readFileSync(join(root, 'sent'), 'utf8').split('\n'); rmSync(join(root, 'sent')); return text; };
    assert.equal(gh.owner, 'Owner');
    for (const [size, want] of [[140, 'x'.repeat(140)], [141, `${'x'.repeat(139)}…`]]) {
      assert.equal(gh.status('abc', { state: 'failure', description: 'x'.repeat(size) }), want);
      assert.deepEqual(sent(), ['api', '-X', 'POST', 'repos/Owner/n/statuses/abc', '-f', 'state=failure', '-f', 'context=exam-gate', '-f', `description=${want}`, '']);
    }
    gh.comment(7, '@not a file\nsecond line\n');
    assert.deepEqual(sent(), ['api', '-X', 'POST', 'repos/Owner/n/issues/7/comments', '-F', '@not a file', 'second line', '']);
    assert.equal(existsSync(dirname(readFileSync(join(root, 'file'), 'utf8').trim())), false, 'its temp folder is gone');
  });

  // Status / edge
  it('should read every page when a pull request has more than 100 comments', () => {
    const page = n => JSON.stringify(Array.from({ length: n }, (_, id) => ({ id })));
    const { root, env } = repo('https://github.com/o/n', `case "$2" in *page=1) echo '${page(100)}' ;; *page=2) echo '${page(3)}' ;; *) exit 1 ;; esac`);
    assert.equal(github(root, env).comments(7).length, 103);
  });

  // OneRound / edge
  it('should count only merged loop pull requests of this repo when a fork has the same branch name', () => {
    const pull = (number, over) => ({ number, merged_at: `2026-01-0${number}`, head: { ref: 'loop/x', repo: { full_name: 'O/N' } }, ...over });
    const pulls = [pull(1), pull(3), pull(2), pull(4, { merged_at: null }), pull(5, { head: { ref: 'loop/x', repo: null } }), pull(6, { head: { ref: 'loop/x', repo: { full_name: 'f/n' } } }), pull(7, { head: { ref: 'topic', repo: { full_name: 'o/n' } } })];
    const { root, env } = repo('https://github.com/o/n', `case "$2" in *page=1) ;; *) exit 1 ;; esac\ncat <<'E'\n${JSON.stringify(pulls)}\nE`);
    assert.deepEqual(github(root, env).mergedLoops().map(p => p.number), [3, 2, 1]);
  });
});
