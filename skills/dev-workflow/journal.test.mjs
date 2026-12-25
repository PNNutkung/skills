// ADR 0042: journal.mjs keeps the results of a mutation gate while it runs (Save, Trust, Cut) and lets one gate at a time run in a run folder (Lock).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, linkSync, mkdirSync, readFileSync, readdirSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { bornOf, lockOf, lockRun, newKey, openJournal, readJournal } from './journal.mjs';
import { LOCK, META, PARTIAL, deadLock, killed, lineSpans, lockText, lockers, runFolder, survived } from './fixtures/journal.mjs';

const KEY = newKey();
const { total, ...HEAD } = META;
/** a run folder whose journal holds one start and these mutants. -> { run, file, journal } */
function saved(t, mutants, meta = META) {
  const run = runFolder(t), journal = openJournal(run, KEY);
  journal.start(meta);
  for (const m of mutants) journal.add(m);
  return { run, file: join(run, PARTIAL), journal };
}
const ids = list => list.map(m => m.id);

// ---------------------------------------------------------------- Save
// Save / happy
test('should give back each result as it was added when the journal is read with its key', t => {
  const { run } = saved(t, [killed(1), survived(2), killed(3)]);
  const got = readJournal(run, KEY);
  assert.deepEqual(got.results, [{ ...HEAD, mutants: [killed(1), survived(2), killed(3)] }]);
  assert.deepEqual([got.done, got.total, ids(got.survivors)], [3, total, ids([survived(2)])]);
});

// Save / happy
test('should have a result on disk when add returns', t => {
  const { run, journal } = saved(t, []);
  assert.deepEqual([readJournal(run, KEY).done, readJournal(run, KEY).total], [0, total]);
  journal.add(killed(1));
  assert.equal(readJournal(run, KEY).done, 1);
  journal.add(survived(2));
  assert.equal(readJournal(run, KEY).done, 2);
});

// Save / edge
test('should keep the last line of a mutant when it was added twice', t => {
  const found = { ...survived(2), result: 'killed', by: 'test/b.test.mjs' };
  const { run } = saved(t, [survived(2), killed(1), found]);
  const got = readJournal(run, KEY);
  assert.deepEqual([...got.results[0].mutants].sort((a, b) => a.line - b.line), [killed(1), found]);
  assert.deepEqual([got.done, got.survivors], [2, []]);
});

// Save / edge
test('should give one result for each start and count only the last when a gate was started again', t => {
  const { run } = saved(t, [killed(1), survived(2)]);
  const second = { ...META, total: 9, testKeys: { 'test/a.test.mjs': 'k2' } }, journal = openJournal(run, KEY);
  journal.start(second);
  journal.add(survived(3));
  const got = readJournal(run, KEY);
  assert.deepEqual(got.results, [{ ...HEAD, mutants: [killed(1), survived(2)] }, { ...HEAD, testKeys: second.testKeys, mutants: [survived(3)] }]);
  assert.deepEqual([got.done, got.total, ids(got.survivors)], [1, 9, ids([survived(3)])]);
});

// Save / fail
test('should give null when there is no journal or a mutant was added before the start', t => {
  const run = runFolder(t);
  assert.equal(readJournal(run, KEY), null);
  openJournal(run, KEY).add(killed(1));
  assert.equal(readJournal(run, KEY), null);
});

// Save / edge
test('should delete the file when the journal is closed', t => {
  const { run, file, journal } = saved(t, [killed(1)]);
  assert.equal(existsSync(file), true);
  journal.close();
  assert.equal(existsSync(file), false);
  assert.equal(readJournal(run, KEY), null);
});

// Trust / edge
test('should make files that only the owner can read when the umask is 0', t => {
  const old = process.umask(0);
  t.after(() => process.umask(old));
  const { run, file } = saved(t, [killed(1)]);
  assert.equal(statSync(file).mode & 0o777, 0o600);
  const lock = lockRun(run);
  assert.equal(statSync(join(run, LOCK)).mode & 0o022, 0, 'no other user can write the lock');
  lock.release();
});

