// End-to-end tests of gate.mjs for the wiki page of a round, the room for an add and a usage limit (ADR 0039). Git is real; `claude` and `gh` are fakes.
// Run: node --test tools/exam/gate-wiki.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { textBytes } from './change.mjs';
import { ADD, CUT, gateFixture, opened, plugin, refused } from './fixtures/gate-testkit.mjs';
import { TESTS_AT_ONCE, dirOf, expectCode, git } from './fixtures/testkit.mjs';

const PAGE = 'docs/wiki/experiments/7.md', INDEX = 'docs/wiki/index.md', NOTE = 'docs/wiki/log/loop-7.md';
const WIKI = { [PAGE]: 'page\n', [INDEX]: 'index\n- 7\n', [NOTE]: 'note\n' };
/** An open round on a main that has a wiki, and the commit of an add that passed the exam. */
async function examined(more = {}, onMain = {}) {
  const fx = await gateFixture();
  fx.onMainAndHere({ [INDEX]: 'index\n', 'docs/wiki/experiments/6.md': 'old\n', ...onMain });
  expectCode(await fx.gate('start'), 0);
  const pull = fx.pull('loop/add', { [fx.alpha]: ADD, ...more });
  for (const command of ['try', 'final']) expectCode(await fx.gate(command, '--commit', pull.sha), 0);
  return { fx, ...pull };
}
const ci = async (fx, number) => {
  git(fx.repo, 'checkout', '-q', '-B', 'ci');
  const r = await fx.gate('ci', '--pr', String(number));
  expectCode(r, 0);
  return [r.out.checks[0].state, r.out.checks[0].description];
};

describe('the wiki page of a round', { concurrency: TESTS_AT_ONCE }, () => {
  // PageAfter / happy
  it('should post and be green with no second exam when the page comes in a later commit', async () => {
    const { fx, number } = await examined(), from = fx.calls().length;
    const head = fx.again(number, WIKI);
    expectCode(await fx.gate('post', '--pr', String(number)), 0);
    assert.deepEqual(await ci(fx, number), ['success', 'add: alpha scores higher']);
    assert.equal(fx.gh().statuses.at(-1).sha, head);
    fx.again(number, { [PAGE]: 'page with the link\n' });
    assert.equal((await ci(fx, number))[0], 'success', 'also after the comment');
    assert.equal(fx.calls().length, from);
  });

  // Confirm / happy
  it('should post and be green with no second exam when a later commit confirms a topic page, and be red when it edits the text', async () => {
    const TOPIC = 'docs/wiki/alpha.md', topic = (hash, body) => `---\ntitle: Alpha\nchecked: ${hash}\nhash: ${hash}\n---\n\n${body}\n`;
    const { fx, number } = await examined({}, { [TOPIC]: topic('aaaa1111', 'text') });
    fx.again(number, { ...WIKI, [TOPIC]: topic('bbbb2222', 'text') });
    expectCode(await fx.gate('post', '--pr', String(number)), 0);
    assert.deepEqual(await ci(fx, number), ['success', 'add: alpha scores higher']);
    fx.again(number, { [TOPIC]: topic('bbbb2222', 'other') });
    assert.equal((await ci(fx, number))[0], 'failure');
  });

  // PageAfter / fail
  it('should post nothing when the text changes after the exam, also when the change is taken back', async () => {
    const { fx, number } = await examined();
    fx.again(number, { ...WIKI, [fx.alpha]: t => `${t}more\n` });
    refused(await fx.gate('post', '--pr', String(number)), /the exam was on/);
    fx.again(number, { [fx.alpha]: t => t.replace('more\n', '') });
    refused(await fx.gate('post', '--pr', String(number)), /the exam was on/);
    assert.deepEqual([fx.gh().comments, fx.round(1).state], [{}, 'open']);
  });

  // PageAfter / edge
  it('should be red when the text changes after the comment, and when an old page changes', async () => {
    const { fx, number, sha } = await examined();
    expectCode(await fx.gate('post', '--pr', String(number)), 0);
    fx.again(number, { 'docs/wiki/experiments/6.md': 'edited\n' });
    const [state, why] = await ci(fx, number);
    assert.equal(state, 'failure');
    assert.match(why, /6\.md is on main/);
    git(fx.dev, 'checkout', '-q', '--detach', sha);
    fx.again(number, { [fx.alpha]: t => `${t}more\n` });
    assert.deepEqual(await ci(fx, number), ['failure', 'no exam result for this commit']);
  });

  // WikiPage / happy
  it('should pass the exam when the page is in the commit of the change', async () => {
    const { fx, number } = await examined({ ...WIKI, ...plugin('0.0.2') });
    expectCode(await fx.gate('post', '--pr', String(number)), 0);
    assert.equal((await ci(fx, number))[0], 'success');
  });

  // WikiPage / edge
  it('should keep the page and take back only the text when the merged change scores lower', async () => {
    const { fx, number } = await examined(WIKI);
    expectCode(await fx.gate('post', '--pr', String(number)), 0);
    fx.merge(number);
    fx.onMain({ [INDEX]: 'index\n- 7\n- 8\n' });
    fx.control({ flaky: { [dirOf('practice', 'alpha/one')]: [0, 0, 0] } });
    rmSync(join(fx.base, 'fake', 'calls.jsonl'));
    const r = await fx.gate('start');
    expectCode(r, 0);
    assert.equal(r.out.state, 'reverted', r.all);
    assert.deepEqual(git(fx.repo, 'diff', '--name-only', 'origin/main', r.out.branch).split('\n').sort(), ['.claude-plugin/plugin.json', fx.alpha]);
  });

  // WikiMore / fail
  it('should refuse before the first model call when a change has two pages or another file of docs/', async () => {
    const fx = await opened();
    for (const [files, reason] of [[{ [PAGE]: 'a\n', 'docs/wiki/experiments/8.md': 'b\n' }, /2 new files of the kind "experiment page"/], [{ 'docs/adr/9.md': 'x\n' }, /docs\/adr\/9\.md is not part/]]) {
      refused(await fx.gate('try', '--commit', fx.pull('loop/more', { [fx.alpha]: ADD, ...files }).sha), reason);
    }
    assert.equal(fx.calls().length, 0);
  });
});

