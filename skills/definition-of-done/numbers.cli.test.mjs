// E2E for ADR 0051: `dod.mjs numbers` and `dod.mjs adr` through the real CLI and real git, with a fake gh or glab as the only one on PATH.
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { adrTarget } from './adrio.mjs';
import { GITLAB, README, adrFile, cleanup, fakeBin, manifest, newRepo, openSession, runDod, tempPath } from './fixtures/numbers-kit.mjs';

after(cleanup);

const FLAG = 'DOD_FREE_NUMBERS_ENABLED';
const INDEX = 'docs/adr/README.md';
const OTHER = { number: 177, files: ['docs/adr/0050-other.md'], version: '2.45.1' };
const MAIN = [{ n: 3, by: 'main' }, { n: 7, by: 'main' }];
const FOLDER = MAIN.map(a => ({ ...a, by: 'local' }));
const row = n => `| [${n}](${String(n).padStart(4, '0')}-report-export.md) | Report export | Accepted | \`src/**\` |\n`;
const withRow = n => README.replace('<!-- /adr-index -->', () => `${row(n)}<!-- /adr-index -->`);
const fileOf = n => `docs/adr/${String(n).padStart(4, '0')}-report-export.md`;
const adrNames = w => readdirSync(join(w.repo, 'docs/adr')).sort();
const START = ['0003-old.md', '0007-base.md', 'README.md'];