// ---------------------------------------------------------------- Trust
// Trust / happy
test('should make another key each time when newKey is called', () => {
  const keys = Array.from({ length: 50 }, () => newKey());
  assert.equal(new Set(keys).size, keys.length);
  for (const k of keys) assert.match(k, /^[0-9a-f]{32,}$/);
});

// Trust / fail
test('should give null when the journal was written with another key', t => {
  const { run } = saved(t, [killed(1)]);
  assert.equal(readJournal(run, newKey()), null);
});

// Trust / fail
test('should leave out a line when someone changed its verdict', t => {
  const { run, file } = saved(t, [killed(1), survived(2), killed(3)]);
  const text = readFileSync(file, 'utf8');
  writeFileSync(file, text.replace('survived', 'killed'));
  assert.notEqual(readFileSync(file, 'utf8'), text);
  const got = readJournal(run, KEY);
  assert.deepEqual([ids(got.results[0].mutants), got.done, got.survivors], [ids([killed(1), killed(3)]), 2, []]);
});

// Trust / edge
test('should leave out lines when they were not written by the journal or have another key', t => {
  const { run, file } = saved(t, [killed(1)]), other = saved(t, [killed(2)]);
  const own = readFileSync(file, 'utf8');
  const foreignKey = (() => { const r = runFolder(t), j = openJournal(r, newKey()); j.start(META); j.add(killed(3)); return readFileSync(join(r, PARTIAL), 'utf8'); })();
  assert.equal(readJournal(other.run, KEY).done, 1);
  writeFileSync(file, `${own}\n${JSON.stringify(killed(4))}\n{}\nnull\n[]\nnot json\n\n${foreignKey}`);
  const got = readJournal(run, KEY);
  assert.deepEqual([got.results, got.done], [[{ ...HEAD, mutants: [killed(1)] }], 1]);
});

// ---------------------------------------------------------------- Cut
// Cut / happy
test('should lose only the last mutant when the last line is cut at any byte', t => {
  const { run, file } = saved(t, [killed(1), survived(2)]), whole = readFileSync(file);
  const [from, to] = lineSpans(whole).at(-1);
  for (let at = from; at < to; at++) {
    writeFileSync(file, whole.subarray(0, at));
    const got = readJournal(run, KEY);
    assert.deepEqual([ids(got.results[0].mutants), got.done, got.total], [ids([killed(1)]), 1, total], `cut at byte ${at}`);
  }
});

// Cut / edge
test('should keep the results on both sides when a new start follows a cut line', t => {
  const { run, file } = saved(t, [killed(1), survived(2)]), whole = readFileSync(file);
  writeFileSync(file, whole.subarray(0, whole.length - 5));
  const journal = openJournal(run, KEY);
  journal.start(META);
  journal.add(killed(3));
  const got = readJournal(run, KEY);
  assert.deepEqual(got.results.map(r => ids(r.mutants)), [ids([killed(1)]), ids([killed(3)])]);
  assert.equal(got.done, 1);
});

// Cut / fail
test('should give null when the first line is cut', t => {
  const { run, file } = saved(t, []), whole = readFileSync(file), [, to] = lineSpans(whole)[0];
  for (let at = 0; at < to; at++) {
    writeFileSync(file, whole.subarray(0, at));
    assert.equal(readJournal(run, KEY), null, `cut at byte ${at}`);
  }
});

