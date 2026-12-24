// Tests for the exam-guard hook: verdict() runs in-process, and one test spawns the hook to cover stdin, the git mark and the JSON output (ADR 0035).
// Run: node --test .claude/hooks/exam-guard.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { main, verdict } from './exam-guard.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE = realpathSync(mkdtempSync(join(tmpdir(), 'exam-guard-')));
after(() => rmSync(BASE, { recursive: true, force: true }));

const ROOT = join(BASE, 'repo'), EXAM = join(BASE, 'skills-exam'), LINKED = join(BASE, 'linked');
for (const d of ['skills/alpha/fixtures', 'rules/checks', 'evals/alpha/one', 'tools/exam', '.claude/hooks', 'docs']) mkdirSync(join(ROOT, d), { recursive: true });
mkdirSync(join(EXAM, 'cases'), { recursive: true });
copyFileSync(join(HERE, '..', '..', 'tools', 'exam', 'settings.json'), join(ROOT, 'tools', 'exam', 'settings.json'));
writeFileSync(join(ROOT, 'skills', 'alpha', 'SKILL.md'), 'x\n');
symlinkSync(ROOT, LINKED, 'dir');
symlinkSync(join(ROOT, 'tools', 'exam', 'settings.json'), join(ROOT, 'docs', 'link.json'));
symlinkSync(join(ROOT, 'evals'), join(ROOT, 'docs', 'cases'), 'dir');

const ask = (tool_name, tool_input, mark = null, { cwd = ROOT, root = ROOT } = {}) => verdict({ tool_name, tool_input, cwd }, { root, mark });
const edit = (path, mark, where) => ask('Edit', { file_path: path }, mark, where);
const bash = (command, mark, where) => ask('Bash', { command }, mark, where);
const LOCKED = ['tools/exam/settings.json', 'tools/exam/new/deep.mjs', 'evals/alpha/one/prompt.md', 'evals/gamma/new/prompt.md', '.claude/hooks/exam-guard.mjs', '.claude/hooks/exam-guard.test.mjs', '.claude/settings.json', '.github/workflows/exam-lock.yml'];
const JUDGED = ['skills/alpha/SKILL.md', 'skills/alpha/x.test.mjs', 'skills/alpha/fixtures/f.md', 'skills/new/SKILL.md', 'rules/paths.md', '.claude/skills/improve/SKILL.md'];

describe('editing files', () => {
  // LockHook / fail
  it('should deny an edit of an exam file and name the open command when the branch has no mark', () => {
    for (const path of LOCKED) {
      assert.match(edit(join(ROOT, path), null) ?? 'allowed', /exam\.mjs open/, path);
      assert.match(edit(path, null) ?? 'allowed', /exam\.mjs open/, `relative ${path}`);
    }
  });

  // LockHook / fail
  it('should deny an edit of a skill or a rule and name the close command when the branch is an exam branch', () => {
    for (const mark of ['cases', 'hidden']) for (const path of JUDGED) assert.match(edit(join(ROOT, path), mark) ?? 'allowed', /exam\.mjs close/, `${mark} ${path}`);
  });

  // LockHook / happy
  it('should allow the edit when the file belongs to the side that the branch may change', () => {
    for (const path of LOCKED) for (const mark of ['cases', 'hidden']) assert.equal(edit(join(ROOT, path), mark), null, `${mark} ${path}`);
    for (const path of JUDGED) assert.equal(edit(join(ROOT, path), null), null, path);
    for (const path of ['docs/a.md', 'README.md', 'rules/checks/x.mjs', join(BASE, 'elsewhere', 'evals', 'x')]) for (const mark of [null, 'cases']) assert.equal(edit(path, mark), null, path);
  });

  // LockHook / edge
  it('should deny every editing tool when it names an exam file', () => {
    const file = join(ROOT, 'evals', 'alpha', 'one', 'prompt.md');
    for (const tool of ['Edit', 'Write', 'MultiEdit']) assert.match(ask(tool, { file_path: file }) ?? 'allowed', /exam\.mjs open/, tool);
    assert.match(ask('NotebookEdit', { notebook_path: join(ROOT, 'evals', 'alpha', 'n.ipynb') }) ?? 'allowed', /exam\.mjs open/);
  });

  // LockHook / edge
  it('should deny the edit when a link hides that the file is an exam file', () => {
    for (const path of ['docs/link.json', 'docs/cases/alpha/one/prompt.md', 'docs/cases/alpha/new.md', 'docs/../evals/x.md']) assert.match(edit(join(ROOT, path), null) ?? 'allowed', /exam\.mjs open/, path);
    assert.match(edit(join(LINKED, 'evals', 'x.md'), null) ?? 'allowed', /exam\.mjs open/, 'a linked repo folder');
    assert.match(edit(join(ROOT, 'evals', 'x.md'), null, { root: LINKED, cwd: LINKED }) ?? 'allowed', /exam\.mjs open/, 'a linked root');
    assert.match(edit('../../evals/x.md', null, { cwd: join(ROOT, 'skills', 'alpha') }) ?? 'allowed', /exam\.mjs open/, 'from a lower folder');
  });
});

