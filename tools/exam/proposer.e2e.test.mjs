// End-to-end tests of the exam and the gate for the proposer, a skill of .claude/skills/ (ADR 0039). Git is real; `claude` and `gh` are fakes.
// Run: node --test tools/exam/proposer.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { hashAt, textBytes } from './change.mjs';
import { gateFixture, plugin, refused } from './fixtures/gate-testkit.mjs';
import { TESTS_AT_ONCE, commitAll, dirOf, expectCode, fixture, git, json, put, putCase, tableOf } from './fixtures/testkit.mjs';

const PROP = '.claude/skills/improve/SKILL.md', FILL = 'Filler text that no case asks for.\n';
const TEXT = `---\nname: improve\ndescription: tiny\nmetadata:\n  internal: true\n---\nSee rules/r.md.\n${['one', 'two', 'three'].map(n => `Say improve-${n}.\n`).join('')}${FILL}`;
const addProposer = fx => {
  put(join(fx.repo, PROP), TEXT);
  for (const n of ['one', 'two']) putCase(join(fx.repo, 'evals'), 'improve', n, `improve-${n}`);
  putCase(join(fx.hidden, 'cases'), 'improve', 'velvet-improve', 'improve-three', 'WALRUS question. ');
  commitAll(fx.hidden, 'cases of the proposer');
  return commitAll(fx.repo, 'proposer');
};
/** A gate fixture whose main has the proposer with its cases and its baseline row. */
async function withProposer() {
  const fx = await gateFixture(), sha = addProposer(fx);
  const r = await fx.exam('run', '--commit', sha, '--hidden', fx.hidden, '--skill', 'improve');
  expectCode(r, 0);
  const file = join(fx.repo, 'tools', 'exam', 'baseline.json'), base = json(file);
  put(file, { ...base, skills: { ...base.skills, improve: { ...tableOf(r).skills.improve, commit: sha } } });
  commitAll(fx.repo, 'row');
  git(fx.repo, 'push', '-q', 'origin', 'HEAD:main');
  git(fx.hidden, 'push', '-q', 'origin', 'main');
  git(fx.dev, 'pull', '-q', '--ff-only');
  return fx;
}

describe('the proposer in the exam', { concurrency: TESTS_AT_ONCE }, () => {
  // PropExam / happy
  it('should score the proposer as one more skill and keep the other rows when its file is in the commit', async () => {
    const fx = fixture(), before = tableOf(await fx.run()), sha = addProposer(fx);
    const r = await fx.exam('run', '--commit', sha, '--hidden', fx.hidden), table = tableOf(r);
    expectCode(r, 0);
    assert.deepEqual(Object.keys(table.skills), ['alpha', 'beta', 'improve']);
    assert.deepEqual([table.skills.improve.practice.score, table.skills.improve.hidden.score], [1, 1]);
    assert.equal(table.skills.improve.hash, hashAt(fx.repo, sha, 'improve'));
    for (const skill of ['alpha', 'beta']) assert.deepEqual(table.skills[skill], before.skills[skill], skill);
    expectCode(await fx.exam('table-check', '--file', join(r.out.run, 'table.json')), 0);
    put(join(fx.repo, PROP), `${TEXT}more\n`);
    const stale = await fx.exam('table-check', '--file', join(r.out.run, 'table.json'));
    expectCode(stale, 1);
    assert.deepEqual(stale.out.stale, ['improve']);
  });

  // PropExam / fail
  it('should exit 2 and ask nothing when a skill of the plugin has the name of the proposer', async () => {
    const fx = fixture();
    addProposer(fx);
    put(join(fx.repo, 'skills', 'improve', 'SKILL.md'), TEXT);
    const r = await fx.exam('run', '--commit', commitAll(fx.repo, 'same name'), '--hidden', fx.hidden);
    expectCode(r, 2);
    assert.match(r.all, /give the skill another name/);
    assert.equal(fx.calls().length, 0);
  });

  // PropExam / edge
  it('should exit 2 and ask nothing when the folder of the proposer holds a symlink', async () => {
    const fx = fixture();
    addProposer(fx);
    symlinkSync('../../../rules/r.md', join(fx.repo, '.claude', 'skills', 'improve', 'r.md'));
    const r = await fx.exam('run', '--commit', commitAll(fx.repo, 'link'), '--hidden', fx.hidden);
    expectCode(r, 2);
    assert.match(r.all, /improve holds a symlink/);
    assert.equal(fx.calls().length, 0);
  });

  // PropNone / happy
  it('should know no proposer when the commit has no file of it', async () => {
    const fx = fixture(), r = await fx.exam('check', '--hidden', fx.hidden);
    expectCode(r, 0);
    assert.deepEqual(Object.keys(r.out.skills), ['alpha', 'beta']);
    assert.deepEqual(Object.keys(tableOf(await fx.run()).skills), ['alpha', 'beta']);
  });

  // PropNone / edge
  it('should load no other skill of .claude/ when the commit has one', async () => {
    const fx = fixture();
    put(join(fx.repo, '.claude', 'skills', 'other', 'SKILL.md'), TEXT);
    const r = await fx.exam('run', '--commit', commitAll(fx.repo, 'other'), '--hidden', fx.hidden);
    expectCode(r, 0);
    assert.deepEqual(Object.keys(tableOf(r).skills), ['alpha', 'beta']);
  });

  // PropNone / fail
  it('should exit 2 when the proposer is asked for and the commit has none', async () => {
    const fx = fixture();
    expectCode(await fx.run('--skill', 'improve'), 2);
    assert.equal(fx.calls().length, 0);
  });
});