// ---------------------------------------------------------------- Lock
// Lock / happy
test('should name the holder until the release when a second gate asks for the lock', t => {
  const run = runFolder(t), from = Date.now();
  assert.equal(lockOf(run), null);
  const lock = lockRun(run);
  assert.equal(typeof lock.release, 'function');
  const { held } = lockRun(run);
  assert.equal(held.pid, process.pid);
  assert.equal(new Date(held.started).toISOString(), held.started);
  assert.ok(Date.parse(held.started) >= from - 1000 && Date.parse(held.started) <= Date.now(), held.started);
  assert.deepEqual(lockOf(run), held);
  lock.release();
  assert.deepEqual([lockOf(run), existsSync(join(run, LOCK))], [null, false]);
  const again = lockRun(run);
  assert.equal(typeof again.release, 'function');
  again.release();
});

// Lock / edge
test('should take over the lock when its process is dead', t => {
  const run = runFolder(t), pid = deadLock(run);
  assert.match(lockText(run), new RegExp(`\\b${pid}\\b`));
  assert.equal(lockOf(run), null);
  const lock = lockRun(run);
  assert.equal(typeof lock.release, 'function');
  assert.equal(lockOf(run).pid, process.pid);
  lock.release();
});

// Lock / edge
test('should take over the lock when its pid now belongs to another process', async t => {
  while (process.uptime() < 2.5) await delay(50); // ps on macOS shows start times in whole seconds: the two processes must differ by more
  const run = runFolder(t), pid = deadLock(run);
  writeFileSync(join(run, LOCK), lockText(run).replace(new RegExp(`\\b${pid}\\b`), String(process.pid)));
  assert.equal(lockOf(run), null);
  const lock = lockRun(run);
  assert.equal(typeof lock.release, 'function');
  lock.release();
});

// Lock / edge
test('should take over the lock when the file holds garbage', t => {
  for (const text of ['', '\n', 'x', '{', '{}', '[]', 'null', '12', '{"pid":"a"}', '{"pid":0}', '{"pid":-1}', '{"pid":1.5}', '{"pid":1e99}', '{"pid":null,"started":"x"}', '{"pid":4194305,"born":null}', '{"pid":0,"born":null}', '{"pid":-1,"born":null}', '\u0000\u0000']) {
    const run = runFolder(t);
    writeFileSync(join(run, LOCK), text);
    assert.equal(lockOf(run), null, JSON.stringify(text));
    const lock = lockRun(run);
    assert.equal(typeof lock.release, 'function', JSON.stringify(text));
    assert.equal(lockOf(run).pid, process.pid);
    lock.release();
  }
});

// Lock / edge
test('should ask ps for the start of a process when the system has no /proc', t => {
  const none = runFolder(t), mine = bornOf(process.pid, none);
  assert.match(mine, /\d\d:\d\d:\d\d/);
  assert.equal(bornOf(process.pid, none), mine);
  assert.equal(bornOf(2 ** 22 + 1, none), null, 'no such process');
  mkdirSync(join(none, '7'));
  for (const [state, born] of [['S', '123'], ['Z', null]]) { // field 22 of /proc/<pid>/stat; the name can hold blanks and brackets
    writeFileSync(join(none, '7', 'stat'), `7 (a) b) ${state} ${Array(18).fill('0').join(' ')} 123 9`);
    assert.equal(bornOf(7, none), born, state);
  }
});

// Save / happy
test('should add a test to the survivors that passed it when the sweep saved that', t => {
  const run = runFolder(t), key = newKey(), j = openJournal(run, key);
  j.swept({ test: 'early', ids: ['x'] }); // before the start: nothing to add it to
  j.start(META);
  for (const m of [{ id: 'a', result: 'survived', tried: ['t2'] }, { id: 'b', result: 'survived', tried: [] }, { id: 'c', result: 'killed', by: 't2' }]) j.add(m);
  j.swept({ test: 't1', ids: ['a', 'c', 'gone'] });
  j.swept({ test: 't2', ids: ['a', 'b'] });
  assert.deepEqual(readJournal(run, key).results[0].mutants, [{ id: 'a', result: 'survived', tried: ['t1', 't2'] }, { id: 'b', result: 'survived', tried: ['t2'] }, { id: 'c', result: 'killed', by: 't2' }]);
});

