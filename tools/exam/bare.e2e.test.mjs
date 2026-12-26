// End-to-end tests of `exam.mjs bare`, `bare-check` and the stop in `baseline` (ADR 0045), with the temp repos and the fake `claude`. No model is called.
// Run: node --test tools/exam/bare.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PRACTICE, RUN_USD, SECRET, SETTINGS, TESTS_AT_ONCE, dirOf, expectCode, fixture, git, json, put, until } from './fixtures/testkit.mjs';

const RUNS = SETTINGS.runsPerCase, HIDDEN = { alpha: 'evals/hidden/alpha.velvet-alpha', beta: 'evals/hidden/beta.velvet-beta' };
const EVERY = [...PRACTICE.map(id => dirOf('practice', id)), ...Object.values(HIDDEN)].sort();

/** A fixture in which no case was checked yet. */
function unchecked() {
  const fx = fixture(), file = join(fx.repo, 'tools', 'exam', 'bare.json');
  rmSync(file);
  return { ...fx, file, own: join(fx.hidden, 'bare.json'), bare: (...args) => fx.exam('bare', '--hidden', fx.hidden, ...args), prompt: id => join(fx.repo, 'evals', id, 'prompt.md') };
}

describe('exam.mjs bare', { concurrency: TESTS_AT_ONCE }, () => {
  // BareRun / happy
  it('should run every case with an empty plugin and write how many runs passed when no case was checked', async () => {
    const fx = unchecked();
    fx.control({ flaky: { [dirOf('practice', 'alpha/one')]: [1, 0, 0] } });
    const r = await fx.bare();
    expectCode(r, 0);
    assert.deepEqual([r.out.ran, r.out.weak, r.out.missing, r.out.reason], [6, { practice: [], hidden: {} }, { practice: [], hidden: {} }, null]);
    assert.equal(r.out.spentUsd.toFixed(2), (6 * RUNS * RUN_USD).toFixed(2));
    assert.deepEqual(fx.asked().sort(), EVERY);
    for (const c of fx.calls()) assert.deepEqual([c.skills, c.rules, c.flags['--runs'], c.flags['--model'], c.flags['--ablation']], [false, false, String(RUNS), SETTINGS.model, 'none']);
    const { version, practice, hidden } = json(fx.file);
    assert.deepEqual([version, Object.keys(practice), Object.keys(hidden)], [1, PRACTICE, ['alpha', 'beta']]);
    assert.deepEqual(PRACTICE.map(id => [practice[id].passed, practice[id].runs, practice[id].model]), [1, 0, 0, 0].map(n => [n, RUNS, SETTINGS.model]));
    assert.deepEqual([hidden.alpha.cases, hidden.alpha.weak], [1, 0]);
    expectCode(await fx.exam('bare-check'), 0);
  });

  // Weak / fail
  it('should name a weak practice case and exit with 1 when 2 of its 3 runs pass', async () => {
    const fx = unchecked();
    fx.control({ flaky: { [dirOf('practice', 'beta/two')]: [1, 0, 1] } });
    const r = await fx.bare();
    expectCode(r, 1);
    assert.deepEqual(r.out.weak, { practice: ['beta/two'], hidden: {} });
    assert.match(r.out.reason, /pass.* with no skill/);
    assert.equal(json(fx.file).practice['beta/two'].passed, 2);
  });

  // Hidden / fail
  it('should show only a number and keep the names in the hidden repo when a hidden case is weak', async () => {
    const fx = unchecked();
    fx.control({ flaky: { [HIDDEN.alpha]: [1, 1, 1] } });
    const r = await fx.bare();
    expectCode(r, 1);
    assert.deepEqual(r.out.weak, { practice: [], hidden: { alpha: 1 } });
    assert.doesNotMatch(r.all + readFileSync(fx.file, 'utf8'), SECRET);
    assert.deepEqual([json(fx.file).hidden.alpha.weak, json(fx.file).hidden.beta.weak], [1, 0]);
    assert.equal(json(fx.own).cases['alpha/velvet-alpha'].passed, 3);
    assert.equal(git(fx.hidden, 'status', '--porcelain'), '', 'the results are committed');
    assert.doesNotMatch(git(fx.hidden, 'log', '-1', '--format=%B'), SECRET);
  });

  // Once / fail
  it('should give a weak case no second try and run it again only when its text changed', async () => {
    const fx = unchecked();
    fx.control({ flaky: { [dirOf('practice', 'alpha/two')]: [1, 1, 1] } });
    await fx.bare();
    const before = fx.calls().length, head = git(fx.hidden, 'rev-parse', 'HEAD'), again = await fx.bare();
    expectCode(again, 1);
    assert.deepEqual([again.out.ran, again.out.spentUsd, again.out.weak.practice, fx.calls().length], [0, 0, ['alpha/two'], before]);
    assert.equal(git(fx.hidden, 'rev-parse', 'HEAD'), head, 'nothing new to commit');
    appendFileSync(fx.prompt('alpha/two'), 'Other words.\n');
    const r = await fx.bare();
    expectCode(r, 0);
    assert.deepEqual([r.out.ran, fx.asked(before)], [1, [dirOf('practice', 'alpha/two')]]);
  });

  // Once / fail
  it('should call the same text weak with no run when it is undone, renamed or was away', async () => {
    const fx = unchecked(), first = fx.prompt('alpha/two'), text = readFileSync(first, 'utf8'), folder = name => join(fx.repo, 'evals', 'alpha', name), away = join(fx.base, 'away');
    const secret = join(fx.hidden, 'cases', 'beta', 'velvet-beta');
    fx.control({ flaky: { [dirOf('practice', 'alpha/two')]: [1, 1, 1], [HIDDEN.beta]: [1, 1, 0] } });
    await fx.bare();
    appendFileSync(first, 'Other words.\n');
    renameSync(secret, away);
    expectCode(await fx.bare(), 0);
    writeFileSync(first, text);
    renameSync(away, secret);
    renameSync(folder('two'), folder('new'));
    const before = fx.calls().length, r = await fx.bare();
    expectCode(r, 1);
    assert.deepEqual([r.out.ran, r.out.weak, fx.calls().length], [0, { practice: ['alpha/new'], hidden: { beta: 1 } }, before]);
    assert.doesNotMatch(r.all + readFileSync(fx.file, 'utf8'), SECRET);
    assert.equal(json(fx.file).practice['alpha/new'].passed, 3);
  });

  // Once / edge
  it('should forget the result of a removed case when nothing is left to run', async () => {
    const fx = unchecked();
    await fx.bare();
    rmSync(join(fx.repo, 'evals', 'alpha', 'one'), { recursive: true });
    const r = await fx.bare();
    expectCode(r, 0);
    assert.deepEqual([r.out.ran, Object.keys(json(fx.file).practice)], [0, PRACTICE.slice(1)]);
  });

  // Once / edge
  it('should run every case again when the exam has another model, and forget a removed case', async () => {
    const fx = unchecked();
    await fx.bare();
    const before = fx.calls().length;
    put(join(fx.repo, 'tools', 'exam', 'settings.json'), { ...SETTINGS, model: 'fake-model-2', practiceMin: 1 });
    rmSync(join(fx.repo, 'evals', 'alpha', 'one'), { recursive: true });
    const r = await fx.bare();
    expectCode(r, 0);
    assert.deepEqual(fx.asked(before).sort(), EVERY.filter(d => d !== dirOf('practice', 'alpha/one')));
    assert.deepEqual(Object.keys(json(fx.file).practice), PRACTICE.slice(1));
  });

  // Broken / fail
  it('should give a broken case no result and do only that case later when a run has an error', async () => {
    const fx = unchecked(), one = dirOf('practice', 'alpha/one');
    fx.control({ error: { [one]: 'exit 1: crashed', [HIDDEN.beta]: 'timed out' } });
    const r = await fx.bare();
    expectCode(r, 3);
    assert.deepEqual(r.out.missing, { practice: ['alpha/one'], hidden: { beta: 1 } });
    assert.doesNotMatch(r.all, SECRET);
    assert.equal(json(fx.file).practice['alpha/one'], undefined);
    assert.equal(json(fx.file).hidden.beta, undefined, 'no line while a hidden case has no result');
    fx.control({});
    const before = fx.calls().length;
    expectCode(await fx.bare(), 0);
    assert.deepEqual(fx.asked(before).sort(), [HIDDEN.beta, one]);
  });

  // Broken / fail
  it('should exit with 3 and name both when one case is weak and another has no result', async () => {
    const fx = unchecked();
    fx.control({ flaky: { [dirOf('practice', 'alpha/one')]: [1, 1, 1] }, error: { [dirOf('practice', 'beta/one')]: 'timed out' } });
    const r = await fx.bare();
    expectCode(r, 3);
    assert.deepEqual([r.out.weak.practice, r.out.missing.practice], [['alpha/one'], ['beta/one']]);
  });

  // Broken / edge
  it('should give a case no result when its runs have no verdict', async () => {
    const fx = unchecked(), runs = Array.from({ length: RUNS }, () => ({}));
    fx.control({ result: { cases: PRACTICE.slice(0, 1).map(id => ({ dir: dirOf('practice', id), arms: { with: runs } })) } });
    const r = await fx.bare('--skill', 'alpha');
    expectCode(r, 3);
    assert.deepEqual([r.out.ran, r.out.missing.practice], [0, ['alpha/one', 'alpha/two']]);
  });

  // Broken / edge
  it('should count a run as failed when it is out of turns', async () => {
    const fx = unchecked();
    fx.control({ error: { [dirOf('practice', 'alpha/one')]: 'Reached maximum number of turns (5)' } });
    expectCode(await fx.bare(), 0);
    assert.equal(json(fx.file).practice['alpha/one'].passed, 0);
  });

  // Broken / edge
  it('should start no other skill when the usage limit is hit or the program gives no result', async () => {
    const limited = unchecked();
    limited.control({ error: { [dirOf('practice', 'alpha/one')]: "exit 1: You've hit your session limit · resets 5pm" } });
    const r = await limited.bare();
    expectCode(r, 3);
    assert.deepEqual([r.out.usageLimit, limited.calls().length], [true, 1]);
    assert.match(r.out.reason, /usage limit/);
    const broken = unchecked();
    broken.control({ crash: 9 });
    const b = await broken.bare();
    expectCode(b, 3);
    assert.deepEqual([b.out.spentUsd, broken.calls().length, b.out.ran], [null, 1, 0]);
    assert.match(b.out.reason, /gave no result/);
  });

  // Broken / edge
  it('should keep the results it has and ask for the same command when the program stops before the end', async () => {
    const fx = unchecked();
    fx.control({ skip: [dirOf('practice', 'alpha/two')] });
    const r = await fx.bare('--cost-max', '0.5');
    expectCode(r, 3);
    assert.match(r.out.reason, /stopped before the end/);
    assert.deepEqual([Object.keys(json(fx.file).practice), r.out.missing.practice], [['alpha/one'], ['alpha/two', 'beta/one', 'beta/two']]);
  });

  // UsedOnly / happy
  it('should leave out the grader of the Skill tool and keep the others when it copies a case', async () => {
    const fx = unchecked();
    put(join(fx.repo, 'evals', 'alpha', 'one', 'graders', 'skill-used.md'), '---\ntype: tool_used\ntool: Skill\n---\n');
    expectCode(await fx.bare('--skill', 'alpha'), 0);
    assert.deepEqual(fx.calls()[0].graders[dirOf('practice', 'alpha/one')], ['g.md']);
    assert.ok(existsSync(join(fx.repo, 'evals', 'alpha', 'one', 'graders', 'skill-used.md')));
  });

  // UsedOnly / fail
  it('should call no model when a case asks only if the skill was used, or a case is not whole', async () => {
    const fx = unchecked(), only = '---\ntype: tool_used\ntool: Skill\n---\n';
    put(join(fx.repo, 'evals', 'alpha', 'one', 'graders', 'g.md'), only);
    put(join(fx.hidden, 'cases', 'beta', 'velvet-beta', 'graders', 'g.md'), only);
    const r = await fx.bare();
    expectCode(r, 1);
    assert.match(r.out.reason, /alpha\/one: .*only.*skill was used.*hidden case of beta: /);
    writeFileSync(fx.prompt('alpha/one'), '');
    const empty = await fx.bare('--skill', 'alpha');
    expectCode(empty, 1);
    assert.match(empty.out.reason, /alpha\/one: no prompt\.md/);
    rmSync(join(fx.repo, 'evals', 'alpha', 'one', 'graders', 'g.md'));
    const none = await fx.bare('--skill', 'alpha');
    assert.match(none.out.reason, /alpha\/one: no grader/);
    assert.doesNotMatch(none.out.reason, /only ask/);
    assert.equal(r.out.spentUsd, 0);
    assert.doesNotMatch(r.all + empty.all, SECRET);
    assert.equal(fx.calls().length, 0);
  });

  // Budget / fail
  it('should keep the results of the skills before it when the cost limit is reached', async () => {
    const fx = unchecked(), r = await fx.bare('--cost-max', '0.085');
    expectCode(r, 3);
    assert.match(r.out.reason, /cost limit of \$0\.085/);
    assert.deepEqual([r.out.ran, r.out.missing], [3, { practice: ['beta/one', 'beta/two'], hidden: { beta: 1 } }]);
    assert.deepEqual(Object.keys(json(fx.file).practice), ['alpha/one', 'alpha/two']);
    assert.equal(git(fx.hidden, 'status', '--porcelain'), '');
  });

  // Budget / edge
  it('should name the limit and start no other skill when the cost is exactly the limit', async () => {
    for (const partial of [false, true]) {
      const fx = unchecked();
      fx.control({ result: { costUsd: 0.5, partial } });
      const r = await fx.bare('--cost-max', '0.5');
      expectCode(r, 3);
      assert.match(r.out.reason, /cost limit of \$0\.5/);
      assert.deepEqual([r.out.spentUsd, fx.calls().length], [0.5, 1]);
    }
  });

  // BareRun / edge
  it('should check the hidden cases when a skill has no practice case yet', async () => {
    const fx = unchecked();
    rmSync(join(fx.repo, 'evals', 'beta'), { recursive: true });
    const r = await fx.bare('--skill', 'beta');
    expectCode(r, 0);
    assert.deepEqual(fx.asked(), [HIDDEN.beta]);
  });

  // Budget / happy
  it('should check only the named skill and keep the results of the others when --skill is given', async () => {
    const fx = unchecked();
    await fx.bare('--skill', 'alpha');
    const r = await fx.bare('--skill', 'beta');
    expectCode(r, 0);
    assert.deepEqual([r.out.ran, Object.keys(json(fx.file).practice)], [3, PRACTICE]);
    assert.deepEqual(Object.keys(json(fx.file).hidden), ['alpha', 'beta']);
  });

  // Hidden / fail
  it('should leave no copy of a case and no lock behind when it ends', async () => {
    const fx = unchecked(), temp = join(fx.base, 'temp');
    mkdirSync(temp);
    expectCode(await fx.start(['bare', '--hidden', fx.hidden], { more: { TMPDIR: temp } }).done, 0);
    assert.deepEqual([readdirSync(temp), existsSync(join(fx.cache, 'run.lock'))], [[], false]);
  });

  // Budget / edge
  it('should not start when another exam command is open', async () => {
    const fx = unchecked(), hold = join(fx.base, 'hold');
    put(hold, 'x');
    fx.control({ hold });
    const first = fx.start(['run', '--commit', fx.sha, '--hidden', fx.hidden]);
    await until(() => fx.calls().length, 'the first call');
    const r = await fx.bare();
    rmSync(hold);
    await first.done;
    expectCode(r, 3);
    assert.match(r.out.reason, /another exam run is open/);
  });

  // Hidden / edge
  it('should refuse and keep the results when the hidden folder is not there, the skill is unknown or git refuses the commit', async () => {
    const fx = unchecked();
    expectCode(await fx.exam('bare'), 2);
    expectCode(await fx.bare('--skill', 'gamma'), 2);
    const gone = await fx.exam('bare', '--hidden', join(fx.base, 'nowhere'));
    expectCode(gone, 3);
    assert.equal(gone.out.spentUsd, 0);
    assert.match(gone.out.reason, /hidden folder/);
    const hook = join(fx.hidden, '.git', 'hooks', 'pre-commit');
    put(hook, '#!/bin/sh\nexit 1\n');
    chmodSync(hook, 0o755);
    const r = await fx.bare();
    expectCode(r, 3);
    assert.match(r.out.reason, /refused the commit/);
    rmSync(hook);
    const again = await fx.bare();
    expectCode(again, 0);
    assert.deepEqual([again.out.ran, git(fx.hidden, 'status', '--porcelain')], [0, '']);
  });

  // Hidden / fail
  it('should keep the results and name no case when the hidden folder lost its cases or one is in the wrong place', async () => {
    const fx = unchecked();
    await fx.bare();
    const own = readFileSync(fx.own, 'utf8'), cases = join(fx.hidden, 'cases'), away = join(fx.base, 'away');
    put(join(cases, 'velvet-lost', 'prompt.md'), 'x');
    put(join(cases, 'velvet-lost', 'graders', 'g.md'), 'x');
    const lost = await fx.bare(), checked = await fx.exam('check', '--hidden', fx.hidden);
    for (const r of [lost, checked]) {
      expectCode(r, 1);
      assert.match(r.all, /hidden case of an unknown skill: no such skill/);
      assert.doesNotMatch(r.all, SECRET);
    }
    renameSync(cases, away);
    mkdirSync(cases);
    const empty = await fx.bare();
    expectCode(empty, 3);
    assert.equal(empty.out.spentUsd, 0);
    assert.equal(readFileSync(fx.own, 'utf8'), own);
  });

  // Hidden / edge
  it('should commit its file when the hidden repo ignores it', async () => {
    const fx = unchecked();
    put(join(fx.hidden, '.gitignore'), '*.json\n');
    expectCode(await fx.bare(), 0);
    assert.equal(git(fx.hidden, 'show', '--format=', '--name-only', 'HEAD'), 'bare.json');
  });

  // Hidden / edge
  it('should commit only its own file when the hidden repo has other changes', async () => {
    const fx = unchecked();
    put(join(fx.hidden, 'draft.md'), 'x');
    git(fx.hidden, 'add', 'draft.md');
    expectCode(await fx.bare(), 0);
    assert.equal(git(fx.hidden, 'show', '--format=', '--name-only', 'HEAD'), 'bare.json');
    assert.equal(git(fx.hidden, 'status', '--porcelain'), 'A  draft.md');
  });
});