describe('the proposer in a round', { concurrency: TESTS_AT_ONCE }, () => {
  // PropFile / happy
  it('should go from the exam to a green check when a loop change makes the proposer shorter', async () => {
    const fx = await withProposer();
    expectCode(await fx.gate('start'), 0);
    const { sha, number } = fx.pull('loop/improve', { [PROP]: t => t.replace(FILL, '') });
    for (const args of [['try', '--commit', sha, '--cut-case', 'improve/one'], ['final', '--commit', sha], ['post', '--pr', String(number)]]) expectCode(await fx.gate(...args), 0);
    git(fx.repo, 'checkout', '-q', '-b', 'ci');
    const r = await fx.gate('ci', '--pr', String(number));
    expectCode(r, 0);
    assert.deepEqual([r.out.checks[0].state, r.out.checks[0].description], ['success', 'cut: same scores, less text (improve/one)']);
  });

  // PropFile / fail
  it('should refuse with no model call when the plugin gets a new version for the proposer', async () => {
    const fx = await withProposer();
    expectCode(await fx.gate('start'), 0);
    const { sha } = fx.pull('loop/improve', { [PROP]: t => t.replace(FILL, ''), ...plugin('0.0.2') }), from = fx.calls().length;
    refused(await fx.gate('try', '--commit', sha, '--cut-case', 'improve/one'), /users do not get the proposer/);
    assert.equal(fx.calls().length, from);
  });

  // RoomProp / fail
  it('should refuse a longer proposer with no model call when the text goes one byte over the cap', async () => {
    const fx = await withProposer(), size = textBytes(fx.repo, 'HEAD');
    fx.onMainAndHere({ 'tools/exam/settings.json': t => ({ ...JSON.parse(t), textCapBytes: size + 4 }) });
    expectCode(await fx.gate('start'), 0);
    const { sha } = fx.pull('loop/improve', { [PROP]: t => `${t}more\n` }), from = fx.calls().length;
    refused(await fx.gate('try', '--commit', sha), new RegExp(`would have ${size + 5} bytes, the cap is ${size + 4}`));
    assert.equal(fx.calls().length, from);
  });

  // PropFile / edge
  it('should make a revert that keeps the plugin version when a merged change of the proposer scores lower', async () => {
    const fx = await withProposer();
    expectCode(await fx.gate('start'), 0);
    const { sha, number } = fx.pull('loop/improve', { [PROP]: t => t.replace(FILL, '') });
    for (const args of [['try', '--commit', sha, '--cut-case', 'improve/one'], ['final', '--commit', sha], ['post', '--pr', String(number)]]) expectCode(await fx.gate(...args), 0);
    fx.merge(number);
    fx.control({ flaky: { [dirOf('practice', 'improve/one')]: [0, 0, 0] } });
    rmSync(join(fx.base, 'fake', 'calls.jsonl'));
    const r = await fx.gate('start');
    expectCode(r, 0);
    assert.equal(r.out.state, 'reverted');
    assert.deepEqual(git(fx.repo, 'diff', '--name-only', 'origin/main', r.out.branch).split('\n'), [PROP]);
  });
});
