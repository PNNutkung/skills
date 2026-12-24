// The guard of the gather-facts skill (ADR 0041), in-process on temp git repos, and the hook as a process.
//   node --test hooks/facts-guard.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, symlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ADR, BUG, COMMON, TMP, commit, env, feature, fresh, git, init, mergeMain, ok, onMain, put, save } from '../skills/gather-facts/fixtures/repos.mjs';
import { isFree, judge, respond } from './facts-guard.mjs';

const HOOK = join(dirname(fileURLToPath(import.meta.url)), 'facts-guard.mjs');
const write = (root, file, tool = 'Write', cwd = root) => ({ hook_event_name: 'PreToolUse', tool_name: tool, tool_input: { [tool === 'NotebookEdit' ? 'notebook_path' : 'file_path']: file }, cwd });
const bash = (root, command) => ({ hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command }, cwd: root });
const deny = (input, more = {}) => judge(input, { ...env, ...more })?.deny ?? null;

describe('facts-guard on a branch', () => {
  // Guard / happy
  it('should deny the first change of product code when the branch has no facts', () => {
    const root = feature();
    for (const tool of ['Edit', 'Write', 'MultiEdit', 'NotebookEdit']) assert.match(deny(write(root, join(root, 'src/a.js'), tool)), /^src\/a\.js is product code, and the branch feat\/x has no facts yet\. Use the gather-facts skill first: node ".*facts\.mjs" template --part common, then save\. Only the user can skip this\. FACTS_GUARD_ENABLED=false turns this guard off\.$/, tool);
    for (const line of ['echo x > src/a.js', 'sed -i s/a/b/ src/a.js', 'cat x | tee new/dir/c.js', 'cp /tmp/a.js src', 'cp /tmp/a.js src/', `cd /tmp && echo > "${root}/src/a.js"`, 'cd src && echo > a.js', 'touch Makefile', 'ls; echo > docs.js']) assert.match(deny(bash(root, line)) ?? '', /is product code/, line);
  });

  // Guard / edge
  it('should allow product code when the facts are there', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON));
    assert.equal(judge(write(root, join(root, 'src/a.js')), env), null);
    assert.equal(judge(bash(root, 'echo > src/a.js'), env), null);
  });

  // Skip / happy
  it('should allow product code when the user skipped the facts', async () => {
    const root = feature();
    await ok(root, 'skip', '--words', 'no facts', '--reason', 'a typo');
    assert.equal(judge(write(root, 'src/a.js'), env), null);
  });

  // Cause / fail
  it('should keep product code closed when a bug has no root cause yet', async () => {
    const root = feature();
    await ok(root, ...save('common', { ...COMMON, kind: 'bug' }));
    assert.match(deny(write(root, 'src/a.js')), /has facts, but this part is missing: bug\. Gather it first: node ".*" template --part bug, then save\./);
    assert.equal(deny(write(root, 'src/a.test.js')), null, 'a test that shows the bug is free');
  });

  // Cause / happy
  it('should open product code when the root cause has evidence, or the user answered', async () => {
    for (const bug of [BUG, { notReproduced: { tried: ['ran it'], answer: 'go on' } }]) {
      const root = feature();
      await ok(root, ...save('common', { ...COMMON, kind: 'bug' })); await ok(root, ...save('bug', bug));
      assert.equal(deny(write(root, 'src/a.js')), null);
    }
  });

  // Stale / happy
  it('should close product code again when the default branch changed a cited file', async () => {
    const root = feature();
    await ok(root, ...save('common', { ...COMMON, decisions: [ADR] }));
    mergeMain(root, 'src/a.js', 'x\nfunction add\n');
    assert.match(deny(write(root, 'src/a.js')), /has old facts: the default branch changed src\/a\.js\. Read these files again\. When the facts are still right: node ".*" recheck --part common --rev 1, else save the part again\./);
    await ok(root, 'recheck', '--part', 'common', '--rev', '1');
    assert.equal(deny(write(root, 'src/a.js')), null);
  });

  // Old / happy
  it('should warn once and deny nothing when the branch has product commits and no facts', () => {
    const root = feature();
    put(root, 'src/c.js', 'c\n'); commit(root, 'work');
    const first = judge(write(root, 'src/a.js'), env);
    assert.match(first.warn, /^the branch feat\/x has product commits and no facts, so it goes on without them\. .* This is the only warning\. FACTS_GUARD_ENABLED=false turns this guard off\.$/);
    assert.equal(first.deny, undefined);
    assert.equal(judge(bash(root, 'echo > src/a.js'), env), null);
  });

  // Old / fail
  it('should deny when the commits of the branch hold only docs and tests, or facts were started', async () => {
    const docs = feature();
    put(docs, 'docs/x.md', 'x\n'); put(docs, 'test/a.js', 'x\n'); commit(docs, 'docs');
    assert.match(deny(write(docs, 'src/a.js')), /has no facts yet/);
    const begun = feature();
    put(begun, 'src/c.js', 'c\n'); commit(begun, 'work');
    await ok(begun, ...save('bug', BUG));
    assert.match(deny(write(begun, 'src/a.js')), /this part is missing: common/);
  });
});

