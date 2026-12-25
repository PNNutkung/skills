// The blank-source run of the test-quality check (ADR 0028 A24, DoD Blank and E2eSkip): blankRun({repo, file, lang, testCmd}) runs one changed test file
// once more with every source module it imports replaced by a stub whose exports throw (stub-loader.mjs for Node, stub/sitecustomize.py for Python), and
// gives a Blank finding for each test that still passes: it does not use the code. A file whose tests take a browser or app fixture (page, request, cy,
// browser, context) is e2e and skips the run. The run never edits the repo: the per-test report goes to a temp folder under os.tmpdir().
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allowedAt } from './allow.mjs';
import { parseTests } from './parse.mjs';
import { testResults } from './results.mjs';
import { ownRunner, runnerSetup, shq } from './runner-stub.mjs';

export const E2E_FIXTURES = new Set(['page', 'request', 'cy', 'browser', 'context']);
const PY_E2E_FIXTURES = new Set([...E2E_FIXTURES].filter(f => f !== 'request')); // pytest's own `request` fixture (FixtureRequest) drives no browser
export const LOADER_URL = new URL('./stub-loader.mjs', import.meta.url).href;
export const STUB_DIR = fileURLToPath(new URL('./stub', import.meta.url));
const FIX = 'assert on what the code under test returns or changes; a test that passes with every imported source module stubbed checks no code';
const NO_REPORT = 'no per-test report for this runner: the exit code decided for the whole file';
const KILL_GRACE_MS = 5000;

export { shq };

/** Whether a parsed test file drives a browser or an app (any test takes a page, request, cy, browser or context fixture; in Python not request). */
export const isE2e = parsed => {
  const fixtures = parsed.lang === 'py' ? PY_E2E_FIXTURES : E2E_FIXTURES;
  return parsed.tests.some(t => t.fixtures.some(f => fixtures.has(f)));
};

/** The test command with a per-test report written to `out`: {cmd, format} (format null when the runner has no report this check knows). */
export function reporterFor(cmd, out) {
  if (/\bnode\b[^|;&]*\s--test(\s|$)/.test(cmd)) {
    return { cmd: cmd.replace(/(\s--test)(?=\s|$)/, t => `${t} --test-reporter=junit ${shq(`--test-reporter-destination=${out}`)}`), format: 'junit' };
  }
  if (/\bvitest\b/.test(cmd)) return { cmd: `${cmd} --reporter=junit ${shq(`--outputFile=${out}`)}`, format: 'junit' };
  if (/\bjest\b/.test(cmd)) return { cmd: `${cmd} --json ${shq(`--outputFile=${out}`)}`, format: 'jest-json' };
  if (/\bpytest\b/.test(cmd)) return { cmd: `${cmd} ${shq(`--junitxml=${out}`)} -p no:cacheprovider`, format: 'junit' };
  return { cmd, format: null };
}

/** The environment of the stubbed run: env plus the stub for the file's language and TQ_STUB_ROOT. */
export function stubEnv({ lang, root, env: given }) {
  const { NODE_TEST_CONTEXT, ...env } = given; // set when this runs inside node --test: a nested node --test would then report to it, not to the file
  void NODE_TEST_CONTEXT;
  if (lang === 'py') {
    return { ...env, PYTHONPATH: env.PYTHONPATH ? `${STUB_DIR}${delimiter}${env.PYTHONPATH}` : STUB_DIR, PYTHONDONTWRITEBYTECODE: '1', TQ_STUB_ROOT: root };
  }
  return { ...env, NODE_OPTIONS: env.NODE_OPTIONS ? `${env.NODE_OPTIONS} --import=${LOADER_URL}` : `--import=${LOADER_URL}`, TQ_STUB_ROOT: root };
}

/** Whether a parsed test touches a changed line (changed: a Set of lines, or null for every line). */
export const inScope = (t, changed) => !changed || Array.from({ length: t.end - t.start + 1 }, (_, i) => t.start + i).some(l => changed.has(l));

/** Blank findings from per-test results: each passed result whose test is in scope (a name the parser cannot place counts only when changed is null) and
 * has no `allow: Blank <id>` tag with a valid id (allow: the valid allow ids) above it. */
export function blankFindings({ file, parsed, results, changed, allow }) {
  const valid = new Set(allow);
  const out = [];
  for (const r of results) {
    if (r.status !== 'passed') continue;
    const test = parsed.tests.find(t => t.name === r.name || t.name === r.name.replace(/\[.*\]$/s, ''));
    if (test ? !inScope(test, changed) || allowedAt(parsed, test.start, 'Blank', valid) : changed) continue;
    out.push({ check: 'Blank', file, line: test ? test.line : 1, message: `${r.name} still passes with every imported source module replaced by a stub that throws`, fix: FIX });
  }
  return out;
}

