// The commands of facts.mjs and the store (ADR 0041), in-process on temp git repos.
//   node --test skills/gather-facts/facts.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ADR, BUG, COMMON, NONE, REF, SECURITY, TMP, VERIFY, body, commit, env, feature, fresh, get, git, init, mergeMain, ok, onMain, put, refused, run, save } from './fixtures/repos.mjs';
import { PROBE_SECONDS_MAX, main, sibling } from './facts.mjs';
import { isInside, realPathLoose } from './paths.mjs';
import { NOTES, PARTS, TEMPLATES } from './format.mjs';
import { SKIP, branchDir, mainBranch, readParts, state, writePart } from './store.mjs';

const dirOf = root => branchDir(root, 'feat/x', env);

describe('status', () => {
  // Kinds / happy
  it('should say none, incomplete and ok when the parts come in one by one', async () => {
    const root = feature();
    const none = await ok(root, 'status');
    assert.deepEqual({ ...none, file: null }, { ok: true, branch: 'feat/x', state: 'none', kinds: [], missing: ['common'], stale: [], skip: null, revs: { common: 0, bug: 0, security: 0, verify: 0 }, file: null, verify: 'none' });
    const first = await ok(root, ...save('common', { ...COMMON, kind: 'bug' }));
    assert.deepEqual([first.state, first.kinds, first.missing, first.part, first.rev], ['incomplete', ['bug'], ['bug'], 'common', 1]);
    const second = await ok(root, ...save('bug', BUG));
    assert.deepEqual([second.state, second.missing, second.revs.bug], ['ok', [], 1]);
    const other = await ok(root, ...save('common', { ...COMMON, kind: 'security' }, 1));
    assert.deepEqual([other.state, other.missing], ['incomplete', ['security']]);
    assert.equal((await ok(root, ...save('security', SECURITY))).state, 'ok');
  });

  // Kinds / edge
  it('should say incomplete when only a part of one kind is there', async () => {
    const root = feature();
    assert.deepEqual((({ state: s, missing, kinds }) => [s, missing, kinds])(await ok(root, ...save('bug', BUG))), ['incomplete', ['common'], []]);
  });

  // Shared / happy
  it('should keep one file outside git when 2 worktrees have the repo', async () => {
    const root = feature(), tree = fresh('tree');
    const { file } = await ok(root, ...save('common', COMMON));
    assert.ok(file.startsWith(join(env.XDG_CACHE_HOME, 'gather-facts')));
    assert.match(get(file), /^# Facts: feat\/x\n/);
    assert.equal(git(root, 'status', '--porcelain'), '');
    const facts = JSON.parse(get(join(dirname(file), 'facts.json')));
    assert.deepEqual([facts.branch, facts.parts.common.rev, facts.parts.common.body, facts.skip], ['feat/x', 1, COMMON, null]);
    git(root, 'worktree', 'add', '-q', '-b', 'feat/y', tree);
    assert.equal((await ok(tree, 'status')).state, 'none');
    assert.equal(dirname(dirname((await ok(tree, 'status')).file)), dirname(dirname(file)));
    git(root, 'checkout', '-q', 'main'); git(tree, 'checkout', '-q', 'feat/x');
    assert.equal((await ok(tree, 'status')).file, file);
  });

  // Shared / edge
  it('should keep the facts of 2 branches apart when their names are nearly the same or very long', () => {
    const root = feature(), long = 'ก'.repeat(80);
    const dirs = ['feat/x', 'feat%2Fx', 'feat-x', long, `${long}ข`].map(b => branchDir(root, b, env));
    assert.equal(new Set(dirs).size, dirs.length);
    for (const d of dirs) assert.ok(d.split('/').at(-1).length <= 255, d);
    assert.ok(branchDir(root, 'x', { HOME: '/h' }).includes('/.cache/gather-facts/'));
    assert.notEqual(branchDir(feature(), 'x', env), branchDir(root, 'x', env));
  });

  // Shared / edge
  it('should name the folder after the repo when it is bare', () => {
    const root = onMain(), bare = `${fresh('bare')}.git`, tree = fresh('tree');
    git(root, 'clone', '-q', '--bare', root, bare);
    git(bare, 'worktree', 'add', '-q', '-b', 'b', tree);
    assert.match(branchDir(tree, 'b', env), /bare%20\d+\.git-\w{12}\/b$/);
    assert.match(branchDir(root, 'b', env), /repo%20\d+-\w{12}\/b$/);
  });

  // Shared / fail
  // allow: Blank Shared
  it('should print how to use it when it runs as a process with no command', () => {
    const r = spawnSync(process.execPath, [fileURLToPath(new URL('./facts.mjs', import.meta.url))], { cwd: feature(), env, encoding: 'utf8' });
    assert.equal(r.status, 2, r.stderr);
    assert.match(JSON.parse(r.stdout).errors[0], /facts\.mjs status\|/);
  });

  // Shared / fail
  it('should refuse when there is no repo or no branch', async () => {
    const root = feature();
    for (const cwd of [TMP, join(TMP, 'deleted folder')]) assert.match(await refused(cwd, ['status'], 2), /not inside a git repository/);
    git(root, 'checkout', '-q', '--detach');
    assert.match(await refused(root, ['status']), /no branch is checked out/);
  });

  // Shared / edge
  // cwd: linked
  it('should find the same facts when the folder is a link', async () => {
    const root = feature(), link = fresh('link');
    symlinkSync(root, link);
    const { file } = await ok(root, ...save('common', COMMON));
    assert.deepEqual((({ state: s, file: f }) => [s, f])(await ok(join(link, 'src'), 'status')), ['ok', file]);
    assert.equal((await main(['status'], { cwd: link, env })).out.file, file);
  });
});

describe('mainBranch', () => {
  // Main / edge
  it('should name the branch a repo starts on when it has no commits', () => {
    assert.equal(mainBranch(init('main')), 'main');
    assert.equal(mainBranch(init('master')), 'master');
    assert.equal(mainBranch(init('feat/new')), null);
    const own = init('base');
    git(own, 'config', 'init.defaultBranch', 'base');
    assert.equal(mainBranch(own), 'base');
    git(own, 'checkout', '-q', '-b', 'other');
    assert.equal(mainBranch(own), null);
  });

  // Main / happy
  // allow: Kill Main
  it('should name the default branch when there are commits', () => {
    const root = feature();
    assert.equal(mainBranch(root), 'main');
    git(root, 'checkout', '-q', '--orphan', 'master');
    assert.equal(mainBranch(root), 'main');
    git(root, 'checkout', '-q', 'main'); git(root, 'branch', '-qm', 'only');
    git(root, 'branch', '-qD', 'feat/x');
    assert.equal(mainBranch(root), null);
  });
});

describe('template', () => {
  // Kinds / happy
  // allow: Pin Kinds
  it('should give the empty body, the rules and the rev when a part is named', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON));
    for (const part of PARTS) assert.deepEqual(await ok(root, 'template', '--part', part), { ok: true, part, rev: part === 'common' ? 1 : 0, body: TEMPLATES[part], notes: NOTES[part] });
    assert.deepEqual(TEMPLATES.security.same, { none: true, searched: [''] });
    assert.equal(PROBE_SECONDS_MAX, 30);
  });
});