describe('facts-guard on the default branch', () => {
  // Main / happy
  it('should always deny product code when the default branch is checked out', async () => {
    const root = onMain();
    assert.equal(deny(write(root, 'src/a.js')), 'src/a.js is product code, and main is the default branch. Make a new branch first (git switch -c <name>), then gather the facts. FACTS_GUARD_ENABLED=false turns this guard off.');
    await ok(root, ...save('common', COMMON));
    assert.match(deny(write(root, 'src/a.js')), /main is the default branch/, 'facts do not open it');
    assert.equal(deny(write(root, 'docs/a.md')), null);
  });

  // Main / edge
  it('should say to run the branch command alone when one line makes a branch and writes', () => {
    const root = onMain();
    assert.match(deny(bash(root, 'git switch -c x && echo > src/a.js')), /This line makes a branch and writes at once: run the branch command alone first\. FACTS/);
    assert.doesNotMatch(deny(bash(root, 'echo > src/a.js')), /at once/);
  });

  // Main / edge
  it('should hold a repo with no commits to the same rule, and be silent when no default branch is known', () => {
    assert.match(deny(write(init('main'), 'a.js')), /main is the default branch/);
    assert.equal(deny(write(init('odd'), 'a.js')), null);
    const loose = feature();
    git(loose, 'checkout', '-q', '--detach');
    assert.equal(deny(write(loose, 'src/a.js')), null);
  });
});

describe('what needs no facts', () => {
  // Free / happy
  it('should be free when a file is docs, Markdown in the root or a test', () => {
    for (const f of ['docs/a.js', 'README.md', 'notes.MD', 'test/a.js', 'src/tests/b.py', 'a/__tests__/x.ts', 'spec/x.rb', 'e2e/x.ts', 'src/a.test.ts', 'src/a.spec.js', 'pkg/test_a.py', 'test_a.py', 'pkg/a_test.go', 'x_spec.rb']) assert.equal(isFree(f), true, f);
    for (const f of ['src/a.js', 'src/README.md', 'skills/x/SKILL.md', 'mydocs/a.js', 'src/docs/a.js', 'latest/a.js', 'src/contest.js', 'src/test.js', 'test_a.js', 'a.test.d/x.js', 'Makefile']) assert.equal(isFree(f), false, f);
  });

  // Free / happy
  it('should allow a line or a tool when it changes no product file', () => {
    const root = feature();
    put(root, '.gitignore', 'build/\n*.log\n');
    for (const line of ['cat src/a.js', 'npm test 2>&1', 'git commit -m "a > b"', 'echo > /tmp/x', 'echo > $OUT/x', 'echo > docs/x', 'touch src/a.test.js', 'cp /tmp/x.md .', 'cp src/a.js docs', 'mv a.js /tmp', 'npm run x > out.log', 'mkdir -p build && echo > build/x.js', 'cp $A src', 'cp /tmp/$A src/', 'echo > .git/x', 'cd /tmp && echo > src/a.js']) assert.equal(judge(bash(root, line), env), null, line);
    for (const input of [write(root, 'src/a.js', 'Read'), write(root, undefined), write(root, ''), write(root, '/tmp/x.js'), write(root, '~/x.js')]) assert.equal(judge(input, env), null);
  });

  // Free / edge
  it('should judge a file by the repo where the session works when it is in another folder', () => {
    const root = feature(), other = feature(), tree = fresh('tree');
    assert.equal(deny(write(root, join(other, 'src/a.js'))), null, 'another repo');
    git(root, 'worktree', 'add', '-q', '-b', 'try', tree);
    assert.equal(deny(write(root, join(tree, 'src/a.js'))), null, 'a worktree outside the repo');
    assert.match(deny(write(tree, 'src/a.js')), /branch try has no facts/);
    git(root, 'worktree', 'add', '-q', '-b', 'inner', join(root, '.trees/inner'));
    assert.match(deny(write(root, '.trees/inner/src/a.js')), /branch inner has no facts/);
    assert.match(deny(write(root, join(root, 'src/a.js'), 'Write', dirname(root))), /has no facts/, 'the session is in the folder above');
    assert.match(deny(write(root, join(root, 'src/a.js'), 'Write', '/usr'), { CLAUDE_PROJECT_DIR: root }), /has no facts/, 'the shell went to another folder');
    assert.equal(deny(write(root, join(root, 'src/a.js'), 'Write', '/usr')), null);
  });

  // Guard / edge
  it('should judge each repo of a line when it writes to more than one', async () => {
    const open = feature(), closed = feature();
    await ok(open, ...save('common', COMMON));
    const line = `echo > ${JSON.stringify(join(open, 'src/a.js'))}; echo > ${JSON.stringify(join(closed, 'src/a.js'))}`;
    assert.match(deny(bash(TMP, line)), /has no facts yet/);
    put(open, 'src/c.js', 'c\n');
    const old = feature(); put(old, 'src/c.js', 'c\n'); commit(old, 'work');
    assert.match(judge(bash(TMP, `echo > ${JSON.stringify(join(old, 'x.js'))}; echo > ${JSON.stringify(join(open, 'x.js'))}`), env).warn, /has product commits/);
  });

  // Guard / edge
  it('should see the product file when the folder is a link', () => {
    const root = feature(), link = fresh('link');
    symlinkSync(root, link);
    assert.match(deny(write(link, join(link, 'src/a.js'))), /^src\/a\.js is product code/);
    symlinkSync(join(root, 'src'), join(root, 'docs/src'));
    assert.match(deny(write(root, 'docs/src/a.js')), /^src\/a\.js is product code/);
  });
});

