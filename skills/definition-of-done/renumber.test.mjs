// Tests for renumber.mjs with an injected claims object: the ADR of the branch moves to a free number, the plugin version goes up by the step
// that the branch took, and no byte of other work changes (ADR 0051). Stopped merges are in renumber-conflict.test.mjs.
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MANIFEST, OLD_ROW, README, adrText, baseRepo, claimsOf, cleanUp, copyRepo, index, manifest, printed, row, tempDir } from './fixtures/renumber-kit.mjs';
import { renumber, setVersion } from './renumber.mjs';

after(cleanUp);
const BASE = baseRepo();
const OLD_ADRS = { first: 1, cache: 2 };
const BYTES = '\xff\xfe\x00\x80 image of ADR 3';

/** The branch `mine` with ADR 3 and its mentions, on a base where main has not moved. */
function branch() {
  const r = copyRepo(BASE);
  r.g('checkout', '-qb', 'mine');
  r.put('docs/adr/0003-mine.md', adrText(3, 'mine', { mentions: true }));
  r.put(README, index(OLD_ROW, row(3, 'mine')));
  r.put('docs/notes.md', `${r.read('docs/notes.md')}See [ADR 3](adr/0003-mine.md), not ADR 30.\n`);
  r.put('src/mine/a.ts', '// ADR 3\r\n// ADR 31, docs/adr/0003-mine.md');
  r.put('src/mine/logo.png', BYTES);
  r.commit('mine');
  return r;
}
const BRANCH = branch();
const mine = () => copyRepo(BRANCH);

/** The files of the branch after its ADR moved from 3 to n. */
function movedTo(before, n) {
  const file = `000${n}-mine.md`;
  const { 'docs/adr/0003-mine.md': adr, ...rest } = before;
  return {
    ...rest,
    [`docs/adr/${file}`]: adr.replace('\n# 3. Mine\n', `\n# ${n}. Mine\n`).replace('\nThis is ADR 3.\n', `\nThis is ADR ${n}.\n`),
    [README]: index(OLD_ROW, row(n, 'mine')),
    'docs/notes.md': `ADR 3 is planned.\n\nmiddle one\n\nmiddle two\n\nlast\nSee [ADR ${n}](adr/${file}), not ADR 30.\n`,
    'src/mine/a.ts': `// ADR ${n}\r\n// ADR 31, docs/adr/${file}`,
  };
}
const movedFiles = n => [`docs/adr/000${n}-mine.md`, README, 'docs/notes.md', 'src/mine/a.ts'];
const NOTHING = { ok: true, adr: null, version: null, files: [], conflicts: [] };

