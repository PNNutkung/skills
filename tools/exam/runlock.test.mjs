// Tests for runlock.mjs: one run at a time, in one process and between processes (ADR 0035).
// Run: node --test tools/exam/runlock.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, linkSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { acquire } from './runlock.mjs';

const MODULE = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), 'runlock.mjs')).href;
const HOUR_MS = 3600 * 1000;
const DIR = mkdtempSync(join(tmpdir(), 'exam-lock-'));
after(() => rmSync(DIR, { recursive: true, force: true }));
let serial = 0;
const lockFile = () => join(DIR, `run-${serial++}.lock`);
const yes = () => true, no = () => false;
/** The process id of a process that has ended. */
const deadPid = () => spawnSync(process.execPath, ['-e', '']).pid;

describe('one run at a time', () => {
  // Busy / happy
  it('should give the lock again when the first run released it', () => {
    const file = lockFile();
    const first = acquire(file);
    assert.equal(first.ok, true);
    first.release();
    assert.equal(existsSync(file), false);
    assert.equal(acquire(file).ok, true);
  });

  // Busy / fail
  it('should refuse and give the process id when a living run holds the lock', () => {
    const file = lockFile();
    acquire(file, { pid: 4242, alive: yes });
    const second = acquire(file, { pid: 5151, alive: pid => pid === 4242 });
    assert.equal(second.ok, false);
    assert.equal(second.pid, 4242);
  });

  // Busy / fail
  it('should refuse with the real process check when this process holds the lock', () => {
    const file = lockFile();
    acquire(file);
    assert.deepEqual({ ...acquire(file) }, { ok: false, pid: process.pid });
  });
});

describe('a lock that was left behind', () => {
  // Busy / edge
  it('should take the lock over when its process is dead', () => {
    const file = lockFile();
    acquire(file, { pid: 4242 });
    assert.equal(acquire(file, { pid: 5151, alive: no }).ok, true);
    assert.equal(acquire(file, { pid: 6161, alive: yes }).pid, 5151, 'the new holder is written down');
  });

  // Busy / edge
  it('should see a dead process without help when the default check runs', () => {
    const file = lockFile();
    acquire(file, { pid: deadPid(), alive: yes });
    assert.equal(acquire(file).ok, true);
  });

  // Busy / edge
  it('should take the lock over when the lock file cannot be read', () => {
    for (const text of ['', '{', 'null', '{"pid":"x"}']) {
      const file = lockFile();
      writeFileSync(file, text);
      assert.equal(acquire(file, { alive: yes }).ok, true, JSON.stringify(text));
    }
  });

  // Busy / edge
  it('should take the lock over only when it is older than the limit', () => {
    const file = lockFile(), now = Date.now();
    acquire(file, { pid: 4242, now });
    assert.equal(acquire(file, { pid: 5151, now: now + 11 * HOUR_MS, alive: yes }).ok, false);
    assert.equal(acquire(file, { pid: 5151, now: now + 13 * HOUR_MS, alive: yes }).ok, true);
    assert.equal(acquire(file, { pid: 6161, now: now + 25 * HOUR_MS, alive: yes }).ok, false, 'exactly the limit');
    const short = lockFile();
    acquire(short, { pid: 4242, now });
    assert.equal(acquire(short, { pid: 5151, now: now + 2 * HOUR_MS, alive: yes, maxAgeMs: HOUR_MS }).ok, true);
  });

  // Busy / fail
  it('should throw and leave no file when the disk cannot link files', () => {
    const file = lockFile(), before = readdirSync(DIR);
    const link = () => { throw Object.assign(new Error('no links here'), { code: 'EPERM' }); };
    assert.throws(() => acquire(file, { link }), { code: 'EPERM' });
    assert.deepEqual(readdirSync(DIR), before);
  });

  // Busy / edge
  it('should try again when the other run releases the lock at the same moment', () => {
    const file = lockFile();
    let tries = 0;
    const link = (from, to) => { if (tries++ === 0) throw Object.assign(new Error('just released'), { code: 'EEXIST' }); linkSync(from, to); };
    assert.equal(acquire(file, { link }).ok, true);
    assert.equal(tries, 2);
  });

  // Busy / edge
  it('should keep the lock of the new run when the old run releases late', () => {
    const file = lockFile();
    const old = acquire(file, { pid: 4242 });
    acquire(file, { pid: 5151, alive: no });
    old.release();
    const third = acquire(file, { pid: 6161, alive: yes });
    assert.equal(third.ok, false);
    assert.equal(third.pid, 5151);
  });
});

describe('several processes at the same time', () => {
  // Reads a lock path per line, tries it, prints 1 or 0. It lives until stdin closes, so each lock it got stays the lock of a living process.
  const RACER = `const { acquire } = await import(${JSON.stringify(MODULE)});
import { createInterface } from 'node:readline';
for await (const file of createInterface({ input: process.stdin })) console.log(acquire(file).ok ? 1 : 0);`;

  // Busy / edge
  it('should give the lock to exactly one process when a free or a dead lock is raced for', async () => {
    const racers = Array.from({ length: 6 }, () => {
      const child = spawn(process.execPath, ['--input-type=module', '-e', RACER], { stdio: ['pipe', 'pipe', 'inherit'] });
      return { child, lines: createInterface({ input: child.stdout })[Symbol.asyncIterator]() };
    });
    try {
      const dead = deadPid();
      for (let round = 0; round < 60; round++) {
        const file = lockFile();
        if (round % 2) acquire(file, { pid: dead });
        for (const r of racers) r.child.stdin.write(`${file}\n`);
        const got = await Promise.all(racers.map(async r => (await r.lines.next()).value));
        assert.equal(got.filter(v => v === '1').length, 1, `round ${round}, ${round % 2 ? 'dead' : 'free'} lock: ${got}`);
      }
    } finally {
      for (const r of racers) r.child.stdin.end();
    }
  });
});
