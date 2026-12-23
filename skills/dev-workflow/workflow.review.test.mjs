// Integration: how `workflow.mjs` reads the review of a branch (ADR 0034): git, RUN/review.json and answers.md together. main() in-process on fixture repos.
// Run: node --test skills/dev-workflow/workflow.review.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { main } from './workflow.mjs';
import { CALC, CALC_SRC, CALC_TEST, PR, STRONG, TEST_CMD, mrepo, mutationJson, toReview } from './fixtures/mutation.mjs';

const OFF = { WORKFLOW_TEST_QUALITY_CHECK_ENABLED: 'false', WORKFLOW_MUTATION_CHECK_ENABLED: 'false' };
const NEXT = b => ['next', '--pr', PR, '--pr-body', b, '--test-cmd', TEST_CMD];

/** a run at the step review of a branch that changes src/calc.mjs, with a clean review of its last commit */
async function atReview(use, branch = { [CALC]: CALC_SRC, [CALC_TEST]: STRONG }) {
  const fx = mrepo({ branch });
  fx.call = argv => main(argv, { env: { ...fx.env, ...OFF }, cwd: fx.repo, gh: () => { throw new Error('no gh'); }, dodMjs: '/none' });
  fx.record = doc => writeFileSync(join(fx.run, 'review.json'), typeof doc === 'string' ? doc : JSON.stringify({ reviews: doc }));
  fx.needs = async () => (await fx.call(['status'])).out.needs.filter(e => e.startsWith('review: ')).join('\n');
  try {
    fx.run = (await fx.call(['open', '--slug', 'demo'])).out.run;
    toReview(fx);
    await use(fx);
  } finally { fx.done(); }
}

// Refuse / fail
test('should name the refs it tried when the repo has no default branch', () => atReview(async fx => {
  fx.git('update-ref', '-d', 'refs/remotes/origin/HEAD');
  fx.git('update-ref', '-d', 'refs/remotes/origin/main');
  fx.git('branch', '-D', 'main');
  assert.equal(await fx.needs(), 'review: no default branch to compare with: none of origin/HEAD, origin/main, main, master exists');
}));

// Refuse / edge
test('should say it cannot read the commits when HEAD has no commit yet', () => atReview(async fx => {
  fx.git('checkout', '-q', '--orphan', 'empty');
  fx.git('symbolic-ref', 'HEAD', 'refs/heads/empty');
  writeFileSync(join(fx.run, 'state.json'), JSON.stringify({ ...JSON.parse(readFileSync(join(fx.run, 'state.json'), 'utf8')), branch: 'empty' }));
  assert.match(await fx.needs(), /^review: cannot read the commits of this branch: /);
}));

// Refuse / fail
test('should say why the record cannot be read when the branch changes product code', () => atReview(async fx => {
  fx.record('{"reviews": [');
  assert.match(await fx.needs(), /^review: RUN\/review\.json is not JSON: /);
  fx.record([{ commit: fx.git('rev-parse', 'HEAD'), reviewer: 'x', findings: [], noFindings: true, by: 'y' }]);
  assert.match(await fx.needs(), /unknown key "by"/);
}));

// DocFiles / edge
test('should need no record, not even a readable one, when the branch changes only a test and docs', () => atReview(async fx => {
  fx.record('not json');
  const r = await fx.call(NEXT(fx.body));
  assert.deepEqual([r.code, r.out.step], [0, 'verify'], JSON.stringify(r.out));
  assert.ok(r.out.notes.includes('review: not needed (only docs and tests changed)'));
}, { [CALC_TEST]: 'export {};\n', 'docs/a.md': 'x\n' }));

// Skip / happy
test('should leave review on a skipped round when answers.md holds the reason of the user', () => atReview(async fx => {
  fx.record([{ commit: fx.git('rev-parse', '--short', 'HEAD'), skipped: 'A21' }]);
  assert.match(await fx.needs(), /A21 is not in answers\.md with a reason/);
  writeFileSync(join(fx.run, 'answers.md'), 'A21: skip the review, a one-line fix\ntime: t\n');
  assert.equal((await fx.call(NEXT(fx.body))).out.step, 'verify');
  assert.equal(mutationJson(fx.run), null);
}));

// Late / fail
test('should ask for a review of a later commit at verify when the run came through review, and not when it did not', () => atReview(async fx => {
  assert.equal((await fx.call(NEXT(fx.body))).out.step, 'verify');
  const reviewed = fx.git('rev-parse', 'HEAD');
  const record = readFileSync(join(fx.run, 'review.json'), 'utf8');
  fx.commit({ 'src/late.mjs': 'export const late = 1;\n' });
  fx.record(record);
  assert.match(await fx.needs(), new RegExp(`^review: commit [0-9a-f]{7} changes src/late\\.mjs and nobody reviewed it: review ${reviewed.slice(0, 7)}\\.\\.HEAD`));
  const f = join(fx.run, 'state.json'), { reviewed: _, ...old } = JSON.parse(readFileSync(f, 'utf8'));
  writeFileSync(f, JSON.stringify(old));
  assert.equal(await fx.needs(), '', 'a run that was at verify before the update');
}));
