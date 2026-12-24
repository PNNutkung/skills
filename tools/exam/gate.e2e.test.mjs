// End-to-end tests of the round commands of gate.mjs: try, final, post and the limits (ADR 0036). Git is real; `claude` and `gh` are fakes.
// Run: node --test tools/exam/gate.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { ADD, BREAK, CUT, FULL_USD, PRACTICE_USD, SPOIL, gateFixture, plugin } from './fixtures/gate-testkit.mjs';
import { SECRET, SETTINGS, dirOf, expectCode, git, json, put, putCase } from './fixtures/testkit.mjs';

const near = (got, want, label) => assert.ok(Math.abs(got - want) < 1e-6, `${label ?? 'cost'}: got ${got}, want ${want}`);
const refused = (r, reason) => { expectCode(r, 1); assert.equal(r.out.ok, false); assert.match(r.out.reasons.join('\n'), reason); };
/** A fixture with an open round. */
async function opened(options) {
  const fx = await gateFixture(options);
  expectCode(await fx.gate('start'), 0);
  return fx;
}
const loopSettings = over => ({ settings: { loop: { ...SETTINGS.loop, ...over } } });
const PRACTICE_OF_ALPHA = ['alpha/four', 'alpha/one', 'alpha/two'].map(c => dirOf('practice', c));

