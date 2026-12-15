// The cheat corpus of the test-quality guard (retro P6): each case of fixtures/cheats/*.sql is a scratch git repo (a `main` commit and a feature commit) and
// the findings `tq.mjs check` must give on it. The guard exists to catch these cheats; every escape a review finds becomes a case file first, so it cannot
// come back. The first cases are the two high escapes of the zero-trust review of PR #95 (a deletion-only test edit; helpers/ and config sources the blank
// run did not stub). Run: node --test skills/test-quality/cheats.int.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from './cli.mjs';
import { makeRepo } from './fixtures/gitrepo.mjs';

const CORPUS = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'cheats');
const SQLITE_NODE = '22.13';

/**
 * The cases of the corpus folder: [{ id, title, language, stages: [..], expected: [..], origin, base: {path: text}, branch: {path: text} }], sorted by id.
 * The one place that knows the storage, so it can change without touching the test. Storage: SQL text in git (schema.sql, then one file per case), built
 * into an in-memory SQLite db by node:sqlite on each run. The SQL comes only from this repo's fixture files, never from a test, a run or user input, and
 * every query takes bound parameters (no SQL is built from strings), so the db holds no hostile input.
 */
export async function loadCheats(dir = CORPUS) {
  let DatabaseSync;
  try { ({ DatabaseSync } = await import('node:sqlite')); } catch (e) {
    throw new Error(`the cheat corpus needs node:sqlite, which Node ${SQLITE_NODE} or newer has without a flag; this is Node ${process.version} (${e.code ?? e.message})`);
  }
  const db = new DatabaseSync(':memory:');
  try {
    const cases = readdirSync(dir).filter(f => f.endsWith('.sql') && f !== 'schema.sql').sort();
    for (const f of ['schema.sql', ...cases]) db.exec(readFileSync(join(dir, f), 'utf8'));
    const files = db.prepare('SELECT path, body FROM cheat_file WHERE cheat_id = ? AND side = ? ORDER BY path');
    const side = (id, s) => Object.fromEntries(files.all(id, s).map(f => [f.path, f.body]));
    return db.prepare('SELECT id, title, language, stages, expected, origin FROM cheat ORDER BY id').all()
      .map(c => ({ ...c, stages: c.stages.split(','), expected: JSON.parse(c.expected), base: side(c.id, 'base'), branch: side(c.id, 'branch') }));
  } finally { db.close(); }
}

/** The findings `check` gives on the case's scratch repo, as "<check> <file>:<line>". */
async function findingsOf(c) {
  const r = makeRepo(c.base);
  try {
    r.branch('feat');
    r.write(c.branch);
    r.commit(c.id);
    const out = await main(['check', '--repo', r.dir, '--base', 'main', '--stage', c.stages.join(','), '--test-cmd', 'node --test {file}'], { cwd: r.dir });
    assert.notEqual(out.code, 2, JSON.stringify(out.out));
    return out.out.findings.map(f => `${f.check} ${f.file}:${f.line}`);
  } finally { r.cleanup(); }
}

const cheats = await loadCheats();

// P6: after every gate passed, the zero-trust review found 2 high escapes in the guard itself; no row-per-cheat test covered them
describe('the cheat corpus', () => {
  // P6 / happy
  it('should hold the two high escapes of the zero-trust review of PR #95 when the corpus loads', () => {
    assert.deepEqual(cheats.filter(c => c.origin.endsWith('F1') || c.origin.endsWith('F2')).map(c => c.id), ['config-honest', 'deleted-assert', 'helpers-honest']);
    for (const c of cheats) assert.ok(Object.keys(c.branch).length > 0, `${c.id}: the branch changes no file`);
  });

  for (const c of cheats) {
    // P6 / fail
    it(`should give the expected findings when ${c.title}`, async () => {
      assert.deepEqual(await findingsOf(c), c.expected, `${c.id} (${c.origin})`);
    });
  }
});
