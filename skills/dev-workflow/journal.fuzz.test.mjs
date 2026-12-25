// ADR 0042: fuzz tests of the journal and its lock. Seeded, so a failing case can be replayed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lockOf, lockRun, newKey, openJournal, readJournal } from './journal.mjs';
import { LOCK, META, PARTIAL, deadLock, killed, lineSpans, lockText, lockers, runFolder, survived } from './fixtures/journal.mjs';

const SEED = Number(process.env.WORKFLOW_FUZZ_SEED ?? 42), KEY = newKey();
const rng = seed => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const int = (rand, a, b) => a + Math.floor(rand() * (b - a + 1));
const known = (list, m) => list.some(x => isDeepStrictEqual(x, m));

// Trust / fail
test('should drop exactly the changed line when any byte of a mutant line is flipped', t => {
  const run = runFolder(t), file = join(run, PARTIAL), journal = openJournal(run, KEY), all = [killed(1), survived(2), killed(3)];
  journal.start(META);
  for (const m of all) journal.add(m);
  const whole = readFileSync(file), [from, to] = lineSpans(whole)[2]; // the line of the survivor, after the start and one mutant
  for (let at = from; at < to; at++) {
    const bad = Buffer.from(whole);
    bad[at] ^= 1;
    writeFileSync(file, bad);
    const got = readJournal(run, KEY);
    assert.deepEqual([got.results[0].mutants, got.done, got.survivors], [[all[0], all[2]], 2, []], `byte ${at - from}: ${String.fromCharCode(whole[at])}`);
  }
});

// Trust / edge
test('should never give a result that was not added when random bytes are changed, cut or put in', t => {
  const rand = rng(SEED), run = runFolder(t), file = join(run, PARTIAL), all = [killed(1), survived(2), killed(3), survived(4)];
  const journal = openJournal(run, KEY);
  journal.start(META);
  for (const m of all) journal.add(m);
  const whole = readFileSync(file);
  let lost = 0, kept = 0;
  for (let i = 0; i < 1500; i++) {
    let buf = Buffer.from(whole);
    for (let n = int(rand, 1, 3); n > 0; n--) {
      const at = int(rand, 0, buf.length - 1), kind = int(rand, 0, 3);
      if (kind === 0) buf[at] ^= 1 << int(rand, 0, 7);
      else if (kind === 1) buf = Buffer.concat([buf.subarray(0, at), Buffer.from([int(rand, 0, 255), 10]), buf.subarray(at)]);
      else if (kind === 2) buf = Buffer.concat([buf.subarray(0, at), buf.subarray(Math.min(buf.length, at + int(rand, 1, 40)))]);
      else if (at > buf.length / 2) buf = buf.subarray(0, at);
      if (!buf.length) break;
    }
    writeFileSync(file, buf);
    const got = readJournal(run, KEY), why = `seed ${SEED} case ${i}`;
    if (got === null) { lost++; continue; }
    const mutants = got.results.flatMap(r => r.mutants);
    assert.ok(mutants.every(m => known(all, m)), `${why}: ${JSON.stringify(mutants)}`);
    assert.deepEqual(got.results.map(({ mutants: m, ...head }) => ({ ...head, n: m.length })), [{ blobs: META.blobs, testBlobs: META.testBlobs, testKeys: META.testKeys, n: got.done }], why);
    assert.equal(got.total, META.total, why);
    kept += got.done;
  }
  assert.ok(lost > 0 && kept > 1500, `both kinds were seen: ${lost} lost, ${kept} results kept`);
});

// Lock / edge
test('should hold the lock after a take-over when the lock file holds random bytes', t => {
  const rand = rng(SEED + 1), run = runFolder(t), dead = runFolder(t);
  deadLock(dead);
  const text = Buffer.from(lockText(dead));
  for (let i = 0; i < 200; i++) {
    const cut = Buffer.from(text.subarray(0, int(rand, 0, text.length - 1)));
    writeFileSync(join(run, LOCK), rand() < 0.5 ? cut : Buffer.from(Array.from({ length: int(rand, 0, 60) }, () => int(rand, 0, 255))));
    const lock = lockRun(run);
    assert.equal(typeof lock.release, 'function', `seed ${SEED + 1} case ${i}`);
    assert.equal(lockOf(run).pid, process.pid);
    lock.release();
    assert.equal(lockOf(run), null);
  }
});

// Lock / fail
test('should let exactly one process win when four ask for a stale lock in the same moment', async t => {
  const rand = rng(SEED + 2), dir = runFolder(t);
  deadLock(dir);
  const text = lockText(dir), four = await lockers(4);
  try {
    for (let i = 0; i < 60; i++) {
      const run = join(dir, `r${i}`);
      mkdirSync(run);
      writeFileSync(join(run, LOCK), rand() < 0.7 ? text : text.slice(0, int(rand, 0, text.length - 2)));
      const got = await four.race(run);
      assert.equal(got.filter(r => r.won).length, 1, `seed ${SEED + 2} round ${i}: ${JSON.stringify(got)}`);
    }
  } finally { await four.done(); }
});
