// End-to-end tests for the wait guard (ADR 0030 E2e): hooks/wait-guard.mjs runs as a process, reads a real PreToolUse payload on stdin and prints
// its decision; plus the hooks.json entry that starts it.
// flags: defaults — the first test runs the hook with WAIT_GUARD_ENABLED unset, the way a session starts.
//   node --test hooks/wait-guard.e2e.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const HOOK = join(HERE, 'wait-guard.mjs');
const baseEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'WAIT_GUARD_ENABLED'));
const real = command => ({
  session_id: 'e2e', transcript_path: '/tmp/t.jsonl', cwd: ROOT, permission_mode: 'default', hook_event_name: 'PreToolUse',
  tool_name: 'Bash', tool_input: { command, description: 'e2e', timeout: 120000 }, tool_use_id: 'toolu_e2e',
});
const runHook = (input, extra = {}) => {
  const r = spawnSync(process.execPath, [HOOK], { input: typeof input === 'string' ? input : JSON.stringify(input), env: { ...baseEnv, ...extra }, encoding: 'utf8' });
  return { status: r.status, stdout: r.stdout, out: r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null };
};

// E2e / happy
test('should print a deny line and exit 0 when the hook gets a real Bash payload with a sleep and the flag is unset', () => {
  const r = runHook(real('npm test && sleep 300 && gh run view'));
  assert.equal(r.status, 0);
  assert.equal(r.out.permissionDecision, 'deny');
  assert.match(r.out.permissionDecisionReason, /^wait-guard: a fixed sleep waits after the work ends \(ADR 0030\)/);
  assert.ok(r.out.permissionDecisionReason.includes(`node ${join(ROOT, 'lib', 'wait-for', 'wait-for.mjs')} --ci <sha>`));
});

// E2e / fail
test('should print nothing and exit 0 when the hook gets a real Bash payload with no wait', () => {
  const r = runHook(real('echo "sleep 5" && git status'));
  assert.deepEqual([r.status, r.stdout], [0, '']);
  // the same text as a real command is denied: the empty answer above comes from the parser, not from a hook that failed open
  assert.equal(runHook(real('sleep 5 && git status')).out.permissionDecision, 'deny');
});

// E2e / edge
// the hook's only import, the shell parser, is not on this path: bad JSON is allowed before any parse
// allow: Blank E2e
test('should print nothing and exit 0 when stdin is empty or not JSON', () => {
  for (const raw of ['', 'not json']) assert.deepEqual([runHook(raw).status, runHook(raw).stdout], [0, ''], raw);
});

// E2e / edge
// a closed stdin is allowed before any parse, so the stubbed parser is not on this path
// allow: Blank E2e
test('should print nothing and exit 0 when stdin is closed', () => {
  const r = spawnSync('sh', ['-c', `"${process.execPath}" "${HOOK}" 0<&-`], { env: baseEnv, encoding: 'utf8' });
  assert.deepEqual([r.status, r.stdout], [0, '']);
});

// E2e / edge
test('should deny a real Bash payload with inline code and allow a real Monitor payload with a sleep when both reach the hook', () => {
  assert.equal(runHook(real("python3 -c 'import time; time.sleep(9)'")).out.permissionDecision, 'deny');
  const monitor = { ...real(''), tool_name: 'Monitor', tool_input: { command: 'until test -f x; do sleep 2; done', description: 'wait' } };
  assert.deepEqual([runHook(monitor).status, runHook(monitor).stdout], [0, '']);
});

// E2e / edge
// it checks the module's own main guard on import; the parser it imports is never called
// allow: Blank E2e
test('should not read stdin or exit when another module imports the hook', () => {
  const code = `import(${JSON.stringify(pathToFileURL(HOOK).href)}).then(m => console.log(typeof m.findWaits))`;
  // with -e, argv[1] is the first extra argument: a name that is no file must not make the import act as the CLI either
  for (const extra of [[], [join(ROOT, 'no-such-file.mjs')]]) {
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', code, ...extra], { input: JSON.stringify(real('sleep 1')), env: baseEnv, encoding: 'utf8' });
    assert.deepEqual([r.status, r.stdout], [0, 'function\n'], extra.join());
  }
});

