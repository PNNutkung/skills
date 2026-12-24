// End-to-end tests of `gate.mjs ci`, the check that CI sets with the code of main (ADR 0036). Git is real, `gh` is a fake, no model is called.
// Run: node --test tools/exam/gate-ci.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { ADD, BREAK, CUT, gateFixture, plugin } from './fixtures/gate-testkit.mjs';
import { TESTS_AT_ONCE, commitAll, expectCode, git, json, put, putCase } from './fixtures/testkit.mjs';
import { hashAt, textBytes } from './change.mjs';
import { renderComment } from './verdict.mjs';

/** A fixture on main, as CI has it: no exam mark. */
async function ciFixture(options) {
  const fx = await gateFixture(options);
  git(fx.repo, 'checkout', '-q', '-b', 'ci');
  /** What the exam session would post for a commit; over changes the result. */
  const result = (sha, { scores = { four: 1, one: 1, two: 1 }, ...over } = {}) => {
    const row = fx.table.skills.alpha, list = Object.values(scores), one = r => ({ ...fx.table, skills: { alpha: r } });
    git(fx.repo, 'fetch', '-q', 'origin', sha);
    const now = { ...row, hash: hashAt(fx.repo, sha, 'alpha'), practice: { ...row.practice, score: Math.round((list.reduce((a, b) => a + b, 0) / list.length) * 1e4) / 1e4, cases: scores } };
    return { version: 1, round: 1, commit: sha, candidates: 1, spentUsd: 1, cutCase: null, before: one(row), after: { ...one(now), commit: sha }, ...over };
  };
  let clock = 0;
  const say = (number, body, over = {}) => fx.gh(s => {
    const at = `2026-01-01T00:00:${String(clock++).padStart(2, '0')}Z`;
    (s.comments[number] ??= []).push({ user: { login: 'owner' }, body, created_at: at, updated_at: at, ...over });
  });
  return {
    ...fx, result, say,
    /** The check of one pull request -> [state, description], or null when there is none. */
    async check(number) {
      const before = fx.gh().statuses.length, r = await fx.gate('ci', '--pr', String(number));
      expectCode(r, 0);
      const set = fx.gh().statuses.slice(before);
      assert.deepEqual(set.map(s => [s.sha, s.state, s.description]), r.out.checks.map(c => [c.commit, c.state, c.description]));
      assert.ok(set.every(s => s.context === 'exam-gate' && s.description.length <= 140));
      return set.length ? [set[0].state, set[0].description] : null;
    },
  };
}
const red = ([state, description], reason, label) => { assert.equal(state, 'failure', label); assert.match(description, reason, label); };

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
  it('should be red when the cases or the model of main are not the ones of the posted result', async () => {
    const setups = [[fx => putCase(join(fx.dev, 'evals'), 'alpha', 'five', 'alpha-five'), {}, /practice cases of alpha are not the ones on main/],
      [() => {}, { 'tools/exam/baseline.json': t => t.replace(/"caseHash": "\w+"/, '"caseHash": "other"') }, /renew its baseline row first/], [() => {}, { 'tools/exam/settings.json': t => t.replace('fake-model-1', 'fake-model-2') }, /the exam used fake-model-1, main names fake-model-2/]];
    for (const [prepare, files, reason] of setups) {
      const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
      fx.say(number, renderComment(fx.result(sha)));
      assert.equal((await fx.check(number))[0], 'success');
      git(fx.dev, 'checkout', '-q', '-B', 'main', 'origin/main');
      prepare(fx);
      fx.onMain(files);
      git(fx.repo, 'pull', '-q', '--ff-only', 'origin', 'main');
      red(await fx.check(number), reason);
    }
  });

  // Status / fail
  it('should be red when main has a baseline of another Claude Code or a practice case with other words', async () => {
    const setups = [[{ 'tools/exam/baseline.json': t => t.replace(/"claudeVersion": "2\.1\.\d+"/, '"claudeVersion": "2.2.0"') }, /the baseline of main is newer \(Claude Code 2\.2\.0/],
      [{ 'evals/alpha/one/prompt.md': t => `${t}Other words.\n` }, /a practice case of alpha changed on main after the baseline/]];
    const otherRow = t => { const b = JSON.parse(t); b.skills.beta.commit = 'other'; return b; };
    for (const [files, reason] of setups) {
      const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
      fx.say(number, renderComment(fx.result(sha)));
      assert.equal((await fx.check(number))[0], 'success');
      fx.onMain(files);
      git(fx.repo, 'pull', '-q', '--ff-only', 'origin', 'main');
      red(await fx.check(number), reason);
      fx.onMain({ 'tools/exam/baseline.json': otherRow });
      git(fx.repo, 'pull', '-q', '--ff-only', 'origin', 'main');
      red(await fx.check(number), reason, 'a new row of another skill changes nothing');
    }
  });

  // Status / edge
  it('should be green when the exam used a newer Claude Code or another model than an old baseline', async () => {
    for (const files of [{ 'tools/exam/baseline.json': t => t.replace(/"claudeVersion": "2\.1\.\d+"/, '"claudeVersion": "2.0.9"') }, { 'tools/exam/baseline.json': t => t.replace('"model": "fake-model-1"', '"model": "fake-model-0"') }]) {
      const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
      fx.say(number, renderComment(fx.result(sha)));
      fx.onMain(files);
      git(fx.repo, 'pull', '-q', '--ff-only', 'origin', 'main');
      assert.equal((await fx.check(number))[0], 'success');
    }
  });

  // Status / edge
  it('should be red and still count as open when the base of a loop pull request is not main', async () => {
    const fx = await ciFixture(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
    fx.say(number, renderComment(fx.result(sha)));
    fx.gh(s => { s.pulls[number - 1].base.ref = 'topic'; });
    red(await fx.check(number), /^the base is not main/);
    assert.equal((await fx.gate('ci', '--all')).out.checks.length, 1);
    git(fx.repo, 'checkout', '-q', 'exam/work');
    const r = await fx.gate('start');
    expectCode(r, 1);
    assert.match(r.out.reasons[0], new RegExp(`#${number} is still open`));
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

  // Status / edge
  it('should accept other old scores when the text of main is not the one of the baseline', async () => {
    const fx = await ciFixture();
    fx.onMain({ [fx.alpha]: t => `First.\n${t}` });
    const { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD }), result = fx.result(sha);
    result.before.skills.alpha = { ...result.before.skills.alpha, hash: hashAt(fx.dev, 'origin/main', 'alpha') };
    fx.say(number, renderComment(result));
    assert.equal((await fx.check(number))[0], 'success');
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

  // Cap / fail
  it('should be red when the text goes over the cap that a merged cut made lower', async () => {
    const roomy = await ciFixture(), size = textBytes(roomy.repo, 'HEAD');
    const fx = await ciFixture({ settings: { textCapBytes: size + 20 } }), first = fx.pull('loop/add', { [fx.alpha]: ADD });
    fx.say(first.number, renderComment(fx.result(first.sha)));
    assert.equal((await fx.check(first.number))[0], 'success');
    fx.merge(fx.pull('loop/cut', { 'skills/beta/SKILL.md': t => t.replace('Say beta-one.\n', '') }).number);
    const next = fx.pull('loop/next', { [fx.alpha]: ADD });
    fx.say(next.number, renderComment(fx.result(next.sha)));
    red(await fx.check(next.number), /the cap is \d+/);
  });

  // Status / edge
  it('should take the limits of main when the pull request changes the settings, and exit 3 when GitHub fails', async () => {
    const fx = await ciFixture(), settings = json(join(fx.repo, 'tools', 'exam', 'settings.json'));
    const { sha, number } = fx.pull('loop/wide', { [fx.alpha]: ADD, 'tools/exam/settings.json': { ...settings, loop: { linesMax: 9999, candidatesMax: 99, costMaxUsd: 999 } } });
    fx.say(number, renderComment(fx.result(sha, { candidates: 9 })));
    const r = await fx.gate('ci', '--pr', String(number));
    red([r.out.checks[0].state, r.out.checks[0].description], /settings\.json is not part of a loop change/);
    fx.gh(s => { s.fail = 'statuses'; });
    expectCode(await fx.gate('ci', '--pr', String(number)), 3);
    expectCode(await fx.gate('ci', '--pr', '99'), 3);
    fx.gh(s => { delete s.fail; s.pulls[0].head.sha = 'f'.repeat(40); });
    const late = await fx.gate('ci', '--pr', String(number));
    expectCode(late, 3);
    assert.match(late.out.reason, /new commit just now/);
    put(join(fx.repo, 'tools', 'exam', 'settings.json'), '{');
    expectCode(await fx.gate('ci', '--all'), 2);
  });
});