describe('save', () => {
  // Refs / fail
  it('should save nothing when a reference is invented', async () => {
    const root = feature();
    const why = await refused(root, save('common', { ...COMMON, code: [{ ...REF, at: '10:30' }], reuse: [{ ...REF, quote: 'invented()' }] }));
    assert.equal(why, 'code: 10:30: there is no file 10\nreuse: src/a.js:2: the line does not hold the quote');
    assert.match(await refused(root, save('common', { ...COMMON, reuse: { none: true, searched: [] } })), /reuse\.searched is empty/);
    assert.match(await refused(root, save('bug', { ...BUG, cause: { text: 'x', refs: [{ ...REF, at: 'src/a.js:9' }] } })), /cause: src\/a\.js:9: src\/a\.js has only 2 lines/);
    assert.equal((await ok(root, 'status')).state, 'none');
  });

  // Refs / edge
  it('should refuse the body when the file is not there or not JSON', async () => {
    const root = feature();
    assert.match(await refused(root, ['save', '--part', 'common', '--body', 'none.json', '--rev', '0']), /--body none\.json: ENOENT/);
    assert.match(await refused(root, save('common', '{')), /--body .*JSON/);
    put(root, 'src/body.json', JSON.stringify(COMMON));
    assert.equal((await ok(join(root, 'src'), 'save', '--part', 'common', '--body', 'body.json', '--rev', '0')).state, 'ok');
  });

  // Refs / edge
  it('should keep the gate open when the own edits of the branch move the lines', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON));
    put(root, 'src/a.js', '// new\nexport const a = 1;\nexport function add(x, y) { return x + y; }\n');
    assert.equal((await ok(root, 'status')).state, 'ok');
    commit(root, 'own');
    assert.deepEqual((({ state: s, stale }) => [s, stale])(await ok(root, 'status')), ['ok', []]);
  });

  // Same / happy
  it('should lose nothing when 2 sessions save different parts', async () => {
    const root = feature();
    await Promise.all([run(root, save('common', { ...COMMON, kind: 'bug' })), run(root, save('bug', BUG)), run(root, save('security', SECURITY))]);
    const s = await ok(root, 'status');
    assert.deepEqual([s.state, s.revs], ['ok', { common: 1, bug: 1, security: 1, verify: 0 }]);
    for (const title of ['Goal', 'Root cause', 'Where outside input enters']) assert.match(get(s.file), new RegExp(`## ${title}`));
  });

  // Same / fail
  it('should refuse the save when the part changed since it was read', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON));
    const why = await refused(root, save('common', { ...COMMON, goal: 'other' }));
    assert.match(why, /^common is at rev 1, not 0: another session saved it\. Read .*facts\.md again, then save on top of the new rev$/);
    assert.match(await refused(root, save('common', COMMON, 2)), /common is at rev 1, not 2/);
    assert.equal(readParts(dirOf(root)).common.body.goal, COMMON.goal);
    assert.equal((await ok(root, ...save('common', { ...COMMON, goal: 'other' }, 1))).rev, 2);
    assert.equal(readParts(dirOf(root)).common.body.goal, 'other');
  });

  // Same / edge
  it('should let one session win when 2 save the same part at the same time', () => {
    const dir = fresh('store'), record = n => ({ savedAt: '', base: null, cited: {}, body: { ...COMMON, goal: n } });
    assert.equal(writePart(dir, 'common', 0, record('first'), 'b'), true);
    // the other session read rev 0 before, and its file of rev 1 loses
    assert.equal(writePart(dir, 'common', 0, record('second'), 'b'), false);
    assert.equal(readParts(dir).common.body.goal, 'first');
    for (let i = 1; i < 11; i++) assert.equal(writePart(dir, 'common', i, record(`n${i}`), 'b'), true);
    assert.deepEqual([readParts(dir).common.rev, readParts(dir).common.body.goal], [11, 'n10']);
    writeFileSync(join(dir, 'parts', 'common.12.json.99.tmp'), '{');
    assert.equal(readParts(dir).common.rev, 11);
    assert.deepEqual(readdirSync(dir).filter(n => n.endsWith('.tmp')), []);
  });
});