// A run is in its own process group (detached), so a SIGINT, SIGTERM or SIGHUP to this process does not reach it. While any run or temp folder is live,
// this process traps those signals: it kills every live group, removes the live temp folders, then raises the signal again (when no other handler is
// left), so the process still ends by that signal.
const TRAPPED = ['SIGINT', 'SIGTERM', 'SIGHUP'];
const groups = new Set(), temps = new Set();
function onSignal(sig) {
  for (const pid of groups) { try { process.kill(-pid, 'SIGKILL'); } catch { /* gone */ } }
  for (const d of temps) rmSync(d, { recursive: true, force: true });
  groups.clear(); temps.clear();
  for (const s of TRAPPED) process.removeListener(s, onSignal);
  if (!process.listenerCount(sig)) process.kill(process.pid, sig);
}
const track = (set, v) => { if (!groups.size && !temps.size) for (const s of TRAPPED) process.on(s, onSignal); set.add(v); };
const untrack = (set, v) => { if (set.delete(v) && !groups.size && !temps.size) for (const s of TRAPPED) process.removeListener(s, onSignal); };

/** A new temp folder under os.tmpdir() that a signal to this process removes too; dropTemp removes it. */
export function tempDir(prefix) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  track(temps, dir);
  return dir;
}
export function dropTemp(dir) {
  rmSync(dir, { recursive: true, force: true });
  untrack(temps, dir);
}

/** Runs a shell line in its own process group; after `timeout` seconds the group gets SIGTERM, and SIGKILL `grace` ms later (default 5000); it
 * ends when no process of the group is left (at most 1 s after the SIGKILL), so the next run is not beside an old one. A signal to
 * this process kills the group at once (see onSignal). -> Promise<{exit}> (null when killed or not started) */
export function runShell(cmd, { cwd, env, timeout, grace = KILL_GRACE_MS }) {
  return new Promise(done => {
    const p = spawn('sh', ['-c', cmd], { cwd, env, stdio: 'ignore', detached: true });
    if (p.pid) track(groups, p.pid);
    const kill = sig => { try { process.kill(-p.pid, sig); } catch { /* gone */ } };
    let killBy = null;
    const timer = setTimeout(() => { killBy = Date.now() + grace + 1000; kill('SIGTERM'); setTimeout(() => kill('SIGKILL'), grace).unref(); }, timeout * 1000);
    const end = exit => { clearTimeout(timer); untrack(groups, p.pid); done({ exit }); };
    p.on('error', () => end(null));
    const alive = () => { try { process.kill(-p.pid, 0); return true; } catch { return false; } };
    const ended = code => { if (killBy !== null && Date.now() < killBy && alive()) setTimeout(ended, 20, code); else end(code); };
    p.on('close', ended);
  });
}

/**
 * repo: the work tree; file: the test file (repo path); lang: its parseTests lang; testCmd: the run's test command with {file}; changed: the changed lines
 * of the file (null = all); text: the file's text (default: read it); env: the base environment; timeout: seconds (default 120); allow: the valid allow ids.
 * jest and vitest load modules through their own module system, which the Node hook does not reach: they get a temp config instead (runner-stub.mjs).
 * -> {skipped: 'e2e'}, {skipped: 'runner', reason} (jest or vitest with no config this run can make) or {findings, passed: [name], exit, note?}
 */
export async function blankRun({ repo, file, lang, testCmd, changed = null, text, env = process.env, timeout = 120, allow }) {
  const parsed = parseTests(text ?? readFileSync(join(repo, file), 'utf8'), lang);
  if (isE2e(parsed)) return { skipped: 'e2e' };
  const root = realpathSync(repo);
  const tmp = tempDir('tq-blank-');
  try {
    const own = ownRunner(testCmd);
    const setup = own ? runnerSetup({ repo: root, cmd: testCmd, dir: tmp }) : { cmd: testCmd };
    if (setup.error) return { skipped: 'runner', reason: setup.error };
    const out = join(tmp, 'report');
    const { cmd, format } = reporterFor(setup.cmd, out);
    const { NODE_TEST_CONTEXT, ...plain } = env;
    void NODE_TEST_CONTEXT;
    const r = await runShell(cmd.replaceAll('{file}', () => shq(file)), { cwd: root, env: own ? plain : stubEnv({ lang, root, env }), timeout });
    let results;
    let note;
    if (format) {
      try { results = testResults(readFileSync(out, 'utf8'), format); } catch { results = []; }
    } else {
      note = NO_REPORT;
      results = r.exit === 0 ? parsed.tests.map(t => ({ name: t.name, status: 'passed' })) : [];
    }
    const findings = blankFindings({ file, parsed, results, changed, allow });
    return { findings, passed: results.filter(x => x.status === 'passed').map(x => x.name), exit: r.exit, ...(note && { note }) };
  } finally {
    dropTemp(tmp);
  }
}
