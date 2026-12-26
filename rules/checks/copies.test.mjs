// Tests for copies.mjs: byte copies of a skill module kept in another skill stay the same (ADR 0024 A2).
// Run: node --test rules/checks/copies.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COPIES, checkCopies, main } from './copies.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const CHECK = join(HERE, 'copies.mjs');
const TEMP = [];
after(() => { for (const d of TEMP) rmSync(d, { recursive: true, force: true }); });

/** A fixture root with every COPIES pair written; change maps a path to other text (null: no file). */
function fixture(change = {}) {
  const root = mkdtempSync(join(tmpdir(), 'copies-'));
  TEMP.push(root);
  const files = Object.fromEntries(COPIES.flatMap(([s, c]) => [[s, `same ${s}\n`], [c, `same ${s}\n`]]));
  for (const [f, t] of Object.entries({ ...files, ...change })) {
    if (t === null) continue;
    mkdirSync(dirname(join(root, f)), { recursive: true });
    writeFileSync(join(root, f), t);
  }
  return root;
}

describe('verify keeps byte copies of the paired-agent-tdd tag modules', () => {
  // Copy / happy
  // allow: Pin Copy
  it('should list the tag modules of paired-agent-tdd with their verify copies when the check starts', () => {
    assert.deepEqual(COPIES, [
      ['skills/paired-agent-tdd/tags.mjs', 'skills/verify/tags.mjs'],
      ['skills/paired-agent-tdd/testlines.mjs', 'skills/verify/testlines.mjs'],
      ['skills/review-page/words.mjs', 'skills/ticket-writer/words.mjs'],
    ]);
  });

  // Copy / happy
  it('should find no diff when this repo is checked', () => {
    assert.deepEqual(checkCopies(ROOT), { ok: true, diffs: [] });
  });

  // Copy / fail
  it('should name the pair when a copy differs from its source', () => {
    const [source, copy] = COPIES[0];
    assert.deepEqual(checkCopies(fixture({ [copy]: 'drifted\n' })), { ok: false, diffs: [{ source, copy }] });
  });

  // Copy / edge
  it('should name the pair when the copy or the source is missing', () => {
    const [source, copy] = COPIES[1];
    assert.deepEqual(checkCopies(fixture({ [copy]: null })).diffs, [{ source, copy }]);
    assert.deepEqual(checkCopies(fixture({ [source]: null })).diffs, [{ source, copy }]);
  });

  // Copy / fail
  it('should exit 1 and print the cp fix when the CLI finds a diff', () => {
    const [source, copy] = COPIES[0];
    const r = spawnSync(process.execPath, [CHECK, '--root', fixture({ [copy]: 'x' })], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stdout + r.stderr, new RegExp(`${copy} differs from ${source}: cp ${source} ${copy}`));
  });

  // Copy / happy
  it('should check this repo and print ok JSON when the CLI gets no argument', () => {
    const r = spawnSync(process.execPath, [CHECK], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout), { ok: true, diffs: [] });
  });

  // Copy / edge
  it('should print nothing and set no exit code when another module imports the check', () => {
    const dir = mkdtempSync(join(tmpdir(), 'copies-import-'));
    TEMP.push(dir);
    writeFileSync(join(dir, 'user.mjs'), `await import(${JSON.stringify(pathToFileURL(CHECK).href)});\n`);
    const r = spawnSync(process.execPath, [join(dir, 'user.mjs'), '--root', fixture({ [COPIES[0][1]]: 'x' })], { encoding: 'utf8' });
    assert.equal(r.status, 0);
    assert.equal(r.stdout + r.stderr, '');
    // an inline script whose first argument is no real path: the started-as-script test must say no, not throw
    const e = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(pathToFileURL(CHECK).href)})`, 'no-such-file'], { encoding: 'utf8' });
    assert.equal(e.status, 0, e.stderr);
    assert.equal(e.stdout + e.stderr, '');
  });

  // Copy / fail
  it('should return exit 2 with the usage when an argument is unknown or --root has no value', () => {
    for (const argv of [['--nope'], ['--root']]) {
      const r = main(argv);
      assert.equal(r.code, 2, argv.join(' '));
      assert.equal(r.out.ok, false);
      assert.match(r.out.error, /usage: copies\.mjs \[--root <repo>\]/);
    }
  });

  // Copy / fail
  it('should return exit 1 with the cp fix when main checks a root whose copy differs', () => {
    const [source, copy] = COPIES[0];
    const r = main(['--root', fixture({ [copy]: 'x' })]);
    assert.equal(r.code, 1);
    assert.deepEqual(r.errors, [`${copy} differs from ${source}: cp ${source} ${copy}`]);
    assert.equal(main([]).code, 0);
  });

  // Copy / happy
  it('should exit 0 when the CLI finds the copies the same', () => {
    const r = spawnSync(process.execPath, [CHECK, '--root', fixture()], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
  });
});
