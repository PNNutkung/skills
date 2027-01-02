// The small runner (ADR 0009 A18): bash -c in its own process group, stdout and stderr in arrival order, and a timeout that kills the group.
import { spawn } from 'node:child_process';

// set by node --test in its children; a nested `node --test` would then print v8 frames instead of its report
const DROP_ENV = ['NODE_TEST_CONTEXT'];
const NS_PER_MS = 1e6;

/** The process groups that run now, so that a stopped verify takes them with it. */
export const liveGroups = new Set();
/** SIGINT, SIGTERM and SIGHUP end every running group first; they are detached, so nothing else would. */
export function stopWithGroups() {
  for (const [sig, n] of [['SIGHUP', 1], ['SIGINT', 2], ['SIGTERM', 15]]) {
    process.once(sig, () => {
      for (const g of liveGroups) { try { process.kill(-g, 'SIGKILL'); } catch { /* gone */ } }
      process.exit(128 + n);
    });
  }
}

const LINE_MAX = 500; // the pattern below reads a line many times, so a very long one is cut
const BLOCK_MARK = /^\s*error:\s*[|>][-+\d]*\s*$/, NAMES_ERROR = /\b\w*(?:error|exception)\b.*:|: .*\b(?:error|not found|no such)\b/i; // `error: |-` heads a block in the TAP output of Node
const indent = l => l.length - l.trimStart().length;
/** The line of an output that names the error (Node prints the place in its own code above it), else other(text): its first line.
 * The reason of a red test is in the block under `error: |-`; a reason that ends with a colon goes on in the next line with text (ADR 0054). */
export function errorLine(text, other = t => t.split('\n')[0]) {
  const all = String(text).split('\n').map(l => l.slice(0, LINE_MAX));
  /** The next line with text that stands at least `least` characters in and is not a line of a stack. */
  const after = (i, least) => { const l = all.slice(i + 1).find(x => x.trim()); return l && indent(l) >= least && !/^\s*at /.test(l) ? l : undefined; };
  for (const [i, l] of all.entries()) {
    const mark = BLOCK_MARK.test(l), reason = mark ? after(i, indent(l) + 1) : NAMES_ERROR.test(l) ? l : undefined;
    if (reason === undefined) continue;
    const more = /:\s*$/.test(reason) && after(all.indexOf(reason, i), indent(reason));
    return (more ? `${reason.trim()} ${more.trim()}` : reason.trim()).slice(0, LINE_MAX);
  }
  return other(all.filter(l => !BLOCK_MARK.test(l)).join('\n').trim()).slice(0, LINE_MAX).trim();
}

/** -> Promise<{ code, output, timedOut, seconds, ms }>; never rejects. ms is the measured wall time (perf entries, ADR 0014).
 * onStart(pid) gets the process group of the command (ADR 0052). */
export function runCommand(cmd, { cwd, env, timeoutSec = Infinity, onStart }) {
  return new Promise(done => {
    const childEnv = { ...env };
    for (const k of DROP_ENV) delete childEnv[k];
    const chunks = [];
    const started = process.hrtime.bigint();
    let timedOut = false, timer = null, child;
    // 'error' and 'close' can both fire; the promise keeps the first result
    const finish = r => { clearTimeout(timer); liveGroups.delete(child?.pid); done({ ...r, output: Buffer.concat(chunks).toString('utf8') + (r.extra ?? ''), timedOut, seconds: timeoutSec, ms: Number(process.hrtime.bigint() - started) / NS_PER_MS }); };
    try {
      child = spawn('bash', ['-c', cmd], { cwd, env: childEnv, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (e) { finish({ code: null, extra: String(e.message) }); return; }
    if (child.pid) { liveGroups.add(child.pid); onStart?.(child.pid); }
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
