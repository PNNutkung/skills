// `next` out of review on fixture repos: which files count as tests (#91), what a time error stops (#103) and the advice at a surviving mutant (#137).
// main() in-process. Run: node --test skills/dev-workflow/workflow.next-fixes.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { main } from './workflow.mjs';
import { CALC, CALC_SRC, CALC_TEST, PR, STRONG, TAUT, TEST_CMD, WEAK, mrepo, mutationJson, reviewHead, testQualityJson, toReview } from './fixtures/mutation.mjs';

const noGh = () => { throw new Error('no gh'); };
/** a fixture repo with a run at the review step: -> fx plus fx.run, fx.call(argv, env), fx.next(extra, env) (next --pr with the body file) */
async function atReview(opts) {
  const fx = mrepo(opts);
  fx.call = async (argv, env = {}) => main(argv, { env: { ...fx.env, ...env }, cwd: fx.repo, gh: noGh, dodMjs: '/none' });
  const opened = await fx.call(['open', '--slug', 'demo']);
  assert.equal(opened.code, 0, JSON.stringify(opened.out));
  fx.run = opened.out.run;
  toReview(fx);
  fx.next = (extra = [], env = {}) => (reviewHead(fx), fx.call(['next', '--pr', PR, '--pr-body', fx.body, ...extra], env));
  fx.step = async () => (await fx.call(['status'])).out.step;
  return fx;
}
const TQ_OFF = { WORKFLOW_TEST_QUALITY_CHECK_ENABLED: 'false' }; // for the tests that are about the mutation gate only
const errs = r => (r.out.errors ?? []).join('\n');

describe('a test file named like a helper', () => {
  it('should count the test file when it is named fixture.test.mjs, helpers.test.mjs or utils.spec.mjs', async () => {
    for (const file of ['test/fixture.test.mjs', 'test/helpers.test.mjs', 'test/utils.spec.mjs']) {
      const fx = await atReview({ branch: { [CALC]: CALC_SRC, [file]: STRONG } });
      try {
        const r = await fx.next(['--test-cmd', TEST_CMD], TQ_OFF);
        assert.equal(r.code, 0, `${file}: ${errs(r)}`);
        assert.deepEqual(mutationJson(fx.run).tests.run, [file]);
      } finally { fx.done(); }
    }
  });

  it('should name the changed test file that it leaves out when the file is in a fixtures folder', async () => {
    const left = 'test/fixtures/sample.test.mjs';
    const fx = await atReview({ branch: { [CALC]: CALC_SRC, [CALC_TEST]: STRONG, [left]: STRONG, 'test/helpers.mjs': 'export const a = 1;\n' } });
    try {
      const r = await fx.next(['--test-cmd', TEST_CMD], TQ_OFF);
      assert.deepEqual(mutationJson(fx.run).skippedTests, [{ file: left, reason: 'it is in a folder for fixtures, mocks or snapshots' }], errs(r));
      assert.ok(r.out.notes.includes(`mutation: ${left} is not counted as a test file: it is in a folder for fixtures, mocks or snapshots`), JSON.stringify(r.out.notes));
    } finally { fx.done(); }
  });

  it('should name the test file that it leaves out when no other test reaches the change', async () => {
    const left = 'test/fixtures/sample.test.mjs';
    const fx = await atReview({ branch: { [CALC]: CALC_SRC, [left]: STRONG } });
    try {
      const r = await fx.next(['--test-cmd', TEST_CMD], TQ_OFF);
      assert.match(errs(r), /no test file reaches them/);
      assert.deepEqual(mutationJson(fx.run).skippedTests?.map(s => s.file), [left]);
      assert.ok((r.out.notes ?? []).some(n => n.startsWith(`mutation: ${left} is not counted as a test file`)), JSON.stringify(r.out));
    } finally { fx.done(); }
  });
});

describe('what next says and skips when a check fails', () => {
  it('should start neither the test-quality check nor the mutation engine when a test file is over the time cap', async () => {
    const fx = await atReview({ branch: { [CALC]: CALC_SRC, [CALC_TEST]: TAUT } });
    try {
      const r = await fx.next(['--test-cmd', `sleep 1.2; ${TEST_CMD}`], { CHECKS_TEST_FILE_SECONDS_MAX: '1', CHECKS_TEST_FILE_WARN_SECONDS_MAX: '' });
      assert.equal(r.code, 1, JSON.stringify(r.out));
      assert.match(errs(r), /over the CI per-file cap of 1 s/);
      assert.match(errs(r), /test-quality: not run yet: it starts when the time errors above are fixed/);
      assert.doesNotMatch(errs(r), /Taut/);
      assert.deepEqual([testQualityJson(fx.run), mutationJson(fx.run)], [null, null]);
    } finally { fx.done(); }
  });

  it('should say when the code may change only when a mutant survives', async () => {
    const advice = /^a surviving mutant asks for a test first\. Change the code only when a test shows that its behaviour stays the same$/;
    for (const [src, times] of [[WEAK, 1], [STRONG, 0]]) {
      const fx = await atReview({ branch: { [CALC]: CALC_SRC, [CALC_TEST]: src } });
      try {
        const r = await fx.next(['--test-cmd', TEST_CMD], TQ_OFF);
        assert.equal((r.out.notes ?? []).filter(n => advice.test(n)).length, times, JSON.stringify(r.out));
      } finally { fx.done(); }
    }
  });
});