// Lock / edge
test('should name the same start of a process when the shell has another time zone', t => {
  const none = runFolder(t), was = process.env.TZ;
  t.after(() => { if (was === undefined) delete process.env.TZ; else process.env.TZ = was; });
  const [here, there] = ['UTC', 'Asia/Bangkok'].map(tz => { process.env.TZ = tz; return bornOf(process.pid, none); });
  assert.equal(there, here);
});

// Lock / fail
test('should throw and leave no file when the lock cannot be made', t => {
  const run = runFolder(t), link = () => { throw Object.assign(new Error('no hard links here'), { code: 'EPERM' }); };
  assert.throws(() => lockRun(run, { link }), /no hard links here/);
  assert.deepEqual(readdirSync(run), []);
});

// Lock / edge
test('should leave the lock in place when release is called by an earlier owner', t => {
  const run = runFolder(t), other = runFolder(t), mine = lockRun(run);
  const theirs = lockRun(other); // a lock with other content, as a later owner writes it
  const text = lockText(other);
  writeFileSync(join(run, LOCK), text);
  mine.release();
  assert.equal(lockText(run), text);
  theirs.release();
  assert.equal(existsSync(join(other, LOCK)), false);
});

// Lock / fail
test('should let exactly one process win when two ask for the lock of a dead process in the same moment', async t => {
  const dead = runFolder(t);
  deadLock(dead);
  const text = lockText(dead), pair = await lockers(2);
  try {
    for (let i = 0; i < 60; i++) {
      const run = join(dead, `r${i}`);
      mkdirSync(run);
      if (i % 3) writeFileSync(join(run, LOCK), text); // each third round has no lock at all
      const got = await pair.race(run), winners = got.filter(r => r.won);
      assert.equal(winners.length, 1, `round ${i}: ${JSON.stringify(got)}`);
      assert.deepEqual(got.filter(r => !r.won).map(r => r.held), [winners[0].pid], `round ${i}`);
      assert.equal(lockOf(run).pid, winners[0].pid);
    }
  } finally { await pair.done(); }
});

// Trust / edge
test('should make a key of 32 random bytes when a run gets its first one', () => {
  const keys = [newKey(), newKey()];
  assert.ok(keys.every(k => /^[0-9a-f]{64}$/.test(k)), String(keys));
  assert.notEqual(keys[0], keys[1]);
});

// Lock / edge
test('should keep the lock when it names a live process, also one that could not read its own start time', t => {
  const run = runFolder(t);
  for (const lock of [{ pid: process.pid, born: null, started: 'x' }, { pid: 1, born: bornOf(1), started: 'y' }]) {
    writeFileSync(join(run, LOCK), JSON.stringify(lock));
    const holder = { pid: lock.pid, started: lock.started };
    assert.deepEqual(lockOf(run), holder);
    assert.deepEqual(lockRun(run), { held: holder });
  }
});

// Lock / edge
test('should remove the claim of another process only when it is more than 5 seconds old', t => {
  const run = runFolder(t), made = 1_700_000_000; // whole seconds: a file time holds them exactly
  deadLock(run);
  const claim = join(run, `${LOCK}.dead-${createHash('sha256').update(lockText(run)).digest('hex').slice(0, 16)}`);
  writeFileSync(claim, '');
  utimesSync(claim, made, made);
  t.mock.timers.enable({ apis: ['Date'], now: made * 1000 + 5000 });
  const seen = [];
  const lock = lockRun(run, { link: (from, to) => {
    seen.push(existsSync(claim));
    if (seen.length === 3) t.mock.timers.setTime(made * 1000 + 5001);
    linkSync(from, to);
  } });
  assert.deepEqual(seen, [true, true, true, false, false], 'it stays at 5000 ms and goes at 5001 ms; then the dead lock goes');
  lock.release();
});