describe('gate commands of a round', { concurrency: true }, () => {
  // Post / happy
  it('should give a pass and one comment with totals only when an add goes through the whole round', async () => {
    const fx = await opened(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD, ...plugin('0.0.2') });
    const from = fx.calls().length, tried = await fx.gate('try', '--commit', sha);
    expectCode(tried, 0);
    assert.deepEqual([tried.out.skill, tried.out.practice], ['alpha', { ok: true, kind: 'add', reasons: [] }]);
    assert.deepEqual(fx.asked(from).sort(), PRACTICE_OF_ALPHA, 'main has a baseline row, and no hidden case ran');
    const done = await fx.gate('final', '--commit', sha);
    expectCode(done, 0);
    assert.deepEqual(done.out.verdict, { ok: true, kind: 'add', reasons: [] });
    assert.deepEqual(fx.asked(from + 1), [dirOf('hidden', 'alpha/velvet-alpha')], 'the practice runs are used again');
    near(done.out.spentUsd, FULL_USD);
    const posted = await fx.gate('post', '--pr', String(number));
    expectCode(posted, 0);
    const [comment, ...more] = fx.gh().comments[number];
    assert.equal(more.length, 0);
    assert.match(comment.body, /\| alpha\/four \| 0 \| 1 \|/);
    assert.match(comment.body, /hidden \(total\) \| 1 \| 1 \|/);
    for (const text of [comment.body, tried.all, done.all, posted.all, JSON.stringify(fx.round(1))]) assert.doesNotMatch(text, SECRET);
    assert.deepEqual([fx.round(1).state, fx.round(1).pr], ['posted', number]);
    refused(await fx.gate('post', '--pr', String(number)), /no round is open/);
  });

  // Post / fail
  it('should post nothing when the pull request is not the one of the exam', async () => {
    const fx = await opened(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
    refused(await fx.gate('post', '--pr', String(number)), /no result/);
    expectCode(await fx.gate('try', '--commit', sha), 0);
    expectCode(await fx.gate('final', '--commit', sha), 0);
    const other = fx.pull('topic/add', { [fx.alpha]: ADD }).number, closed = fx.pull('loop/old', { [fx.alpha]: ADD }).number;
    fx.close(closed);
    refused(await fx.gate('post', '--pr', String(other)), /comes from a loop\/ branch/);
    refused(await fx.gate('post', '--pr', String(closed)), /is not open/);
    const newer = fx.again(number, { [fx.alpha]: CUT });
    refused(await fx.gate('post', '--pr', String(number)), new RegExp(`newest commit .* ${newer.slice(0, 12)}, the exam was on ${sha.slice(0, 12)}`));
    assert.deepEqual(fx.gh().comments, {});
    assert.equal(fx.round(1).state, 'open');
  });

  // Post / edge
  it('should keep the round open when GitHub refuses the comment, and post it when the command runs again', async () => {
    const fx = await opened(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
    expectCode(await fx.gate('try', '--commit', sha), 0);
    expectCode(await fx.gate('final', '--commit', sha), 0);
    fx.gh(s => { s.fail = 'comments'; });
    const r = await fx.gate('post', '--pr', String(number));
    expectCode(r, 3);
    assert.match(r.out.reason, /HTTP 502/);
    assert.equal(fx.round(1).state, 'open');
    fx.gh(s => { delete s.fail; });
    expectCode(await fx.gate('post', '--pr', String(number)), 0);
    assert.equal(fx.gh().comments[number].length, 1);
  });

  // CutPass / happy
  it('should pass a cut and show its case in the comment when the scores stay the same', async () => {
    const fx = await opened(), { sha, number } = fx.pull('loop/cut', { [fx.alpha]: CUT });
    refused(await fx.gate('try', '--commit', sha), /must name the practice case/);
    const calls = fx.calls().length, r = await fx.gate('try', '--commit', sha, '--cut-case', 'alpha/one');
    expectCode(r, 0);
    assert.equal(r.out.practice.kind, 'cut');
    assert.equal(fx.calls().length, calls, 'the saved scores are used again');
    assert.equal(fx.round(1).candidates.length, 1);
    expectCode(await fx.gate('final', '--commit', sha), 0);
    expectCode(await fx.gate('post', '--pr', String(number)), 0);
    assert.match(fx.gh().comments[number][0].body, /tests the cut text: alpha\/one/);
  });

  // NewCase / fail
  it('should refuse a candidate when its practice or its hidden score is lower', async () => {
    const fx = await opened(), low = fx.pull('loop/low', { [fx.alpha]: BREAK }), spoil = fx.pull('loop/spoil', { [fx.alpha]: SPOIL });
    refused(await fx.gate('try', '--commit', low.sha, '--cut-case', 'alpha/one'), /alpha scores lower \(failed: one\)/);
    refused(await fx.gate('final', '--commit', low.sha), /did not pass the practice exam/);
    expectCode(await fx.gate('try', '--commit', spoil.sha), 0);
    const r = await fx.gate('final', '--commit', spoil.sha);
    refused(r, /alpha scores lower/);
    assert.equal(r.out.verdict.ok, false);
    assert.equal(fx.round(1).result.commit, spoil.sha);
  });

  // HidOnce / fail
  it('should refuse the hidden exam when another candidate of the round already took it', async () => {
    const fx = await opened(), one = fx.pull('loop/one', { [fx.alpha]: ADD }), two = fx.pull('loop/two', { [fx.alpha]: t => ADD(CUT(t)) });
    refused(await fx.gate('final', '--commit', one.sha), /no practice result/);
    for (const { sha } of [one, two]) expectCode(await fx.gate('try', '--commit', sha), 0);
    expectCode(await fx.gate('final', '--commit', one.sha), 0);
    const calls = fx.calls().length;
    refused(await fx.gate('final', '--commit', two.sha), new RegExp(`${one.sha.slice(0, 12)} already took the hidden exam`));
    const again = await fx.gate('final', '--commit', one.sha);
    expectCode(again, 0);
    assert.equal(again.out.verdict.kind, 'add');
    assert.equal(fx.calls().length, calls);
  });

  // OldText / happy
  it('should run main one time for the one skill when its text is not the one of the baseline', async () => {
    const fx = await opened();
    fx.onMain({ [fx.alpha]: t => `${t}New on main.\n` });
    const { sha } = fx.pull('loop/add', { [fx.alpha]: ADD }), from = fx.calls().length;
    const r = await fx.gate('try', '--commit', sha);
    expectCode(r, 0);
    assert.deepEqual(fx.asked(from).sort(), [dirOf('hidden', 'alpha/velvet-alpha'), ...PRACTICE_OF_ALPHA, ...PRACTICE_OF_ALPHA].sort());
    near(r.out.spentUsd, FULL_USD + PRACTICE_USD);
    const next = fx.pull('loop/next', { [fx.alpha]: t => ADD(CUT(t)) }), before = fx.calls().length;
    expectCode(await fx.gate('try', '--commit', next.sha), 0);
    assert.deepEqual(fx.asked(before).sort(), PRACTICE_OF_ALPHA, 'the scores of main are in the round');
  });

  // OldText / fail
  it('should refuse a candidate when main changed the same skill after its branch started', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD }), rule = fx.pull('loop/rule', { 'skills/beta/SKILL.md': t => `${t}More.\n` });
    fx.onMain({ [fx.alpha]: t => `New on main.\n${t}` });
    refused(await fx.gate('try', '--commit', sha), /main changed alpha after this branch started/);
    expectCode(await fx.gate('try', '--commit', rule.sha), 1);
    assert.equal(fx.round(1).candidates.length, 1, 'a change of another skill is no reason');
  });

  // OldText / edge
  it('should run main again when the model is not the one of the baseline or the skill has no baseline row', async () => {
    const settings = 'tools/exam/settings.json', file = 'tools/exam/baseline.json';
    const setups = [fx => ({ [settings]: { ...json(join(fx.repo, settings)), model: 'fake-model-2' } }), fx => ({ [file]: { ...fx.table, skills: { beta: fx.table.skills.beta } } })];
    for (const setup of setups) {
      const fx = await opened();
      fx.onMainAndHere(setup(fx));
      const { sha } = fx.pull('loop/add', { [fx.alpha]: ADD }), from = fx.calls().length;
      expectCode(await fx.gate('try', '--commit', sha), 0);
      assert.equal(fx.asked(from).filter(d => d === dirOf('practice', 'alpha/one')).length, 2);
    }
  });

  // OldText / fail
  it('should refuse with no model call when the cases are newer than the baseline row or main has no such skill', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD }), from = fx.calls().length;
    putCase(join(fx.hidden, 'cases'), 'alpha', 'velvet-more', 'alpha-three', 'WALRUS two. ');
    git(fx.hidden, 'add', '-A');
    git(fx.hidden, 'commit', '-q', '-m', 'case');
    const r = await fx.gate('try', '--commit', sha);
    refused(r, /renew its baseline row first/);
    assert.doesNotMatch(r.all, SECRET);
    git(fx.dev, 'checkout', '-q', '-B', 'main', 'origin/main');
    git(fx.dev, 'rm', '-q', '-r', 'skills/alpha');
    git(fx.dev, 'commit', '-q', '-m', 'no alpha');
    git(fx.dev, 'push', '-q', 'origin', 'main');
    refused(await fx.gate('try', '--commit', sha), /main has no skills\/alpha\/SKILL\.md/);
    assert.equal(fx.calls().length, from);
  });

  // Unseen / fail
  it('should refuse with no model call when a change has a file that the exam cannot see', async () => {
    const fx = await opened(), from = fx.calls().length;
    const bad = [[{ [fx.alpha]: ADD, 'rules/r.md': '# other\n' }, /cannot see rules\/r\.md/], [{ [fx.alpha]: ADD, 'skills/alpha/more.md': 'x\n' }, /cannot see skills\/alpha\/more\.md/],
      [{ 'rules/r.md': '# other\n' }, /exactly one SKILL\.md/], [{ [fx.alpha]: ADD, 'README.md': 'x\n' }, /README\.md is not part/], [{ 'skills/new/SKILL.md': 'x\n' }, /exactly one SKILL\.md/],
      [{ [fx.alpha]: ADD, '.claude-plugin/plugin.json': { name: 'other', version: '0.0.2' } }, /only the version/], [{ [fx.alpha]: ADD, '.claude-plugin/plugin.json': 'no json\n' }, /only the version/]];
    for (const [i, [files, reason]] of bad.entries()) refused(await fx.gate('try', '--commit', fx.pull(`loop/bad-${i}`, files).sha), reason);
    assert.equal(fx.calls().length, from);
    assert.deepEqual([fx.round(1).candidates, fx.round(1).spentUsd], [[], 0]);
  });

  // Limits / fail
  it('should refuse with no model call when a change has too many lines or the round has too many candidates', async () => {
    const fx = await opened(loopSettings({ candidatesMax: 1 })), long = fx.pull('loop/long', { [fx.alpha]: t => `${t}${'line\n'.repeat(61)}` }), from = fx.calls().length;
    refused(await fx.gate('try', '--commit', long.sha), /61 changed lines, the limit is 60/);
    const bytes = fx.pull('loop/bytes', { [fx.alpha]: t => `${t}\0` });
    refused(await fx.gate('try', '--commit', bytes.sha), /Infinity changed lines/);
    assert.equal(fx.calls().length, from);
    expectCode(await fx.gate('try', '--commit', fx.pull('loop/one', { [fx.alpha]: ADD }).sha), 0);
    const calls = fx.calls().length;
    refused(await fx.gate('try', '--commit', fx.pull('loop/two', { [fx.alpha]: t => ADD(CUT(t)) }).sha), /2 candidates, the limit is 1/);
    assert.equal(fx.calls().length, calls);
  });

  // Limits / edge
  it('should refuse the next exam when it can cost more than the round has left', async () => {
    const enough = 2 * PRACTICE_USD, fx = await opened(loopSettings({ costMaxUsd: enough })), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD });
    expectCode(await fx.gate('try', '--commit', sha), 0);
    const calls = fx.calls().length, other = fx.pull('loop/other', { [fx.alpha]: t => ADD(CUT(t)) });
    refused(await fx.gate('try', '--commit', other.sha), /can cost \$0\.18, the round has \$0\.09 left of \$0\.18/);
    assert.equal(fx.calls().length, calls);
    expectCode(await fx.gate('final', '--commit', sha), 0);
    const poor = await opened(loopSettings({ costMaxUsd: enough - 0.01 }));
    refused(await poor.gate('try', '--commit', poor.pull('loop/add', { [poor.alpha]: ADD }).sha), /can cost \$0\.18, the round has \$0\.17 left/);
  });

  // HidOnce / fail
  it('should refuse a commit when an earlier round examined it', async () => {
    const fx = await opened(), spoil = fx.pull('loop/spoil', { [fx.alpha]: SPOIL });
    expectCode(await fx.gate('try', '--commit', spoil.sha), 0);
    refused(await fx.gate('final', '--commit', spoil.sha), /scores lower/);
    expectCode(await fx.gate('end'), 0);
    fx.close(spoil.number);
    expectCode(await fx.gate('start'), 0);
    const calls = fx.calls().length;
    for (const command of ['try', 'final']) refused(await fx.gate(command, '--commit', spoil.sha), /was examined in round 1: a new try needs a new commit/);
    assert.equal(fx.calls().length, calls);
  });

  // HidOnce / edge
  it('should keep the practice scores of the try and count the whole price when the container was lost before the hidden exam', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD });
    expectCode(await fx.gate('try', '--commit', sha), 0);
    rmSync(fx.cache, { recursive: true });
    put(join(fx.base, 'fake', 'calls.jsonl'), ''); // the fake answers `flaky` only the first time it sees a case
    fx.control({ flaky: { [dirOf('practice', 'alpha/one')]: [0, 0, 0] } });
    const r = await fx.gate('final', '--commit', sha);
    expectCode(r, 0);
    assert.equal(fx.round(1).result.after.skills.alpha.practice.cases.one, 1, 'a second draw does not count');
    near(r.out.spentUsd, PRACTICE_USD + FULL_USD);
  });

  // HidOnce / edge
  it('should reserve the practice runs too when they are gone, also after a hidden exam that broke off', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD });
    expectCode(await fx.gate('try', '--commit', sha), 0);
    rmSync(fx.cache, { recursive: true });
    fx.control({ crash: 9 });
    const spent = () => fx.round(1).spentUsd, costs = [];
    for (let i = 0; i < 2; i++) { const before = spent(); expectCode(await fx.gate('final', '--commit', sha), 3); costs.push(spent() - before); }
    for (const cost of costs) near(cost, 2 * FULL_USD);
  });

  // HidOnce / edge
  it('should refuse to start when the exam of the folder is not the one of main or the hidden folder cannot be used', async () => {
    const fx = await gateFixture(), settings = join(fx.repo, 'tools', 'exam', 'settings.json');
    const bad = async reason => { const r = await fx.gate('start'); expectCode(r, 2); assert.match(r.out.reason, reason); };
    put(join(fx.repo, 'evals', 'alpha', 'extra', 'prompt.md'), 'x');
    await bad(/not the one of main/);
    rmSync(join(fx.repo, 'evals', 'alpha', 'extra'), { recursive: true });
    put(settings, { ...json(settings), loop: { linesMax: 999, candidatesMax: 99, costMaxUsd: 999 } });
    await bad(/not the one of main/);
    git(fx.repo, 'checkout', '-q', '--', 'tools');
    git(fx.hidden, 'branch', '--unset-upstream');
    await bad(/no remote branch/);
    const mark = value => git(fx.repo, 'config', 'branch.exam/work.examHidden', value);
    mark(fx.base);
    await bad(/not a git repo/);
    mark(fx.dev);
    await bad(/no cases\/ folder/);
    for (const args of [['branch.exam/work.exam', 'cases'], ['--unset', 'branch.exam/work.exam']]) {
      git(fx.repo, 'config', ...args);
      await bad(/open the exam on this branch first/);
    }
  });

  // Limits / edge
  it('should exit 2 and call nothing when the command line is wrong', async () => {
    const fx = await gateFixture(), calls = fx.calls().length;
    for (const args of [[], ['fly'], ['try'], ['try', '--commit'], ['final'], ['post'], ['post', '--pr', 'x'], ['post', '--pr', '0'], ['start', '--x', '1'], ['start', 'x'], ['ci'], ['ci', '--all', '--pr', '1'], ['ci', '--pr', '--all'], ['end', '--all']]) {
      expectCode(await fx.gate(...args), 2);
    }
    assert.equal(fx.calls().length, calls);
    fx.onMainAndHere({ 'tools/exam/baseline.json': '{' });
    const broken = await fx.gate('start');
    expectCode(broken, 2);
    assert.match(broken.out.reason, /baseline\.json cannot be read/);
  });
});
