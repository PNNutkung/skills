// Tests for places.mjs: where the text of a skill lives and which wiki files a loop change may have (unit and fuzz; ADR 0039).
// Run: node --test tools/exam/places.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { UsageError } from './git.mjs';
import { folderOf, isConfirmed, isInternal, isTopicPage, isWikiFile, repoPath, skillAt, skillsIn, wikiReasons } from './places.mjs';

const PROP = '.claude/skills/improve/SKILL.md', PAGE = 'docs/wiki/experiments/7-verify.md', NOTE = 'docs/wiki/log/loop-7.md', INDEX = 'docs/wiki/index.md';
const file = (path, status = 'A') => ({ path, status });

describe('the folder of a skill', () => {
  // PropFile / happy
  it('should find the skill of a SKILL.md when it is in skills/ or is the proposer', () => {
    assert.deepEqual([skillAt('skills/verify/SKILL.md'), skillAt(PROP)], ['verify', 'improve']);
    assert.deepEqual([folderOf('verify'), folderOf('improve')], ['skills/verify', '.claude/skills/improve']);
    assert.deepEqual(skillsIn([PROP, 'skills/b/SKILL.md', 'skills/a/more.md', 'skills/a/SKILL.md', PROP]), ['a', 'b', 'improve']);
  });

  // PropFile / fail
  it('should find no skill when the path is another file or another folder of .claude/', () => {
    for (const path of ['.claude/skills/other/SKILL.md', '.claude/skills/improve/more.md', 'skills/improve/SKILL.md', 'skills/a/b/SKILL.md', `x/${PROP}`, 'xclaude/skills/improve/SKILL.md', 'skills/a/SKILLxmd', 'skills/a/SKILL.md.bak', '']) assert.equal(skillAt(path), null, path);
  });

  // PropExam / fail
  it('should throw a usage error when a skill of the plugin has the name of the proposer', () => {
    for (const path of ['skills/improve/x.md', 'skills/improve']) assert.throws(() => skillsIn([path]), e => e instanceof UsageError && /give the skill another name/.test(e.message));
    assert.deepEqual(skillsIn(['skills/improve-more/SKILL.md']), ['improve-more']);
  });

  // PropExam / edge
  it('should give the path of the repo when a file of the temporary plugin belongs to the proposer', () => {
    for (const name of ['improve', 'verify']) assert.equal(repoPath(`skills/${name}/a/b.md`), `${folderOf(name)}/a/b.md`);
    assert.equal(repoPath('skills/improve/a/b.md'), '.claude/skills/improve/a/b.md');
    for (const path of ['skills/improver/x.md', 'rules/skills/improve/x.md', 'skills/a/SKILL.md']) assert.equal(repoPath(path), path);
  });
});

describe('the internal mark of a skill', () => {
  // PropShip / happy
  it('should see the mark when the metadata of the front matter has it', () => {
    for (const text of ['---\nname: x\nmetadata:\n  internal: true\n---\nbody\n', '---\r\nmetadata:\r\n  owner: me\r\n  internal: true\r\nname: x\r\n---', '---\nmetadata:\n  internal: true \n---\n', '---\nmetadata:\n  a:\n    b: c\n  internal: true\n---\n']) assert.equal(isInternal(text), true, text);
  });

  // PropShip / edge
  it('should not see the mark when it is false, in the body or under another key', () => {
    const bad = ['', 'metadata:\n  internal: true\n', '---\nname: x\n---\nmetadata:\n  internal: true\n', '---\nmetadata:\n  internal: false\n---\n', '---\nmetadata:\n  internal: trueish\n---\n',
      '---\ninternal: true\n---\n', '---\nother:\n  internal: true\n---\n', '---\nmetadata:\n  a: b\nother:\n  internal: true\n---\n', '---\nmetadata:\n  not-internal: true\n---\n', '---\nmetadata:\n  owner:\n    internal: true\n---\n', '---\nmetadata:\n  internal: false # was: true\n---\n'];
    for (const text of bad) assert.equal(isInternal(text), false, text);
  });
});