describe('the room for an add', { concurrency: TESTS_AT_ONCE }, () => {
  // Room / happy
  it('should take an add and tell the free bytes at the start when it uses all of them', async () => {
    const size = textBytes((await gateFixture()).repo, 'HEAD'), line = 'Say alpha-four.\n';
    const fx = await opened({ settings: { textCapBytes: size + line.length } });
    assert.equal((await fx.gate('start')).out.roomBytes, line.length);
    expectCode(await fx.gate('try', '--commit', fx.pull('loop/fits', { [fx.alpha]: ADD }).sha), 0);
  });

  // Room / fail
  it('should refuse an add with no model call when it is one byte over the cap', async () => {
    const size = textBytes((await gateFixture()).repo, 'HEAD'), line = 'Say alpha-four.\n';
    const fx = await opened({ settings: { textCapBytes: size + line.length - 1 } });
    refused(await fx.gate('try', '--commit', fx.pull('loop/late', { [fx.alpha]: ADD }).sha), new RegExp(`would have ${size + line.length} bytes, the cap is ${size + line.length - 1}`));
    assert.equal(fx.calls().length, 0);
  });

  // Room / edge
  it('should give the room back when a cut was merged', async () => {
    const fx = await opened({ settings: { textRoomBytes: 9 } });
    fx.merge(fx.pull('loop/cut', { [fx.alpha]: CUT }).number);
    assert.equal((await fx.gate('start')).out.roomBytes, 9);
  });
});

describe('a usage limit in a round', { concurrency: TESTS_AT_ONCE }, () => {
  // UseLimit / edge
  it('should exit 3 with the reason, keep the round open and go on when the same command runs again', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD });
    fx.control({ error: { [dirOf('practice', 'alpha/two')]: "exit 1: You've hit your session limit · resets 3pm" } });
    const r = await fx.gate('try', '--commit', sha);
    expectCode(r, 3);
    assert.match(r.out.reason, /^usage limit: run the same command again/);
    assert.equal(fx.round(1).state, 'open');
    fx.control({});
    const from = fx.calls().length;
    expectCode(await fx.gate('try', '--commit', sha), 0);
    assert.deepEqual(fx.asked(from), [dirOf('practice', 'alpha/two')]);
  });
});
