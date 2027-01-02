// Tests for claims.mjs (ADR 0051): who holds which ADR number and plugin version, on throwaway repos with an injected gh and glab.
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { claims, remoteOf, versionIn } from './claims.mjs';
import { GITLAB, adrFile, cleanup, fakeApi, manifest, newRepo } from './fixtures/numbers-kit.mjs';

after(cleanup);

const MAIN = [{ n: 3, by: 'main', file: 'docs/adr/0003-old.md' }, { n: 7, by: 'main', file: 'docs/adr/0007-base.md' }];
const MINE = { n: 9, by: 'local', file: 'docs/adr/0009-mine.md' };
const VERSIONS = [{ version: '2.45.0', by: 'main' }, { version: '2.45.3', by: 'local' }];
const never = () => { throw new Error('this host must not be asked'); };

/** A repo whose folder holds ADR 9 and version 2.45.3, not yet on the default branch. */
function branch(opts) {
  const w = newRepo(opts);
  w.put(MINE.file, adrFile(9, 'Mine'));
  if (opts?.version !== null) w.put('.claude-plugin/plugin.json', manifest('2.45.3'));
  return w;
}
const read = (w, { gh = never, glab = never, ...more } = {}) => claims({ repo: w.repo, env: process.env, gh, glab, ...more });
const github = (w, state) => read(w, { gh: fakeApi('gh', state) });
const gitlab = (w, state) => read(w, { glab: fakeApi('glab', state) });

