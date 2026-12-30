// ADR 0028 (test-quality guard): `workflow.mjs next` out of review runs the test-quality check through the sibling skill: static, branch and blank before the
// mutation gate, kill after it with RUN/mutation.json; the result is RUN/test-quality.json. main() in-process on small fixture repos (fixtures/mutation.mjs).
// Run: node --test skills/dev-workflow/workflow.tq.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { main } from './workflow.mjs';
import { CALC, CALC_SRC, CALC_TEST, COVER_CMD, PR, STRONG, TAUT, TEST_CMD, calcTest, mrepo, testQualityJson, reviewHead, toReview } from './fixtures/mutation.mjs';

const noGh = () => { throw new Error('no gh'); };
/** a fixture repo with a run at the review step; toReview keeps COVER_CMD in the run unless cover is false */
async function atReview(branch, { cover = true } = {}) {
  const fx = mrepo({ branch });
  fx.call = async (argv, env = {}) => main(argv, { env: { ...fx.env, ...env }, cwd: fx.repo, gh: noGh, dodMjs: '/none' });
  fx.run = (await fx.call(['open', '--slug', 'demo'])).out.run;
  toReview(fx);
  if (!cover) {
    const f = join(fx.run, 'state.json'), s = JSON.parse(readFileSync(f, 'utf8'));
    delete s.coverCmd;
    writeFileSync(f, JSON.stringify(s));
  }
  fx.next = (extra = [], env = {}) => (reviewHead(fx), fx.call(['next', '--pr', PR, '--pr-body', fx.body, ...extra], env));
  return fx;
}
const errs = r => (r.out.errors ?? []).join('\n');
// a branch on a changed line that only one side of runs: 50 and 1 never reach n === 0
const SIGN = 'src/sign.mjs', SIGN_TEST = 'test/sign.test.mjs';
const SIGN_SRC = 'export const sign = n => {\n  if (n === 0) return 0;\n  return n > 0 ? 1 : -1;\n};\n';
const signTest = checks => `import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { sign } from '../src/sign.mjs';\ntest('sign', () => {\n${checks.map(([n, w]) => `  assert.equal(sign(${n}), ${w});`).join('\n')}\n});\n`;

describe('the check out of review on a clean change', () => {
  // Where / happy
  it('should move review to verify and write RUN/test-quality.json with every stage when the tests are clean', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: STRONG });
    try {
      const r = await fx.next(['--test-cmd', TEST_CMD]);
      assert.equal(r.code, 0, errs(r));
      assert.deepEqual([r.out.ok, r.out.step], [true, 'verify']);
      const q = testQualityJson(fx.run);
      assert.equal(q.ok, true, JSON.stringify(q));
      assert.deepEqual(q.stages, ['static', 'branch', 'condition', 'blank', 'kill']);
      assert.deepEqual(q.findings, []);
      assert.equal(q.branch.min, 100);
    } finally { fx.done(); }
  });
});

describe('the check out of review on a tautology', () => {
  // Fail / fail
  it('should keep the run at review and list each finding with file:line, check and fix when a test asserts a test-local constant', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: TAUT });
    try {
      const r = await fx.next(['--test-cmd', TEST_CMD]);
      assert.deepEqual([r.code, r.out.ok], [1, false], JSON.stringify(r.out));
      assert.match(errs(r), /^TQ Taut test\/calc\.test\.mjs:10 .*; fix: /m);
      const q = testQualityJson(fx.run);
      assert.equal(q.ok, false);
      assert.deepEqual(q.findings.map(f => `${f.check}:${f.line}`), ['Taut:10']);
      assert.equal((await fx.call(['status'])).out.step, 'review');
    } finally { fx.done(); }
  });

  // Where / edge
  it('should list the step error, the finding and the waiting mutation gate, and note kill as not run yet, when the step itself is not done', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: TAUT });
    try {
      const r = await fx.call(['next', '--test-cmd', TEST_CMD]);
      assert.deepEqual([r.code, r.out.ok], [1, false], JSON.stringify(r.out));
      assert.match(r.out.errors[0], /pull request/);
      assert.match(errs(r), /^TQ Taut test\/calc\.test\.mjs:10 /m);
      assert.match(r.out.errors.at(-1), /^mutation check: not run yet/);
      const q = testQualityJson(fx.run);
      assert.deepEqual([q.stages, q.notes.at(-1)], [['static', 'branch', 'condition', 'blank'], "kill: not run yet (the mutation gate waits for the review and the other checks)"]);
    } finally { fx.done(); }
  });
});

