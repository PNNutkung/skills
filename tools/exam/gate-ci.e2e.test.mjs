// End-to-end tests of `gate.mjs ci`, the check that CI sets with the code of main (ADR 0036). Git is real, `gh` is a fake, no model is called.
// Run: node --test tools/exam/gate-ci.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ADD, BREAK, CUT, ciFixture, plugin, red } from './fixtures/gate-testkit.mjs';
import { TESTS_AT_ONCE, commitAll, expectCode, git } from './fixtures/testkit.mjs';
import { renderComment } from './verdict.mjs';

describe('the check exam-gate', { concurrency: TESTS_AT_ONCE }, () => {
  // Status / happy
  it('should be green for an add and for a cut when the posted scores pass', async () => {
    const fx = await ciFixture(), add = fx.pull('loop/add', { [fx.alpha]: ADD, ...plugin('0.0.2') }), cut = fx.pull('loop/cut', { [fx.alpha]: CUT });
    fx.say(add.number, renderComment(fx.result(add.sha)));
    fx.say(cut.number, renderComment(fx.result(cut.sha, { scores: { four: 0, one: 1, two: 1 }, cutCase: 'alpha/one' })));
    assert.deepEqual(await fx.check(add.number), ['success', 'add: alpha scores higher']);
    assert.deepEqual(await fx.check(cut.number), ['success', 'cut: same scores, less text (alpha/one)']);
    assert.equal(fx.gh().statuses[0].sha, add.sha);
  });

  // Status / fail
  it('should be red with the reason when the scores or the change do not pass', async () => {
    const fx = await ciFixture(), scored = async (ref, files, over, reason) => {
      const { sha, number } = fx.pull(ref, files);
      fx.say(number, renderComment(fx.result(sha, over)));
      red(await fx.check(number), reason, ref);
    };
    const same = { four: 0, one: 1, two: 1 };
    await scored('loop/low', { [fx.alpha]: BREAK }, { scores: { four: 0, one: 0, two: 1 }, cutCase: 'alpha/one' }, /alpha scores lower \(failed: one\)/);
    await scored('loop/same', { [fx.alpha]: t => `${t}More.\n` }, { scores: same }, /no score is higher/);
    await scored('loop/cut', { [fx.alpha]: CUT }, { scores: same, cutCase: 'alpha/ghost' }, /not a practice case on main/);
    await scored('loop/rule', { [fx.alpha]: ADD, 'rules/r.md': 'x\n' }, {}, /cannot see rules\/r\.md/);
    await scored('loop/many', { [fx.alpha]: ADD }, { candidates: 4 }, /4 candidates/);
    await scored('loop/cost', { [fx.alpha]: ADD }, { spentUsd: 20.01 }, /\$20\.01 of exam cost/);
    await scored('loop/long', { [fx.alpha]: ADD, [`skills/${'x'.repeat(200)}/a.md`]: 'x\n' }, {}, /cannot see skills\/x+…$/);
  });

  // Status / edge
  it('should be red again when the pull request gets a new commit or main changes the skill', async () => {
    const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
    red(await fx.check(number), /^no exam result for this commit$/);
    fx.say(number, renderComment(fx.result(sha)));
    assert.equal((await fx.check(number))[0], 'success');
    fx.onMain({ 'skills/beta/SKILL.md': t => `${t}More.\n` });
    assert.equal((await fx.check(number))[0], 'success', 'another skill of main');
    fx.onMain({ [fx.alpha]: t => `First.\n${t}` });
    red(await fx.check(number), /main changed alpha after this branch started/);
    fx.again(number, { [fx.alpha]: t => `${t}More.\n` });
    red(await fx.check(number), /^no exam result for this commit$/);
  });

  // Status / fail
  it('should be red when the hashes or the old scores are not the real ones', async () => {
    const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD }), good = fx.result(sha);
    const edit = (side, change) => { const r = structuredClone(good); change(r[side].skills.alpha); return r; };
    const bad = [[edit('after', a => { a.hash = 'x'; }), /not the one of this text/], [edit('before', a => { a.hash = 'x'; }), /changed on main after the exam/],
      [edit('before', a => { a.practice.cases.four = 0.3333; a.practice.score = 0.7778; }), /not the ones of the baseline/]];
    for (const [payload, reason] of bad) {
      fx.gh(s => { s.comments = {}; });
      fx.say(number, renderComment(payload));
      red(await fx.check(number), reason);
    }
    fx.gh(s => { s.comments = {}; });
    const other = structuredClone(good);
    for (const side of ['before', 'after']) other[side].skills = { beta: other[side].skills.alpha };
    fx.say(number, renderComment(other));
    red(await fx.check(number), /not the one of alpha/);
  });

  // Status / fail
  it('should replace an old green with an error when the comments cannot be read', async () => {
    const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
    fx.say(number, renderComment(fx.result(sha)));
    assert.equal((await fx.check(number))[0], 'success');
    fx.gh(s => { s.fail = 'comments'; });
    expectCode(await fx.gate('ci', '--pr', String(number)), 3);
    const last = fx.gh().statuses.at(-1);
    assert.deepEqual([last.sha, last.state], [sha, 'error']);
    const normal = fx.pull('topic', { 'README.md': 'x\n' });
    fx.gh(s => { s.pulls[normal.number - 1].head.sha = 'f'.repeat(40); });
    expectCode(await fx.gate('ci', '--pr', String(normal.number)), 3);
    assert.equal(fx.gh().statuses.at(-1).sha, sha, 'a pull request that needs no check gets no error');
    fx.gh(s => { s.fail = 'repos'; });
    expectCode(await fx.gate('ci', '--pr', String(number)), 3);
  });

  // Sender / fail
  it('should be red when the only result is of another account, partial, damaged, of another commit or broken', async () => {
    const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD }), good = fx.result(sha), text = renderComment(good);
    fx.say(number, text, { user: { login: 'stranger' } });
    fx.say(number, renderComment({ ...good, after: { ...good.after, complete: false } }));
    fx.say(number, renderComment({ ...good, after: { ...good.after, damage: 'x' } }));
    fx.say(number, renderComment({ ...good, commit: fx.sha }));
    fx.say(number, text.replace('{"version"', '{version'));
    fx.say(number, 'looks good');
    red(await fx.check(number), /^no exam result for this commit$/);
    fx.say(number, text);
    assert.equal((await fx.check(number))[0], 'success');
  });

  // FirstRun / happy
  it('should take the first result when a commit has a good and a bad one, also on the second page', async () => {
    const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
    const good = renderComment(fx.result(sha)), bad = renderComment(fx.result(sha, { scores: { four: 0, one: 1, two: 1 } }));
    fx.gh(s => { s.comments[number] = Array.from({ length: 100 }, () => ({ user: { login: 'x' }, body: 'hi', created_at: '2025-01-01', updated_at: '2025-01-01' })); });
    fx.say(number, bad);
    fx.say(number, good);
    red(await fx.check(number), /no score is higher/);
  });

  // FirstRun / fail
  it('should be red when a result was edited after it was posted', async () => {
    const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
    fx.say(number, renderComment(fx.result(sha)), { updated_at: '2026-02-02T00:00:00Z' });
    red(await fx.check(number), /was edited/);
  });

  // LoopOnly / happy
  it('should be yellow for a normal pull request when it changes a skill or a rule, and give no check to others', async () => {
    const fx = await ciFixture();
    for (const files of [{ [fx.alpha]: ADD }, { 'rules/r.md': 'x\n' }, { 'skills/alpha/x.mjs': 'x\n' }]) {
      assert.deepEqual(await fx.check(fx.pull('topic/a', files).number), ['pending', 'not examined']);
    }
    assert.equal(await fx.check(fx.pull('topic/b', { 'README.md': 'x\n' }).number), null);
    assert.equal(await fx.check(fx.pull('my-loop/c', { 'README.md': 'x\n' }).number), null);
  });

  // LoopOnly / fail
  it('should be red for a loop pull request when it has no result, even when it changes no skill', async () => {
    const fx = await ciFixture();
    red(await fx.check(fx.pull('loop/readme', { 'README.md': 'x\n' }).number), /no exam result/);
    red(await fx.check(fx.pull('loop/fork', { [fx.alpha]: ADD }, { full_name: 'other/skills' }).number), /no exam result/);
  });

  // LoopOnly / edge
  it('should check each open loop pull request and no other one when all are asked for', async () => {
    const fx = await ciFixture(), one = fx.pull('loop/one', { [fx.alpha]: ADD }), old = fx.pull('loop/old', { [fx.alpha]: ADD });
    fx.pull('topic/a', { [fx.alpha]: ADD });
    fx.close(old.number);
    // a branch with no common commit cannot be compared: it is red and does not stop the others
    const { dev } = fx, lost = fx.gh().pulls.length + 1;
    git(dev, 'checkout', '-q', '--orphan', 'loop/lost');
    const sha = commitAll(dev, 'alone');
    git(dev, 'push', '-q', 'origin', `HEAD:refs/pull/${lost}/head`);
    fx.gh(s => s.pulls.unshift({ number: lost, state: 'open', merged_at: null, head: { ref: 'loop/lost', sha, repo: null }, base: { ref: 'main' } }));
    fx.say(lost, renderComment({ ...fx.result(one.sha), commit: sha, after: { ...fx.result(one.sha).after, commit: sha } }));
    fx.say(one.number, renderComment(fx.result(one.sha)));
    const r = await fx.gate('ci', '--all');
    expectCode(r, 0);
    assert.deepEqual(r.out.checks.map(c => [c.pr, c.state]), [[lost, 'failure'], [one.number, 'success']]);
    assert.match(r.out.checks[0].description, /no common commit/);
  });

  // LoopOnly / edge
  it('should still check the others and exit 3 when one pull request cannot be checked, and leave a closed one alone', async () => {
    const fx = await ciFixture(), late = fx.pull('loop/late', { [fx.alpha]: ADD }), one = fx.pull('loop/one', { [fx.alpha]: ADD }), old = fx.pull('loop/old', { [fx.alpha]: ADD });
    fx.gh(s => { s.pulls[0].head.sha = 'f'.repeat(40); });
    fx.close(old.number);
    const r = await fx.gate('ci', '--all');
    expectCode(r, 3);
    assert.deepEqual(r.out.checks.map(c => [c.pr, c.state]), [[one.number, 'failure']]);
    assert.match(r.out.reason, new RegExp(`^#${late.number}: it got a new commit just now$`));
    assert.equal(await fx.check(old.number), null);
  });
});
