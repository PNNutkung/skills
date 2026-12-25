// Integration: the gates out of the steps board, lock and review for a run with one page per round (ADR 0044), main() in-process on a small repo.
// The two pages themselves are tested in definition-of-done and review-page; here their files are written by hand.
// flags: defaults (the flag tests set WORKFLOW_ONE_PAGE_ROUNDS_ENABLED and WORKFLOW_EARLY_MERGE_ENABLED)
// Run: node --test skills/dev-workflow/onepage.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import * as flags from './flags.mjs';
import * as io from './io.mjs';
import { parseVerify } from './check.mjs';
import { gate } from './steps.mjs';
import { main } from './workflow.mjs';
import { ADR, ADR_FILE, SLUG, TAKEN_BACK, historyRepo, planOf, verifyDoc } from './fixtures/merge.mjs';
import { CALC, CALC_SRC, CALC_TEST, PR, STRONG, TEST_CMD, WEAK, mrepo, toReview } from './fixtures/mutation.mjs';

const ONE_PAGE = 'WORKFLOW_ONE_PAGE_ROUNDS_ENABLED', EARLY = 'WORKFLOW_EARLY_MERGE_ENABLED';
const noGh = () => { throw new Error('no gh'); };
const show = r => JSON.stringify(r.out);

const variant = (id, title = `design ${id}`) => ({ id, title, pros: ['p'], cons: ['c'] });
const BOARD = { slug: SLUG, question: 'Q2', concept: 'numbers', diagram: 'flowchart LR\n  a --> b', variants: [variant('A'), variant('B')], recommended: 'A' };
const question = (id, letters = ['A', 'B'], recommended = 'A') => `${id}: Which one?\nsource: the ticket\n${letters.map(l => `(${l}) design ${l}\n  + p\n  - c\n`).join('')}doing: d\nwhy: w\ngain: g\nrecommended: ${recommended}, it is small\ntime: t\n\n`;
const questions = (...qs) => `brief: numbers\n\n${qs.join('')}`;

/** A run of `open` moved to `step`; fx.dodRun holds the DoD JSON, with the answers and the questions of the user beside it. */
async function atStep(step, { env: more = {}, older = false } = {}) {
  const fx = historyRepo({ 'README.md': 'demo\n' });
  const env = { PATH: process.env.PATH, HOME: fx.dir, XDG_CACHE_HOME: join(fx.dir, 'cache'), REVIEW_PAGE_LANGUAGE: 'en', ...more };
  fx.call = argv => main(argv, { env, cwd: fx.repo, gh: noGh, dodMjs: '/none' });
  const opened = await fx.call(['open', '--slug', SLUG]);
  assert.equal(opened.code, 0, show(opened));
  fx.run = opened.out.run;
  fx.state = () => io.readState(fx.run);
  fx.dodRun = join(fx.dir, 'dodr');
  mkdirSync(fx.dodRun);
  fx.write = (name, value) => writeFileSync(join(fx.dodRun, name), typeof value === 'string' ? value : JSON.stringify(value));
  fx.write('dod.json', { slug: SLUG, items: [{ id: 'Calc' }] });
  fx.write('answers.md', 'A1: A\ntime: t\n\nA2: A\ntime: t\n');
  const { onePage, earlyMerge, ...rest } = fx.state();
  io.writeState(fx.run, { ...rest, ...(older ? {} : { onePage, earlyMerge }), step, dod: join(fx.dodRun, 'dod.json') });
  fx.board = b => writeFileSync(join(fx.run, 'board.json'), JSON.stringify(b));
  fx.adr = text => { mkdirSync(dirname(join(fx.repo, ADR_FILE)), { recursive: true }); writeFileSync(join(fx.repo, ADR_FILE), text); };
  return fx;
}
/** a test body that gets such a run and removes it after */
const at = (step, use, options) => async () => { const fx = await atStep(step, options); try { await use(fx); } finally { fx.done(); } };
async function moves(fx, step) {
  const r = await fx.call(['next']);
  assert.equal(r.code, 0, show(r));
  assert.equal(r.out.step, step);
}
async function stays(fx, step, error) {
  const r = await fx.call(['next']);
  assert.equal(r.code, 1, show(r));
  assert.equal(fx.state().step, step);
  assert.match(r.out.errors.join('\n'), error);
  return r.out.errors.join('\n');
}