describe('the branch target', () => {
  // BranchMin / fail
  it('should name each uncovered branch when the tests leave one side of a changed branch unrun', async () => {
    const fx = await atReview({ [SIGN]: SIGN_SRC, [SIGN_TEST]: signTest([[5, 1], [-5, -1]]) });
    try {
      const r = await fx.next(['--test-cmd', TEST_CMD], { WORKFLOW_MUTATION_CHECK_ENABLED: 'false' });
      assert.equal(r.code, 1, JSON.stringify(r.out));
      assert.match(errs(r), /^TQ Branch src\/sign\.mjs:2 /m);
    } finally { fx.done(); }
  });

  // BranchMin / happy
  it('should pass the same change when WORKFLOW_BRANCH_COVERAGE_MIN lowers the target under its percent', async () => {
    const fx = await atReview({ [SIGN]: SIGN_SRC, [SIGN_TEST]: signTest([[5, 1], [-5, -1]]) });
    try {
      const r = await fx.next(['--test-cmd', TEST_CMD], { WORKFLOW_MUTATION_CHECK_ENABLED: 'false', WORKFLOW_BRANCH_COVERAGE_MIN: '0', WORKFLOW_CONDITION_CHECK_ENABLED: 'false' });
      assert.equal(r.code, 0, errs(r));
      assert.equal(testQualityJson(fx.run).branch.min, 0);
    } finally { fx.done(); }
  });

  // CaseFlags / fail
  it('should keep the run at review and name the case when a condition was never true and only the branch target is lowered', async () => {
    const fx = await atReview({ [SIGN]: SIGN_SRC, [SIGN_TEST]: signTest([[5, 1], [-5, -1]]) });
    try {
      const r = await fx.next(['--test-cmd', TEST_CMD], { WORKFLOW_MUTATION_CHECK_ENABLED: 'false', WORKFLOW_BRANCH_COVERAGE_MIN: '0' });
      assert.equal(r.code, 1, JSON.stringify(r.out));
      assert.match(errs(r), /^TQ Condition src\/sign\.mjs:2 "n === 0" was never true; fix: /m);
      assert.deepEqual(testQualityJson(fx.run).condition, { total: 4, ran: 3 });
    } finally { fx.done(); }
  });
});

describe('the cover command', () => {
  // Lcov / fail
  it('should exit 2 naming --cover-cmd and write nothing when the run has no cover command', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: STRONG }, { cover: false });
    try {
      const r = await fx.next(['--test-cmd', TEST_CMD]);
      assert.equal(r.code, 2, JSON.stringify(r.out));
      assert.match(errs(r), /next --cover-cmd/);
      assert.equal(testQualityJson(fx.run), null);
      assert.equal(existsSync(join(fx.run, 'mutation.json')), false);
    } finally { fx.done(); }
  });

  // Lcov / happy
  it('should keep the cover command in the run and reuse it when a later next has none', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: TAUT }, { cover: false });
    try {
      assert.equal((await fx.next(['--test-cmd', TEST_CMD, '--cover-cmd', COVER_CMD])).code, 1);
      fx.commit({ [CALC_TEST]: STRONG });
      const r = await fx.next();
      assert.equal(r.code, 0, errs(r));
      assert.equal(testQualityJson(fx.run).ok, true);
    } finally { fx.done(); }
  });

  // Lcov / edge
  it('should exit 2 with the fix when --cover-cmd has no {out}', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: STRONG });
    try {
      const r = await fx.next(['--test-cmd', TEST_CMD, '--cover-cmd', 'node --test']);
      assert.equal(r.code, 2);
      assert.match(errs(r), /--cover-cmd needs \{out\}/);
    } finally { fx.done(); }
  });

  // NoData / fail
  it('should keep the run at review with a NoData finding when the cover command writes no lcov', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: STRONG }, { cover: false });
    try {
      const r = await fx.next(['--test-cmd', TEST_CMD, '--cover-cmd', 'true {out}']);
      assert.equal(r.code, 1, JSON.stringify(r.out));
      assert.match(errs(r), /^TQ NoData src\/calc\.mjs:1 .*fix: make the cover command write lcov/m);
    } finally { fx.done(); }
  });
});