describe('the verify part', () => {
  // Verify / happy
  it('should save the exit code of each probe when the environment answers', async () => {
    const root = feature();
    const s = await ok(root, ...save('verify', { ...VERIFY, envs: [...VERIFY.envs, { name: 'prod', remote: true }], commands: ['node src/b.js 1', 'FOO=1 node --test | cat', 'cd src && ./anything', '$TOOL x', 'node -e "a.b"', 'node --test src/*.js', 'if true; then echo; fi'] }));
    assert.deepEqual([s.state, s.verify, s.kinds, s.revs.verify], ['none', 'ok', ['verify'], 1]);
    assert.deepEqual(readParts(dirOf(root)).verify.body.envs, [{ name: 'local', probe: 'node --version', exit: 0 }, { name: 'prod', remote: true }]);
    git(root, 'rm', '-q', '--cached', 'src/b.js'); // a flag in a new file counts too
    assert.equal((await ok(root, ...save('verify', VERIFY, 1))).verify, 'ok');
  });

  // Verify / edge
  it('should accept the command when it has a redirect, a heredoc, a quote in a quote or a comparison', async () => {
    const commands = ['node src/b.js 1 2>&1', 'node --test > /tmp/none/out.log', 'node src/b.js <<EOF\nno-such-tool a | b\nEOF', 'echo "say \\"a | b\\" now"', '(( 1 > 0 )) && node --version', 'timeout 5 node src/b.js 1', '> out.log'];
    assert.equal((await ok(feature(), ...save('verify', { ...VERIFY, commands }))).verify, 'ok');
  });

  // Verify / fail
  it('should name the missing skill, and pass on any other error, when a module does not load', async () => {
    await assert.rejects(sibling('../none/x.mjs', 'none'), /^Error: the none skill is not installed next to gather-facts: npx skills add PNNutkung\/skills --skill none$/);
    await assert.rejects(sibling('data:text/javascript,throw new RangeError("broken")', 'none'), RangeError);
  });

  // Verify / fail
  // allow: Blank Verify
  it('should give the install line when the verify skill is not next to it', () => {
    const root = feature(), alone = fresh('skills'), from = dirname(dirname(fileURLToPath(import.meta.url)));
    for (const skill of ['gather-facts', 'wiki']) cpSync(join(from, skill), join(alone, skill), { recursive: true });
    const r = spawnSync(process.execPath, [join(alone, 'gather-facts/facts.mjs'), ...save('verify', VERIFY)], { cwd: root, env, encoding: 'utf8' });
    assert.equal(r.status, 2, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout).errors, ['the verify skill is not installed next to gather-facts: npx skills add PNNutkung/skills --skill verify']);
  });

  // Verify / fail
  it('should name what is wrong when a probe, a flag or a command does not exist', async () => {
    const root = feature();
    const why = await refused(root, save('verify', { envs: [{ name: 'dev', probe: 'echo up; echo no route >&2; exit 3' }], flags: ['ONLY_IN_README', 'DEMO', 'DEMO_ENABLED'], commands: ["no-such'tool x", 'cat a | nope', './src/none.sh', 'node src/none.js --x'] }));
    assert.deepEqual(why.split('\n'), [
      'envs: dev does not answer: echo up; echo no route >&2; exit 3 gave exit 3. no route',
      'flags: ONLY_IN_README is not in the code',
      'flags: DEMO is not in the code',
      "commands: no-such'tool x: no-suchtool x is not in the repo or on PATH",
      'commands: cat a | nope: nope is not in the repo or on PATH',
      'commands: ./src/none.sh: ./src/none.sh is not in the repo or on PATH',
      'commands: node src/none.js --x: there is no file src/none.js',
    ]);
    assert.equal((await ok(root, 'status')).verify, 'none');
  });
});