/** A repo whose folder has raised the version to 2.45.3. */
function branch(opts) {
  const w = newRepo(opts);
  w.put('.claude-plugin/plugin.json', manifest('2.45.3'));
  return w;
}
/** The ADR of the session is written under number n, in the name, the title and one new index row; `extra` names other ADR files that were there. */
function assertWritten(w, r, n, extra = []) {
  assert.equal(r.code, 0, r.out + r.err);
  assert.deepEqual([r.json.ok, r.json.number, r.json.adr, r.json.index, r.json.rewritten], [true, n, join(w.repo, fileOf(n)), join(w.repo, INDEX), false]);
  assert.deepEqual(adrNames(w), [...START, ...extra, fileOf(n).slice('docs/adr/'.length)].sort());
  assert.deepEqual(w.read(fileOf(n)).match(/^# .*$/m)[0], `# ${n}. Report export`);
  assert.equal(w.read(INDEX), withRow(n));
}

describe('dod.mjs numbers', () => {
  // Next / happy
  it('should print the free numbers and who holds what when a pull request holds the next ones', () => {
    const w = branch(), bin = fakeBin({ gh: { requests: [{ ...OTHER, version: '2.46.0' }] } });
    w.put('docs/adr/0009-mine.md', adrFile(9, 'Mine'));
    const before = w.git('status', '--porcelain', '-uall');
    const r = runDod(w, bin, ['numbers']);
    assert.equal(r.code, 0, r.err);
    assert.deepEqual(r.json, {
      ok: true, adr: 51, version: { patch: '2.46.1', minor: '2.47.0', major: '3.0.0' },
      held: { adr: [...MAIN, { n: 50, by: '#177' }, { n: 9, by: 'local' }], version: [{ version: '2.45.0', by: 'main' }, { version: '2.46.0', by: '#177' }, { version: '2.45.3', by: 'local' }] },
    });
    assert.equal(r.out, `${JSON.stringify(r.json)}\n`, 'one JSON line');
    assert.equal(w.git('status', '--porcelain', '-uall'), before, 'it writes nothing');
  });

  // Next / fail
  it('should exit 2 when the folder is not in a git repo', () => {
    const dir = tempPath('plain');
    mkdirSync(dir);
    const r = runDod({ dir, repo: dir }, fakeBin(), ['numbers', '--repo', dir]);
    assert.deepEqual([r.code, r.out], [2, '']);
    assert.match(r.err, /git repo/);
  });

  // Next / edge
  it('should print 1 and no version when the repo of --repo has no ADR, manifest or remote', () => {
    const w = newRepo({ url: null, adrs: false, version: null });
    const r = runDod(w, fakeBin(), ['numbers', '--repo', join(w.repo, 'src')], { cwd: w.dir });
    assert.equal(r.code, 0, r.err);
    assert.deepEqual(r.json, { ok: true, adr: 1, version: null, held: { adr: [], version: [] } });
  });

  // Version / happy
  it('should give the version after it when a pull request holds the next one', () => {
    const r = runDod(newRepo(), fakeBin({ gh: { requests: [OTHER] } }), ['numbers']);
    assert.deepEqual(r.json?.version, { patch: '2.45.2', minor: '2.46.0', major: '3.0.0' }, r.err);
  });

  // Version / fail
  it('should leave out a pull request when its version is not x.y.z', () => {
    const r = runDod(branch(), fakeBin({ gh: { requests: [{ ...OTHER, version: 'next' }] } }), ['numbers']);
    assert.deepEqual([r.code, r.json?.adr, r.json?.version], [0, 51, { patch: '2.45.4', minor: '2.46.0', major: '3.0.0' }], r.err);
  });

  // Gitlab / happy
  it('should print the merge requests as holders when the remote is GitLab', () => {
    const bin = fakeBin({ gh: { listError: 'gh must not be asked' }, glab: { requests: [{ ...OTHER, number: 12 }] } });
    const r = runDod(branch({ url: GITLAB }), bin, ['numbers']);
    assert.equal(r.code, 0, r.err);
    assert.deepEqual(r.json, {
      ok: true, adr: 51, version: { patch: '2.45.4', minor: '2.46.0', major: '3.0.0' },
      held: { adr: [...MAIN, { n: 50, by: '!12' }], version: [{ version: '2.45.0', by: 'main' }, { version: '2.45.1', by: '!12' }, { version: '2.45.3', by: 'local' }] },
    });
    assert.deepEqual([...new Set(bin.calls().map(c => c[0]))], ['glab']);
  });
});

describe('dod.mjs numbers when the pull requests cannot be read', () => {
  const REST = { ok: true, adr: 8, version: { patch: '2.45.4', minor: '2.46.0', major: '3.0.0' }, held: { adr: MAIN, version: [{ version: '2.45.0', by: 'main' }, { version: '2.45.3', by: 'local' }] } };
  function numbersOf(bin) {
    const r = runDod(branch(), bin, ['numbers']);
    assert.equal(r.code, 0, r.err);
    const { unread, ...rest } = r.json;
    return { unread, rest };
  }

  // Offline / happy
  it('should exit 0 with the numbers of the default branch and say so when there is no gh', () => {
    const { unread, rest } = numbersOf(fakeBin());
    assert.deepEqual(rest, REST);
    assert.match(unread, /^the open pull requests could not be read \(.*gh ENOENT\)$/);
  });

  // Offline / fail
  it('should exit 0 with the numbers of the default branch and say so when gh fails or prints no JSON', () => {
    for (const [state, why] of [[{ listError: 'please run: gh auth login' }, /pull requests could not be read \(please run: gh auth login\)$/], [{ text: '<html>' }, /pull requests could not be read \(.*JSON.*\)$/]]) {
      const { unread, rest } = numbersOf(fakeBin({ gh: state }));
      assert.deepEqual(rest, REST);
      assert.match(unread, why);
    }
  });
});

describe('dod.mjs adr', () => {
  // Adr / happy
  it('should write the free number in the name, the title and the index when a pull request holds the next one', () => {
    const w = newRepo(), bin = fakeBin({ gh: { requests: [{ ...OTHER, files: ['docs/adr/0008-other.md'] }] } });
    const r = openSession(w, bin)();
    assertWritten(w, r, 9);
    assert.equal('unread' in r.json, false);
  });

  // Adr / fail
  it('should take the number after the default branch and say so when gh fails', () => {
    const w = newRepo();
    const r = openSession(w, fakeBin({ gh: { listError: 'HTTP 502' } }))();
    assertWritten(w, r, 8);
    assert.match(r.json.unread, /pull requests/);
  });

  // Adr / edge
  it('should keep the number of the ADR when the same slug is written again', () => {
    const w = newRepo(), requests = [{ ...OTHER, files: ['docs/adr/0008-other.md'] }], bin = fakeBin({ gh: { requests } });
    const adr = openSession(w, bin);
    assertWritten(w, adr([], { env: { [FLAG]: 'false' } }), 8);
    const again = adr();
    assert.equal(again.code, 0, again.out + again.err);
    assert.deepEqual([again.json.number, again.json.adr, again.json.rewritten], [8, join(w.repo, fileOf(8)), true]);
    assert.deepEqual([adrNames(w), w.read(INDEX)], [['0003-old.md', '0007-base.md', '0008-report-export.md', 'README.md'], withRow(8)]);
  });

  // Row / happy
  it('should keep the stale and the missing row of other ADRs when it writes and rewrites its own', () => {
    const w = newRepo({ url: null }), adr = openSession(w, fakeBin());
    assertWritten(w, adr(), 8);
    w.put(INDEX, withRow(8).replace('Report export | Accepted', 'Report export | Proposed'));
    assert.equal(adr().code, 0);
    assert.equal(w.read(INDEX), withRow(8));
  });
});

describe('dod.mjs adr --number', () => {
  // Given / happy
  it('should write the given number in the name, the title and the index when it is free', () => {
    const w = newRepo();
    assertWritten(w, openSession(w, fakeBin({ gh: { requests: [OTHER] } }))(['--number', '60']), 60);
  });

  // Given / fail
  it('should name the holder and write nothing when the number is taken', () => {
    const w = newRepo();
    w.put('docs/adr/0009-mine.md', adrFile(9, 'Mine'));
    const adr = openSession(w, fakeBin({ gh: { requests: [OTHER] } }));
    for (const [n, holder] of [['50', '#177 (docs/adr/0050-other.md)'], ['7', 'main (docs/adr/0007-base.md)'], ['9', 'local (docs/adr/0009-mine.md)']]) {
      const r = adr(['--number', n]);
      assert.equal(r.code, 1, r.out + r.err);
      assert.deepEqual(r.json, { ok: false, errors: [`ADR number ${n} is taken by ${holder}: take 51, or leave --number out`] });
    }
    assert.deepEqual([adrNames(w), w.read(INDEX)], [['0003-old.md', '0007-base.md', '0009-mine.md', 'README.md'], README]);
  });

  // Given / fail
  it('should exit 2 and write nothing when the number is not a whole number above 0', () => {
    const w = newRepo({ url: null }), adr = openSession(w, fakeBin());
    for (const bad of ['0', 'abc', '1.5']) {
      const r = adr(['--number', bad]);
      assert.deepEqual([r.code, adrNames(w), w.read(INDEX)], [2, START, README], bad);
      assert.doesNotMatch(r.err, /unknown option/i, 'the option itself is known');
    }
  });

  // Given / edge
  it('should take its own number and refuse another one when the slug has an ADR', () => {
    const w = newRepo(), adr = openSession(w, fakeBin({ gh: { requests: [] } }));
    assertWritten(w, adr(), 8);
    const again = adr(['--number', '8']);
    assert.deepEqual([again.code, again.json.number, again.json.rewritten], [0, 8, true]);
    assert.equal(adr(['--number', '0008']).json.number, 8);
    const r = adr(['--number', '12']);
    assert.equal(r.code, 1);
    assert.deepEqual(r.json, { ok: false, errors: ['the ADR of report-export has the number 8 already (docs/adr/0008-report-export.md): leave --number out'] });
    assert.equal(w.has('docs/adr/0012-report-export.md'), false);
  });

  // Given / edge
  it('should accept a number in a gap when nobody holds it', () => {
    const w = newRepo();
    const r = openSession(w, fakeBin({ gh: { requests: [OTHER] } }))(['--number', '5']);
    assertWritten(w, r, 5);
  });

  // Given / edge
  it('should name the file of a new slug by the number when adrTarget gets one', () => {
    const w = newRepo({ url: null });
    assert.deepEqual(adrTarget(w.repo, 'fresh', { number: 12 }), { n: 12, file: 'docs/adr/0012-fresh.md', existing: false });
    assert.deepEqual(adrTarget(w.repo, 'fresh'), { n: 8, file: 'docs/adr/0008-fresh.md', existing: false });
  });
});

describe('DOD_FREE_NUMBERS_ENABLED', () => {
  // Flag / happy
  it('should look only at the folder and start no network call when it is false', () => {
    const w = newRepo(), bin = fakeBin({ gh: { requests: [OTHER] } });
    w.pushToMain({ 'docs/adr/0020-new.md': adrFile(20, 'New') });
    const seen = w.seenMain();
    for (const off of ['false', 'FALSE']) {
      const r = runDod(w, bin, ['numbers'], { env: { [FLAG]: off } });
      assert.equal(r.code, 0, r.err);
      assert.deepEqual(r.json, { ok: true, adr: 8, version: { patch: '2.45.1', minor: '2.46.0', major: '3.0.0' }, held: { adr: FOLDER, version: [{ version: '2.45.0', by: 'local' }] } });
    }
    assert.deepEqual([bin.calls(), w.seenMain()], [[], seen]);
  });

  // Flag / happy
  it('should let adr take a number of a pull request when it is false', () => {
    const w = newRepo(), bin = fakeBin({ gh: { requests: [OTHER] } });
    const r = openSession(w, bin)(['--number', '50'], { env: { [FLAG]: 'false' } });
    assertWritten(w, r, 50);
    assert.deepEqual(['unread' in r.json, bin.calls()], [false, []]);
  });

  // Flag / fail
  it('should stop numbers and adr with the fix when the value is not true or false', () => {
    const w = newRepo(), bin = fakeBin({ gh: { requests: [OTHER] } }), adr = openSession(w, bin), env = { [FLAG]: 'yes' };
    for (const r of [runDod(w, bin, ['numbers'], { env }), adr([], { env })]) {
      assert.deepEqual([r.code, r.out], [2, '']);
      assert.match(r.err, /DOD_FREE_NUMBERS_ENABLED=yes is not valid: use true or false/);
    }
    assert.deepEqual([bin.calls(), adrNames(w), w.read(INDEX)], [[], START, README]);
  });

  // Flag / edge
  it('should ask the pull requests when it is true or empty', () => {
    const w = newRepo(), bin = fakeBin({ gh: { requests: [OTHER] } });
    assert.deepEqual(['true', ''].map(on => runDod(w, bin, ['numbers'], { env: { [FLAG]: on } }).json?.adr), [51, 51]);
  });
});