describe('the flags and the sibling skill', () => {
  // Flags / edge
  it('should say the check is off and write no test-quality.json when WORKFLOW_TEST_QUALITY_CHECK_ENABLED is false', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: TAUT }, { cover: false });
    try {
      const r = await fx.next(['--test-cmd', TEST_CMD], { WORKFLOW_TEST_QUALITY_CHECK_ENABLED: 'false' });
      assert.deepEqual([r.code, r.out.ok], [0, true], errs(r));
      assert.deepEqual(r.out.notes, ['test-quality: off (WORKFLOW_TEST_QUALITY_CHECK_ENABLED=false)']);
      assert.equal(testQualityJson(fx.run), null);
    } finally { fx.done(); }
  });

  // Flags / fail
  // allow: Kill A31
  it('should exit 2 with the fix when a test-quality flag value is not valid', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: STRONG });
    try {
      for (const [name, value] of [['WORKFLOW_TEST_QUALITY_CHECK_ENABLED', 'on'], ['WORKFLOW_BRANCH_COVERAGE_MIN', '101']]) {
        const r = await fx.next(['--test-cmd', TEST_CMD], { [name]: value });
        assert.equal(r.code, 2, name);
        assert.match(errs(r), new RegExp(`${name}=${value} is not valid`));
      }
      assert.equal(testQualityJson(fx.run), null);
    } finally { fx.done(); }
  });

  // Where / fail
  it('should keep the run at review and name how to install the skill when the test-quality folder is missing', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: STRONG });
    try {
      const r = await fx.next(['--test-cmd', TEST_CMD], { TEST_QUALITY_DIR: join(fx.dir, 'none') });
      assert.equal(r.code, 1, JSON.stringify(r.out));
      assert.match(errs(r), /the test-quality skill is not at .*none: install it .*--skill test-quality/);
    } finally { fx.done(); }
  });

  // Where / edge
  it('should name --test-cmd and run no stage when the run has no test command', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: calcTest([[10, true], [9, false]]) });
    try {
      const r = await fx.next();
      assert.equal(r.code, 2);
      assert.match(errs(r), /test-quality check needs the test command once: next --test-cmd/);
      assert.equal(testQualityJson(fx.run), null);
    } finally { fx.done(); }
  });
});

describe('the check around a mutation gate with nothing to run', () => {
  // Where / edge
  it('should still run kill when the branch changes a test and no source', async () => {
    const fx = await atReview({ [CALC_TEST]: STRONG.replace("from '../src/calc.mjs'", "from '../README.md'") });
    try {
      await fx.next(['--test-cmd', TEST_CMD]);
      assert.deepEqual(testQualityJson(fx.run).stages, ['static', 'branch', 'condition', 'blank', 'kill']);
    } finally { fx.done(); }
  });

  // Where / edge
  it('should hold the mutation gate and kill back when the branch changes a source no test reaches', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC });
    try {
      const r = await fx.next(['--test-cmd', TEST_CMD]);
      assert.match(errs(r), /^TQ NoData src\/calc\.mjs:1 /m);
      assert.match(r.out.errors.at(-1), /^mutation check: not run yet/);
      assert.deepEqual(testQualityJson(fx.run).stages, ['static', 'branch', 'condition', 'blank']);
      assert.equal(existsSync(join(fx.run, 'mutation.json')), false);
    } finally { fx.done(); }
  });
});

