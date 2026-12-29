// Tests for renumber in real merges that stopped on conflicts: it resolves the index and the manifest when the branch changed only its own row
// and only the version there, names every other conflict, and never commits (ADR 0051). The last ones start `dod.mjs renumber` with a fake gh.
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GIT_ENV, MANIFEST, OLD_ROW, README, adrText, baseRepo, claimsOf, cleanUp, copyRepo, index, manifest, printed, row, tempDir } from './fixtures/renumber-kit.mjs';
import { renumber } from './renumber.mjs';

after(cleanUp);
const DOD_MJS = join(dirname(fileURLToPath(import.meta.url)), 'dod.mjs');
const NOTES = 'docs/notes.md';

// main took ADR 3 and version 2.5.0, and changed the description in the line below the version
const MAIN = baseRepo();
MAIN.put('docs/adr/0003-other.md', adrText(3, 'other'));
MAIN.put(README, index(OLD_ROW, row(3, 'other')));
MAIN.put(MANIFEST, manifest('2.5.0', 'More tools'));
MAIN.put(NOTES, MAIN.read(NOTES).replace('middle one', 'middle one of main'));
MAIN.g('branch', 'fork');
MAIN.commit('other');
MAIN.fetched();
// the same main, but it changed only the version in the manifest: git merges the manifest without a stop when both sides took one version
const PLAIN = copyRepo(MAIN);
PLAIN.put(MANIFEST, manifest('2.5.0'));
PLAIN.g('commit', '-qa', '--amend', '-m', 'other');
PLAIN.fetched();

/** The branch `mine` from the fork with these files, then a merge of main; conflicts: the files that git must leave in conflict. */
function stopped(files, conflicts, from = MAIN) {
  const r = copyRepo(from);
  r.g('checkout', '-qb', 'mine', 'fork');
  for (const [p, t] of Object.entries(files)) r.put(p, t);
  r.commit('mine');
  assert.throws(() => r.g('merge', '-q', '--no-edit', 'main'), { status: 1 });
  assert.deepEqual(r.unmerged(), conflicts);
  return { ...r, head: r.g('rev-parse', 'HEAD') };
}
const ADR = { 'docs/adr/0003-mine.md': adrText(3, 'mine', { mentions: true }), [README]: index(OLD_ROW, row(3, 'mine')) };
const claims = (version, adr = { mine: 3 }) => claimsOf({ main: { adr: { first: 1, cache: 2, other: 3 }, version: '2.5.0' }, local: { adr, version } });
/** The merge is still open on the same commit. */
const stillOpen = r => existsSync(join(r.repo, '.git', 'MERGE_HEAD')) && r.g('rev-parse', 'HEAD') === r.head;