describe('recheck', () => {
  // Stale / happy
  it('should name the facts of a file and take them back after a recheck when the default branch changed it', async () => {
    const root = feature();
    await ok(root, ...save('common', { ...COMMON, kind: 'bug' }));
    await ok(root, ...save('bug', BUG));
    mergeMain(root, 'src/a.js', 'export const a = 2;\nexport function add(x, y) { return y + x; }\n');
    const old = await ok(root, 'status');
    assert.deepEqual([old.state, old.stale], ['stale', [{ part: 'common', file: 'src/a.js' }]]);
    const now = await ok(root, 'recheck', '--part', 'common', '--rev', '1');
    assert.deepEqual([now.state, now.stale, now.rev, now.rechecked, now.part], ['ok', [], 2, ['src/a.js'], 'common']);
    assert.equal(readParts(dirOf(root)).common.body.goal, COMMON.goal);
  });

  // Stale / fail
  it('should refuse the recheck when a stale line no longer holds the quote', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON));
    mergeMain(root, 'src/a.js', '// moved\nexport const a = 1;\nexport function add(x, y) { return x + y; }\n');
    const why = await refused(root, ['recheck', '--part', 'common', '--rev', '1']);
    assert.match(why, /code: src\/a\.js:2: the line does not hold the quote \(line 3 does\)\n.*\nthese facts changed: save the common part again with the right lines$/);
    assert.equal((await ok(root, 'status')).state, 'stale');
    assert.match(await refused(root, ['recheck', '--part', 'common', '--rev', '0']), /common is at rev 1, not 0/);
    assert.match(await refused(root, ['recheck', '--part', 'bug', '--rev', '0']), /there is no bug part yet: node .*facts\.mjs template --part bug/);
  });

  // Stale / edge
  it('should keep the facts when the default branch changed other files, or a file of a part that is not needed', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON));
    await ok(root, ...save('bug', BUG));
    mergeMain(root, 'README.md', '# Other\n');
    assert.deepEqual((({ state: s, stale }) => [s, stale])(await ok(root, 'status')), ['ok', []]);
    mergeMain(root, 'src/b.js', 'x\nadd(process.argv[2], 1);\n');
    assert.deepEqual((({ state: s, stale }) => [s, stale])(await ok(root, 'status')), ['ok', [{ part: 'bug', file: 'src/b.js' }]]);
  });

  // Stale / edge
  it('should check only the references of the stale files when the branch moved the lines of the others', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON));
    put(root, 'src/a.js', '// own\nexport const a = 1;\nexport function add(x, y) { return x + y; }\n'); commit(root, 'own');
    mergeMain(root, 'docs/adr/0001-add.md', '# 1. Add numbers\n\nWe add numbers with add().\n');
    assert.deepEqual((await ok(root, 'status')).stale, [{ part: 'common', file: 'docs/adr/0001-add.md' }]);
    assert.equal((await ok(root, 'recheck', '--part', 'common', '--rev', '1')).state, 'ok');
  });

  // Stale / edge
  it('should call a cited file stale when the default branch adds or deletes it', async () => {
    const root = feature();
    put(root, 'src/new.js', 'fresh\n');
    await ok(root, ...save('common', { ...COMMON, code: [{ at: './src/new.js:1', quote: 'fresh', why: 'x' }], reuse: [REF], decisions: NONE }));
    git(root, 'stash', '-qu'); git(root, 'checkout', '-q', 'main');
    git(root, 'rm', '-q', 'src/a.js'); put(root, 'src/new.js', 'theirs\n'); commit(root, 'both');
    git(root, 'checkout', '-q', 'feat/x'); git(root, 'merge', '-q', 'main');
    assert.deepEqual((await ok(root, 'status')).stale.map(s => s.file).sort(), ['src/a.js', 'src/new.js']);
  });

  // Stale / edge
  it('should work when no commit is shared with a default branch', async () => {
    const root = feature();
    git(root, 'checkout', '-q', '--orphan', 'alone');
    assert.equal((await ok(root, ...save('common', COMMON))).state, 'ok');
    commit(root, 'root');
    assert.equal((await ok(root, 'status')).state, 'ok');
  });
});

