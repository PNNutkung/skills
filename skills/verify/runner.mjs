// The small runner (ADR 0009 A18): bash -c in its own process group, stdout and stderr in arrival order, and a timeout that kills the group.
import { spawn } from 'node:child_process';

// set by node --test in its children; a nested `node --test` would then print v8 frames instead of its report
const DROP_ENV = ['NODE_TEST_CONTEXT'];
const NS_PER_MS = 1e6;

/** -> Promise<{ code, output, timedOut, seconds, ms }>; never rejects. ms is the measured wall time (perf entries, ADR 0014).
 * onStart(pid) gets the process group of the command (ADR 0052). */
export function runCommand(cmd, { cwd, env, timeoutSec = Infinity, onStart }) {
  return new Promise(done => {
    const childEnv = { ...env };
    for (const k of DROP_ENV) delete childEnv[k];
    const chunks = [];
    const started = process.hrtime.bigint();
    let timedOut = false, timer = null;
    // 'error' and 'close' can both fire; the promise keeps the first result
    const finish = r => { clearTimeout(timer); done({ ...r, output: Buffer.concat(chunks).toString('utf8') + (r.extra ?? ''), timedOut, seconds: timeoutSec, ms: Number(process.hrtime.bigint() - started) / NS_PER_MS }); };
    let child;
    try {
      child = spawn('bash', ['-c', cmd], { cwd, env: childEnv, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (e) { finish({ code: null, extra: String(e.message) }); return; }
    if (child.pid) onStart?.(child.pid);
    child.stdout.on('data', c => chunks.push(c));
    child.stderr.on('data', c => chunks.push(c));
    child.on('error', e => finish({ code: null, extra: `${e.message}\n` }));
    child.on('close', code => finish({ code }));
    // own timer, not spawn's timeout option (rules/performance.md)
    if (Number.isFinite(timeoutSec)) {
      timer = setTimeout(() => {
        timedOut = true;
        try { process.kill(-child.pid, 'SIGKILL'); } catch { try { child.kill('SIGKILL'); } catch { /* already gone */ } }
      }, timeoutSec * 1000);
    }
  });
}