describe('a merge of main stopped on the index and the manifest', () => {
  // Conflict / happy
  it('should resolve and stage both files when the branch changed only its row and the version', async () => {
    const r = stopped({ ...ADR, [MANIFEST]: manifest('2.4.2') }, [MANIFEST, README]);
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims: claims('2.4.2') })), {
      ok: true, adr: { from: 3, to: 4 }, version: { from: '2.4.2', to: '2.5.1' }, files: [MANIFEST, 'docs/adr/0004-mine.md', README], conflicts: [],
    });
    assert.deepEqual(r.unmerged(), []);
    assert.equal(r.read(README), index(OLD_ROW, row(3, 'other'), row(4, 'mine')));
    assert.equal(r.read(MANIFEST), manifest('2.5.1', 'More tools'));
    for (const f of [README, MANIFEST]) assert.equal(r.g('show', `:${f}`), r.read(f));
    assert.equal(existsSync(join(r.repo, 'docs/adr/0003-mine.md')), false);
    assert.equal(r.read('docs/adr/0003-other.md'), adrText(3, 'other'));
    assert.equal(stillOpen(r), true);
  });

  // Conflict / edge
  it('should raise the version and resolve the index when both sides took the same version and the manifest merged clean', async () => {
    const r = stopped({ ...ADR, [MANIFEST]: manifest('2.5.0') }, [README], PLAIN);
    const got = printed(await renumber({ repo: r.repo, claims: claims('2.5.0') }));
    assert.deepEqual([got.adr, got.version, got.conflicts], [{ from: 3, to: 4 }, { from: '2.5.0', to: '2.6.0' }, []]);
    assert.equal(r.read(MANIFEST), manifest('2.6.0'));
    assert.equal(r.read(README), index(OLD_ROW, row(3, 'other'), row(4, 'mine')));
    assert.deepEqual(r.unmerged(), []);
  });

  // Conflict / edge
  it('should resolve the index and keep the number when the ADR of the branch already has a free one', async () => {
    const r = stopped({ 'docs/adr/0004-mine.md': adrText(4, 'mine'), [README]: index(OLD_ROW, row(4, 'mine')) }, [README]);
    const got = printed(await renumber({ repo: r.repo, claims: claims('2.4.1', { mine: 4 }) }));
    assert.deepEqual([got.adr, got.version, got.conflicts], [null, null, []]);
    assert.equal(r.read(README), index(OLD_ROW, row(3, 'other'), row(4, 'mine')));
    assert.equal(r.read('docs/adr/0004-mine.md'), adrText(4, 'mine'));
    assert.deepEqual(r.unmerged(), []);
  });

  // Conflict / edge
  it('should resolve the manifest when the branch has no ADR', async () => {
    const r = stopped({ [MANIFEST]: manifest('3.0.0') }, [MANIFEST]);
    const got = printed(await renumber({ repo: r.repo, claims: claimsOf({ main: { version: '2.5.0' }, prs: { '#7': { version: '3.0.0' } }, local: { version: '3.0.0' } }) }));
    assert.deepEqual([got.adr, got.version, got.conflicts], [null, { from: '3.0.0', to: '4.0.0' }, []]);
    assert.equal(r.read(MANIFEST), manifest('4.0.0', 'More tools'));
    assert.deepEqual(r.unmerged(), []);
  });
});

describe('a merge of main stopped on the version alone', () => {
  // Conflict / edge
  it('should keep the version of the branch when it is free', async () => {
    const r = stopped({ [MANIFEST]: manifest('2.7.0') }, [MANIFEST]);
    const got = printed(await renumber({ repo: r.repo, claims: claimsOf({ main: { version: '2.5.0' }, local: { version: '2.7.0' } }) }));
    assert.deepEqual([got.version, got.files, got.conflicts], [null, [MANIFEST], []]);
    assert.equal(r.read(MANIFEST), manifest('2.7.0', 'More tools'));
  });

  // Conflict / edge
  it('should step above the merged side when the claims do not know its version', async () => {
    const r = stopped({ [MANIFEST]: manifest('2.4.2') }, [MANIFEST]);
    const got = printed(await renumber({ repo: r.repo, claims: claimsOf({ main: { version: '2.4.1' }, local: { version: '2.4.2' }, unread: 'main could not be fetched' }) }));
    assert.deepEqual([got.version, got.unread], [{ from: '2.4.2', to: '2.5.1' }, 'main could not be fetched']);
  });
});