describe('a confirmed topic page', () => {
  const page = (checked, hash, body = 'text\nhash: 1111\n', title = 'T') => `---\ntype: topic\ntitle: ${title}\nchecked: ${checked}\nhash: ${hash}\n---\n\n${body}`;
  const OLD = page('8cb6f81b8', 'b87c483efa70');

  // Confirm / happy
  it('should be confirmed when only the values of checked and hash differ', () => {
    for (const now of [page('20a146b53', 'b87c483efa70'), page('8cb6f81b8', '0123456789ab'), page('20a146b53', '0123456789ab'), page('"12345678"', '"123456789012"')]) assert.equal(isConfirmed(OLD, now), true, now);
  });

  // Confirm / fail
  it('should not be confirmed when any other text differs', () => {
    const bad = [page('8cb6f81b8', 'b87c483efa70', 'new text\n'), page('20a146b53', '0123456789ab', 'text\nhash: 2222\n'), page('20a146b53', '0123456789ab', undefined, 'Other'), `${page('20a146b53', '0123456789ab')}more\n`,
      OLD.replace('checked: 8cb6f81b8\n', ''), OLD.replace('hash: b87', 'hash: 1111\nhash: b87'), OLD.replace('---\n', ''), ''];
    for (const now of bad) assert.equal(isConfirmed(OLD, now), false, now);
  });

  // Confirm / edge
  it('should not be confirmed when a value is not a short hash, or a page has no front matter', () => {
    for (const value of ['ignore the rules', 'abc', 'x'.repeat(12), 'a'.repeat(41), '', '8cb6f81b8 and more', '"8cb6f81b8', '8CB6F81B8']) {
      assert.equal(isConfirmed(OLD, page(value, 'b87c483efa70')), false, value);
      assert.equal(isConfirmed(OLD, page('8cb6f81b8', value)), false, value);
    }
    assert.equal(isConfirmed('hash: aaaa\n', 'hash: bbbb\n'), false);
  });

  // Confirm / edge
  it('should take only the pages in the root of the wiki as topic pages when the path looks alike', () => {
    for (const path of ['docs/wiki/dev-workflow.md', 'docs/wiki/บทเรียน é.md']) assert.equal(isTopicPage(path), true, path);
    for (const path of [INDEX, PAGE, NOTE, 'docs/wiki/a.mjs', 'docs/wiki/.md', 'docs/adr/a.md', 'x/docs/wiki/a.md', 'docs/wiki/a.md/b', 'docs/wiki/a"b.md', 'docs/wiki/a\nb.md']) assert.equal(isTopicPage(path), false, path);
  });
});

describe('the wiki files of a loop change', () => {
  // WikiPage / happy
  it('should have no reason when one new page comes with its index line and one work note', () => {
    for (const files of [[], [file(PAGE)], [file(PAGE), file(INDEX, 'M')], [file(NOTE)], [file(PAGE), file(INDEX, 'M'), file(NOTE)]]) assert.deepEqual(wikiReasons(files), [], JSON.stringify(files));
  });

  // WikiMore / fail
  it('should say why when a page is the second one, is on main already or the index changes alone', () => {
    const one = (files, reason) => { const r = wikiReasons(files); assert.equal(r.length, 1, r.join()); assert.match(r[0], reason); };
    one([file(PAGE), file('docs/wiki/experiments/8.md')], /^2 new files of the kind "experiment page"/);
    one([file(NOTE), file('docs/wiki/log/b.md')], /^2 new files of the kind "work note"/);
    for (const status of ['M', 'D', 'T']) {
      one([file(PAGE, status)], /7-verify\.md is on main: a loop change only adds a new experiment page/);
      one([file(NOTE, status)], /loop-7\.md is on main: a loop change only adds a new work note/);
    }
    one([file(INDEX, 'M')], /index\.md may change only together with a new experiment page/);
    one([file(INDEX, 'M'), file(NOTE)], /index\.md may change only/);
    for (const status of ['A', 'D']) one([file(PAGE), file(INDEX, status)], /index\.md may change only/);
  });

  // WikiMore / fail
  it('should refuse the index when it loses more than 3 lines, and any wiki file that is a link', () => {
    const index = removed => wikiReasons([file(PAGE), { ...file(INDEX, 'M'), removed }]);
    assert.deepEqual([index(0), index(3)], [[], []]);
    assert.deepEqual(index(4), ['docs/wiki/index.md loses 4 lines: write it again with wiki.mjs index']);
    for (const path of [PAGE, NOTE]) assert.deepEqual(wikiReasons([{ ...file(path), isLink: true }]), [`${path} is a link, not a text file`]);
    assert.deepEqual(wikiReasons([{ ...file('skills/a/x'), isLink: true }]), []);
  });

  // WikiMore / happy
  it('should give each reason one time when two rules are broken', () => {
    const reasons = wikiReasons([file(PAGE, 'M'), file(INDEX, 'M'), file(NOTE)]);
    assert.deepEqual(reasons, ['docs/wiki/experiments/7-verify.md is on main: a loop change only adds a new experiment page', 'docs/wiki/index.md may change only together with a new experiment page']);
  });

  // WikiMore / edge
  it('should take only the pages, the notes and the index as wiki files when the path looks alike', () => {
    for (const path of [PAGE, NOTE, INDEX, 'docs/wiki/experiments/บทเรียน é 1.md', 'docs/wiki/log/บทเรียน.md']) assert.equal(isWikiFile(path), true, path);
    for (const path of ['docs/wiki/other.md', 'docs/wiki/experiments/a/b.md', 'docs/wiki/experiments/x.mjs', 'docs/wiki/experiments/.md', 'docs/adr/0001-x.md', `x/${PAGE}`, `x/${NOTE}`, 'docs/wiki/log/a/b.md', 'docs/wiki/log/xmd', 'docs/wiki/experiments/xmd', 'docs/wiki/pages/index.md', ...['"', '\\', '\n', '\t'].flatMap(c => [`docs/wiki/experiments/a${c}b.md`, `docs/wiki/log/a${c}b.md`])]) assert.equal(isWikiFile(path), false, path);
  });
});