describe('out of the step board', { concurrency: true }, () => {
  // RoundOne / happy
  test('should move to lock with no second page when the answered questions end with the board question', at('board', async fx => {
    fx.board(BOARD);
    fx.write('questions.md', questions(question('Q1'), question('Q2')));
    await moves(fx, 'lock');
    assert.equal(existsSync(join(fx.run, 'board.html')), false, 'no page of the board was needed');
  }));

  // RoundOne / fail
  for (const [state, text] of [['no board question', questions(question('Q1'))], ['no question file', null]]) {
    test(`should stay and name the question when there is ${state}`, at('board', async fx => {
      fx.board(BOARD);
      if (text) fx.write('questions.md', text);
      await stays(fx, 'board', /\bQ2\b/);
    }));
  }

  // RoundOne / fail
  test('should stay when the board question has no answer yet', at('board', async fx => {
    fx.board(BOARD);
    fx.write('questions.md', questions(question('Q1'), question('Q2')));
    fx.write('answers.md', 'A1: A\ntime: t\n');
    await stays(fx, 'board', /choice/);
  }));

  // RoundOne / edge
  test('should move to lock when a later round added a question after the board question', at('board', async fx => {
    fx.board(BOARD);
    fx.write('questions.md', questions(question('Q1'), question('Q2'), question('Q3')));
    await moves(fx, 'lock');
  }));

  // BoardSame / happy
  test('should move to lock when 3 letters and the recommended one are the same', at('board', async fx => {
    fx.board({ ...BOARD, variants: ['A', 'B', 'C'].map(id => variant(id)), recommended: 'C' });
    fx.write('questions.md', questions(question('Q2', ['A', 'B', 'C'], 'C')));
    await moves(fx, 'lock');
  }));

  // BoardSame / fail
  for (const [state, q, error] of [
    ['the page asked with a letter more', question('Q2', ['A', 'B', 'C']), /A\W+B\W+C/],
    ['the page asked with other letters', question('Q2', ['A', 'C']), /A\W+C/],
    ['the page recommended another option', question('Q2', ['A', 'B'], 'B'), /recommend/i],
  ]) {
    test(`should stay and name the difference when ${state}`, at('board', async fx => {
      fx.board(BOARD);
      fx.write('questions.md', questions(question('Q1'), q));
      await stays(fx, 'board', error);
    }));
  }

  // BoardSame / edge
  test('should stay when the letters are the same in another order', at('board', async fx => {
    fx.board({ ...BOARD, variants: [variant('B'), variant('A')] });
    fx.write('questions.md', questions(question('Q2')));
    await stays(fx, 'board', /B\W+A/);
  }));
});