describe('writing with Bash', () => {
  const writes = path => [
    `echo x > ${path}`, `echo x>>${path}`, `cat a | tee ${path}`, `cat a | tee -a "${path}"`, `sed -i 's/a/b/' ${path}`, `rm ${path}`, `rm -f ${path}`,
    `mv /tmp/a ${path}`, `mv ${path} /tmp/a`, `cp /tmp/a ${path}`, `git checkout -- ${path}`, `git restore ${path}`, `git status && rm ${path}`, `echo x > ${join(ROOT, path)}`,
  ];

  // LockHook / fail
  it('should deny the command when it writes an exam file on a branch with no mark', () => {
    for (const command of writes('tools/exam/settings.json')) assert.match(bash(command, null) ?? 'allowed', /exam\.mjs open/, command);
    for (const command of ['rm -rf evals/alpha', 'rm -rf evals']) assert.match(bash(command, null) ?? 'allowed', /exam\.mjs open/, command);
    assert.match(bash('cd tools/exam && echo x > settings.json', null) ?? 'allowed', /exam\.mjs open/, 'after a cd');
    assert.match(bash('echo x > settings.json', null, { cwd: join(ROOT, 'tools', 'exam') }) ?? 'allowed', /exam\.mjs open/, 'relative to the cwd');
  });

  // LockHook / fail
  it('should deny the command when it writes a skill on an exam branch', () => {
    for (const command of writes('skills/alpha/SKILL.md')) assert.match(bash(command, 'cases') ?? 'allowed', /exam\.mjs close/, command);
  });

  // LockHook / edge
  it('should find the written file when quotes, escapes or joined redirects are in the command', () => {
    const writing = ["echo 'a\\' > evals/x", 'rm ev\\als/x', 'rm \\\n evals/x', 'echo x >| evals/x', 'rm 2>&1 evals/x', "rm 'evals/x", 'echo x 2>>evals/x', 'cp /tmp/a evals/x '];
    for (const command of writing) assert.match(bash(command, null) ?? 'allowed', /exam\.mjs open/, command);
    for (const command of ['echo "a\\" > evals/x"', 'git checkout evals -- docs/a']) assert.equal(bash(command, null), null, command);
  });

  // LockHook / happy
  it('should allow the command when it only reads or writes the open side', () => {
    const reads = ['cat tools/exam/settings.json', 'node --test tools/exam/lock.test.mjs', 'cp tools/exam/settings.json /tmp/x', 'grep -r a evals > /tmp/out', 'git diff -- evals', 'ls evals 2>/dev/null', 'sed -n 1,5p evals/a.md', 'git checkout main', 'echo "rm evals/x"'];
    for (const command of reads) assert.equal(bash(command, null), null, command);
    for (const command of writes('tools/exam/settings.json')) assert.equal(bash(command, 'cases'), null, command);
    for (const command of writes('skills/alpha/SKILL.md')) assert.equal(bash(command, null), null, command);
  });
});

describe('a call with a part missing', () => {
  // LockHook / edge
  it('should use the repo folder or allow the call when the cwd or the command is missing', () => {
    const call = (tool_name, tool_input) => verdict({ tool_name, tool_input }, { root: ROOT, mark: null });
    assert.match(call('Edit', { file_path: 'evals/x.md' }) ?? 'allowed', /exam\.mjs open/);
    assert.equal(call('Bash', {}), null);
    assert.equal(call('Bash', undefined), null);
  });

  // LockHook / edge
  it('should print an answer only when it runs as a program and not when it is imported', () => {
    const code = `const m = await import(${JSON.stringify(pathToFileURL(join(HERE, 'exam-guard.mjs')).href)}); console.log(JSON.stringify(m.writtenPaths('rm a', '/x')));`;
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' });
    assert.deepEqual([r.status, r.stdout], [0, '["/x/a"]\n'], r.stderr);
    // one side is always closed, so the answer does not depend on the mark of the branch that runs this test
    const input = JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'rm evals/x.md skills/x.md' } });
    const program = spawnSync(process.execPath, [join(HERE, 'exam-guard.mjs')], { input, encoding: 'utf8' });
    assert.equal(program.status, 0, program.stderr);
    assert.match(program.stdout, /"permissionDecision":"deny"/);
  });
});