describe('a merge of main stopped on more than the row and the version', () => {
  // Conflict / fail
  it('should leave both files in conflict when one side has no version or there is no common text', async () => {
    const bare = copyRepo(MAIN);
    bare.put(MANIFEST, '{ "name": "web" }');
    bare.g('commit', '-qa', '--amend', '-m', 'other');
    const r = stopped({ [MANIFEST]: manifest('2.4.2') }, [MANIFEST], bare), before = r.read(MANIFEST);
    const got = printed(await renumber({ repo: r.repo, claims: claims('2.4.2', {}) }));
    assert.deepEqual([got.version, got.files, got.conflicts, r.read(MANIFEST) === before], [null, [], [MANIFEST], true]);

    const fresh = copyRepo(MAIN); // both sides added the two files
    fresh.g('checkout', '-q', '--detach', 'fork');
    fresh.g('rm', '-q', README, MANIFEST);
    fresh.g('commit', '-qm', 'none');
    fresh.g('branch', '-f', 'fork');
    fresh.g('checkout', '-q', '-B', 'main');
    fresh.put(README, index(row(3, 'other')));
    fresh.put(MANIFEST, manifest('2.5.0'));
    fresh.commit('other');
    fresh.fetched();
    const s = stopped({ ...ADR, [MANIFEST]: manifest('2.4.2') }, [MANIFEST, README], fresh), texts = [s.read(MANIFEST), s.read(README)];
    const both = printed(await renumber({ repo: s.repo, claims: claims('2.4.2') }));
    assert.deepEqual([both.version, both.conflicts, [s.read(MANIFEST), s.read(README)]], [null, [MANIFEST, README], texts]);
  });

  // Conflict / fail
  it('should leave the file as it is and name it when a file of other work is in conflict', async () => {
    const notes = MAIN.g('show', `fork:${NOTES}`).replace('middle one', 'middle one of mine');
    const r = stopped({ ...ADR, [MANIFEST]: manifest('2.4.2'), [NOTES]: notes }, [MANIFEST, README, NOTES]);
    const before = r.read(NOTES);
    const got = printed(await renumber({ repo: r.repo, claims: claims('2.4.2') }));
    assert.deepEqual([got.ok, got.adr, got.conflicts], [true, { from: 3, to: 4 }, [NOTES]]);
    assert.equal(got.files.includes(NOTES), false);
    assert.deepEqual(r.unmerged(), [NOTES]);
    assert.equal(r.read(NOTES), before);
    assert.equal(stillOpen(r), true);
  });

  // Conflict / fail
  it('should leave the index in conflict and name it when the branch also changed another row', async () => {
    const r = stopped({ ...ADR, [README]: index(row(1, 'first', 'A repaired title'), row(3, 'mine')) }, [README]);
    const got = printed(await renumber({ repo: r.repo, claims: claims('2.4.1') }));
    assert.deepEqual(got.conflicts, [README]);
    assert.deepEqual(r.unmerged(), [README]);
    assert.match(r.read(README), /^<{7} [\s\S]*^={7}$[\s\S]*^>{7} /m);
  });

  // Conflict / fail
  it('should leave the manifest in conflict and name it when the branch also changed the description', async () => {
    const r = stopped({ ...ADR, [MANIFEST]: manifest('2.4.2', 'My tools') }, [MANIFEST, README]);
    const before = r.read(MANIFEST);
    const got = printed(await renumber({ repo: r.repo, claims: claims('2.4.2') }));
    assert.deepEqual(got.conflicts, [MANIFEST]);
    assert.deepEqual(r.unmerged(), [MANIFEST]);
    assert.equal(r.read(MANIFEST), before);
    assert.equal(r.read(README), index(OLD_ROW, row(3, 'other'), row(4, 'mine')));
  });
});