describe('a usage error from the check', () => {
  // Fail / edge
  it('should exit 2 with the test-quality error when the kept test command has no {file}', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: STRONG });
    try {
      const f = join(fx.run, 'state.json'), st = JSON.parse(readFileSync(f, 'utf8'));
      writeFileSync(f, JSON.stringify({ ...st, testCmd: 'node --test' }));
      const r = await fx.next();
      assert.deepEqual([r.code, r.out.ok], [2, false], JSON.stringify(r.out));
      assert.match(errs(r), /^test-quality: .*--test-cmd command must contain \{file\}/m);
    } finally { fx.done(); }
  });

  // Fail / edge
  it('should keep the run at review with the check error and leave kill out of the result when only the kill stage gives a usage error', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: STRONG });
    try {
      const tq = join(fx.dir, 'tq');
      mkdirSync(tq);
      writeFileSync(join(tq, 'cli.mjs'), [
        "const done = { ok: true, findings: [], skipped: [], notChecked: [], notes: [], branch: { pct: 100, min: 100 } };",
        "export const main = async argv => (argv.includes('kill') ? { code: 2, out: { ok: false, error: 'mutation.json cannot be read' }, lines: [] } : { code: 0, out: done, lines: [] });",
      ].join('\n'));
      const r = await fx.next(['--test-cmd', TEST_CMD], { TEST_QUALITY_DIR: tq });
      assert.equal(r.code, 1, JSON.stringify(r.out));
      assert.match(errs(r), /^test-quality: mutation\.json cannot be read$/m);
      assert.deepEqual(testQualityJson(fx.run).stages, ['static', 'branch', 'condition', 'blank']);
    } finally { fx.done(); }
  });
});

describe('a repo with no default branch', () => {
  // Fail / edge
  it('should keep the run at review and name the refs it tried when no default branch exists to take the merge base against', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: STRONG });
    try {
      fx.git('update-ref', '-d', 'refs/remotes/origin/HEAD');
      fx.git('update-ref', '-d', 'refs/remotes/origin/main');
      fx.git('branch', '-D', 'main');
      const r = await fx.next(['--test-cmd', TEST_CMD]);
      assert.equal(r.code, 1, JSON.stringify(r.out));
      assert.match(errs(r), /^test-quality: no default branch to take the merge base against: none of origin\/HEAD, origin\/main, main, master exists$/m);
      assert.equal(testQualityJson(fx.run), null);
    } finally { fx.done(); }
  });
});

describe('a step other than tdd and review', () => {
  // Lcov / edge
  it('should ask for no cover command and run no check when next leaves a step before tdd', async () => {
    const fx = mrepo({ branch: { [CALC]: CALC_SRC } });
    try {
      const call = (argv, env = {}) => main(argv, { env: { ...fx.env, ...env }, cwd: fx.repo, gh: noGh, dodMjs: '/none' });
      const run = (await call(['open', '--slug', 'demo'])).out.run;
      const r = await call(['next']);
      assert.deepEqual([r.code, r.out.ok], [1, false], JSON.stringify(r.out));
      assert.doesNotMatch(errs(r), /cover|test-quality/);
      assert.equal(testQualityJson(run), null);
    } finally { fx.done(); }
  });

  // Flags / edge
  it('should keep the off note when the step itself is not done and the check is off', async () => {
    const fx = await atReview({ [CALC]: CALC_SRC, [CALC_TEST]: STRONG }, { cover: false });
    try {
      const r = await fx.call(['next', '--test-cmd', TEST_CMD], { WORKFLOW_TEST_QUALITY_CHECK_ENABLED: 'false' });
      assert.deepEqual([r.code, r.out.ok], [1, false], JSON.stringify(r.out));
      assert.deepEqual(r.out.notes, ['test-quality: off (WORKFLOW_TEST_QUALITY_CHECK_ENABLED=false)']);
    } finally { fx.done(); }
  });
});

