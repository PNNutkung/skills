// Tests for copies.mjs: byte copies of a skill module kept in another skill stay the same (ADR 0024 A2).
// Run: node --test rules/checks/copies.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COPIES, checkCopies } from './copies.mjs';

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
  it('should list the tag modules of paired-agent-tdd with their verify copies when the check starts', () => {
    assert.deepEqual(COPIES, [
      ['skills/paired-agent-tdd/tags.mjs', 'skills/verify/tags.mjs'],
      ['skills/paired-agent-tdd/testlines.mjs', 'skills/verify/testlines.mjs'],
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
  it('should exit 0 when the CLI finds the copies the same', () => {
    const r = spawnSync(process.execPath, [CHECK, '--root', fixture()], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
  });
});