describe('what a stopped merge must not change', () => {
  // Conflict / edge
  it('should leave each line that the merged side or the base has when the merge stopped', async () => {
    const from = copyRepo(MAIN);
    from.put('docs/theirs.md', 'ADR 3 is 0003-other\n');
    from.put('docs/both.md', 'ADR 3 of main\n');
    from.commit('more');
    from.fetched();
    const r = stopped({ ...ADR, 'docs/own.md': 'ADR 3\n', 'docs/both.md': 'ADR 3 of main\n' }, [README], from);
    const got = printed(await renumber({ repo: r.repo, claims: claims('2.4.1') }));
    assert.deepEqual(got.files.filter(f => !f.startsWith('docs/adr/') && f !== MANIFEST), ['docs/own.md']);
    assert.deepEqual([r.read('docs/own.md'), r.read('docs/theirs.md'), r.read('docs/both.md')], ['ADR 4\n', 'ADR 3 is 0003-other\n', 'ADR 3 of main\n']);
  });

  // Conflict / edge
  it('should leave the lines and the ADR of main when the merged branch is not main', async () => {
    const r = copyRepo(MAIN);
    r.g('checkout', '-qb', 'sibling', 'main');
    r.put(README, index(OLD_ROW, row(3, 'other'), row(5, 'sib')));
    r.put('docs/adr/0005-sib.md', adrText(5, 'sib'));
    r.put('docs/sib.md', 'ADR 3 by the sibling\n');
    r.commit('sibling');
    r.g('checkout', '-q', 'main');
    r.put('docs/late.md', 'ADR 3 of main\n');
    r.commit('late');
    r.fetched();
    r.g('checkout', '-qb', 'mine', 'fork');
    for (const [p, t] of Object.entries(ADR)) r.put(p, t);
    r.commit('mine');
    r.g('merge', '-q', '--no-edit', '-X', 'ours', 'main');
    assert.throws(() => r.g('merge', '-q', '--no-edit', 'sibling'), { status: 1 });
    const got = printed(await renumber({ repo: r.repo, claims: claims('2.5.0') }));
    assert.deepEqual(got.adr, { from: 3, to: 4 });
    assert.deepEqual([r.read('docs/late.md'), r.read('docs/sib.md'), r.read('docs/adr/0005-sib.md')], ['ADR 3 of main\n', 'ADR 3 by the sibling\n', adrText(5, 'sib')]);
  });

  // Conflict / fail
  it('should leave a file in conflict byte for byte when a line of the base in it names the number', async () => {
    const from = copyRepo(MAIN);
    from.put(NOTES, 'top of main\n');
    from.commit('notes');
    from.fetched();
    const r = stopped({ ...ADR, [NOTES]: 'top of mine\nADR 3 is planned.\n\nmiddle one\n\nmiddle two\n\nlast\nADR 3 is mine\n' }, [README, NOTES], from), before = r.read(NOTES);
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims: claims('2.4.1') })).conflicts, [NOTES]);
    assert.equal(r.read(NOTES), before);
  });

  // Conflict / fail
  it('should leave the index and the manifest when the user already worked on them', async () => {
    const r = stopped({ ...ADR, [MANIFEST]: manifest('2.4.2') }, [MANIFEST, README]);
    const texts = [manifest('3.0.0', 'By hand'), `${r.read(README)}A new last line.\n`];
    r.put(MANIFEST, texts[0]);
    r.put(README, texts[1]);
    const got = printed(await renumber({ repo: r.repo, claims: claims('2.4.2') }));
    assert.deepEqual([got.version, got.conflicts, r.unmerged()], [null, [MANIFEST, README], [MANIFEST, README]]);
    assert.deepEqual([r.read(MANIFEST), r.read(README)], texts);
  });

  // Conflict / edge
  it('should resolve both files when the git config shows the base in a conflict', async () => {
    const from = copyRepo(MAIN);
    from.g('config', 'merge.conflictStyle', 'diff3');
    const r = stopped({ ...ADR, [MANIFEST]: manifest('2.4.2') }, [MANIFEST, README], from);
    assert.match(r.read(README), /^\|{7} /m);
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims: claims('2.4.2') })).conflicts, []);
  });

  // Conflict / fail
  it('should leave the index in conflict when git cannot write the conflict again', async () => {
    const r = stopped(ADR, [README]), before = r.read(README);
    r.put('.git/info/attributes', 'README.md filter=broken\n');
    r.g('config', 'filter.broken.clean', 'cat');
    r.g('config', 'filter.broken.smudge', 'false');
    r.g('config', 'filter.broken.required', 'true');
    const got = printed(await renumber({ repo: r.repo, claims: claims('2.4.1') }));
    assert.deepEqual([got.conflicts, r.read(README) === before], [[README], true]);
  });

  // Conflict / fail
  it('should say what to do and change nothing when a rebase stopped', async () => {
    const r = copyRepo(MAIN);
    r.g('checkout', '-qb', 'mine', 'fork');
    for (const [p, t] of Object.entries({ ...ADR, [MANIFEST]: manifest('2.4.2') })) r.put(p, t);
    r.commit('mine');
    assert.throws(() => r.g('rebase', '-q', 'main'));
    const before = r.files();
    await assert.rejects(async () => renumber({ repo: r.repo, claims: claims('2.4.2') }), { name: 'Error', message: `${MANIFEST}, ${README}: in conflict with no merge open (a rebase or a cherry-pick?): finish that first, then run renumber` });
    assert.deepEqual([r.files(), r.unmerged()], [before, [MANIFEST, README]]);
  });
});