describe('the hook', () => {
  // Guard / fail
  it('should deny with the fix when the flag is not valid, and allow all when it is false', () => {
    const root = onMain();
    assert.equal(deny(write(root, 'src/a.js'), { FACTS_GUARD_ENABLED: 'off' }), 'FACTS_GUARD_ENABLED=off is not valid: use true or false (shell or settings.json env)');
    assert.equal(deny(write(root, 'docs/a.md'), { FACTS_GUARD_ENABLED: 'off' }), null);
    assert.equal(deny(write(root, 'src/a.js'), { FACTS_GUARD_ENABLED: 'false' }), null);
  });

  // Old / edge
  it('should show the warning to the user and to the agent when it does not deny', () => {
    const root = feature();
    put(root, 'src/c.js', 'c\n'); commit(root, 'work');
    const out = JSON.parse(respond(JSON.stringify(write(root, 'src/a.js')), env));
    assert.match(out.systemMessage, /^facts-guard: the branch feat\/x has product commits/);
    assert.deepEqual(out.hookSpecificOutput, { hookEventName: 'PreToolUse', additionalContext: out.systemMessage });
  });

  // Guard / edge
  it('should print nothing when the payload is broken or the hook is copied without its skill', () => {
    for (const raw of ['', '{', 'null', '{}', '{"tool_name":"Bash"}', '{"tool_name":"Write","cwd":"/"}']) assert.equal(respond(raw, env), '', raw);
    const root = feature(), alone = fresh('alone');
    mkdirSync(alone); cpSync(HOOK, join(alone, 'facts-guard.mjs'));
    const r = spawnSync(process.execPath, [join(alone, 'facts-guard.mjs')], { input: JSON.stringify(write(root, 'src/a.js')), env, encoding: 'utf8' });
    assert.deepEqual([r.status, r.stdout, r.stderr], [0, '', '']);
  });
});

// Guard / happy
// flags: defaults
it('should print the denial and exit 0 when the hook runs as a process with no flag set', () => {
  const root = feature(), link = `${fresh('hook')}.mjs`;
  symlinkSync(HOOK, link);
  for (const script of [HOOK, link]) {
    const r = spawnSync(process.execPath, [script], { input: JSON.stringify(write(root, 'src/a.js')), env, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const { hookEventName, permissionDecision, permissionDecisionReason } = JSON.parse(r.stdout).hookSpecificOutput;
    assert.deepEqual([hookEventName, permissionDecision], ['PreToolUse', 'deny']);
    assert.match(permissionDecisionReason, /^facts-guard: src\/a\.js is product code/);
  }
});
