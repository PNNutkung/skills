// saveAnswers and the lock of another run (ADR 0054): how long it waits, and what it says when the lock stays.
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { saveAnswers } from './answers.mjs';

const TMP = mkdtempSync(join(tmpdir(), 'answers-lock-'));
after(() => rmSync(TMP, { recursive: true, force: true }));
const T1 = '2026-12-20T10:00:00.000Z';
const Q1 = { id: 'Q1', pick: 'B', note: '', clear: true };
const SAVED = { saved: [{ id: 'Q1', pick: 'B', note: '' }] };
/** A new folder; age: the seconds that a lock of another run is there. */
function folder(age) {
  const dir = mkdtempSync(join(TMP, 'd-')), file = join(dir, 'answers.md'), lock = `${file}.lock`;
  if (age !== undefined) {
    writeFileSync(lock, 'theirs');
    const at = Date.now() / 1000 - age;
    utimesSync(lock, at, at);
  }
  return { dir, file, lock };
}
const timed = fn => { const start = performance.now(), result = fn(); return { result, ms: performance.now() - start }; };

describe('a save and the lock of another run', () => {
  // LockWait / happy
  it('should save without a wait when no other run holds the lock', t => {
    const { dir, file } = folder(), wait = t.mock.method(Atomics, 'wait');
    assert.deepEqual(saveAnswers(file, [Q1], T1, { waitMs: 0 }), SAVED);
    assert.deepEqual(saveAnswers(file, [Q1], T1), SAVED);
    assert.equal(wait.mock.callCount(), 0);
    assert.deepEqual(readdirSync(dir), ['answers.md']);
  });

  // DeadLock / happy
  it('should give the message of today and change nothing when the lock stays longer than the wait', () => {
    const { dir, file, lock } = folder(0);
    writeFileSync(file, 'A1: A\n');
    const { result, ms } = timed(() => saveAnswers(file, [Q1], T1, { waitMs: 150 }));
    assert.deepEqual(result, { error: `another session is saving answers to ${file}: run the command again` });
    assert.ok(ms >= 150, `it gave up after ${ms} ms`);
    assert.ok(ms < 4500, `it waited ${ms} ms, so not the 150 ms that it was given`);
    assert.deepEqual([readFileSync(file, 'utf8'), readFileSync(lock, 'utf8')], ['A1: A\n', 'theirs']);
    assert.deepEqual(readdirSync(dir).sort(), ['answers.md', 'answers.md.lock']);
  });

  // LockWait / fail
  it('should give the message when the lock is there and the wait is 0', () => {
    const { dir, file } = folder(0);
    assert.deepEqual(saveAnswers(file, [Q1], T1, { waitMs: 0 }), { error: `another session is saving answers to ${file}: run the command again` });
    assert.deepEqual(readdirSync(dir), ['answers.md.lock']);
  });

  // DeadLock / edge
  it('should remove the lock without a wait when it is older than 10 seconds', t => {
    const { dir, file } = folder(11), wait = t.mock.method(Atomics, 'wait');
    assert.deepEqual(saveAnswers(file, [Q1], T1), SAVED);
    assert.equal(wait.mock.callCount(), 0);
    assert.deepEqual(readdirSync(dir), ['answers.md']);
  });

  // DeadLock / edge
  it('should save when the lock of a dead run gets older than 10 seconds during the wait', () => {
    const { dir, file } = folder(9.5);
    assert.deepEqual(saveAnswers(file, [Q1], T1, { waitMs: 4000 }), SAVED);
    assert.equal(readFileSync(file, 'utf8'), `A1: B\ntime: ${T1}\n`);
    assert.deepEqual(readdirSync(dir), ['answers.md']);
  });
});