describe('a stale fact of the own work', () => {
  const squash = root => { git(root, 'checkout', '-q', 'main'); git(root, 'merge', '-q', '--squash', 'feat/x'); commit(root, 'squash'); git(root, 'checkout', '-q', 'feat/x'); git(root, 'merge', '-q', '--no-edit', 'main'); };

  // Stale / edge
  it('should stay fresh when the default branch got the own commits by a squash merge', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON));
    put(root, 'src/a.js', '// own\nexport function add(x, y) { return x + y; }\n'); git(root, 'rm', '-q', 'docs/adr/0001-add.md'); commit(root, 'own');
    squash(root);
    assert.deepEqual((({ state: s, stale }) => [s, stale])(await ok(root, 'status')), ['ok', []]);
  });

  // Stale / fail
  it('should be stale when another person changed the file after the squash merge', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON));
    put(root, 'src/a.js', '// own\nexport function add(x, y) { return x + y; }\n'); commit(root, 'own');
    squash(root);
    mergeMain(root, 'src/a.js', '// theirs\nexport function add(x, y) { return x + y; }\n');
    assert.deepEqual((await ok(root, 'status')).stale, [{ part: 'common', file: 'src/a.js' }]);
  });
});

describe('the store', () => {
  // Shared / edge
  it('should save nothing when another session wins between the check and the write', () => {
    const root = feature(), dir = dirOf(root), record = { savedAt: 't', base: null, cited: {}, body: COMMON };
    const late = { toJSON() { assert.equal(writePart(dir, 'common', 0, { ...record, body: { ...COMMON, goal: 'first' } }, 'feat/x'), true); return record; } };
    assert.equal(writePart(dir, 'common', 0, late, 'feat/x'), false);
    assert.equal(readParts(dir).common.body.goal, 'first');
    assert.deepEqual(readdirSync(join(dir, 'parts')), ['common.1.json']);
  });

  // Shared / edge
  it('should shorten the name of a branch when it has more than 200 bytes', () => {
    const root = onMain(), last = n => branchDir(root, 'a'.repeat(n), env).split('/').at(-1);
    assert.equal(last(200), 'a'.repeat(200));
    assert.match(last(201), /^a{200}-\w+$/);
  });

  // Stale / edge
  it('should call the cited files stale when the branch got a new history that shares no commit', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON));
    git(root, 'checkout', '-q', '--orphan', 'new'); commit(root, 'root'); git(root, 'branch', '-qM', 'feat/x');
    assert.deepEqual((await ok(root, 'status')).stale.map(s => s.file).sort(), ['docs/adr/0001-add.md', 'src/a.js']);
  });

  // Free / edge
  it('should give the path as it is when no part of it exists', () => {
    assert.equal(realPathLoose('/none/a/../b.js'), '/none/b.js');
    assert.deepEqual([isInside('/a', '/'), isInside('/ab', '/a'), isInside('/a/b', '/a')], [true, false, true]);
  });
});

