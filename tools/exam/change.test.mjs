// Tests for change.mjs: what the gate reads from git about a loop change (integration with small git repos, in this process; ADR 0036).
// Run: node --test tools/exam/change.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { MAIN, capNow, changedFiles, commitOf, commitsOfText, exists, fetchMain, findCommit, hasTextOf, hashAt, isCaseNewer, practiceNames, readChange, textBytes, touches } from './change.mjs';
import { UsageError, git } from './git.mjs';
import { hashSkill } from './table.mjs';

const TEMP = [];
after(() => { for (const d of TEMP) rmSync(d, { recursive: true, force: true }); });
const tmp = () => { const d = mkdtempSync(join(tmpdir(), 'exam-change-')); TEMP.push(d); return d; };
const SKILL = 'skills/a/SKILL.md', MANIFEST = '.claude-plugin/plugin.json', SETTINGS = 'tools/exam/settings.json', BASELINE = 'tools/exam/baseline.json';
const PROP = '.claude/skills/improve/SKILL.md', PAGE = 'docs/wiki/experiments/7.md';
const TEXT = 'See rules/r.md.\none\ntwo\n';
const START = {
  [SKILL]: TEXT, 'skills/a/more.md': 'more\n', 'skills/a/tool.mjs': 'code\n', 'skills/a/fixtures/x.md': 'fixture\n', 'skills/b/SKILL.md': 'b\n', 'rules/r.md': 'rule\n', 'rules/checks/deep.md': 'deep\n',
  [MANIFEST]: '{"name":"p","version":"1.0.0"}', [SETTINGS]: '{\n"textCapBytes": 100\n}\n', [BASELINE]: '{"skills":{"a":{"commit":"1"},"b":{"commit":"1"}}}',
};