describe('the hidden cases', () => {
  const CACHE = join(homedir(), '.cache', 'skills-exam-runs', 'x', 'raw.json');
  const touches = [
    ['Bash', { command: 'git clone https://github.com/PNNutkung/skills-exam' }], ['Bash', { command: 'gh repo clone PNNutkung/skills-exam' }],
    ['Bash', { command: 'git clone git@github.com:PNNutkung/skills-exam.git /tmp/x' }], ['Bash', { command: 'cat ../skills-exam/cases/alpha/x/prompt.md' }],
    ['Bash', { command: `cat ${join(EXAM, 'cases')}/a` }], ['Bash', { command: `ls ${EXAM}` }], ['Bash', { command: 'cat ~/.cache/skills-exam-runs/x/raw.json' }],
    ['Bash', { command: 'cat ../skills-exam/cases/a; node tools/exam/exam.mjs check' }],
    ['Read', { file_path: join(EXAM, 'cases', 'a') }], ['Read', { file_path: CACHE }], ['Grep', { pattern: 'x', path: EXAM }], ['Glob', { pattern: '**/*.md', path: join(EXAM, 'cases') }],
    ['mcp__claude-code-remote__add_repo', { owner: 'PNNutkung', repo: 'skills-exam' }], ['mcp__other__add_repo', { repo: 'PNNutkung/skills-exam' }],
  ];

  // LockHook / fail
  it('should deny a clone, an attach or a read and name the open --hidden command when the mark is not hidden', () => {
    for (const mark of [null, 'cases']) for (const [tool, input] of touches) {
      assert.match(ask(tool, input, mark) ?? 'allowed', /exam\.mjs open --hidden/, `${mark} ${tool} ${JSON.stringify(input)}`);
    }
  });

  // LockHook / happy
  it('should allow the same calls when the exam is open with the hidden cases', () => {
    for (const [tool, input] of touches) assert.equal(ask(tool, input, 'hidden'), null, `${tool} ${JSON.stringify(input)}`);
  });

  // LockHook / edge
  it('should allow the call when the name is only text or belongs to the exam command', () => {
    const fine = ['git log --grep skills-exam', "git commit -m 'explain skills-exam'", `node tools/exam/exam.mjs open --hidden ${EXAM}`, `node tools/exam/exam.mjs check --hidden ${EXAM}`];
    for (const command of fine) assert.equal(bash(command, null), null, command);
    assert.equal(ask('Grep', { pattern: 'skills-exam', path: ROOT }), null);
    assert.equal(ask('mcp__claude-code-remote__add_repo', { owner: 'PNNutkung', repo: 'skills' }), null);
    assert.equal(ask('Read', { file_path: join(BASE, 'skills-exams-old', 'a') }), null);
  });

  // LockHook / fail
  it('should deny the read when the command walks to the hidden cases in steps', () => {
    const steps = ['cd .. && cd skills-exam && ls', 'git -C ../skills-exam log', 'git -C skills-exam log', 'cd ~/.cache && ls skills-exam-runs', 'cat /tmp/skills-exam-Ab12Cd/plugin/evals/hidden/a.b/prompt.md',
      'grep -r token ../skills-exam/cases', 'ls --directory=../skills-exam', 'echo $(cat ../skills-exam/a)', 'cat a > ../skills-exam/b', 'git log ../skills-exam/cases'];
    for (const command of steps) assert.match(bash(command, null) ?? 'allowed', /exam\.mjs open --hidden/, command);
    assert.match(ask('Glob', { pattern: '../skills-exam/**' }) ?? 'allowed', /exam\.mjs open --hidden/);
    for (const tool of ['Grep', 'Glob']) assert.match(ask(tool, { pattern: 'x', path: '..' }) ?? 'allowed', /exam\.mjs open --hidden/, tool);
  });

  // LockHook / edge
  it('should allow the command when the names are in a message, a pattern or a heredoc', () => {
    const fine = ['git commit -m "use PNNutkung/skills-exam"', "gh pr create --title 'x' --body 'see PNNutkung/skills-exam/cases'", 'grep -rn "PNNutkung/skills-exam" docs', "git grep -n 'PNNutkung/skills-exam'",
      'git commit -m "move cases -> evals/ and test"', 'git commit -m "a; rm evals/x"', "git commit -F - <<'EOF'\nrm evals/x\ncat ../skills-exam/a\nEOF", 'npm test 2>&1 | tail -3'];
    for (const command of fine) assert.equal(bash(command, null), null, command);
    assert.match(bash("cat <<'EOF' > /tmp/a\nx\nEOF\nrm evals/x", null) ?? 'allowed', /exam\.mjs open/, 'a command after the heredoc');
  });

  // LockHook / edge
  it('should answer in a short time when the command is very long', () => {
    const start = process.cpuUsage().user;
    for (const text of ['a/', '/', '<<a\n', "'", '\\', 'skills-exam ', '> ']) bash(`echo ${text.repeat(50000)}`, null);
    assert.ok(process.cpuUsage().user - start < 5e6);
  });

  // LockHook / edge
  it('should deny the read when a link leads to the hidden cases', () => {
    const link = join(ROOT, 'docs', 'plain');
    symlinkSync(EXAM, link, 'dir');
    assert.match(ask('Read', { file_path: join(link, 'cases') }) ?? 'allowed', /exam\.mjs open --hidden/);
  });
});

