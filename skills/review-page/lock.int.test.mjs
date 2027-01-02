// Integration (ADR 0054): several processes save answers to one file at the same time.
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readAnswers, saveAnswers } from './answers.mjs';

const TMP = mkdtempSync(join(tmpdir(), 'answers-together-'));
after(() => rmSync(TMP, { recursive: true, force: true }));
const ANSWERS = new URL('./answers.mjs', import.meta.url).href;
const T1 = '2026-12-20T10:00:00.000Z', T2 = '2026-12-21T10:00:00.000Z';
const node = code => spawn(process.execPath, ['--input-type=module', '-e', code], { stdio: ['pipe', 'pipe', 'inherit'] });
const folder = () => { const dir = mkdtempSync(join(TMP, 'd-')); return { dir, file: join(dir, 'answers.md') }; };

/** Another run that holds the lock for 300 ms, and saves Q1 at the end of that time. */
const holder = file => `import { unlinkSync, writeFileSync, writeSync } from 'node:fs';
const file = ${JSON.stringify(file)}, lock = file + '.lock';
writeFileSync(lock, 'theirs', { flag: 'wx' });
writeSync(1, 'held');
Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300);
writeFileSync(file, 'A1: A\\ntime: ${T1}\\n');
unlinkSync(lock);`;

/** A process that says ready, and saves one answer when it gets a line. */
const saver = (file, id) => `import { saveAnswers } from ${JSON.stringify(ANSWERS)};
process.stdin.once('data', () => { console.log(JSON.stringify(saveAnswers(${JSON.stringify(file)}, [{ id: '${id}', pick: 'A', note: '', clear: true }], '${T1}'))); process.exit(); });
console.log('ready');`;

describe('runs that save at the same time', () => {
  // LockWait / happy
  it('should wait for the lock and keep both answers when another run holds it for a short time', async () => {
    const { dir, file } = folder(), other = node(holder(file)), closed = once(other, 'close');
    await once(other.stdout, 'data');
    const result = saveAnswers(file, [{ id: 'Q2', pick: 'B', note: '', clear: true }], T2);
    assert.deepEqual(await closed, [0, null]);
    assert.deepEqual(result, { saved: [{ id: 'Q2', pick: 'B', note: '' }] });
    assert.equal(readFileSync(file, 'utf8'), `A1: A\ntime: ${T1}\n\nA2: B\ntime: ${T2}\n`);
    assert.deepEqual(readdirSync(dir), ['answers.md']);
  });

  // LockWait / edge
  it('should save each answer when 20 commands write to one file at the same time', async () => {
    const { dir, file } = folder(), ids = Array.from({ length: 20 }, (_, i) => `Q${i + 1}`);
    const all = ids.map(id => { const p = node(saver(file, id)), run = { p, out: '', closed: once(p, 'close') }; p.stdout.on('data', d => { run.out += d; }); return run; });
    await Promise.all(all.map(r => once(r.p.stdout, 'data')));
    for (const r of all) r.p.stdin.write('go\n');
    await Promise.all(all.map(r => r.closed));
    assert.deepEqual(all.map(r => JSON.parse(r.out.split('\n')[1])), ids.map(id => ({ saved: [{ id, pick: 'A', note: '' }] })));
    assert.deepEqual([...readAnswers(readFileSync(file, 'utf8'), []).keys()].sort(), [...ids].sort());
    assert.deepEqual(readdirSync(dir), ['answers.md']);
  });
});