describe('claims on GitHub', () => {
  // Next / happy
  it('should list the default branch, each open request and the folder when all can be read', async () => {
    const w = branch();
    const gh = fakeApi('gh', { requests: [
      { number: 177, files: ['src/x/b.js', 'docs/adr/0051-b.md', 'docs/adr/README.md'], version: '2.46.0' },
      { number: 170, files: ['docs/adr/0050-a.md'], version: '2.45.1' },
    ] });
    assert.deepEqual(await read(w, { gh }), {
      adr: [...MAIN, { n: 51, by: '#177', file: 'docs/adr/0051-b.md' }, { n: 50, by: '#170', file: 'docs/adr/0050-a.md' }, MINE],
      version: [{ version: '2.45.0', by: 'main' }, { version: '2.46.0', by: '#177' }, { version: '2.45.1', by: '#170' }, { version: '2.45.3', by: 'local' }],
    });
    assert.deepEqual([...new Set(gh.calls.map(c => c[1]))], [w.repo], 'gh runs in the repo');
  });

  // Next / edge
  it('should count only new ADR files when a request edits, removes or adds other files', async () => {
    const got = await github(branch(), { requests: [{ number: 5, version: '2.45.1', files: [
      'docs/adr/0007-base.md', { path: 'docs/adr/0060-gone.md', removed: true }, 'docs/adr/0061-moved.md', 'docs/notes/0099-note.md', 'docs/old/0097-same-length.md', 'docs/adr/0098-data.json', 'docs/adr/12-short.md',
    ] }] });
    assert.deepEqual(got.adr, [...MAIN, { n: 61, by: '#5', file: 'docs/adr/0061-moved.md' }, MINE]);
  });

  // Next / edge
  it('should read every page when there are over 100 requests or files', async () => {
    const requests = Array.from({ length: 101 }, (_, i) => ({ number: 300 - i, files: [], version: `2.46.${i}` }));
    requests[100].files = [...Array.from({ length: 100 }, (_, i) => `src/x/f${i}.js`), 'docs/adr/0088-late.md'];
    const got = await github(branch(), { requests });
    assert.deepEqual(got.adr, [...MAIN, { n: 88, by: '#200', file: 'docs/adr/0088-late.md' }, MINE]);
    assert.deepEqual(got.version, [VERSIONS[0], ...requests.map(r => ({ version: r.version, by: `#${r.number}` })), VERSIONS[1]]);
    assert.equal(got.unread, undefined);
  });

  // Next / edge
  it('should leave out the own request when its head is this commit or this branch', async () => {
    const w = branch(), files = ['docs/adr/0050-x.md'];
    const got = await github(w, { requests: [
      { number: 1, sha: w.head(), ref: 'renamed', files, version: '2.50.1' },
      { number: 2, ref: 'feat', files, version: '2.50.2' },
      { number: 3, ref: 'feat', repo: 'other/web', files, version: '2.50.3' },
      { number: 4, ref: 'feat', repo: null, files: ['docs/adr/0052-y.md'], version: '2.50.4' },
    ] });
    assert.deepEqual(got, {
      adr: [...MAIN, { n: 50, by: '#3', file: 'docs/adr/0050-x.md' }, { n: 52, by: '#4', file: 'docs/adr/0052-y.md' }, MINE],
      version: [VERSIONS[0], { version: '2.50.3', by: '#3' }, { version: '2.50.4', by: '#4' }, VERSIONS[1]],
    });
  });

  // Next / happy
  it('should see new work on the default branch when it was not fetched before', async () => {
    const w = newRepo();
    w.pushToMain({ 'docs/adr/0020-new.md': adrFile(20, 'New'), '.claude-plugin/plugin.json': manifest('2.47.0') });
    w.put('.claude-plugin/plugin.json', manifest('2.45.3'));
    assert.deepEqual(await github(w, { requests: [] }), { adr: [...MAIN, { n: 20, by: 'main', file: 'docs/adr/0020-new.md' }], version: [{ version: '2.47.0', by: 'main' }, VERSIONS[1]] });
  });

  // Next / edge
  it('should use the name of the default branch when it is not main', async () => {
    const adr = by => [...MAIN.map(a => ({ ...a, by })), MINE];
    assert.deepEqual((await github(branch({ branch: 'trunk' }), { requests: [] })).adr, adr('trunk'));
    assert.deepEqual((await github(branch({ branch: 'master', originHead: false }), { requests: [] })).adr, adr('master'));
  });

  // Next / edge
  it('should read the same repo when the remote has an ssh address', async () => {
    const got = await github(branch({ url: 'git@github.com:acme/web.git' }), { requests: [{ number: 6, files: ['docs/adr/0050-a.md'], version: '2.45.1' }] });
    assert.deepEqual(got.adr, [...MAIN, { n: 50, by: '#6', file: 'docs/adr/0050-a.md' }, MINE]);
    assert.equal(got.unread, undefined);
  });

  // Version / edge
  it('should hold no version and miss nothing when the repo has no plugin manifest', async () => {
    assert.deepEqual(await github(branch({ version: null }), { requests: [{ number: 8, files: ['docs/adr/0050-a.md'] }] }), { adr: [...MAIN, { n: 50, by: '#8', file: 'docs/adr/0050-a.md' }, MINE], version: [] });
  });

  // Next / edge
  it('should leave out the own request when the branch pushes to another name or the repo was renamed', async () => {
    const files = ['docs/adr/0050-x.md'], none = { adr: [...MAIN, MINE], version: VERSIONS };
    const up = branch();
    up.git('push', '-q', up.bare, 'feat:refs/heads/theirs');
    up.git('fetch', '-q', 'origin');
    up.git('branch', '-q', '--set-upstream-to', 'origin/theirs');
    up.git('config', 'push.default', 'upstream');
    assert.deepEqual(await github(up, { requests: [{ number: 2, ref: 'theirs', files, version: '2.50.2' }] }), none, 'push');
    assert.deepEqual(await github(branch(), { name: 'acme/site', requests: [{ number: 2, ref: 'feat', files, version: '2.50.2' }] }), none, 'renamed');
  });

  // Next / edge
  it('should count the request of another person when this branch started from their branch', async () => {
    const w = branch(), requests = [{ number: 7, ref: 'ann', sha: w.head(), files: ['docs/adr/0050-x.md'], version: '2.50.2' }];
    w.git('push', '-q', w.bare, 'feat:refs/heads/ann');
    w.git('fetch', '-q', 'origin');
    w.git('checkout', '-q', '-b', 'on-top', '--track', 'origin/ann');
    w.git('commit', '-q', '--allow-empty', '-m', 'on top');
    const held = { adr: [...MAIN, { n: 50, by: '#7', file: 'docs/adr/0050-x.md' }, MINE], version: [VERSIONS[0], { version: '2.50.2', by: '#7' }, VERSIONS[1]] };
    assert.deepEqual(await github(w, { requests }), held);
    w.git('checkout', '-q', '--detach');
    assert.deepEqual(await github(w, { requests }), held, 'detached');
  });

  // Next / edge
  it('should see the numbers of all when .adr-dir ends with a slash', async () => {
    const w = branch();
    w.put('.adr-dir', 'docs/adr//\n');
    assert.deepEqual((await github(w, { requests: [{ number: 5, files: ['docs/adr/0050-a.md'] }] })).adr, [...MAIN, { n: 50, by: '#5', file: 'docs/adr/0050-a.md' }, MINE]);
  });

  // Next / edge
  it('should fetch with no question for a password when the remote wants one', async () => {
    const w = branch(), seen = join(w.dir, 'seen'), pack = join(w.dir, 'pack.sh');
    writeFileSync(pack, `#!/bin/sh\nprintf %s "$GIT_TERMINAL_PROMPT" > "${seen}"\nexec git-upload-pack "$@"\n`, { mode: 0o755 });
    w.git('config', 'remote.origin.uploadpack', pack);
    await github(w, { requests: [] });
    assert.equal(existsSync(seen) && readFileSync(seen, 'utf8'), '0');
  });
});

