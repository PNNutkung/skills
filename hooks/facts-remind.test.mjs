// The reminder of the gather-facts skill (ADR 0041 A2), in-process on temp git repos, and the hook as a process.
//   node --test hooks/facts-remind.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMMON, TMP, env, feature, fresh, git, init, mergeMain, ok, onMain, save } from '../skills/gather-facts/fixtures/repos.mjs';
import { handle, loadMods } from './facts-remind.mjs';

const HOOK = join(dirname(fileURLToPath(import.meta.url)), 'facts-remind.mjs');
const start = (cwd, more = {}) => handle({ hook_event_name: 'SessionStart', source: 'startup', cwd }, { ...env, ...more });
const after = (cwd, command, tool = 'Bash') => handle({ hook_event_name: 'PostToolUse', tool_name: tool, tool_input: { command }, cwd }, env);
const textOf = r => { assert.equal(r.code, 0, r.stderr); return r.stdout?.hookSpecificOutput.additionalContext ?? null; };
const NOW = /gather the facts with the gather-facts skill before you brainstorm, grill, design or change code\./;

describe('at session start', () => {
  // Remind / happy
  it('should tell to gather the facts first when the branch has none', () => {
    const root = feature(), r = start(join(root, 'src'));
    assert.equal(r.stdout.hookSpecificOutput.hookEventName, 'SessionStart');
    assert.match(textOf(r), NOW);
    assert.match(textOf(r), /^The branch feat\/x has no facts yet: .*\nWhat is missing: node ".*facts\.mjs" status$/);
  });

  // Remind / edge
  it('should say what is wrong when a part is missing or old, and to make a branch when the default branch is checked out', async () => {
    const root = feature();
    await ok(root, ...save('common', { ...COMMON, kind: 'bug' }));
    assert.match(textOf(start(root)), /^The branch feat\/x has facts with a missing part: /);
    await ok(root, ...save('common', COMMON, 1));
    mergeMain(root, 'src/a.js', 'x\nfunction add\n');
    assert.match(textOf(start(root)), /^The branch feat\/x has facts that the default branch made old: /);
    assert.match(textOf(start(onMain())), /^main is the default branch: for new work make a new branch first, then gather the facts with .*\.$/);
  });

  // Remind / fail
  it('should print nothing when the facts pass, the user skipped them, or there is no branch to work on', async () => {
    const done = feature(), skipped = feature(), loose = feature();
    await ok(done, ...save('common', COMMON));
    await ok(skipped, 'skip', '--words', 'x', '--reason', 'y');
    git(loose, 'checkout', '-q', '--detach');
    for (const root of [done, skipped, loose, TMP, init('odd')]) assert.equal(textOf(start(root)), null, root);
  });

  // Remind / edge
  it('should follow the flag when it is false or not valid', () => {
    const root = feature();
    assert.equal(textOf(start(root, { FACTS_GUARD_ENABLED: 'false' })), null);
    assert.deepEqual(start(root, { FACTS_GUARD_ENABLED: 'no' }), { code: 2, stderr: 'facts-remind: FACTS_GUARD_ENABLED=no is not valid: use true or false' });
    assert.equal(start(TMP, { FACTS_GUARD_ENABLED: 'no' }).code, 0);
  });
});

describe('after a command', () => {
  // Remind / happy
  it('should remind when the command made the branch that is checked out', () => {
    const root = feature(), tree = fresh('tree');
    const r = after(root, 'git fetch && git switch -c feat/x origin/main');
    assert.equal(r.stdout.hookSpecificOutput.hookEventName, 'PostToolUse');
    assert.match(textOf(r), /^The branch feat\/x has no facts yet/);
    for (const line of ['git checkout -qb feat/x', 'git branch feat/x && git switch feat/x', 'if true; then git switch -c feat/x; fi']) assert.match(textOf(after(root, line)) ?? '', /has no facts yet/, line);
    assert.match(textOf(after(root, 'git checkout -b "$NAME"')), /^The branch feat\/x has no facts yet/);
    git(root, 'worktree', 'add', '-q', '-b', 'feat/tree', tree);
    assert.match(textOf(after(root, `git worktree add "${tree}" -b feat/tree`)), /^The branch feat\/tree has no facts yet/);
    assert.match(textOf(after('/usr', `cd "${root}" && git switch -c feat/x`)), /^The branch feat\/x has no facts yet/);
  });

  // Remind / fail
  it('should print nothing when no branch was made, it is not checked out, or it has facts', async () => {
    const root = feature();
    for (const command of ['git status', 'git switch main', 'git switch -c other']) assert.equal(textOf(after(root, command)), null, command);
    assert.equal(textOf(after(root, 'git switch -c feat/x', 'Read')), null);
    assert.equal(textOf(after(onMain(), 'git switch -c main')), null);
    assert.deepEqual(handle({ hook_event_name: 'Stop', cwd: root }, env), { code: 0 });
    assert.deepEqual(handle(null, env), { code: 0 });
    await ok(root, ...save('common', COMMON));
    assert.equal(textOf(after(root, 'git switch -c feat/x')), null);
  });
});

const spawn = (script, input, more = {}) => spawnSync(process.execPath, [script], { input: typeof input === 'string' ? input : JSON.stringify(input), env: { ...env, ...more }, encoding: 'utf8' });

// Remind / happy
// allow: Blank Remind
// flags: defaults
it('should print the reminder when the hook runs as a process with no flag set', () => {
  const r = spawn(HOOK, { hook_event_name: 'SessionStart', cwd: feature() });
  assert.equal(r.status, 0);
  assert.match(JSON.parse(r.stdout).hookSpecificOutput.additionalContext, NOW);
});

// Remind / edge
it('should not stop the session when the payload is broken or the hook is copied without its skill', async () => {
  const broken = spawn(HOOK, '{');
  assert.deepEqual([broken.status, broken.stdout], [0, '']);
  assert.match(broken.stderr, /^facts-remind: /);
  const input = { hook_event_name: 'SessionStart', cwd: feature() }, alone = fresh('alone');
  const bad = spawn(HOOK, input, { FACTS_GUARD_ENABLED: 'no' });
  assert.deepEqual([bad.status, bad.stdout, bad.stderr], [2, '', 'facts-remind: FACTS_GUARD_ENABLED=no is not valid: use true or false\n']);
  assert.equal(await loadMods(alone), null);
  assert.deepEqual(handle(input, env, null), { code: 0 });
  mkdirSync(alone); cpSync(HOOK, join(alone, 'facts-remind.mjs'));
  const r = spawn(join(alone, 'facts-remind.mjs'), input);
  assert.deepEqual([r.status, r.stdout, r.stderr], [0, '', '']);
});