describe('another pull request took the ADR number of the branch', () => {
  // Renumber / happy
  it('should move the ADR, its title, its row and the mentions that the branch added when main has the number', async () => {
    const r = mine(), before = r.files();
    assert.match(before['docs/adr/0003-mine.md'], /\n## Interface\n\nADR 3 lives in 0003-mine\.md\.\n[\s\S]*## Definition of done[\s\S]*the page links ADR 3/);
    const claims = claimsOf({ main: { adr: { ...OLD_ADRS, other: 3 }, version: '2.4.1' }, local: { adr: { mine: 3 }, version: '2.4.1' } });
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims })), { ok: true, adr: { from: 3, to: 4 }, version: null, files: movedFiles(4), conflicts: [] });
    assert.deepEqual(r.files(), movedTo(before, 4));
  });

  // Renumber / edge
  it('should leave the text of a code block and of the approved sections alone when a line in a block looks like a heading', async () => {
    const r = mine(), file = 'docs/adr/0003-mine.md';
    r.put(file, r.read(file).replace('\n## Context\n', '\nADR 3 is above each heading.\n\n## Context\n').replace('## Interface\n', '## Interface\n\n```\n## Context\n```\nADR 3 stays.\n\n~~~\n## Context\n~~~\nADR 3 stays too.\n'));
    r.commit('block');
    await renumber({ repo: r.repo, claims: claimsOf({ main: { adr: { ...OLD_ADRS, other: 3 }, version: '2.4.1' }, local: { adr: { mine: 3 }, version: '2.4.1' } }) });
    const text = r.read('docs/adr/0004-mine.md');
    assert.ok(text.includes('ADR 3 stays.\n') && text.includes('ADR 3 stays too.\n') && text.includes('This is ADR 4.\n') && text.includes('ADR 4 is above each heading.\n'), text);
  });

  // Renumber / edge
  it('should move the named ADR and change no mention when the repo has no remote', async () => {
    const r = mine(), notes = r.read('docs/notes.md');
    r.g('update-ref', '-d', 'refs/remotes/origin/main');
    r.put('docs/adr/0003-other.md', adrText(3, 'other'));
    const claims = claimsOf({ local: { adr: { ...OLD_ADRS, mine: 3, other: 3 }, version: '2.4.1' } });
    assert.deepEqual(printed(await renumber({ repo: r.repo, slug: 'mine', claims })), { ok: true, adr: { from: 3, to: 4 }, version: null, files: ['docs/adr/0004-mine.md', README], conflicts: [] });
    assert.equal(r.read('docs/notes.md'), notes);
  });

  // Renumber / edge
  it('should keep the zeros and leave a longer number alone when a mention has four digits', async () => {
    const r = mine();
    r.put('docs/zeros.md', '\xe9 ADR 0003, ADR-3, ADR #3, ADR 0030, ADRs 3 and ADR 003\n');
    r.commit('zeros');
    await renumber({ repo: r.repo, claims: claimsOf({ main: { adr: { ...OLD_ADRS, other: 3 }, version: '2.4.1' }, local: { adr: { mine: 3 }, version: '2.4.1' } }) });
    assert.equal(r.read('docs/zeros.md'), '\xe9 ADR 0004, ADR-4, ADR #4, ADR 0030, ADRs 4 and ADR 004\n');
  });

  // Renumber / happy
  it('should keep each line that main brought when the branch already merged main', async () => {
    const r = mine();
    r.g('checkout', '-q', 'main');
    r.put('docs/adr/0003-other.md', adrText(3, 'other', { mentions: true }));
    r.put('docs/other.md', 'ADR 3 is adr/0003-other.md\n');
    r.put('docs/notes.md', r.read('docs/notes.md').replace('middle one', 'middle one, by ADR 3'));
    r.commit('other');
    r.fetched();
    r.g('checkout', '-q', 'mine');
    r.g('merge', '-q', '--no-commit', 'main');
    r.put(README, index(OLD_ROW, row(3, 'other'), row(3, 'mine')));
    r.commit('merge main');
    const before = r.files();
    const claims = claimsOf({ main: { adr: { ...OLD_ADRS, other: 3 }, version: '2.4.1' }, local: { adr: { mine: 3 }, version: '2.4.1' } });
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims })), { ok: true, adr: { from: 3, to: 4 }, version: null, files: movedFiles(4), conflicts: [] });
    const expected = movedTo(before, 4);
    assert.deepEqual(r.files(), {
      ...expected,
      [README]: index(OLD_ROW, row(3, 'other'), row(4, 'mine')),
      'docs/notes.md': expected['docs/notes.md'].replace('middle one', 'middle one, by ADR 3'),
    });
  });

  // Renumber / edge
  it('should go above the highest held number when open pull requests hold the number and the next ones', async () => {
    const r = mine(), before = r.files();
    const claims = claimsOf({ main: { adr: OLD_ADRS, version: '2.4.1' }, prs: { '#7': { adr: { other: 3 } }, '#8': { adr: { far: 6 } } }, local: { adr: { mine: 3 }, version: '2.4.1' }, unread: 'the files of #9: HTTP 500' });
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims })), { ok: true, adr: { from: 3, to: 7 }, version: null, files: movedFiles(7), conflicts: [], unread: 'the files of #9: HTTP 500' });
    assert.deepEqual(r.files(), movedTo(before, 7));
  });

  // Renumber / edge
  it('should change nothing when it runs a second time', async () => {
    const r = mine();
    const main = { adr: { ...OLD_ADRS, other: 3 }, version: '2.4.1' };
    await renumber({ repo: r.repo, claims: claimsOf({ main, local: { adr: { mine: 3 }, version: '2.4.1' } }) });
    const before = r.files();
    assert.ok(before['docs/adr/0004-mine.md']);
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims: claimsOf({ main, local: { adr: { mine: 4 }, version: '2.4.1' } }) })), NOTHING);
    assert.deepEqual(r.files(), before);
  });

  // Renumber / edge
  it('should keep the number when nobody else holds it', async () => {
    const r = mine(), before = r.files();
    const claims = claimsOf({ main: { adr: OLD_ADRS, version: '2.4.1' }, prs: { '#7': { adr: { far: 4 } } }, local: { adr: { mine: 3 }, version: '2.4.1' } });
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims })), NOTHING);
    assert.deepEqual(r.files(), before);
  });

  // Renumber / edge
  it('should move no ADR when the branch only edited one that main has', async () => {
    const r = copyRepo(BASE);
    r.g('checkout', '-qb', 'edit');
    r.put('docs/adr/0002-cache.md', `${adrText(2, 'cache')}\nMore.\n`);
    r.commit('edit');
    const before = r.files();
    const claims = claimsOf({ main: { adr: OLD_ADRS, version: '2.4.1' }, prs: { '#7': { adr: { other: 2 } } }, local: { version: '2.4.1' } });
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims })), NOTHING);
    assert.deepEqual(r.files(), before);
  });
});