describe('dod.mjs renumber', () => {
  // gh and glab as executables: they answer `api <path>` from answers.json (page 1; a later page is empty) and fail on any other path
  const FAKE = `#!/usr/bin/env node
const { readFileSync } = require('node:fs');
const path = process.argv.slice(2).find(a => a.replace(/^\\//, '').startsWith('repos/')) ?? '';
const url = new URL(path.replace(/^\\//, ''), 'https://x.test/');
const answer = JSON.parse(readFileSync(require('node:path').join(__dirname, 'answers.json'), 'utf8'))[decodeURIComponent(url.pathname)];
if (answer === undefined) { process.stderr.write('fake: no answer for ' + path); process.exit(1); }
process.stdout.write(Number(url.searchParams.get('page') ?? 1) > 1 ? '[]' : answer);
`;
  /** origin is a GitHub URL that git reads from a local bare repo; pull request 9 holds ADR 4 and version 2.6.0. */
  function online(r) {
    const bin = tempDir('fake-gh-'), bare = join(tempDir('bare-'), 'web.git'), sha = 'a'.repeat(40);
    MAIN.g('clone', '-q', '--bare', MAIN.repo, bare);
    r.g('remote', 'add', 'origin', 'https://github.com/acme/web.git');
    r.g('config', `url.${bare}.insteadOf`, 'https://github.com/acme/web.git');
    r.g('config', 'gc.auto', '0');
    r.g('config', 'maintenance.auto', 'false');
    mkdirSync(bin, { recursive: true });
    writeFileSync(join(bin, 'answers.json'), JSON.stringify({
      '/repos/acme/web/pulls': JSON.stringify([{ number: 9, head: { sha, ref: 'third', repo: { full_name: 'acme/web' } }, base: { repo: { full_name: 'acme/web' } } }]),
      '/repos/acme/web/pulls/9/files': JSON.stringify([{ filename: 'docs/adr/0004-third.md', status: 'added' }, { filename: MANIFEST, status: 'modified' }]),
      '/repos/acme/web/contents/.claude-plugin/plugin.json': manifest('2.6.0'),
    }));
    for (const cli of ['gh', 'glab']) { writeFileSync(join(bin, cli), FAKE); chmodSync(join(bin, cli), 0o755); }
    return bin;
  }
  function cli(r, bin, ...args) {
    const env = { ...GIT_ENV, PATH: `${bin}${delimiter}${process.env.PATH}`, DOD_FREE_NUMBERS_ENABLED: '', CLAUDE_CODE_SESSION_ID: '' };
    return spawnSync(process.execPath, [DOD_MJS, 'renumber', '--repo', r.repo, ...args], { encoding: 'utf8', env });
  }

  // Conflict / happy
  it('should print the new numbers in one JSON line and resolve the merge when main and a pull request hold the old ones', () => {
    const r = stopped({ ...ADR, [MANIFEST]: manifest('2.4.2') }, [MANIFEST, README]);
    const run = cli(r, online(r));
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.stdout.trimEnd().split('\n').length, 1);
    assert.deepEqual(JSON.parse(run.stdout), {
      ok: true, adr: { from: 3, to: 5 }, version: { from: '2.4.2', to: '2.6.1' }, files: [MANIFEST, 'docs/adr/0005-mine.md', README], conflicts: [],
    });
    assert.deepEqual(r.unmerged(), []);
    assert.equal(readFileSync(join(r.repo, README), 'utf8'), index(OLD_ROW, row(3, 'other'), row(5, 'mine')));
    assert.equal(stillOpen(r), true);
  });

  // Conflict / fail
  it('should exit 2 and change nothing when the branch added two ADRs and no slug is given', () => {
    const r = stopped({ ...ADR, 'docs/adr/0004-next.md': adrText(4, 'next') }, [README]);
    const before = r.files();
    const run = cli(r, online(r));
    assert.equal(run.status, 2, run.stdout);
    assert.match(run.stderr, /the branch added 2 ADRs \(mine, next\): name one with --slug/);
    assert.deepEqual(r.files(), before);
    assert.deepEqual(r.unmerged(), [README]);
  });
});
