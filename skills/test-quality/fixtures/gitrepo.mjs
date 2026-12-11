// Test helper of the test-quality tests: a throwaway git repo under os.tmpdir() with a `main` branch and a feature branch.
//   const r = makeRepo({ 'src/a.mjs': '...' }); r.branch('feat'); r.write({ ... }); r.commit('msg'); r.cleanup();
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const GIT_ENV = { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.com', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.com', GIT_CONFIG_NOSYSTEM: '1' };

export function makeRepo(files = {}, { prefix = 'tq-repo-' } = {}) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  const git = (...args) => execFileSync('git', ['-C', dir, ...args], { env: { ...process.env, ...GIT_ENV }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const write = more => {
    for (const [p, text] of Object.entries(more)) {
      mkdirSync(dirname(join(dir, p)), { recursive: true });
      writeFileSync(join(dir, p), text);
    }
  };
  const commit = msg => { git('add', '-A'); git('commit', '-q', '--allow-empty', '-m', msg); };
  git('init', '-q', '-b', 'main');
  write(files);
  commit('base');
  return { dir, git, write, commit, branch: name => git('checkout', '-q', '-b', name), cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}