describe('the branch added two ADRs', () => {
  const claims = claimsOf({ main: { adr: { ...OLD_ADRS, other: 3 }, version: '2.4.1' }, local: { adr: { mine: 3, next: 4 }, version: '2.4.1' } });
  function two() {
    const r = mine();
    r.put('docs/adr/0004-next.md', adrText(4, 'next'));
    r.put(README, index(OLD_ROW, row(3, 'mine'), row(4, 'next')));
    r.commit('next');
    return r;
  }

  // Renumber / fail
  it('should name both ADRs and write nothing when no slug is given', async () => {
    const r = two(), before = r.files();
    await assert.rejects(async () => renumber({ repo: r.repo, claims }), { message: 'the branch added 2 ADRs (mine, next): name one with --slug' });
    assert.deepEqual(r.files(), before);
  });

  // Renumber / edge
  it('should throw and write nothing when the slug is of no ADR that the branch added', async () => {
    const r = mine(), before = r.files();
    for (const slug of ['first', 'nope']) await assert.rejects(async () => renumber({ repo: r.repo, slug, claims: claimsOf({ main: { adr: { ...OLD_ADRS, other: 3 } }, local: { adr: { mine: 3 } } }) }), new RegExp(`no ADR with the slug ${slug}`));
    assert.deepEqual(r.files(), before);
  });

  // Renumber / edge
  it('should move only the named ADR above the other one when the slug is given', async () => {
    const r = two(), before = r.files();
    assert.deepEqual(printed(await renumber({ repo: r.repo, slug: 'mine', claims })), { ok: true, adr: { from: 3, to: 5 }, version: null, files: movedFiles(5), conflicts: [] });
    assert.deepEqual(r.files(), { ...movedTo(before, 5), [README]: index(OLD_ROW, row(4, 'next'), row(5, 'mine')) });
  });
});