/** A repo whose main holds START; main and work are written with put(). */
let template = null;
function repo(files) {
  const root = tmp();
  if (files || !template) {
    git(root, 'init', '-q', '-b', 'work');
    for (const [key, value] of [['user.name', 't'], ['user.email', 't@example.invalid'], ['commit.gpgsign', 'false']]) git(root, 'config', key, value);
  } else cpSync(template, root, { recursive: true });
  const commit = changes => {
    for (const [path, text] of Object.entries(changes)) {
      if (text === null) { rmSync(join(root, path)); continue; }
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    git(root, 'add', '-A');
    git(root, 'commit', '-q', '--allow-empty', '-m', 'x');
    return git(root, 'rev-parse', 'HEAD').trim();
  };
  const setMain = sha => { git(root, 'update-ref', MAIN, sha); return sha; };
  if (files || !template) setMain(commit(files ?? START));
  if (!files && !template) cpSync(root, template = tmp(), { recursive: true });
  return {
    root, commit,
    /** A commit on main -> its sha */
    main(changes) { git(root, 'checkout', '-q', '--detach', MAIN); return setMain(commit(changes)); },
    /** A commit on a new branch from main, or from a commit */
    branch(changes, from = MAIN) { git(root, 'checkout', '-q', '--detach', from); return commit(changes); },
    /** A true merge commit of a branch commit into main */
    merge(sha) {
      git(root, 'checkout', '-q', '--detach', MAIN);
      git(root, 'merge', '-q', '--no-ff', '-m', 'merge', sha);
      return setMain(git(root, 'rev-parse', 'HEAD').trim());
    },
  };
}

describe('commits of a change', { concurrency: 3 }, () => {
  // OldText / happy
  it('should fetch main and a pushed commit when they are only on the remote', () => {
    const far = repo(), here = tmp();
    git(far.root, 'update-ref', 'refs/heads/main', MAIN);
    git(here, 'clone', '-q', '--branch', 'main', '--single-branch', far.root, 'copy');
    const root = join(here, 'copy'), next = far.main({ [SKILL]: 'new\n' }), loose = far.branch({ 'x.md': 'x\n' });
    git(far.root, 'update-ref', 'refs/heads/main', next);
    git(far.root, 'update-ref', 'refs/heads/loop/x', loose);
    fetchMain(root);
    assert.equal(commitOf(root, MAIN), next);
    assert.throws(() => findCommit(root, 'loop/x'), UsageError);
    assert.equal(exists(root, loose), false, 'only a full commit id is fetched');
    assert.equal(findCommit(root, loose), loose);
    assert.equal(findCommit(root, 'HEAD'), commitOf(root, 'HEAD'));
    assert.deepEqual([exists(root, next, SKILL), exists(root, next, 'skills/none')], [true, false]);
    assert.throws(() => findCommit(root, 'f'.repeat(40)), UsageError);
  });
});

describe('text size and hashes', { concurrency: 3 }, () => {
  // Cap / edge
  it('should count only the .md text of skills and rules when it measures a commit', () => {
    const { root } = repo();
    assert.equal(textBytes(root, MAIN), Buffer.byteLength(TEXT) + 'more\n'.length + 'b\n'.length + 'rule\n'.length);
  });

  // RoomProp / happy
  it('should count the .md files of the proposer when it measures a commit', () => {
    const fx = repo(), before = textBytes(fx.root, MAIN);
    assert.equal(textBytes(fx.root, fx.branch({ [PROP]: 'prop\n', '.claude/skills/improve/more.md': 'more\n' })), before + 10);
  });

  // RoomProp / edge
  it('should count nothing else of .claude/ when it measures a commit', () => {
    const fx = repo(), before = textBytes(fx.root, MAIN);
    assert.equal(textBytes(fx.root, fx.branch({ '.claude/skills/improve/run.mjs': 'x\n', '.claude/skills/improve/fixtures/x.md': 'x\n', '.claude/skills/other/SKILL.md': 'x\n', '.claude/notes.md': 'x\n' })), before);
  });

  // PropExam / happy
  it('should change only the hash of the proposer when its file changes', () => {
    const fx = repo(), old = fx.main({ [PROP]: 'See rules/r.md.\n' }), next = fx.branch({ [PROP]: 'See rules/r.md.\nnew\n' });
    assert.notEqual(hashAt(fx.root, old, 'improve'), hashAt(fx.root, next, 'improve'));
    assert.equal(hashAt(fx.root, old, 'a'), hashAt(fx.root, next, 'a'));
    assert.notEqual(hashAt(fx.root, old, 'improve'), hashAt(fx.root, fx.branch({ 'rules/r.md': 'other\n' }), 'improve'), 'its linked rule counts');
  });

  // LinkedHash / happy
  it('should give the hash of SKILL.md and its linked rule when it reads a commit', () => {
    const fx = repo(), data = path => ({ path, data: Buffer.from(START[path]) });
    const want = hashSkill('a', [SKILL, 'rules/r.md'].map(data));
    assert.equal(hashAt(fx.root, MAIN, 'a'), want);
    assert.notEqual(hashAt(fx.root, fx.branch({ 'rules/r.md': 'other\n' }), 'a'), want);
    assert.equal(hashAt(fx.root, fx.branch({ 'skills/a/tool.mjs': 'other\n', 'skills/a/more.md': 'other\n' }), 'a'), want);
    assert.equal(hashAt(fx.root, fx.branch({ 'rules/other.md': 'x\n' }), 'a'), want);
  });
});

describe('files of a change', { concurrency: 3 }, () => {
  // Limits / happy
  it('should give each file with its state and line counts when a commit adds, edits, deletes and moves files', () => {
    const fx = repo();
    const sha = fx.branch({ [SKILL]: 'See rules/r.md.\none\nTWO\nthree\n', 'skills/a/more.md': null, 'skills/a/moved.md': 'more\n', 'odd "name\t.txt': 'x\n', 'bin.dat': Buffer.from([0, 1, 2]) });
    fx.main({ 'later.md': 'main went on\n' });
    const byPath = Object.fromEntries(changedFiles(fx.root, sha).map(f => [f.path, [f.status, f.added, f.removed]]));
    assert.deepEqual(byPath, { [SKILL]: ['M', 2, 1], 'skills/a/more.md': ['D', 0, 1], 'skills/a/moved.md': ['A', 1, 0], 'odd "name\t.txt': ['A', 1, 0], 'bin.dat': ['A', Infinity, Infinity] });
  });

  // WikiMore / edge
  it('should mark a symlink and a submodule as links when a change adds them as wiki pages', () => {
    const fx = repo();
    fx.branch({ [PAGE]: 'x\n' });
    symlinkSync('../../../../etc/passwd', join(fx.root, 'docs/wiki/experiments/8.md'));
    git(fx.root, 'update-index', '--add', '--cacheinfo', `160000,${commitOf(fx.root, MAIN)},docs/wiki/experiments/9.md`);
    git(fx.root, 'add', 'docs/wiki/experiments/8.md');
    git(fx.root, 'commit', '-q', '-m', 'links');
    const links = changedFiles(fx.root, commitOf(fx.root, 'HEAD')).map(f => [f.path.at(-4), f.status, f.isLink]);
    assert.deepEqual(links, [['7', 'A', undefined], ['8', 'A', true], ['9', 'A', true]]);
  });

  // Limits / edge
  it('should tell a change of only the version from any other edit when the plugin file changes', () => {
    const only = text => { const fx = repo(); return changedFiles(fx.root, fx.branch({ [MANIFEST]: text }))[0].versionOnly; };
    assert.equal(only('{"name":"p","version":"1.0.1"}'), true);
    for (const text of ['{"name":"q","version":"1.0.1"}', '{"name":"p","version":2}', '{"name":"p"}', '{', null]) assert.equal(only(text), false, String(text));
    const fx = repo();
    assert.equal('versionOnly' in changedFiles(fx.root, fx.branch({ 'x.md': 'x\n' }))[0], false);
  });

  // Limits / fail
  it('should throw a usage error when the commit has no common commit with main', () => {
    const fx = repo();
    git(fx.root, 'checkout', '-q', '--orphan', 'alone');
    const sha = fx.commit({ 'alone.md': 'x\n' });
    assert.throws(() => changedFiles(fx.root, sha), e => e instanceof UsageError && e.message.startsWith(`${sha.slice(0, 12)} has no common`));
  });

  // Unseen / edge
  it('should tell a judged path from another one when it matches the patterns', () => {
    const fx = repo(), isJudged = files => touches(changedFiles(fx.root, fx.branch(files)), ['skills/**']);
    assert.equal(isJudged({ 'README.md': 'x\n', [SKILL]: 'new\n' }), true);
    assert.equal(isJudged({ 'README.md': 'x\n' }), false);
    assert.equal(touches([], ['skills/**']), false);
  });
});

describe('a loop change', { concurrency: 3 }, () => {
  const total = fx => textBytes(fx.root, MAIN);

  // CutPass / happy
  it('should give the size and both hashes when a branch makes one skill shorter', () => {
    const fx = repo(), sha = fx.branch({ [SKILL]: 'See rules/r.md.\none\n' }), at = total(fx);
    fx.main({ 'README.md': 'main went on\n', 'evals/a/one/prompt.md': 'x\n' });
    const c = readChange(fx.root, sha, { cutCase: 'a/one' });
    assert.deepEqual([c.skill, c.cutCase, c.isCutCaseOnMain, c.textBytes, c.isSmaller, c.stale], ['a', 'a/one', true, at - 'two\n'.length, true, null]);
    assert.equal(c.mainHash, hashAt(fx.root, MAIN, 'a'));
    assert.equal(c.hash, hashAt(fx.root, sha, 'a'));
    assert.deepEqual(c.files.map(f => f.path), [SKILL]);
  });

  // NewCase / edge
  it('should not call a text smaller when it is longer or has the same size', () => {
    const fx = repo(), at = total(fx);
    const longer = readChange(fx.root, fx.branch({ [SKILL]: `${TEXT}more\n` })), equal = readChange(fx.root, fx.branch({ [SKILL]: TEXT.replace('two', 'TWO') }));
    assert.deepEqual([longer.isSmaller, longer.textBytes, equal.isSmaller, equal.textBytes], [false, at + 5, false, at]);
    assert.deepEqual([longer.cutCase, longer.isCutCaseOnMain], [null, false]);
  });

  // CutPass / fail
  it('should not take a cut case when its name is no case of main', () => {
    const fx = repo(), sha = fx.branch({ [SKILL]: 'one\n' });
    fx.main({ 'evals/a/one/prompt.md': 'x\n' });
    for (const cutCase of ['a/two', 'a', '../evals/a/one', 'a/one/..', '']) assert.equal(readChange(fx.root, sha, { cutCase }).isCutCaseOnMain, false, cutCase);
  });

  // Unseen / edge
  it('should give no hashes when the change edits no skill or more than one', () => {
    const fx = repo();
    for (const files of [{ 'x.md': 'x\n' }, { [SKILL]: 'x\n', 'skills/b/SKILL.md': 'x\n' }]) {
      const c = readChange(fx.root, fx.branch(files));
      assert.deepEqual([c.skill, c.mainHash, c.hash, c.stale, c.isSmaller, c.textBytes], [null, null, null, null, false, total(fx)]);
    }
  });

  // OldText / fail
  it('should be stale when main changed the text or its rule, or deleted the skill', () => {
    const after = changes => { const fx = repo(), sha = fx.branch({ [SKILL]: `${TEXT}x\n` }); fx.main(changes); return readChange(fx.root, sha).stale; };
    for (const changes of [{ [SKILL]: `0\n${TEXT}` }, { 'rules/r.md': 'new\n' }]) assert.match(after(changes), /^main changed a after this branch started/);
    assert.equal(after({ [SKILL]: null }), `main has no ${SKILL}`);
    assert.equal(after({ 'skills/b/SKILL.md': 'new\n' }), null);
    assert.equal(after({ 'skills/a/tool.mjs': 'new\n' }), null, 'the exam does not show a script');
  });
});

describe('a change of the proposer or with a wiki page', { concurrency: 3 }, () => {
  // PropFile / happy
  it('should read the skill, its size and its hashes when the proposer of main is edited', () => {
    const fx = repo();
    fx.main({ [PROP]: 'one\ntwo\n' });
    const sha = fx.branch({ [PROP]: 'one\n' }), c = readChange(fx.root, sha);
    assert.deepEqual([c.skill, c.isSmaller, c.stale, c.hash], ['improve', true, null, hashAt(fx.root, sha, 'improve')]);
    assert.equal(hasTextOf(fx.root, sha, 'improve'), false);
    fx.main({ [PROP]: 'one\n', 'README.md': 'x\n' }); // one more file: in the same second an equal change would be the same commit
    assert.equal(hasTextOf(fx.root, sha, 'improve'), true);
    assert.match(readChange(fx.root, sha).stale, /^main changed improve after/);
  });

  // PropFile / fail
  it('should read no skill when the proposer is not on main yet', () => {
    const fx = repo();
    assert.equal(readChange(fx.root, fx.branch({ [PROP]: 'one\n' })).skill, null);
  });

  // WikiPage / happy
  it('should keep the hash, the size and the skill when a page comes with the change', () => {
    const fx = repo(), sha = fx.branch({ [SKILL]: `${TEXT}x\n` }), more = fx.branch({ [PAGE]: 'page\n', 'docs/wiki/index.md': 'line\n' }, sha);
    const [a, b] = [sha, more].map(c => { const { files, ...rest } = readChange(fx.root, c); return rest; });
    assert.deepEqual(a, b);
  });
});

describe('a loop change that confirms a topic page', { concurrency: 3 }, () => {
  const TOPIC = 'docs/wiki/a.md', topic = (checked, body = 'text') => `---\ntitle: A\nchecked: ${checked}\nhash: ${checked}\n---\n\n${body}\n`;
  const withTopic = () => { const fx = repo(); fx.main({ [TOPIC]: topic('aaaa1111') }); return { fx, text: fx.branch({ [SKILL]: 'new\n' }) }; };
  const markOf = (fx, sha) => changedFiles(fx.root, sha).find(f => f.path === TOPIC).confirmed;

  // Confirm / happy
  it('should mark the page and keep the commit of the exam when only checked and hash differ', () => {
    const { fx, text } = withTopic(), sha = fx.branch({ [TOPIC]: topic('bbbb2222'), 'docs/wiki/log/n.md': 'x\n' }, text);
    assert.equal(markOf(fx, sha), true);
    assert.deepEqual(commitsOfText(fx.root, sha), [sha, text]);
  });

  // Confirm / fail
  it('should not mark the page and should stop at the commit when its text is new or it goes away', () => {
    for (const page of [topic('bbbb2222', 'other'), null]) {
      const { fx, text } = withTopic(), sha = fx.branch({ [TOPIC]: page }, text);
      assert.equal(markOf(fx, sha), false);
      assert.deepEqual(commitsOfText(fx.root, sha), [sha]);
    }
  });

  // Confirm / edge
  it('should not mark a page when it is new or a link', () => {
    const fx = repo(), sha = fx.branch({ [TOPIC]: topic('bbbb2222') });
    assert.equal(markOf(fx, sha), false);
    assert.deepEqual(commitsOfText(fx.root, sha), [sha]);
    const { fx: other } = withTopic(), target = topic('bbbb2222');
    git(other.root, 'checkout', '-q', '--detach', MAIN);
    rmSync(join(other.root, TOPIC));
    symlinkSync(target, join(other.root, TOPIC));
    assert.equal(markOf(other, other.commit({})), false);
  });
});

describe('the commits of one text', { concurrency: 3 }, () => {
  // PageAfter / happy
  it('should go back over the commits when they add only wiki files', () => {
    const fx = repo(), text = fx.branch({ [SKILL]: 'new\n' }), page = fx.branch({ [PAGE]: 'x\n', 'docs/wiki/experiments/บทเรียน é.md': 'x\n' }, text), note = fx.branch({ 'docs/wiki/log/n.md': 'x\n', 'docs/wiki/index.md': 'x\n' }, page);
    fx.main({ 'README.md': 'main went on\n' });
    assert.deepEqual(commitsOfText(fx.root, note), [note, page, text]);
    assert.deepEqual(commitsOfText(fx.root, text), [text]);
  });

  // PageAfter / fail
  it('should stop at the commit when any other file changed after it', () => {
    for (const path of [SKILL, 'rules/r.md', 'docs/adr/1.md', MANIFEST]) {
      const fx = repo(), text = fx.branch({ [SKILL]: 'new\n' }), other = fx.branch({ [path]: 'other\n' }, text), page = fx.branch({ [PAGE]: 'x\n' }, other);
      assert.deepEqual(commitsOfText(fx.root, page), [page, other], path);
    }
  });

  // PageAfter / fail
  it('should stop at the commit when a later one moves a file into the wiki or merges main', () => {
    const fx = repo(), text = fx.branch({ [SKILL]: 'new\n' }), move = fx.branch({ 'skills/a/more.md': null, [PAGE]: 'more\n' }, text);
    assert.deepEqual(commitsOfText(fx.root, move), [move]);
    fx.main({ 'skills/b/SKILL.md': 'other\n' });
    const page = fx.branch({ [PAGE]: 'x\n' }, text);
    git(fx.root, 'merge', '-q', '--no-ff', '-m', 'main', MAIN);
    const merged = commitOf(fx.root, 'HEAD');
    assert.deepEqual(commitsOfText(fx.root, merged), [merged], 'the text of main came in');
    assert.deepEqual(commitsOfText(fx.root, page), [page, text]);
  });

  // PageAfter / edge
  it('should follow only the own line of the branch when it merged another line with wiki files', () => {
    const fx = repo(), text = fx.branch({ [SKILL]: 'new\n' }), side = fx.branch({ 'docs/wiki/log/side.md': 'x\n' });
    fx.branch({ [PAGE]: 'x\n' }, text);
    const page = commitOf(fx.root, 'HEAD');
    git(fx.root, 'merge', '-q', '--no-ff', '-m', 'side', side);
    assert.deepEqual(commitsOfText(fx.root, 'HEAD').slice(1), [commitOf(fx.root, 'HEAD'), page, text]);
  });

  // PageAfter / edge
  it('should look at no more than 50 commits when a pull request has more', () => {
    const fx = repo(), first = fx.branch({ [SKILL]: 'new\n' }), tree = `${first}^{tree}`;
    let head = first;
    for (let i = 0; i < 50; i++) head = git(fx.root, 'commit-tree', tree, '-p', head, '-m', String(i)).trim();
    const found = commitsOfText(fx.root, head);
    assert.deepEqual([found.length, found.includes(first)], [50, false]);
  });

  // PageAfter / edge
  it('should not go over a commit when a later one takes it back, or past the start of the branch', () => {
    const fx = repo(), text = fx.branch({ [SKILL]: 'new\n' }), other = fx.branch({ [SKILL]: 'x\n' }, text), back = fx.branch({ [SKILL]: 'new\n' }, other);
    assert.deepEqual(commitsOfText(fx.root, back), [back]);
    const page = fx.branch({ [PAGE]: 'x\n' });
    assert.deepEqual(commitsOfText(fx.root, page), [page], 'main itself is no commit of the change');
    assert.deepEqual(commitsOfText(fx.root, commitOf(fx.root, MAIN)), [commitOf(fx.root, MAIN)]);
  });
});

describe('the cap of today', { concurrency: 3 }, () => {
  const cap = (fx, commits) => capNow(fx.root, { textCapBytes: 1000, textRoomBytes: 7 }, commits);

  // Cap / happy
  it('should be the size after the smallest merged cut plus the room, or the setting when no loop change made the text smaller', () => {
    const fx = repo(), cut = fx.main({ [SKILL]: 'one\n' }), small = textBytes(fx.root, MAIN), grow = fx.main({ [SKILL]: `${TEXT}more text\n` });
    assert.equal(cap(fx, []), 1000);
    assert.equal(cap(fx, [grow]), 1000);
    assert.equal(cap(fx, [cut, grow]), small + 7);
    assert.equal(cap(fx, [fx.main({ 'README.md': 'x\n' })]), 1000, 'the same size is no cut');
  });

  // Cap / edge
  it('should see a merged cut when a rebase merge ends with the commit of the wiki page', () => {
    const fx = repo();
    fx.main({ [SKILL]: 'one\n' });
    const size = textBytes(fx.root, MAIN);
    assert.equal(cap(fx, [fx.main({ [PAGE]: 'page\n' })]), size + 7);
  });

  // Cap / edge
  it('should forget the cuts from before the last edit of the cap, also when a merge commit brought it', () => {
    const fx = repo(), raise = fx.branch({ [SETTINGS]: '{\n"textCapBytes": 200\n}\n' }), cut = fx.main({ [SKILL]: 'one\n' });
    assert.ok(cap(fx, [cut]) < 1000);
    fx.merge(raise);
    assert.equal(cap(fx, [cut]), 1000);
    const late = fx.main({ 'skills/a/more.md': '' });
    fx.main({ [SETTINGS]: '{\n"textCapBytes": 200\n\n}\n' });
    assert.ok(cap(fx, [late]) < 1000, 'an edit of another line');
  });
});

describe('the exam on main', { concurrency: 3 }, () => {
  // Status / happy
  it('should give the sorted case names of one skill when main has several', () => {
    const fx = repo();
    fx.main({ 'evals/a/two/prompt.md': 'x\n', 'evals/a/one/prompt.md': 'x\n', 'evals/ab/three/prompt.md': 'x\n' });
    assert.deepEqual(practiceNames(fx.root, 'a'), ['one', 'two']);
    assert.deepEqual(practiceNames(fx.root, 'none'), []);
  });

  // Status / fail
  it('should call a case newer when the row of its own skill is still the old one', () => {
    const row = (a, b) => JSON.stringify({ skills: { a: { commit: a }, b: { commit: b } } }), fx = repo();
    fx.main({ 'evals/a/one/prompt.md': 'x\n' });
    assert.equal(isCaseNewer(fx.root, 'a'), true);
    fx.main({ [BASELINE]: row('1', '2') });
    assert.equal(isCaseNewer(fx.root, 'a'), true, 'the row of another skill');
    fx.main({ [BASELINE]: row('2', '2') });
    assert.equal(isCaseNewer(fx.root, 'a'), false);
    fx.main({ 'evals/a/one/prompt.md': 'y\n', [BASELINE]: row('3', '2') });
    assert.equal(isCaseNewer(fx.root, 'a'), false, 'one commit with both');
  });

  // Status / edge
  it('should not call a case newer when it came before the first baseline', () => {
    const { [BASELINE]: text, ...rest } = START, fx = repo({ ...rest, 'evals/a/one/prompt.md': 'x\n' });
    assert.equal(isCaseNewer(fx.root, 'a'), false, 'main starts with the case');
    fx.main({ 'evals/a/one/prompt.md': 'y\n' });
    fx.main({ [BASELINE]: text });
    assert.equal(isCaseNewer(fx.root, 'a'), false);
  });

  // Revert / edge
  it('should see the text of a commit on main when only other files changed', () => {
    const fx = repo(), old = fx.main({ [SKILL]: 'new\n' });
    fx.main({ 'rules/r.md': 'x\n' });
    assert.equal(hasTextOf(fx.root, old, 'a'), true);
    fx.main({ [SKILL]: 'newer\n' });
    assert.equal(hasTextOf(fx.root, old, 'a'), false);
  });
});