describe('claims when something cannot be read', () => {
  // Offline / fail
  it('should keep the ADR numbers of a request and say so when its version cannot be read', async () => {
    const files = ['docs/adr/0050-a.md'], cases = [
      ['{"version":{"toString":1,"valueOf":1}}', 'it is not x.y.z'], ['{"version":"999999999999999999999999.0.0"}', 'it is not x.y.z'], ['{"version":"2.46"}', 'it is not x.y.z'], ['<html>', 'it is not x.y.z'],
    ];
    for (const [manifestText, reason] of cases) {
      assert.deepEqual(await github(branch(), { requests: [{ number: 12, files, manifestText }] }), {
        adr: [...MAIN, { n: 50, by: '#12', file: files[0] }, MINE], version: VERSIONS, unread: `the plugin version of #12 could not be read (${reason})`,
      }, manifestText);
    }
    const lost = await github(branch(), { requests: [{ number: 12, files: [...files, '.claude-plugin/plugin.json'] }] });
    assert.equal(lost.adr[2].by, '#12');
    assert.match(lost.unread, /^the plugin version of #12 could not be read \(HTTP 404/);
  });

  // Offline / fail
  it('should stop asking and say so when the host does not answer in time', async () => {
    const slow = Object.assign(new Error('spawnSync gh ETIMEDOUT'), { code: 'ETIMEDOUT' });
    const gh = fakeApi('gh', { requests: [{ number: 13, files: ['docs/adr/0050-a.md'] }, { number: 12, filesError: slow }, { number: 11, files: ['docs/adr/0051-b.md'] }] });
    const got = await read(branch(), { gh });
    assert.deepEqual(got.adr, [...MAIN, { n: 50, by: '#13', file: 'docs/adr/0050-a.md' }, MINE]);
    assert.equal(got.unread, 'the open pull request #12 could not be read (spawnSync gh ETIMEDOUT); the host does not answer, so the requests after it were not read');
    assert.equal(gh.calls.length, 3);
  });

  // Offline / fail
  it('should keep the default branch and the folder and say so when the requests cannot be listed', async () => {
    for (const state of [{ listError: 'gh: To get started with GitHub CLI, please run: gh auth login' }, { listError: 'error connecting to api.github.com' }, { text: '<html>proxy</html>' }, { text: '' }, { text: '{"message":"Bad credentials"}' }, { text: 'null' }]) {
      const { unread, ...rest } = await github(branch(), state);
      assert.deepEqual(rest, { adr: [...MAIN, MINE], version: VERSIONS }, JSON.stringify(state));
      assert.match(unread, /pull requests/, JSON.stringify(state));
    }
  });

  // Offline / fail
  it('should say so and keep the rest when the files of one request cannot be read', async () => {
    const got = await github(branch(), { requests: [{ number: 11, filesError: 'HTTP 502', version: '2.45.1' }, { number: 10, files: ['docs/adr/0050-a.md'] }] });
    assert.deepEqual(got.adr, [...MAIN, { n: 50, by: '#10', file: 'docs/adr/0050-a.md' }, MINE]);
    assert.equal(got.unread, 'the open pull request #11 could not be read (HTTP 502)');
  });

  // Offline / edge
  it('should say which address it does not know when origin is on another host or is a folder', async () => {
    for (const url of ['file:///srv/web.git', '/srv/web.git']) {
      const w = newRepo({ url });
      assert.equal((await read(w)).unread.split('; ').at(-1), `the open pull requests could not be read (origin (${url}) is not on GitHub or GitLab)`);
    }
  });

  // Offline / edge
  it('should still read the requests and say so when no default branch of origin is known', async () => {
    const w = newRepo({ branch: 'release', originHead: false });
    const { adr, unread } = await github(w, { requests: [{ number: 10, files: ['docs/adr/0050-a.md'] }] });
    assert.deepEqual(adr, [{ n: 50, by: '#10', file: 'docs/adr/0050-a.md' }, ...MAIN.map(a => ({ ...a, by: 'local' }))]);
    assert.equal(unread, 'no default branch of origin is known: run git fetch origin');
  });

  // OneLookup / happy
  it('should read trunk of origin when origin/HEAD is missing and origin has no main or master', async () => {
    const got = await github(newRepo({ branch: 'trunk', originHead: false }), { requests: [] });
    assert.deepEqual(got, { adr: MAIN.map(a => ({ ...a, by: 'trunk' })), version: [{ version: '2.45.0', by: 'trunk' }, { version: '2.45.0', by: 'local' }] });
  });

  // OneLookup / fail
  it('should not take the local main for the default branch when origin has no known branch', async () => {
    const w = newRepo({ branch: 'release', originHead: false });
    w.git('branch', 'main');
    assert.deepEqual(await github(w, { requests: [] }), {
      adr: MAIN.map(a => ({ ...a, by: 'local' })), version: [{ version: '2.45.0', by: 'local' }], unread: 'no default branch of origin is known: run git fetch origin',
    });
  });

  // Offline / edge
  it('should use the last fetched default branch and name it when the fetch fails', async () => {
    const w = branch();
    w.breakRemote();
    const { unread, ...rest } = await github(w, { requests: [{ number: 12, files: ['docs/adr/0050-a.md'], version: '2.45.1' }] });
    assert.deepEqual(rest, { adr: [...MAIN, { n: 50, by: '#12', file: 'docs/adr/0050-a.md' }, MINE], version: [VERSIONS[0], { version: '2.45.1', by: '#12' }, VERSIONS[1]] });
    assert.match(unread, /\bmain\b/);
  });

  // Offline / edge
  it('should name both when the fetch and the requests fail', async () => {
    const w = branch();
    w.breakRemote();
    const { unread, ...rest } = await github(w, { listError: 'error connecting to api.github.com' });
    assert.deepEqual(rest, { adr: [...MAIN, MINE], version: VERSIONS });
    assert.equal(typeof unread, 'string');
    assert.match(unread, /\bmain\b/);
    assert.match(unread, /pull requests/);
  });

  // Offline / edge
  it('should hold only the folder and miss nothing when there is no remote', async () => {
    const w = branch({ url: null });
    assert.deepEqual(await read(w), { adr: [...MAIN.map(a => ({ ...a, by: 'local' })), MINE], version: [VERSIONS[1]] });
  });
});

describe('claims with online: false', () => {
  // Flag / happy
  it('should read only the folder and start no call or fetch when online is false', async () => {
    const w = newRepo();
    w.pushToMain({ 'docs/adr/0020-new.md': adrFile(20, 'New') });
    const seen = w.seenMain(), gh = fakeApi('gh', { requests: [{ number: 1, files: ['docs/adr/0050-a.md'], version: '2.46.0' }] });
    assert.deepEqual(await read(w, { gh, online: false }), { adr: MAIN.map(a => ({ ...a, by: 'local' })), version: [{ version: '2.45.0', by: 'local' }] });
    assert.deepEqual([gh.calls, w.seenMain()], [[], seen]);
  });

  // Flag / edge
  it('should hold nothing when the folder is empty and online is false', async () => {
    const w = newRepo({ adrs: false, version: null });
    rmSync(join(w.repo, 'src'), { recursive: true });
    assert.deepEqual(await read(w, { online: false }), { adr: [], version: [] });
  });
});

describe('claims on GitLab', () => {
  // Gitlab / happy
  it('should list the open merge requests with ! when the remote is GitLab', async () => {
    assert.deepEqual(await gitlab(branch({ url: GITLAB }), { requests: [
      { number: 12, files: ['docs/adr/0051-b.md', { path: 'docs/adr/0070-gone.md', removed: true }], version: '2.46.0' },
      { number: 11, files: ['docs/adr/0007-base.md', 'docs/adr/0050-a.md'], version: '2.45.1' },
    ] }), {
      adr: [...MAIN, { n: 51, by: '!12', file: 'docs/adr/0051-b.md' }, { n: 50, by: '!11', file: 'docs/adr/0050-a.md' }, MINE],
      version: [VERSIONS[0], { version: '2.46.0', by: '!12' }, { version: '2.45.1', by: '!11' }, VERSIONS[1]],
    });
  });

  // Gitlab / fail
  it('should keep the default branch and the folder and say so when glab fails', async () => {
    for (const state of [{ listError: 'glab: 401 Unauthorized' }, { text: 'not json' }, { text: '{"message":"401 Unauthorized"}' }]) {
      const { unread, ...rest } = await gitlab(branch({ url: GITLAB }), state);
      assert.deepEqual(rest, { adr: [...MAIN, MINE], version: VERSIONS }, JSON.stringify(state));
      assert.match(unread, /(pull|merge) requests/, JSON.stringify(state));
    }
  });

  // Gitlab / edge
  it('should leave out the own merge request and read a fork from its project when branches share a name', async () => {
    const w = branch({ url: GITLAB }), files = ['docs/adr/0050-x.md'];
    const got = await gitlab(w, { requests: [
      { number: 1, sha: w.head(), ref: 'renamed', files, version: '2.50.1' },
      { number: 2, ref: 'feat', files, version: '2.50.2' },
      { number: 3, ref: 'feat', project: 44, files, version: '2.50.3' },
    ] });
    assert.deepEqual(got, { adr: [...MAIN, { n: 50, by: '!3', file: 'docs/adr/0050-x.md' }, MINE], version: [VERSIONS[0], { version: '2.50.3', by: '!3' }, VERSIONS[1]] });
  });

  // Gitlab / edge
  it('should read every page of a nested project when there are over 100 merge requests or files', async () => {
    const requests = Array.from({ length: 101 }, (_, i) => ({ number: 300 - i, files: [], version: `2.46.${i}` }));
    requests[100].files = [...Array.from({ length: 100 }, (_, i) => `src/x/f${i}.js`), 'docs/adr/0088-late.md'];
    const got = await gitlab(branch({ url: 'https://gitlab.com/acme/tools/web.git' }), { project: 'acme/tools/web', requests });
    assert.deepEqual(got, { adr: [...MAIN, { n: 88, by: '!200', file: 'docs/adr/0088-late.md' }, MINE], version: [VERSIONS[0], ...requests.map(r => ({ version: r.version, by: `!${r.number}` })), VERSIONS[1]] });
  });
});

describe('the address of a remote', () => {
  // Gitlab / edge
  it('should give the host and the path when the address is https, ssh or the short ssh form', () => {
    for (const url of ['https://Git.acme.io/a/b/web.git', 'https://user:x@git.acme.io/a/b/web', 'ssh://git@git.acme.io:2222/a/b/web.git/', 'git@git.acme.io:a/b/web.git', 'git.acme.io:a/b/web']) {
      assert.deepEqual(remoteOf(url), { host: 'git.acme.io', path: 'a/b/web' }, url);
    }
  });

  // Next / edge
  it('should name the host to gh when it is not github.com', async () => {
    const gh = fakeApi('gh', { requests: [] });
    await read(newRepo({ url: 'https://github.acme.io/acme/web.git' }), { gh });
    assert.deepEqual(gh.calls.map(([args]) => args.slice(0, 3)), [['api', '--hostname', 'github.acme.io']]);
    const plain = fakeApi('gh', { requests: [] });
    await read(newRepo(), { gh: plain });
    assert.equal(plain.calls[0][0].includes('--hostname'), false);
  });

  // Version / edge
  it('should read no version when the manifest has none or is not JSON', () => {
    assert.deepEqual([versionIn('{"version":"1.2.3"}'), versionIn('{"name":"web"}'), versionIn('<html>'), versionIn(null), versionIn('{"version":7}')], ['1.2.3', null, null, null, null]);
  });
});