describe('only the lines of the branch change', () => {
  const taken = claimsOf({ main: { adr: { ...OLD_ADRS, other: 3 }, version: '2.4.1' }, local: { adr: { mine: 3 }, version: '2.4.1' } });
  const run = async r => printed(await renumber({ repo: r.repo, claims: taken }));
  /** Main at a base with these files; then the branch from it, with the ADR and what `change` does. */
  function from(files, change) {
    const r = copyRepo(BASE);
    for (const [p, t] of Object.entries(files)) r.put(p, t);
    if (Object.keys(files).length) r.commit('files');
    r.fetched('HEAD');
    r.g('checkout', '-qb', 'mine');
    r.put('docs/adr/0003-mine.md', adrText(3, 'mine'));
    change(r);
    r.commit('mine');
    return r;
  }

  // Renumber / edge
  it('should change the right line of the next file when the branch turned a file into a link', async () => {
    const r = from({ 'a/one.md': 'one\n', 'b/notes.md': 'ADR 3 is of Ann.\nx\ny\n' }, b => {
      rmSync(join(b.repo, 'a/one.md'));
      symlinkSync('../b/notes.md', join(b.repo, 'a/one.md'));
      b.put('b/notes.md', 'ADR 3 is of Ann.\nx\ny\nSee ADR 3\n');
    });
    assert.deepEqual((await run(r)).files, ['b/notes.md', 'docs/adr/0004-mine.md', README]);
    assert.equal(r.read('b/notes.md'), 'ADR 3 is of Ann.\nx\ny\nSee ADR 4\n');
  });

  // Renumber / fail
  it('should write through no link when the branch added a link to a file or a folder', async () => {
    const out = tempDir('outside-');
    writeFileSync(join(out, 'x.md'), 'ADR 3 outside\n');
    const r = from({ 'docs/plan.md': 'ADR 3 is planned.\n' }, b => {
      symlinkSync('docs/plan.md', join(b.repo, 'PLAN.md'));
      symlinkSync(join(out, 'x.md'), join(b.repo, 'L.md'));
      b.put('part/x.md', 'ADR 3 inside\n');
    });
    rmSync(join(r.repo, 'part'), { recursive: true });
    symlinkSync(out, join(r.repo, 'part'));
    assert.deepEqual((await run(r)).files, ['docs/adr/0004-mine.md', README]);
    assert.deepEqual([readFileSync(join(out, 'x.md'), 'utf8'), r.read('docs/plan.md')], ['ADR 3 outside\n', 'ADR 3 is planned.\n']);
  });

  // Renumber / fail
  it('should move no ADR when the ADR folder is a link', async () => {
    const r = from({}, () => {}), out = join(tempDir('outside-'), 'adr');
    renameSync(join(r.repo, 'docs/adr'), out);
    symlinkSync(out, join(r.repo, 'docs/adr'));
    assert.deepEqual(await run(r), NOTHING);
    assert.equal(readFileSync(join(out, '0003-mine.md'), 'latin1'), adrText(3, 'mine'));
  });

  // Renumber / edge
  it('should leave the lines around the own one when the git config joins hunks or shows submodules', async () => {
    const r = from({ 'n.md': 'a1\nADR 3 of Ann\nb1\n' }, b => b.put('n.md', 'a2, ADR 3\nADR 3 of Ann\nb2\n'));
    for (const [k, v] of [['diff.interHunkContext', '3'], ['diff.submodule', 'log'], ['diff.noprefix', 'true'], ['color.ui', 'always']]) r.g('config', k, v);
    await run(r);
    assert.equal(r.read('n.md'), 'a2, ADR 4\nADR 3 of Ann\nb2\n');
  });

  // Renumber / edge
  it('should finish when an added line holds a carriage return and a diff header', async () => {
    const r = from({}, b => { b.put('a.md', 'ADR 3\rdiff --git a b\r@@ -1 +1 @@\n'); b.put('b.md', 'x\rdiff --git a b\nADR 3\n'); });
    assert.deepEqual((await run(r)).adr, { from: 3, to: 4 });
    assert.deepEqual([r.read('a.md'), r.read('b.md')], ['ADR 4\rdiff --git a b\r@@ -1 +1 @@\n', 'x\rdiff --git a b\nADR 4\n']);
  });

  // Renumber / edge
  it('should change only the new line when the branch also renamed the file', async () => {
    const text = `ADR 3 is of Ann.\n${'same\n'.repeat(20)}`;
    const r = from({ 'old.md': text }, b => { b.g('mv', 'old.md', 'new [a].md'); b.put('new [a].md', `${text}See ADR 3\n`); });
    await run(r);
    assert.equal(r.read('new [a].md'), `${text}See ADR 4\n`);
  });

  // Renumber / edge
  it('should leave the last line of another person when it had no line end and the branch added one below', async () => {
    const r = from({ 'n.md': 'x\nADR 3 by Ann' }, b => b.put('n.md', 'ADR 3, first\nx\nADR 3 by Ann\nADR 3 is mine\n'));
    await run(r);
    assert.equal(r.read('n.md'), 'ADR 4, first\nx\nADR 3 by Ann\nADR 4 is mine\n');
  });

  // Renumber / edge
  it('should change the mention when a normal file took the place of a submodule', async () => {
    const r = copyRepo(BASE);
    r.g('update-index', '--add', '--cacheinfo', `160000,${'a'.repeat(40)},mod`);
    r.g('commit', '-qm', 'submodule');
    r.fetched('HEAD');
    r.g('checkout', '-qb', 'mine');
    r.put('docs/adr/0003-mine.md', adrText(3, 'mine'));
    r.put('mod', 'ADR 3\n');
    r.commit('mine');
    await run(r);
    assert.equal(r.read('mod'), 'ADR 4\n');
  });

  // Renumber / edge
  it('should leave a mention when its line links another ADR with the same number', async () => {
    const r = from({}, b => b.put('n.md', '[ADR 3](docs/adr/0003-other.md)\n[ADR 3](docs/adr/0003-mine.md) and 10003-x.md\n'));
    await run(r);
    assert.equal(r.read('n.md'), '[ADR 3](docs/adr/0003-other.md)\n[ADR 4](docs/adr/0004-mine.md) and 10003-x.md\n');
  });

  // Renumber / edge
  it('should follow the file name when it has letters outside ASCII', async () => {
    const r = copyRepo(BASE);
    r.g('checkout', '-qb', 'mine');
    mkdirSync(join(r.repo, 'docs/adr'), { recursive: true });
    writeFileSync(join(r.repo, 'docs/adr/0003-café.md'), adrText(3, 'cafe'));
    writeFileSync(join(r.repo, 'n.md'), 'docs/adr/0003-café.md\n');
    r.commit('mine');
    await run(r);
    assert.equal(readFileSync(join(r.repo, 'n.md'), 'utf8'), 'docs/adr/0004-café.md\n');
  });

  // Renumber / edge
  it('should keep the saved questions, answers and quotes of the ADR when they name the number', async () => {
    const r = from({}, () => {}), file = 'docs/adr/0003-mine.md';
    const text = r.read(file).replace('(no ticket or spec quotes)', 'T1: a button for ADR 3\nS1: ADR 3 says so (a.md:1)').replace('### A1: Which pages?', '### A1: Which pages of ADR 3?').replace('- pro: consistent', '- pro: ADR 3 is consistent')
      .replace('Trade-offs we accepted:', 'ADR 3 costs this:').replace('- A1: two pages to test', '- A1: two pages of ADR 3 to test').replace('## Interface\n', '### Later\n\nADR 3 again.\n\n## Interface\n');
    r.put(file, text);
    r.commit('text');
    await run(r);
    assert.equal(r.read('docs/adr/0004-mine.md'), text.replace('# 3. Mine', '# 4. Mine').replace('ADR 3 costs this:', 'ADR 4 costs this:').replace('ADR 3 again.', 'ADR 4 again.'));
  });
});