describe('out of the step lock', { concurrency: true }, () => {
  // PlanBound / happy
  test('should move to tdd and keep a copy of the plan when the approval is of this ADR', at('lock', async fx => {
    fx.adr(ADR);
    const plan = planOf(ADR, { merge: 'B', notCounted: ['exam-gate'] });
    fx.write('plan.json', plan);
    await moves(fx, 'tdd');
    assert.deepEqual(JSON.parse(readFileSync(join(fx.run, 'plan.json'), 'utf8')), plan);
  }));

  // PlanBound / fail
  test('should stay and name the two commands when no plan is approved', at('lock', async fx => {
    fx.adr(ADR);
    const errors = await stays(fx, 'lock', /dod\.mjs"? plan\b/);
    assert.match(errors, /--merge\b/);
    assert.match(errors, /\bapproval\b/);
  }));

  // PlanBound / fail
  for (const [state, plan, error] of [
    ['the user took the plan back', TAKEN_BACK, /back|plan/i],
    ['the plan is not JSON', '{"code"', /plan/i],
    ['the definition of done is another one', planOf(ADR, { dod: 'ffffffffffff' }), /definition of done|\bDoD\b/i],
    ['the Interface is another one', planOf(ADR, { interface: 'ffffffffffff' }), /interface/i],
  ]) {
    test(`should stay and copy no plan when ${state}`, at('lock', async fx => {
      fx.adr(ADR);
      fx.write('plan.json', plan);
      await stays(fx, 'lock', error);
      assert.equal(existsSync(join(fx.run, 'plan.json')), false);
    }));
  }

  // PlanBound / fail
  test('should stay when the ADR changed after the approval', at('lock', async fx => {
    fx.write('plan.json', planOf(ADR));
    fx.adr(ADR.replace('returns a boolean', 'returns a number'));
    await stays(fx, 'lock', /interface/i);
  }));

  // PlanBound / edge
  test('should move to tdd when only another section of the ADR changed', at('lock', async fx => {
    fx.write('plan.json', planOf(ADR));
    fx.adr(ADR.replace('- none', '- a longer name'));
    await moves(fx, 'tdd');
  }));

  // PlanBound / edge
  test('should name the missing ADR when a plan is there', at('lock', async fx => {
    fx.write('plan.json', planOf(ADR));
    await stays(fx, 'lock', /no ADR for this slug/);
  }));
});

describe('a run of an older version', { concurrency: true }, () => {
  // OldRuns / happy
  test('should move from board to lock when the question file has no board question', at('board', async fx => {
    fx.board(BOARD);
    fx.write('questions.md', questions(question('Q1')));
    await moves(fx, 'lock');
  }, { older: true }));

  // OldRuns / happy
  test('should move from lock to tdd with the ADR alone when no plan is there', at('lock', async fx => {
    fx.adr(ADR);
    await moves(fx, 'tdd');
    assert.equal(existsSync(join(fx.run, 'plan.json')), false);
  }, { older: true }));

  // OldRuns / fail
  test('should still ask for the ADR when it is not there', at('lock', fx => stays(fx, 'lock', /no ADR for this slug/), { older: true }));

  // OldRuns / edge
  test('should still ask for the choice when the board has no answer', at('board', async fx => {
    fx.board(BOARD);
    fx.write('answers.md', '');
    await stays(fx, 'board', /user's choice/);
  }, { older: true }));
});

describe('the flags of the rounds and of the early merge', { concurrency: true }, () => {
  // RoundsFlags / happy
  test('should mark a new run for both when no flag is set', at('board', fx => assert.deepEqual([fx.state().onePage, fx.state().earlyMerge], [true, true])));

  // RoundsFlags / happy
  test('should read both flags as on when they are unset or empty, and true or false in any case', () => {
    const read = env => { const f = flags.readFlags(env); return [f.onePage, f.earlyMerge]; };
    assert.deepEqual(read({}), [true, true]);
    assert.deepEqual(read({ [ONE_PAGE]: ' ', [EARLY]: '' }), [true, true]);
    assert.deepEqual(read({ [ONE_PAGE]: 'False', [EARLY]: 'TRUE' }), [false, true]);
    assert.deepEqual(read({ [flags.FLAG.onePage]: 'true', [flags.FLAG.earlyMerge]: 'false' }), [true, false]);
  });

  // RoundsFlags / edge
  test('should walk board and lock as before and leave the key out when the rounds are off', at('lock', async fx => {
    assert.deepEqual(['onePage' in fx.state(), fx.state().earlyMerge], [false, true]);
    fx.adr(ADR);
    await moves(fx, 'tdd');
  }, { env: { [ONE_PAGE]: 'false' } }));

  // RoundsFlags / edge
  test('should ask for the plan with no merge choice when the early merge is off', at('lock', async fx => {
    assert.deepEqual([fx.state().onePage, 'earlyMerge' in fx.state()], [true, false]);
    fx.adr(ADR);
    assert.doesNotMatch(await stays(fx, 'lock', /dod\.mjs"? plan\b/), /--merge/);
  }, { env: { [EARLY]: 'false' } }));

  for (const name of [ONE_PAGE, EARLY]) {
    // allow: Kill RoundsFlags
    // RoundsFlags / fail
    test(`should stop with exit 2 and the fix when ${name} is not true or false`, async () => {
      const fx = historyRepo({ 'README.md': 'demo\n' });
      try {
        for (const argv of [['open', '--slug', SLUG], ['status'], ['next']]) {
          const r = await main(argv, { env: { HOME: fx.dir, XDG_CACHE_HOME: join(fx.dir, 'cache'), [name]: 'yes' }, cwd: fx.repo, gh: noGh, dodMjs: '/none' });
          assert.deepEqual([r.code, r.out.ok], [2, false], show(r));
          assert.match(r.out.errors[0], new RegExp(`${name}=yes is not valid: use true or false`));
        }
        assert.equal(existsSync(join(fx.dir, 'cache')), false, 'nothing was written');
      } finally { fx.done(); }
    });
  }
});

describe('out of the step review', { concurrency: true }, () => {
  /** the smallest change with a test: 2 mutants, one test file */
  async function outOfReview(test_, env, use) {
    const fx = mrepo({ branch: { [CALC]: CALC_SRC, [CALC_TEST]: test_ } });
    const call = argv => main(argv, { env: { ...fx.env, WORKFLOW_TEST_QUALITY_CHECK_ENABLED: 'false', ...env }, cwd: fx.repo, gh: noGh, dodMjs: '/none' });
    try {
      fx.run = (await call(['open', '--slug', SLUG])).out.run;
      toReview(fx);
      await use(await call(['next', '--pr', PR, '--pr-body', fx.body, '--test-cmd', TEST_CMD]), io.readState(fx.run), fx.git('rev-parse', 'HEAD'));
    } finally { fx.done(); }
  }

  // MergeStrict / happy
  test('should save the commit of the mutation gate when the gate passed', () => outOfReview(STRONG, {}, (r, state, head) => {
    assert.equal(r.out.step, 'verify', show(r));
    assert.deepEqual(state.mutation, { commit: head });
  }));

  // MergeStrict / fail
  test('should save no commit when a mutant survived', () => outOfReview(WEAK, {}, (r, state) => {
    assert.equal(r.code, 1, show(r));
    assert.equal('mutation' in state, false);
  }));

  // MergeStrict / edge
  test('should save no commit when the mutation gate is off', () => outOfReview(STRONG, { WORKFLOW_MUTATION_CHECK_ENABLED: 'false' }, (r, state) => {
    assert.equal(r.out.step, 'verify', show(r));
    assert.equal('mutation' in state, false);
  }));
});

describe('the readers of merge-check', () => {
  // allow: Kill MergeStrict
  // MergeStrict / edge
  test('should compare the env names only when their flag is on and the ADR books some', at('verify', async fx => {
    fx.adr(`${ADR}\n- verify env: [laptop] here\n`);
    mkdirSync(join(fx.repo, 'docs', 'verify'), { recursive: true });
    writeFileSync(join(fx.repo, 'docs', 'verify', `${SLUG}.md`), verifyDoc('abc1234'));
    const errors = env => io.evidence(fx.state(), fx.run, fx.repo, { env, gh: false }).verify.errors.join('\n');
    assert.match(errors({}), /laptop/);
    assert.equal(errors({ WORKFLOW_VERIFY_ENV_CHECK_ENABLED: 'false' }), '');
  }));

  // MergeGuard / edge
  test('should list only the runs of this branch at done that can merge early when there are others', () => {
    const fx = historyRepo({ 'README.md': 'demo\n' }), env = { XDG_CACHE_HOME: join(fx.dir, 'cache') };
    try {
      const run = (slug, more) => io.writeState(io.runDir(env, fx.repo, slug), { slug, branch: 'feat/x', step: 'done', earlyMerge: true, ...more });
      run('one'); run('two');
      run('open', { step: 'retro' }); run('closed', { closed: 't' }); run('other', { branch: 'feat/y' }); run('older', { earlyMerge: undefined });
      assert.deepEqual(io.doneRuns(env, fx.repo).map(r => r.state.slug).sort(), ['one', 'two']);
    } finally { fx.done(); }
  });

  // allow: Kill LostRun
  // LostRun / edge
  test('should name the runs when several of this branch are done and none is picked', async () => {
    const fx = historyRepo({ 'README.md': 'demo\n' }), env = { XDG_CACHE_HOME: join(fx.dir, 'cache') };
    try {
      for (const slug of ['one', 'two']) io.writeState(io.runDir(env, fx.repo, slug), { slug, branch: 'feat/x', step: 'done' });
      const r = await main(['status'], { env, cwd: fx.repo });
      assert.deepEqual([r.code, /several runs are done.*--slug \(one, two\)/.test(r.out.errors[0])], [2, true], JSON.stringify(r.out));
    } finally { fx.done(); }
  });

  // LostRun / edge
  test('should keep the old state and list no broken run when a write of the state stops halfway', () => {
    const fx = historyRepo({ 'README.md': 'demo\n' }), env = { XDG_CACHE_HOME: join(fx.dir, 'cache') }, run = io.runDir(env, fx.repo, 'one');
    try {
      io.writeState(run, { slug: 'one', step: 'done' });
      assert.deepEqual(readdirSync(run), ['state.json']);
      mkdirSync(join(run, `state.json.${process.pid}.tmp`)); // the new text cannot be written
      assert.throws(() => io.writeState(run, { slug: 'one', step: 'tdd' }));
      assert.deepEqual([io.readState(run).step, io.brokenRuns(env, fx.repo)], ['done', []]);
      writeFileSync(join(run, 'state.json'), '{"slug":');
      assert.deepEqual(io.brokenRuns(env, fx.repo), [run]);
    } finally { fx.done(); }
  });

  // MergeStrict / edge
  test('should name no item and say why when the definition-of-done skill is not there', () => {
    assert.deepEqual(io.planItems(ADR), ['Calc', 'Edge']);
    assert.deepEqual(io.planItems(ADR, null), []);
    assert.match(io.planDiffers(planOf(ADR), ADR, null).join('\n'), /definition-of-done skill is not installed/);
  });

  // OldRuns / edge
  test('should have no reason to stay when nothing compared the board or the plan', () => {
    assert.deepEqual(gate('board', { board: { ok: true, choice: 'A' } }, false), []);
    assert.deepEqual(gate('lock', { adr: 'docs/adr/0001-demo.md' }, false), []);
  });

  // allow: Kill MergeStrict
  // MergeStrict / edge
  test('should read the commit line of an item when the output has one too', () => {
    const got = parseVerify('## Calc\nenv: cloud\nresult: pass\ncommit: abc1234 with uncommitted changes\n```\ncommit: other\n```\n\n## Edge\nresult: pass\n');
    assert.deepEqual([got.Calc.commit, got.Edge.commit], ['abc1234 with uncommitted changes', undefined]);
  });
});