describe('a damaged part file', () => {
  const damage = (root, rev) => writeFileSync(join(dirOf(root), 'parts', `common.${rev}.json`), '');

  // Shared / fail
  it('should count as not there when a full disk left it empty', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON));
    damage(root, 1);
    assert.deepEqual((({ state: s, revs }) => [s, revs.common])(await ok(root, 'status')), ['none', 0]);
    const now = await ok(root, ...save('common', COMMON));
    assert.deepEqual([now.state, now.rev, now.revs.common], ['ok', 2, 2]);
  });

  // Shared / edge
  it('should give the save before it when the newest one is damaged', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON));
    damage(root, 2);
    assert.deepEqual((({ state: s, revs }) => [s, revs.common])(await ok(root, 'status')), ['ok', 1]);
    assert.equal((await ok(root, ...save('common', COMMON, 1))).rev, 3);
  });
});

describe('skip', () => {
  const skip = (words, reason) => ['skip', '--words', words, '--reason', reason];

  // Skip / happy
  it('should show the words and the reason when the user skipped the facts', async () => {
    const root = feature();
    const s = await ok(root, ...skip('no facts for this', 'a typo'));
    assert.deepEqual([s.state, s.skip, s.verify], ['skipped', { words: 'no facts for this', reason: 'a typo' }, 'skipped']);
    assert.match(get(s.file), /words of the user: no facts for this/);
    assert.equal((await ok(root, ...skip('again', 'a second typo'))).skip.words, 'again');
    assert.equal((await ok(root, ...save('common', { ...COMMON, kind: 'bug' }))).state, 'skipped');
    assert.equal((await ok(root, ...save('common', COMMON, 1))).state, 'ok');
  });

  // Skip / fail
  it('should refuse the skip when the words or the reason are empty', async () => {
    const root = feature();
    for (const argv of [skip(' ', 'x'), skip('x', ' ')]) assert.equal(await refused(root, argv), 'a skip needs the words of the user and a reason');
    assert.match(await refused(root, ['skip', '--words', 'x'], 2), /skip needs --reason/);
    assert.equal((await ok(root, 'status')).state, 'none');
  });

  // Skip / edge
  it('should refuse the skip when another session skips at the same time', async () => {
    const root = feature(), other = { savedAt: 't', cited: {}, body: { words: 'first', reason: 'r' } };
    const r = await main(skip('second', 'r'), { cwd: root, env, now: () => { writePart(dirOf(root), SKIP, 0, other, 'feat/x'); return new Date(); } });
    assert.deepEqual([r.code, r.out.errors], [1, ['another session saved a skip at the same time: run status']]);
    assert.equal(readParts(dirOf(root))[SKIP].body.words, 'first');
  });

  // Main / fail
  it('should refuse the skip when the default branch is checked out', async () => {
    assert.match(await refused(onMain(), skip('x', 'y')), /^main is the default branch: a skip does not open it\. Make a new branch first$/);
  });
});