describe('exam.mjs bare-check', { concurrency: TESTS_AT_ONCE }, () => {
  // CiStop / fail
  it('should be red and name each case when one is weak, one is new and one changed after its check', async () => {
    const fx = fixture(), file = join(fx.repo, 'tools', 'exam', 'bare.json'), data = json(file);
    data.practice['alpha/one'].passed = 2;
    delete data.practice['beta/one'];
    put(file, data);
    appendFileSync(join(fx.repo, 'evals', 'beta', 'two', 'graders', 'g.md'), 'more\n');
    const r = await fx.exam('bare-check');
    expectCode(r, 1);
    assert.deepEqual([r.out.weak, r.out.missing], [['alpha/one'], ['beta/one', 'beta/two']]);
    assert.match(r.out.reason, /exam\.mjs bare/);
    assert.equal(fx.calls().length, 0);
  });

  // CiStop / edge
  it('should be red when there is no result file at all', async () => {
    const fx = unchecked(), r = await fx.exam('bare-check');
    expectCode(r, 1);
    assert.deepEqual(r.out.missing, PRACTICE);
  });
});

describe('exam.mjs baseline with the check', { concurrency: TESTS_AT_ONCE }, () => {
  // RowStop / fail
  it('should write no score and name the skill when a case is weak or not checked', async () => {
    const fx = fixture(), r = await fx.run(), file = join(fx.repo, 'tools', 'exam', 'bare.json'), good = readFileSync(file, 'utf8');
    expectCode(await fx.exam('save', '--run', r.out.run), 0);
    const tries = [
      [d => { d.practice['alpha/one'].passed = 3; }, /alpha: .*alpha\/one/, /beta/],
      [d => { delete d.practice['beta/two']; }, /beta: .*beta\/two/, /alpha/],
      [d => { d.hidden.alpha.weak = 1; }, /alpha: .*hidden/, /beta/],
      [d => { d.hidden.beta.hash = 'old'; }, /beta: .*hidden/, /alpha/],
      [d => { d.hidden.beta.model = 'old'; }, /beta: .*hidden/, /alpha/],
      [d => { delete d.hidden.alpha; }, /alpha: .*hidden/, /beta/],
    ];
    for (const [edit, named, other] of tries) {
      const data = JSON.parse(good);
      edit(data);
      put(file, data);
      const b = await fx.exam('baseline', '--run', r.out.run);
      expectCode(b, 1);
      assert.match(b.out.reason, named);
      assert.doesNotMatch(b.out.reason, other);
      assert.doesNotMatch(b.all, SECRET);
      assert.equal(existsSync(join(fx.repo, 'tools', 'exam', 'baseline.json')), false);
    }
    rmSync(file);
    const none = await fx.exam('baseline', '--run', r.out.run);
    expectCode(none, 1);
    assert.match(none.out.reason, /alpha: .*not checked.*beta: .*not checked/);
    writeFileSync(file, good);
    expectCode(await fx.exam('baseline', '--run', r.out.run), 0);
  });

  // RowStop / fail
  it('should ask for a new exam when a case was rewritten after the run', async () => {
    const fx = fixture(), r = await fx.run();
    await fx.exam('save', '--run', r.out.run);
    appendFileSync(join(fx.repo, 'evals', 'alpha', 'one', 'prompt.md'), 'Other words.\n');
    expectCode(await fx.exam('bare', '--hidden', fx.hidden), 0);
    const b = await fx.exam('baseline', '--run', r.out.run);
    expectCode(b, 1);
    assert.match(b.out.reason, /cases of alpha changed after the run/);
    assert.equal(existsSync(join(fx.repo, 'tools', 'exam', 'baseline.json')), false);
  });

  // RowStop / edge
  it('should look only at the skill of the run when it renews one row', async () => {
    const fx = fixture(), all = await fx.run(), file = join(fx.repo, 'tools', 'exam', 'bare.json');
    await fx.exam('save', '--run', all.out.run);
    expectCode(await fx.exam('baseline', '--run', all.out.run), 0);
    const one = await fx.run('--skill', 'alpha'), data = json(file);
    await fx.exam('save', '--run', one.out.run);
    data.practice['beta/one'].passed = 3;
    put(file, data);
    const b = await fx.exam('baseline', '--run', one.out.run);
    expectCode(b, 0);
    assert.equal(b.out.skills, 1);
  });
});