// Flag / happy
// the flag is read before any parse: with false the parser is not on this path
// allow: Blank Flag
test('should allow the sleep as a process when WAIT_GUARD_ENABLED is false (flags: off)', () => {
  assert.deepEqual([runHook(real('sleep 5'), { WAIT_GUARD_ENABLED: 'false' }).stdout], ['']);
});

// Flag / fail
// a bad flag value is denied before any parse, so the parser is not on this path
// allow: Blank Flag
test('should deny with the fix and exit 0 as a process when WAIT_GUARD_ENABLED is not valid', () => {
  const r = runHook(real('ls'), { WAIT_GUARD_ENABLED: 'yes' });
  assert.equal(r.status, 0);
  assert.match(r.out.permissionDecisionReason, /set WAIT_GUARD_ENABLED to true or false/);
});

// Flag / edge
// it reads the README, the flag owner table and plugin.json, which are data, not the hook
// allow: Blank Flag
test('should list WAIT_GUARD_ENABLED in the README flags table with default true and give it an owner when the flag check reads the repo', async () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /\| `WAIT_GUARD_ENABLED` \| `true` \\\| `false` \| `true` \| [^|]*hooks\/wait-guard\.mjs/);
  const { ownerOf } = await import(join(ROOT, 'rules', 'checks', 'flag-defaults-e2e.mjs'));
  assert.equal(ownerOf('WAIT_GUARD_ENABLED'), 'hooks');
  const plugin = JSON.parse(readFileSync(join(ROOT, '.claude-plugin', 'plugin.json'), 'utf8'));
  const [major, minor] = plugin.version.split('.').map(Number);
  assert.ok(major > 2 || (major === 2 && minor >= 29), `the wait guard ships in 2.29.0; plugin is ${plugin.version}`);
  assert.match(plugin.description, /wait guard/);
});

// Hooks / happy
// it reads hooks.json, the registration the DoD item names; the hook process runs in the Hooks / fail test
// allow: Blank Hooks
test('should start wait-guard.mjs on Bash before a tool runs when the plugin loads hooks.json', () => {
  const pre = JSON.parse(readFileSync(join(ROOT, 'hooks', 'hooks.json'), 'utf8')).hooks.PreToolUse;
  const mine = pre.filter(m => m.hooks.some(h => h.command.includes('hooks/wait-guard.mjs')));
  assert.equal(mine.length, 1);
  assert.equal(mine[0].matcher, 'Bash');
  assert.deepEqual(mine[0].hooks, [{ type: 'command', command: 'node "${CLAUDE_PLUGIN_ROOT}/hooks/wait-guard.mjs"', timeout: 5 }]);
});

// Hooks / edge
// it reads the order of the hooks.json entries, which is data, not the hook
// allow: Blank Hooks
test('should keep the zero-trust guard first and put the wait guard last when the entry is added', () => {
  const pre = JSON.parse(readFileSync(join(ROOT, 'hooks', 'hooks.json'), 'utf8')).hooks.PreToolUse;
  assert.match(pre[0].hooks[0].command, /zt-guard\.mjs/);
  assert.equal(pre.at(-1).hooks[0].command.includes('wait-guard.mjs'), true);
});

// Hooks / fail
test('should run the hook from the hooks.json command when CLAUDE_PLUGIN_ROOT is the plugin root', () => {
  const pre = JSON.parse(readFileSync(join(ROOT, 'hooks', 'hooks.json'), 'utf8')).hooks.PreToolUse;
  const cmd = pre.flatMap(m => m.hooks).find(h => h.command.includes('wait-guard.mjs')).command;
  const r = spawnSync('sh', ['-c', cmd], { input: JSON.stringify(real('sleep 1')), env: { ...baseEnv, CLAUDE_PLUGIN_ROOT: ROOT }, encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.equal(JSON.parse(r.stdout).hookSpecificOutput.permissionDecision, 'deny');
});