describe('use', () => {
  // Shared / happy
  it('should copy the parts and not the skip when another branch has facts', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON)); await ok(root, ...save('verify', VERIFY));
    await ok(root, 'skip', '--words', 'x', '--reason', 'y');
    git(root, 'checkout', '-qb', 'feat/top');
    const s = await ok(root, 'use', '--from', 'feat/x');
    assert.deepEqual([s.state, s.kinds, s.skip, s.from, s.branch], ['ok', ['feature', 'verify'], null, 'feat/x', 'feat/top']);
  });

  // Shared / fail
  it('should refuse when the other branch has no facts or this branch has some', async () => {
    const root = feature();
    assert.equal(await refused(root, ['use', '--from', 'none']), 'the branch none has no facts');
    await ok(root, ...save('common', COMMON));
    git(root, 'checkout', '-qb', 'feat/top');
    await ok(root, ...save('bug', BUG));
    assert.match(await refused(root, ['use', '--from', 'feat/x']), /^this branch has facts already \(bug\): save the parts that you want to change$/);
  });

  // Stale / edge
  it('should call the copied facts stale when the default branch changed a cited file since', async () => {
    const root = feature();
    await ok(root, ...save('common', COMMON));
    git(root, 'checkout', '-q', 'main'); put(root, 'src/a.js', 'x\nfunction add\n'); commit(root, 'new'); git(root, 'checkout', '-qb', 'feat/top');
    assert.deepEqual((await ok(root, 'use', '--from', 'feat/x')).stale, [{ part: 'common', file: 'src/a.js' }]);
  });
});

describe('the command line', () => {
  // Kinds / fail
  it('should exit 2 with the fix when the usage or a flag is wrong', async () => {
    const root = feature();
    for (const [argv, want] of [
      [[], /usage: facts\.mjs status\|template\|save\|recheck\|skip\|use/], [['toString'], /usage/], [['status', '--part', 'bug'], /unknown or incomplete option --part/], [['template', '--part'], /unknown or incomplete option --part/],
      [['template', 'part', 'bug'], /unknown or incomplete option part/], [['template'], /template needs --part/], [['template', '--part', 'skip'], /--part must be common, bug, security, verify/],
      [['save', '--part', 'bug'], /save needs --body and --rev/], [['recheck', '--part', 'bug', '--rev', 'x'], /--rev must be the number/],
    ]) assert.match(await refused(root, argv, 2), want, argv.join(' '));
    const bad = await run(root, ['status'], { FACTS_GUARD_ENABLED: 'no' });
    assert.deepEqual(bad, { code: 2, out: { ok: false, errors: ['FACTS_GUARD_ENABLED=no is not valid: use true or false'] } });
    for (const v of ['FALSE', 'true', ' ']) assert.equal((await run(root, ['status'], { FACTS_GUARD_ENABLED: v })).code, 0, v);
  });
});

// Shared / edge
it('should give the state to other skills when they import the store', async () => {
  const root = feature();
  await ok(root, ...save('common', { ...COMMON, decisions: [ADR] }));
  assert.equal(state(root, 'feat/x', env).state, 'ok');
  assert.equal(existsSync(state(root, 'feat/x', env).file), true);
  assert.equal(body(COMMON).endsWith('.json'), true);
});
