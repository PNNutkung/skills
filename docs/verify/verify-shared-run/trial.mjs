// The real trial of ADR 0043: the plugin from before the change and the one of this commit do the same work on the same sample project.
//   node docs/verify/verify-shared-run/trial.mjs --base <commit before the change>     before and after, with the wall times
//   node docs/verify/verify-shared-run/trial.mjs --flag                                only this commit, with VERIFY_SHARED_RUN_ENABLED as it is set now
// Sample 1: 16 DoD items that one test file proves (about 1 s of CPU work, one line in a log outside the repo for each start).
// Sample 2: 4 test files that each wait up to 3 s for the others, so the log shows how many ran at the same time.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { makeRepo } from '../../../skills/verify/fixture.mjs';

const ROOT = resolve(import.meta.dirname, '../../..'), FLAG = 'VERIFY_SHARED_RUN_ENABLED';
const flagMode = process.argv.includes('--flag'), base = process.argv[process.argv.indexOf('--base') + 1];
const tmp = mkdtempSync(join(tmpdir(), 'shared-trial-')), trash = [tmp];
const lines = f => readFileSync(f, 'utf8').split('\n').filter(Boolean);

/** The files of a commit in a folder of their own. */
function pluginAt(commit) {
  const dir = join(tmp, 'before');
  mkdirSync(dir);
  execFileSync('tar', ['-x', '-C', dir], { input: execFileSync('git', ['archive', commit], { cwd: ROOT, maxBuffer: 1 << 28 }) });
  return dir;
}

function verifyRun(plugin, count) {
  const ids = Array.from({ length: count }, (_, i) => `AC${i + 1}`), run = 'node --test suite.test.mjs';
  const fx = makeRepo({ files: {
    'docs/adr/0001-demo.md': `---\ndod: demo\n---\n# 1. Demo\n\n## Definition of done\n\n${ids.map(i => `- [ ] ${i} (happy): works (A1)`).join('\n')}\n\n- verify env: [cloud] this container\n`,
    'suite.test.mjs': `import { test } from 'node:test';\nimport { appendFileSync } from 'node:fs';\nappendFileSync(process.env.STARTS_LOG, 'start\\n');\nwhile (process.cpuUsage().user < 1e6);\n${ids.map(i => `// ${i} / happy\ntest('should do part ${i.slice(2)} when asked', () => {});`).join('\n')}\n`,
  } });
  trash.push(fx.base);
  const log = join(fx.base, 'starts.log');
  writeFileSync(log, '');
  const env = { ...process.env, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: 'trial', VERIFY_REVIEW_HTML_ENABLED: 'false', VERIFY_FACTS_CHECK_ENABLED: 'false', STARTS_LOG: log };
  delete env.NODE_TEST_CONTEXT;
  const cli = (...a) => spawnSync(process.execPath, [join(plugin, 'skills/verify/verify.mjs'), ...a], { cwd: fx.repo, env, encoding: 'utf8' });
  const opened = cli('open', '--slug', 'demo');
  if (opened.status !== 0) { process.stdout.write(opened.stdout + opened.stderr); return { exit: opened.status }; }
  writeFileSync(join(JSON.parse(opened.stdout).run, 'plan.json'), JSON.stringify({ items: ids.map(id => ({ id, env: 'cloud', run })) }));
  const t0 = performance.now(), r = cli('run'), sec = (performance.now() - t0) / 1000;
  return { exit: r.status, starts: lines(log).length, passed: JSON.parse(r.stdout).passed.length, sec: +sec.toFixed(1) };
}

async function timing(plugin, name) {
  const dir = join(tmp, name), files = ['a', 'b', 'c', 'd'].map(f => `${f}.test.mjs`), log = join(dir, 'log.txt');
  mkdirSync(dir);
  for (const f of files) {
    writeFileSync(join(dir, f), `import { appendFileSync, readFileSync } from 'node:fs';\nimport { test } from 'node:test';\nimport { setTimeout as wait } from 'node:timers/promises';\ntest('should see the others when they run at the same time', async () => {\n  appendFileSync('log.txt', '+\\n');\n  for (let i = 0; i < 60 && readFileSync('log.txt', 'utf8').split('+').length < 5; i++) await wait(50);\n  appendFileSync('log.txt', '-\\n');\n});\n`);
  }
  appendFileSync(log, '');
  const { timeFiles } = await import(pathToFileURL(join(plugin, 'rules/checks/test-time.mjs')).href);
  const t0 = performance.now(), out = await timeFiles({ files, cmd: 'node --test {file}', cwd: dir, caps: { file: 30, suite: null, fileWarn: 20, suiteWarn: null } });
  let now = 0, most = 0;
  for (const l of lines(log)) { now += l === '+' ? 1 : -1; most = Math.max(most, now); }
  return { files: out.length, together: most, sec: +((performance.now() - t0) / 1000).toFixed(1) };
}

try {
  if (flagMode) {
    const on = !/^false$/i.test(process.env[FLAG] ?? ''), r = verifyRun(ROOT, 3), want = on ? 1 : 3;
    if (r.starts === undefined) process.exitCode = r.exit;
    else {
      console.log(`3 items, shared runs ${on ? 'on' : 'off'}: ${r.starts} start(s), ${r.passed} passed`);
      const ok = r.exit === 0 && r.starts === want && r.passed === 3;
      console.log(`verdict: ${ok ? 'pass' : 'fail'}`);
      process.exitCode = ok ? 0 : 1;
    }
  } else {
    const old = pluginAt(base), cores = availableParallelism();
    const v = { before: verifyRun(old, 16), after: verifyRun(ROOT, 16) }, t = { before: await timing(old, 'time-before'), after: await timing(ROOT, 'time-after') };
    console.log(`cores: ${cores}; before = ${base}, after = the work tree`);
    for (const k of ['before', 'after']) {
      console.log(`verify, 16 items with one command, ${k}: ${v[k].starts} start(s), ${v[k].passed} passed, ${v[k].sec} s`);
      console.log(`timing check, 4 test files, ${k}: ${t[k].together} at the same time, ${t[k].sec} s`);
    }
    const ok = [v.before, v.after].every(x => x.exit === 0 && x.passed === 16) && v.before.starts === 16 && v.after.starts === 1 && t.before.together === 1 && t.after.together === Math.min(4, cores);
    console.log(`verdict: ${ok ? 'pass' : 'fail'}`);
    process.exitCode = ok ? 0 : 1;
  }
} finally {
  for (const d of trash) rmSync(d, { recursive: true, force: true });
}