describe('another pull request took the plugin version of the branch', () => {
  const RAISE = copyRepo(BASE);
  RAISE.g('checkout', '-qb', 'raise');
  /** A branch without an ADR; text: its manifest (null: it leaves the manifest alone), from: the manifest of main at the fork. */
  function raised({ text, file = 'skills/x/SKILL.md', from }) {
    const r = copyRepo(RAISE);
    if (from) { r.put(MANIFEST, from); r.g('commit', '-qam', 'from'); r.fetched('HEAD'); }
    if (text) r.put(MANIFEST, text);
    r.put(file, 'changed\n');
    r.g('commit', '-qam', 'raise');
    return r;
  }
  const held = (main, local, pr) => claimsOf({ main: { adr: OLD_ADRS, version: main }, prs: pr ? { '#7': { version: pr } } : {}, local: { version: local } });
  const raisedTo = (from, to) => ({ ok: true, adr: null, version: { from, to }, files: [MANIFEST], conflicts: [] });

  // Raise / happy
  it('should take the same kind of step above main when main has the version of the branch', async () => {
    for (const [took, to] of [['2.4.2', '2.4.3'], ['2.5.0', '2.6.0'], ['3.0.0', '4.0.0']]) {
      const r = raised({ text: manifest(took) }), before = r.files();
      assert.deepEqual(printed(await renumber({ repo: r.repo, claims: held(took, took) })), raisedTo(took, to));
      assert.deepEqual(r.files(), { ...before, [MANIFEST]: manifest(to) });
    }
  });

  // Raise / edge
  it('should give no text when only a part inside the manifest has a version', () => {
    assert.equal(setVersion('{"parts":[{"version":"1.0.0"}]}', '1.0.1'), null);
    assert.equal(setVersion('{"parts":[{"version":"1.0.0"}],"version":"1.0.0"}', '1.0.1'), '{"parts":[{"version":"1.0.0"}],"version":"1.0.1"}');
  });

  // Raise / edge
  it('should keep the kind of step when the branch has not committed its version', async () => {
    const r = copyRepo(RAISE);
    r.put(MANIFEST, manifest('2.5.0'));
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims: held('2.6.1', '2.5.0') })), raisedTo('2.5.0', '2.7.0'));
  });

  // Raise / edge
  it('should keep the kind of step of the branch when a finished merge took the version of main', async () => {
    const r = raised({ text: manifest('2.4.2') });
    r.g('checkout', '-q', '-B', 'main', 'origin/main');
    r.put(MANIFEST, manifest('2.5.0'));
    r.g('commit', '-qam', 'other');
    r.fetched();
    r.g('checkout', '-q', 'raise');
    r.g('merge', '-q', '-X', 'theirs', '--no-edit', 'main');
    assert.equal(r.read(MANIFEST), manifest('2.5.0'));
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims: held('2.5.0', '2.5.0') })), raisedTo('2.5.0', '2.5.1'));
  });

  // Raise / happy
  it('should step above the highest held version when an open pull request has a higher one', async () => {
    const r = raised({ text: manifest('2.5.0') });
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims: held('2.4.1', '2.5.0', '2.10.3') })), raisedTo('2.5.0', '2.11.0'));
    assert.equal(r.read(MANIFEST), manifest('2.11.0'));
  });

  // Raise / fail
  it('should keep the version when it is above each held one as numbers', async () => {
    const r = raised({ text: manifest('2.10.0') }), before = r.files();
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims: held('2.4.1', '2.10.0', '2.9.9') })), NOTHING);
    assert.deepEqual(r.files(), before);
  });

  // Raise / edge
  it('should take a patch step above main when the branch changed a shipped file and raised no version', async () => {
    for (const [main, to] of [['2.4.1', '2.4.2'], ['2.5.0', '2.5.1']]) {
      const r = raised({ text: null });
      assert.deepEqual(printed(await renumber({ repo: r.repo, claims: held(main, '2.4.1') })), raisedTo('2.4.1', to));
      assert.equal(r.read(MANIFEST), manifest(to));
    }
  });

  // Raise / edge
  it('should leave the version alone when the branch changed no shipped file and raised no version', async () => {
    const r = raised({ text: null, file: 'skills/x/a.test.mjs' }), before = r.files();
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims: held('2.4.1', '2.4.1') })), NOTHING);
    assert.deepEqual(r.files(), before);
  });

  // Raise / edge
  it('should change only the version of the plugin when a part before it has the same one', async () => {
    const text = v => `{"parts":[{"version":"2.4.2"}],"version":"${v}"}\n`;
    const r = raised({ from: text('2.4.1'), text: text('2.4.2') });
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims: held('2.4.2', '2.4.2') })), raisedTo('2.4.2', '2.4.3'));
    assert.equal(r.read(MANIFEST), text('2.4.3'));
  });

  // Raise / edge
  it('should still move the ADR when the repo has no plugin manifest', async () => {
    const r = mine();
    r.g('checkout', '-q', 'main');
    r.g('rm', '-q', MANIFEST);
    r.commit('no plugin');
    r.fetched();
    r.g('checkout', '-q', 'mine');
    r.g('merge', '-q', '--no-edit', 'main');
    const before = r.files();
    assert.equal(before[MANIFEST], undefined);
    const claims = claimsOf({ main: { adr: OLD_ADRS }, prs: { '#7': { adr: { other: 3 } } }, local: { adr: { mine: 3 } } });
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims })), { ok: true, adr: { from: 3, to: 4 }, version: null, files: movedFiles(4), conflicts: [] });
    assert.deepEqual(r.files(), movedTo(before, 4));
  });

  // Raise / edge
  it('should keep the new mention in the manifest when the same run raises the version', async () => {
    const r = mine();
    r.put(MANIFEST, manifest('2.5.0', 'See ADR 3'));
    r.commit('raise');
    await renumber({ repo: r.repo, claims: claimsOf({ main: { adr: { ...OLD_ADRS, other: 3 }, version: '2.5.0' }, local: { adr: { mine: 3 }, version: '2.5.0' } }) });
    assert.equal(r.read(MANIFEST), manifest('2.6.0', 'See ADR 4'));
  });

  // Raise / happy
  it('should move the ADR and raise the version in one run when both are taken', async () => {
    const r = mine();
    r.put(MANIFEST, manifest('2.5.0'));
    r.commit('raise');
    const before = r.files();
    const claims = claimsOf({ main: { adr: OLD_ADRS, version: '2.4.1' }, prs: { '#7': { adr: { other: 3 }, version: '2.5.0' } }, local: { adr: { mine: 3 }, version: '2.5.0' } });
    assert.deepEqual(printed(await renumber({ repo: r.repo, claims })), { ok: true, adr: { from: 3, to: 4 }, version: { from: '2.5.0', to: '2.6.0' }, files: [MANIFEST, ...movedFiles(4)], conflicts: [] });
    assert.deepEqual(r.files(), { ...movedTo(before, 4), [MANIFEST]: manifest('2.6.0') });
  });
});