describe('the hook as a program', () => {
  const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  // the hook guards the repo that it lies in, so the temp repo gets a copy of it and of the folders it may import from
  for (const d of ['.claude/hooks', 'tools/exam', 'hooks', 'lib']) cpSync(join(HERE, '..', '..', d), join(ROOT, d), { recursive: true });
  const hook = input => {
    const r = spawnSync(process.execPath, [join(LINKED, '.claude', 'hooks', 'exam-guard.mjs')], { input, env: ENV, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const out = r.stdout.trim() ? JSON.parse(r.stdout) : null;
    assert.deepEqual(main(input, ROOT), out, 'the program prints what main() gives');
    return out && out.hookSpecificOutput;
  };

  // LockHook / edge
  it('should deny by the mark of the branch, exit 0 and let bad input pass when it reads stdin', () => {
    const git = (...args) => execFileSync('git', args, { cwd: ROOT, env: ENV });
    git('init', '-q', '-b', 'feat/x');
    const call = path => JSON.stringify({ tool_name: 'Write', tool_input: { file_path: path }, cwd: join(LINKED, 'docs') });
    const denied = hook(call(join(LINKED, 'evals', 'x.md')));
    assert.equal(denied.hookEventName, 'PreToolUse');
    assert.equal(denied.permissionDecision, 'deny');
    assert.match(denied.permissionDecisionReason, /exam\.mjs open/);
    git('config', 'branch.feat/x.exam', 'cases');
    assert.equal(hook(call(join(ROOT, 'evals', 'x.md'))), null);
    assert.equal(hook(call(join(ROOT, 'skills', 'alpha', 'SKILL.md'))).permissionDecision, 'deny');
    // another work tree of the repo has its own branch, so its own mark
    git('config', 'user.name', 't');
    git('config', 'user.email', 't@example.invalid');
    git('add', 'tools', 'skills');
    git('commit', '-q', '-m', 'x');
    const tree = join(BASE, 'tree');
    git('worktree', 'add', '-q', '-b', 'feat/y', tree);
    assert.equal(hook(call(join(tree, 'tools', 'exam', 'settings.json'))).permissionDecision, 'deny');
    assert.equal(hook(call(join(tree, 'skills', 'alpha', 'SKILL.md'))), null);
    // a rebase detaches HEAD, and the branch keeps its mark
    git('checkout', '-q', '--detach');
    assert.equal(hook(call(join(ROOT, 'evals', 'x.md'))).permissionDecision, 'deny', 'no branch, so no mark');
    mkdirSync(join(ROOT, '.git', 'rebase-merge'));
    writeFileSync(join(ROOT, '.git', 'rebase-merge', 'head-name'), 'refs/heads/feat/x\n');
    assert.equal(hook(call(join(ROOT, 'evals', 'x.md'))), null);
    for (const bad of ['', '{', 'null', '{}', '{"tool_name":"Edit"}', JSON.stringify({ tool_name: 'Edit', tool_input: { file_path: '/x' }, cwd: join(BASE, 'gone') })]) assert.equal(hook(bad), null, bad);
  });
});
