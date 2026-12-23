// ADR 0011 phase 3: `workflow.mjs next` from the review step runs the mutation engine itself (WorkflowGate, TestSelect):
// the equivalent marks it reads and the tests it picks. Split from workflow.mutation.test.mjs, which was over the 30 s CI cap per file.
// main() in-process on small fixture repos (fixtures/mutation.mjs): main holds the base, feat/x the change; next --test-cmd gives the test command once.
// Run: node --test skills/dev-workflow/workflow.mut-select.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { main } from './workflow.mjs';
import {
  AGE, AGE_SRC, AGE_SRC_EDITED, AGE_STRONG, AGE_WEAK, APP_SRC, APP_TEST, CALC, CALC_SRC, CALC_TEST, OTHER_SRC, OTHER_TEST, PR, TEST_CMD, THREE_SRC, THREE_TEST, WEAK,
  equivalentDoc, mrepo, mutationJson, names, survivorsOf, reviewHead, toReview,
} from './fixtures/mutation.mjs';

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
// ADR 0028: the test-quality check is off only in the tests below that say why: they are about the mutation verdict, and their fixture tests are weak or
// broken on purpose, which the check would flag before the mutation gate speaks
const TQ_OFF = { WORKFLOW_TEST_QUALITY_CHECK_ENABLED: 'false' };
const errs = r => (r.out.errors ?? []).join('\n');

// ---------------------------------------------------------------- equivalent marks: ptdd's file when present, else RUN/mutation-equivalent.json
test('should pass when the run folder marks every survivor equivalent in RUN/mutation-equivalent.json (WorkflowGate happy)', async () => {
  const fx = await atReview({ branch: { [CALC]: CALC_SRC, [CALC_TEST]: WEAK } });
  try {
    // the weak test kills no mutant once every survivor is marked equivalent (a Kill finding): this test is about the marks, so the check is off
    assert.equal((await fx.next(['--test-cmd', TEST_CMD], TQ_OFF)).code, 1);
    const surv = survivorsOf(mutationJson(fx.run));
    writeFileSync(join(fx.run, 'mutation-equivalent.json'), equivalentDoc(surv));
    const r = await fx.next([], TQ_OFF);
    assert.equal(r.code, 0, errs(r));
    assert.equal(r.out.step, 'verify');
    const ids = new Set(surv.map(s => s.id));
    assert.ok(mutationJson(fx.run).mutants.filter(m => ids.has(m.id)).every(m => m.result === 'equivalent'));
  } finally { fx.done(); }
});

test('should read the paired-agent-tdd run equivalent file when next names that run with --ptdd-run (WorkflowGate happy)', async () => {
  const fx = await atReview({ branch: { [CALC]: CALC_SRC, [CALC_TEST]: WEAK } });
  try {
    // the weak test kills no mutant once every survivor is marked equivalent (a Kill finding): this test is about the marks, so the check is off
    assert.equal((await fx.next(['--test-cmd', TEST_CMD], TQ_OFF)).code, 1);
    const surv = survivorsOf(mutationJson(fx.run));
    const ptdd = join(fx.dir, 'ptdd-run');
    mkdirSync(ptdd);
    writeFileSync(join(ptdd, 'mutation-equivalent.json'), equivalentDoc(surv));
    writeFileSync(join(fx.run, 'mutation-equivalent.json'), equivalentDoc([]));
    const r = await fx.next(['--ptdd-run', ptdd], TQ_OFF);
    assert.equal(r.code, 0, errs(r));
    assert.equal(r.out.step, 'verify', 'the ptdd file is read when present, not the run folder one');
  } finally { fx.done(); }
});

