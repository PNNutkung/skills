// ADR 0046 A6, the CLI of direct-run.mjs: once signalled it stops the command's process group, writes its ledger line and ends by that same signal, so its parent can tell a
// stop from a failed test. Run: node --test direct-run.stopped.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { waitFor } from '../../lib/wait-for/wait-for.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ZT = resolve(process.env.ZT_DIR ?? join(HERE, '..', 'zero-trust-review'));
const { createRunDir } = await import(pathToFileURL(join(ZT, 'runctx.mjs')).href);
const dir = realpathSync(mkdtempSync(join(tmpdir(), 'pat-stop-')));
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const tmp = join(dir, 'tmp');
mkdirSync(tmp);
const run = createRunDir('stop-test', { tmp });

/** the runner with a sh command in a folder of its own. The command makes the file `started`; -> { pid, started(), kill(sig), ended: { code, signal, err }, entry() } */
function start(t, name, script, flags = []) {
  const cwd = join(dir, name);
  mkdirSync(cwd);
  const p = spawn(process.execPath, [join(HERE, 'direct-run.mjs'), '--cwd', cwd, ...flags, '--', 'sh', '-c', script], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, TMPDIR: tmp, ZT_MARKER_DIR: join(dir, 'marker'), ZT_RUN_DIR: run } });
  let err = '';
  p.stderr.on('data', d => { err += d; });
  t.after(() => p.kill('SIGKILL'));
  return { cwd, kill: sig => p.kill(sig), ended: new Promise(done => p.on('close', (code, signal) => done({ code, signal, err }))),
    started: async () => assert.equal((await waitFor({ file: 'started', cwd, timeout: 60, every: 0.02 })).ok, true),
    entries: () => readFileSync(join(run, 'exec.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(e => e.cwd === cwd) };
}
const SAY = 'echo $! > bg.pid; mv bg.pid started'; // the pid of the background child, then the marker, in one step

describe('a signal to the runner', () => {
  // Stopped / happy
  it('should end by the same signal with its ledger line written when it gets SIGTERM, SIGINT or SIGHUP', async t => {
    for (const sig of ['SIGTERM', 'SIGINT', 'SIGHUP']) {
      const r = start(t, sig, `sleep 300 & ${SAY}; wait`);
      await r.started();
      r.kill(sig);
      const { code, signal, err } = await r.ended;
      assert.deepEqual([code, signal], [null, sig], err);
      const entries = r.entries();
      assert.equal(entries.length, 1, `${sig}: one ledger line`);
      assert.ok(err.includes(`ZT-RUN ${entries[0].id} exit=`), err);
    }
  });

  // Stopped / fail
  it('should leave no process of the command when a child runs in the background', async t => {
    const r = start(t, 'group', `sleep 300 & ${SAY}; wait`);
    await r.started();
    const bg = Number(readFileSync(join(r.cwd, 'started'), 'utf8'));
    r.kill('SIGTERM');
    assert.equal((await r.ended).signal, 'SIGTERM');
    const gone = await waitFor({ cmd: `case "$(ps -o stat= -p ${bg})" in ''|Z*) ;; *) exit 1 ;; esac`, timeout: 10, every: 0.05 }); // a zombie is dead
    assert.equal(gone.ok, true, gone.why);
  });

  // Stopped / edge
  it('should end by the signal when the command catches it and exits 0', async t => {
    const r = start(t, 'caught', `trap 'kill $!; exit 0' TERM; sleep 300 & ${SAY}; wait`);
    await r.started();
    r.kill('SIGTERM');
    const { code, signal } = await r.ended;
    assert.deepEqual([code, signal], [null, 'SIGTERM'], 'an exit 0 would be read as a passed test');
  });

  // Stopped / edge
  it('should end by the signal when the command ignores it and must be killed', async t => {
    const r = start(t, 'ignored', `trap '' TERM; sleep 300 & ${SAY}; wait`);
    await r.started();
    r.kill('SIGTERM');
    const { code, signal } = await r.ended;
    assert.deepEqual([code, signal], [null, 'SIGTERM']);
    assert.equal(r.entries().length, 1);
  });
});

describe('no signal to the runner', () => {
  // the runner has no import that the blank run can stub: it loads runctx.mjs by its URL
  // allow: Blank Stopped
  // Stopped / edge
  it('should exit with a code when the command ends itself with a signal or runs over its time', async t => {
    const self = await start(t, 'self', 'kill -TERM $$').ended, late = await start(t, 'late', 'exec sleep 300', ['--timeout', '1']).ended;
    assert.deepEqual([self.code, self.signal], [128, null], 'a test that kills itself is a failed test, as before');
    assert.deepEqual([late.code, late.signal], [124, null]);
  });
});
