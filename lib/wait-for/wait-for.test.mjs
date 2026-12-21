// Unit tests for lib/wait-for/wait-for.mjs (ADR 0030 WaitFor): waitFor() polls one state in node and ends as soon as it is reached, or at the
// timeout. gh is injected for --ci. The CLI as a process is in wait-for.e2e.test.mjs.
//   node --test lib/wait-for/wait-for.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { main, parseArgs, UsageError, waitFor } from './wait-for.mjs';

const temp = () => mkdtempSync(join(tmpdir(), 'wait-for-'));
const runs = list => JSON.stringify({ total_count: list.length, check_runs: list });
// a fake gh that gives each answer in turn and then keeps the last one
const ghSeq = (answers, seen = []) => (args, cwd) => {
  seen.push({ args, cwd });
  const a = answers[Math.min(seen.length - 1, answers.length - 1)];
  if (a instanceof Error) throw a;
  return a;
};
const FAST = { every: 0.01 };

describe('a file', () => {
  // WaitFor / happy
  it('should be reached when the file appears after the wait started', async () => {
    const dir = temp();
    try {
      const p = waitFor({ file: 'done.txt', cwd: dir, timeout: 5, ...FAST });
      writeFileSync(join(dir, 'done.txt'), 'x');
      const r = await p;
      assert.equal(r.ok, true);
      assert.equal(r.state, 'file done.txt exists');
      assert.equal(typeof r.seconds, 'number');
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  // WaitFor / fail
  it('should end with ok false and a why that names the state when the file never appears before the timeout', async () => {
    const dir = temp();
    try {
      const r = await waitFor({ file: 'never.txt', cwd: dir, timeout: 0.05, ...FAST });
      assert.deepEqual(r, { ok: false, why: 'timeout after 0.05 s: file never.txt exists was not reached' });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  // WaitFor / edge
  it('should be reached at the first check when the file is there before the wait and the timeout is 0', async () => {
    const dir = temp();
    try {
      writeFileSync(join(dir, 'a'), '');
      assert.equal((await waitFor({ file: join(dir, 'a'), timeout: 0 })).ok, true);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

describe('a process', () => {
  // WaitFor / happy
  it('should be reached when the process ends', async () => {
    const child = spawn(process.execPath, ['-e', 'process.stdin.resume(); process.stdin.on("end", () => process.exit(0))'], { stdio: ['pipe', 'ignore', 'ignore'] });
    const p = waitFor({ pid: child.pid, timeout: 10, ...FAST });
    child.stdin.end();
    const r = await p;
    assert.deepEqual([r.ok, r.state], [true, `pid ${child.pid} ended`]);
  });

  // WaitFor / fail
  it('should time out when the process is still running', async () => {
    const r = await waitFor({ pid: process.pid, timeout: 0.05, ...FAST });
    assert.deepEqual(r, { ok: false, why: `timeout after 0.05 s: pid ${process.pid} ended was not reached` });
  });
});

describe('a shell test', () => {
  // WaitFor / happy
  it('should be reached when the shell test exits 0', async () => {
    const dir = temp();
    try {
      const p = waitFor({ cmd: 'test -f flag', cwd: dir, timeout: 10, ...FAST });
      writeFileSync(join(dir, 'flag'), '');
      assert.deepEqual([(await p).ok, (await p).state], [true, 'cmd test -f flag exits 0']);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  // WaitFor / fail
  it('should time out when the shell test keeps failing', async () => {
    const r = await waitFor({ cmd: 'exit 3', timeout: 1, ...FAST });
    assert.equal(r.ok, false);
    assert.equal(r.why, 'timeout after 1 s: cmd exit 3 exits 0 was not reached: last exit 3');
  });

  // WaitFor / edge
  it('should stop the shell test and end at the timeout when the test runs past it', async () => {
    const r = await waitFor({ cmd: 'exec tail -f /dev/null', timeout: 0.2, ...FAST });
    assert.equal(r.ok, false);
    assert.equal(r.why, 'timeout after 0.2 s: cmd exec tail -f /dev/null exits 0 was not reached: stopped at the timeout');
  });
});

describe('a shell test that cannot start or takes time', () => {
  // WaitFor / edge
  it('should keep the start error as the why when sh cannot start in the folder', async () => {
    const r = await waitFor({ cmd: 'true', cwd: join(tmpdir(), 'wait-for-no-such-dir'), timeout: 0.05, ...FAST });
    assert.match(r.why, /^timeout after 0\.05 s: cmd true exits 0 was not reached: cannot start sh: /);
  });

  // WaitFor / happy
  it('should let a slow shell test end before it is stopped when time is left', async () => {
    const r = await waitFor({ cmd: `"${process.execPath}" -e "process.exit(0)"`, timeout: 20, ...FAST });
    assert.equal(r.ok, true);
  });
});

describe('the check runs of a commit', () => {
  // WaitFor / happy
  it('should be reached at the first poll that sees every check run completed when gh answers in turn', async () => {
    const seen = [];
    const gh = ghSeq([runs([{ name: 'a', status: 'queued' }]), runs([{ name: 'a', status: 'completed' }, { name: 'b', status: 'in_progress' }]),
      runs([{ name: 'a', status: 'completed', conclusion: 'success' }, { name: 'b', status: 'completed', conclusion: 'failure' }])], seen);
    const r = await waitFor({ ci: 'abc123', cwd: '/repo', gh, timeout: 10, ...FAST });
    assert.deepEqual([r.ok, r.state], [true, 'ci abc123: 2 check runs completed']);
    assert.equal(seen.length, 3);
    assert.deepEqual(seen[0], { args: ['api', 'repos/{owner}/{repo}/commits/abc123/check-runs?per_page=100'], cwd: '/repo' });
  });

  // WaitFor / fail
  it('should not count an empty check run list as done when CI has not started', async () => {
    const r = await waitFor({ ci: 's', gh: ghSeq([runs([])]), timeout: 0.05, ...FAST });
    assert.deepEqual(r, { ok: false, why: 'timeout after 0.05 s: ci s: every check run completed was not reached: no check runs yet' });
  });

  // WaitFor / edge
  it('should keep polling and give the last gh error at the timeout when gh fails or prints no list', async () => {
    const err = Object.assign(new Error('Command failed'), { stderr: 'gh: HTTP 404\n' });
    const r = await waitFor({ ci: 's', gh: ghSeq([err]), timeout: 0.05, ...FAST });
    assert.equal(r.why, 'timeout after 0.05 s: ci s: every check run completed was not reached: gh api failed: gh: HTTP 404');
    const bad = await waitFor({ ci: 's', gh: ghSeq(['{"x":1}']), timeout: 0.05, ...FAST });
    assert.match(bad.why, /gh api failed: no check_runs in the answer$/);
    const thrown = await waitFor({ ci: 's', gh: () => { throw 'gh not found\nline two'; }, timeout: 0, ...FAST }); // eslint-disable-line no-throw-literal
    assert.match(thrown.why, /gh api failed: line two$/);
  });

  // WaitFor / edge
  it('should name how many check runs are still open when some are not completed at the timeout', async () => {
    const r = await waitFor({ ci: 's', gh: ghSeq([runs([{ status: 'completed' }, { status: 'in_progress' }, { status: 'queued' }])]), timeout: 0.05, ...FAST });
    assert.match(r.why, /: 2 of 3 check runs not completed$/);
  });
});

// a fake gh that answers each page of total runs (100 a page); open: the runs (by index) still queued; seen: the pages asked for
const ghPages = (total, open = [], seen = [], pages = Math.ceil(total / 100)) => args => {
  const page = Number(/&page=(\d+)$/.exec(args[1])?.[1] ?? 1);
  seen.push(page);
  const list = page > pages ? [] : Array.from({ length: Math.min(100, total - (page - 1) * 100) }, (_, i) => ({ status: open.includes((page - 1) * 100 + i) ? 'queued' : 'completed' }));
  return JSON.stringify({ total_count: total, check_runs: list });
};

describe('the check runs of a commit on more than one page', () => {
  // WaitFor / happy
  it('should read every page and count all check runs when total_count is above one page', async () => {
    const seen = [], args = [];
    const gh = a => { args.push(a[1]); return ghPages(250, [], seen)(a); };
    const r = await waitFor({ ci: 's', gh, timeout: 0 });
    assert.deepEqual([r.ok, r.state, seen], [true, 'ci s: 250 check runs completed', [1, 2, 3]]);
    assert.deepEqual(args, ['repos/{owner}/{repo}/commits/s/check-runs?per_page=100', 'repos/{owner}/{repo}/commits/s/check-runs?per_page=100&page=2',
      'repos/{owner}/{repo}/commits/s/check-runs?per_page=100&page=3']);
  });

  // WaitFor / fail
  it('should not be done when a check run on a later page is not completed', async () => {
    const r = await waitFor({ ci: 's', gh: ghPages(150, [120]), timeout: 0 });
    assert.deepEqual(r, { ok: false, why: 'timeout after 0 s: ci s: every check run completed was not reached: 1 of 150 check runs not completed' });
  });

  // WaitFor / edge
  it('should stop paging when a page comes back empty or gh fails on a later page', async () => {
    const seen = [];
    const r = await waitFor({ ci: 's', gh: ghPages(300, [], seen, 2), timeout: 0 });
    assert.deepEqual([r.ok, seen], [true, [1, 2, 3]]);
    const err = Object.assign(new Error('x'), { stderr: 'gh: HTTP 502' });
    const failing = await waitFor({ ci: 's', gh: a => { if (/&page=2/.test(a[1])) throw err; return ghPages(150)(a); }, timeout: 0 });
    assert.match(failing.why, /: gh api failed: gh: HTTP 502$/);
    const exact = [];
    await waitFor({ ci: 's', gh: ghPages(100, [], exact), timeout: 0 });
    assert.deepEqual(exact, [1]);
  });
});

// a fake clock: delay moves the time on at once and keeps each gap it was asked for
const clock = (t0 = 1_000_000) => {
  let t = t0;
  const delays = [];
  return { delays, now: () => t, delay: async ms => { delays.push(ms); t += ms; } };
};

describe('the clock', () => {
  // WaitFor / happy
  it('should check every 2 s for up to 600 s when no timeout or gap is given', async () => {
    const c = clock();
    const r = await waitFor({ file: 'never.txt', cwd: tmpdir(), now: c.now, delay: c.delay });
    assert.deepEqual([r.why, c.delays.length, new Set(c.delays)], ['timeout after 600 s: file never.txt exists was not reached', 300, new Set([2000])]);
  });

  // WaitFor / happy
  it('should check every 15 s when it waits for CI and no gap is given', async () => {
    const c = clock();
    await waitFor({ ci: 's', gh: ghSeq([runs([])]), timeout: 60, now: c.now, delay: c.delay });
    assert.deepEqual(c.delays, [15000, 15000, 15000, 15000]);
  });

  // WaitFor / edge
  it('should wait only the time that is left when the next gap would pass the timeout', async () => {
    const c = clock();
    await waitFor({ file: 'never.txt', cwd: tmpdir(), timeout: 1, every: 0.333, now: c.now, delay: c.delay });
    assert.deepEqual(c.delays, [333, 333, 333, 1]);
  });

  // WaitFor / happy
  it('should give the seconds it waited to one decimal when the state is reached', async () => {
    const c = clock();
    const r = await waitFor({ ci: 's', gh: ghSeq([runs([{ status: 'queued' }]), runs([{ status: 'completed' }])]), every: 1.25, now: c.now, delay: c.delay });
    assert.deepEqual(r, { ok: true, state: 'ci s: 1 check runs completed', seconds: 1.3 });
  });
});

describe('the options', () => {
  // WaitFor / edge
  it('should accept pid 1 and wait on it when the pid is the lowest one', async () => {
    assert.deepEqual(await waitFor({ pid: 1, timeout: 0 }), { ok: false, why: 'timeout after 0 s: pid 1 ended was not reached' });
  });

  // WaitFor / fail
  it('should throw a usage error when no state, two states or a number that is not valid are given', async () => {
    await assert.rejects(waitFor({}), UsageError);
    await assert.rejects(waitFor({ file: 'a', pid: 1 }), /one of --file, --pid, --cmd or --ci/);
    for (const o of [{ pid: 'x' }, { pid: 0 }, { pid: 1.5 }, { file: 'a', timeout: -1 }, { file: 'a', timeout: 'x' }, { file: 'a', timeout: NaN }, { file: 'a', timeout: Infinity }, { file: 'a', every: 0 }, { file: 'a', every: -1 }, { file: 'a', every: 'x' }, { file: '' }, { ci: '' },
      { file: process.execPath, timeout: 2147484 }, { file: process.execPath, every: 2147483.5 }, { cmd: 'true', timeout: 1e12 }])
      await assert.rejects(waitFor(o), UsageError, JSON.stringify(o));
  });

  // WaitFor / happy
  it('should give each state, the timeout, the gap and the folder when the command line names them', () => {
    assert.deepEqual(parseArgs(['--file', 'a', '--timeout', '30', '--every', '0.5', '--cwd', '/x']), { file: 'a', timeout: 30, every: 0.5, cwd: '/x' });
    assert.deepEqual(parseArgs(['--pid', '42']), { pid: 42 });
    assert.deepEqual(parseArgs(['--cmd', 'test -f x']), { cmd: 'test -f x' });
    assert.deepEqual(parseArgs(['--ci', 'abc']), { ci: 'abc' });
  });

  // WaitFor / edge
  it('should print one error line and give exit 3 when the wait fails with an error that is not a usage error', async () => {
    const printed = [];
    const code = await main(['--file', 'a'], s => printed.push(s), async () => { throw new TypeError('a bug\nat x'); });
    assert.deepEqual([code, printed], [3, ['{"ok":false,"why":"error: TypeError: a bug at x"}\n']]);
    const thrown = [];
    assert.equal(await main(['--file', 'a'], s => thrown.push(s), async () => { throw 'plain'; }), 3); // eslint-disable-line no-throw-literal
    assert.deepEqual(thrown, ['{"ok":false,"why":"error: plain"}\n']);
  });

  // WaitFor / edge
  it('should accept a timeout and a gap of 2147483 s when they are the largest a timer can hold', async () => {
    const dir = temp();
    try {
      writeFileSync(join(dir, 'a'), '');
      assert.equal((await waitFor({ file: 'a', cwd: dir, timeout: 2147483, every: 2147483 })).ok, true);
    } finally { rmSync(dir, { recursive: true, force: true }); }
    const printed = [];
    assert.equal(await main(['--file', process.execPath, '--timeout', '2147484'], s => printed.push(s)), 2);
    assert.match(printed[0], /--timeout must be a number of seconds, 0 to 2147483/);
  });

  // WaitFor / happy
  it('should print the result line and give exit 1 when the in-process CLI times out', async () => {
    const printed = [];
    const code = await main(['--file', 'a', '--timeout', '7'], s => printed.push(s), async o => ({ ok: false, why: `timeout after ${o.timeout} s` }));
    assert.deepEqual([code, printed], [1, ['{"ok":false,"why":"timeout after 7 s"}\n']]);
  });

  // WaitFor / fail
  it('should throw a usage error when the command line has an unknown option or a missing value', () => {
    assert.throws(() => parseArgs(['--nope', 'x']), /^Error: unknown argument --nope$/);
    assert.throws(() => parseArgs(['--nope']), UsageError);
    assert.throws(() => parseArgs(['--file']), /--file needs a value/);
    assert.throws(() => parseArgs(['stray']), UsageError);
  });
});