test('should fall back to RUN/mutation-equivalent.json when the named paired-agent-tdd run has no equivalent file (WorkflowGate edge)', async () => {
  const fx = await atReview({ branch: { [CALC]: CALC_SRC, [CALC_TEST]: WEAK } });
  try {
    // the weak test kills no mutant once every survivor is marked equivalent (a Kill finding): this test is about the marks, so the check is off
    assert.equal((await fx.next(['--test-cmd', TEST_CMD], TQ_OFF)).code, 1);
    const surv = survivorsOf(mutationJson(fx.run));
    const ptdd = join(fx.dir, 'ptdd-run');
    mkdirSync(ptdd);
    writeFileSync(join(fx.run, 'mutation-equivalent.json'), equivalentDoc(surv));
    const r = await fx.next(['--ptdd-run', ptdd], TQ_OFF);
    assert.equal(r.code, 0, errs(r));
    assert.equal(r.out.step, 'verify');
  } finally { fx.done(); }
});

test('should still refuse when the equivalent marks name other mutants than the survivors (WorkflowGate fail)', async () => {
  const fx = await atReview({ branch: { [CALC]: CALC_SRC, [CALC_TEST]: WEAK } });
  try {
    assert.equal((await fx.next(['--test-cmd', TEST_CMD])).code, 1);
    const [first, ...rest] = survivorsOf(mutationJson(fx.run));
    writeFileSync(join(fx.run, 'mutation-equivalent.json'), equivalentDoc([{ ...first, id: 'X-00000000' }, ...rest]));
    const r = await fx.next();
    assert.equal(r.code, 1, JSON.stringify(r.out));
    assert.ok(names(r.out.errors, first), errs(r));
  } finally { fx.done(); }
});

// ---------------------------------------------------------------- TestSelect (A21): changed tests plus existing tests whose import graph reaches a changed source
test('should run an existing test that imports the changed source when that test did not change (TestSelect happy)', async () => {
  const fx = await atReview({
    base: { [AGE]: AGE_SRC, 'test/age.test.mjs': AGE_STRONG },
    branch: { [AGE]: AGE_SRC_EDITED, 'src/three.mjs': THREE_SRC, 'test/three.test.mjs': THREE_TEST },
  });
  try {
    const r = await fx.next(['--test-cmd', TEST_CMD]);
    assert.equal(r.code, 0, errs(r));
    const m = mutationJson(fx.run);
    assert.ok(m.tests.run.includes('test/age.test.mjs'), JSON.stringify(m.tests));
    const age = m.mutants.filter(x => x.file === AGE);
    assert.ok(age.length >= 2 && age.every(x => x.result === 'killed' && x.by === 'test/age.test.mjs'), JSON.stringify(age));
  } finally { fx.done(); }
});

test('should run an existing test that reaches the changed source when it imports it through another module (TestSelect edge)', async () => {
  const fx = await atReview({
    base: { [AGE]: AGE_SRC, 'src/app.mjs': APP_SRC, 'test/app.test.mjs': APP_TEST },
    branch: { [AGE]: AGE_SRC_EDITED },
  });
  try {
    const r = await fx.next(['--test-cmd', TEST_CMD]);
    assert.equal(r.code, 0, errs(r));
    assert.ok(mutationJson(fx.run).tests.run.includes('test/app.test.mjs'), JSON.stringify(mutationJson(fx.run).tests));
  } finally { fx.done(); }
});

test('should leave out existing tests that do not reach a changed source and refuse when the reaching one misses a mutant (TestSelect fail)', async () => {
  const fx = await atReview({
    base: { [AGE]: AGE_SRC, 'test/age.test.mjs': AGE_WEAK, 'src/other.mjs': OTHER_SRC, 'test/other.test.mjs': OTHER_TEST },
    branch: { [AGE]: AGE_SRC_EDITED },
  });
  try {
    const r = await fx.next(['--test-cmd', TEST_CMD]);
    assert.equal(r.code, 1, JSON.stringify(r.out));
    const m = mutationJson(fx.run);
    assert.ok(m.tests.run.includes('test/age.test.mjs'), JSON.stringify(m.tests));
    assert.ok(!m.tests.run.includes('test/other.test.mjs') && !(m.tests.notUsable ?? []).includes('test/other.test.mjs'), `an unrelated test is not in the set: ${JSON.stringify(m.tests)}`);
    assert.ok(survivorsOf(m).some(s => s.file === AGE), JSON.stringify(m.mutants));
  } finally { fx.done(); }
});
