// E2E: the real workflow.mjs CLI through tdd, review, verify and retro on a fixture repo (ADR 0034). --pr and --pr-body are given, so gh is never called.
// flags: the flow tests set the test-quality check off where they are about the review record and the mutation gate; the quick-check tests keep it on.
// Run: node --test skills/dev-workflow/review.e2e.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CALC, CALC_SRC, CALC_TEST, CLI, COVER_CMD, PR, STRONG, TAUT, TEST_CMD, mrepo, mutationJson, toTdd } from './fixtures/mutation.mjs';

const TQ_OFF = { WORKFLOW_TEST_QUALITY_CHECK_ENABLED: 'false' };
const ADR = '---\ntouches:\n  - "src/calc.mjs"\ndod: demo\n---\n# 1. Demo\n\n## Definition of done\n\n- [ ] Calc (happy): big numbers\n';
const VERIFY = '## Calc\nenv: local\nrun: node --test\nresult: pass\n```\n# pass 1\n```\n';

/** a fixture repo with a run at the tdd step, the CLI as a child process, and writers for the record and the verify files */
async function atTdd(more = TQ_OFF, test_ = STRONG) {
  const fx = mrepo({ branch: { [CALC]: CALC_SRC, [CALC_TEST]: test_ } });
  fx.cli = (...a) => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI, ...a], { cwd: fx.repo, env: { ...fx.env, ...more } });
    let stdout = '';
    child.stdout.on('data', d => { stdout += d; });
    let stderr = '';
    child.stderr.on('data', d => { stderr += d; });
    child.on('error', reject);
    child.on('close', code => {
      let out;
      try { out = JSON.parse(stdout); } catch { out = { raw: stdout || stderr }; }
      resolve({ code, out, errors: (out.errors ?? []).join('\n') });
    });
  });
  const opened = await fx.cli('open', '--slug', 'demo');
  assert.equal(opened.code, 0, `workflow.mjs open failed: ${opened.out.raw ?? opened.errors}`);
  fx.run = opened.out.run;
  toTdd(fx.run);
  fx.leaveTdd = () => fx.cli('next', '--pr', PR, '--pr-body', fx.body, '--test-cmd', TEST_CMD, '--cover-cmd', COVER_CMD);
  fx.step = async () => (await fx.cli('status')).out.step;
  fx.head = () => fx.git('rev-parse', 'HEAD');
  fx.record = (...reviews) => writeFileSync(join(fx.run, 'review.json'), JSON.stringify({ reviews }));
  fx.verifyFiles = () => {
    for (const [dir, name, text] of [['docs/adr', '0001-demo.md', ADR], ['docs/verify', 'demo.md', VERIFY]]) {
      mkdirSync(join(fx.repo, dir), { recursive: true });
      writeFileSync(join(fx.repo, dir, name), text);
    }
  };
  fx.setStep = step => {
    const f = join(fx.run, 'state.json');
    writeFileSync(f, JSON.stringify({ ...JSON.parse(readFileSync(f, 'utf8')), step, pr: PR, prBodyFile: fx.body }));
  };
  return fx;
}
const clean = commit => ({ commit, reviewer: 'independent review subagent', findings: [], noFindings: true });

describe('review step', { concurrency: true }, () => {
  // Step / happy
  // (the same flow walks Quick, Gate, Late and OldRuns from tdd to retro)
  // Gate / happy
  test('should walk tdd, review, verify and retro when each round of review is recorded', async () => {
    const fx = await atTdd();
    try {
      const out = await fx.leaveTdd();
      assert.equal(out.code, 0, out.errors);
      assert.equal(out.out.step, 'review', 'a run in tdd at the update goes through review');
      assert.equal(mutationJson(fx.run), null, 'no mutation engine out of tdd');

      const none = await fx.cli('next');
      assert.equal(none.code, 1, JSON.stringify(none.out));
      assert.match(none.errors, /^review: .*RUN\/review\.json/m);
      assert.equal(mutationJson(fx.run), null, 'no mutation engine without a record');
      const status = (await fx.cli('status')).out;
      assert.equal(status.step, 'review');
      assert.match(status.needs.join('\n'), /RUN\/review\.json/);

      const reviewed = fx.head();
      fx.record({ commit: reviewed, reviewer: 'r', findings: [{ id: 'F1', severity: 'high', title: 't' }] });
      const openFinding = await fx.cli('next');
      assert.equal(openFinding.code, 1, JSON.stringify(openFinding.out));
      assert.match(openFinding.errors, /F1/);
      assert.equal(mutationJson(fx.run), null, 'no mutation engine with an open finding');

      fx.record(clean(reviewed));
      const passed = await fx.cli('next');
      assert.equal(passed.code, 0, passed.errors);
      assert.equal(passed.out.step, 'verify');
      assert.equal(mutationJson(fx.run)?.pass, true);
      const bytes = readFileSync(join(fx.run, 'mutation.json'));

      fx.verifyFiles();
      fx.commit({ 'src/extra.mjs': 'export const one = 1;\n' });
      const late = fx.head();
      const refused = await fx.cli('next');
      assert.equal(refused.code, 1, JSON.stringify(refused.out));
      assert.ok(refused.errors.includes(`review: commit ${late.slice(0, 7)}`), refused.errors);
      assert.ok(refused.errors.includes('src/extra.mjs'), refused.errors);
      assert.ok(refused.errors.includes(`review ${reviewed.slice(0, 7)}..HEAD`), refused.errors);
      assert.equal(await fx.step(), 'verify');

      fx.record(clean(reviewed), clean(late));
      const retro = await fx.cli('next');
      assert.equal(retro.code, 0, retro.errors);
      assert.equal(retro.out.step, 'retro');
      assert.deepEqual(readFileSync(join(fx.run, 'mutation.json')), bytes, 'the mutation gate did not run again');
    } finally { fx.done(); }
  });

  // Step / edge
  test('should refuse skip and name the skipped field when the run is in review', async () => {
    const fx = await atTdd();
    try {
      fx.setStep('review');
      writeFileSync(join(fx.run, 'answers.md'), 'A1: skip it, typo only\ntime: t\n');
      const r = await fx.cli('skip', '--answer', 'A1');
      assert.equal(r.code, 1, JSON.stringify(r.out));
      assert.match(r.errors, /skipped/);
      assert.equal(await fx.step(), 'review');
    } finally { fx.done(); }
  });

  // Quick / happy
  test('should move to review with no mutation result when the quick checks pass with test quality on', async () => {
    const fx = await atTdd({});
    try {
      const r = await fx.leaveTdd();
      assert.equal(r.code, 0, r.errors);
      assert.equal(r.out.step, 'review');
      assert.equal(existsSync(join(fx.run, 'test-quality.json')), true, 'the quick checks ran');
      assert.equal(mutationJson(fx.run), null);
    } finally { fx.done(); }
  });

  // Quick / fail
  test('should stay at tdd when a test is a tautology', async () => {
    const fx = await atTdd({}, TAUT);
    try {
      const r = await fx.leaveTdd();
      assert.equal(r.code, 1, JSON.stringify(r.out));
      assert.match(r.errors, /TQ Taut/);
      assert.equal(await fx.step(), 'tdd');
      assert.equal(mutationJson(fx.run), null);
    } finally { fx.done(); }
  });

  // Quick / edge
  test('should stay at tdd when the pull request body lacks its sections', async () => {
    const fx = await atTdd();
    try {
      writeFileSync(fx.body, 'just words\n');
      const r = await fx.leaveTdd();
      assert.equal(r.code, 1, JSON.stringify(r.out));
      assert.match(r.errors, /PR body/);
      assert.equal(await fx.step(), 'tdd');
    } finally { fx.done(); }
  });

  // Gate / fail
  test('should report the record and the quick checks together when both fail out of review', async () => {
    const fx = await atTdd({}, TAUT);
    try {
      fx.setStep('review');
      const r = await fx.cli('next', '--test-cmd', TEST_CMD, '--cover-cmd', COVER_CMD);
      assert.equal(r.code, 1, JSON.stringify(r.out));
      assert.match(r.errors, /RUN\/review\.json/);
      assert.match(r.errors, /TQ Taut/);
      assert.match(r.errors, /mutation check: not run yet/);
      assert.equal(mutationJson(fx.run), null);
    } finally { fx.done(); }
  });

  // Gate / edge
  test('should not start the mutation engine when the record is clean but a quick check fails', async () => {
    const fx = await atTdd({}, TAUT);
    try {
      fx.setStep('review');
      fx.record(clean(fx.head()));
      const r = await fx.cli('next', '--test-cmd', TEST_CMD, '--cover-cmd', COVER_CMD);
      assert.equal(r.code, 1, JSON.stringify(r.out));
      assert.match(r.errors, /TQ Taut/);
      assert.doesNotMatch(r.errors, /^review: /m);
      assert.equal(mutationJson(fx.run), null);
    } finally { fx.done(); }
  });

  // OldRuns / happy
  test('should move to retro with no review check when the run was already at verify', async () => {
    const fx = await atTdd();
    try {
      fx.setStep('verify');
      fx.verifyFiles();
      const r = await fx.cli('next');
      assert.equal(r.code, 0, r.errors);
      assert.equal(r.out.step, 'retro');
    } finally { fx.done(); }
  });

  // OldRuns / edge
  // it proves that nothing is asked, so a mutant that stops a check does not fail it
  // allow: Kill OldRuns
  test('should ask for no review when the run was already at retro', async () => {
    const fx = await atTdd();
    try {
      fx.setStep('retro');
      const status = (await fx.cli('status')).out;
      assert.equal(status.step, 'retro');
      assert.doesNotMatch(status.needs.join('\n'), /review\.json/);
    } finally { fx.done(); }
  });

  // OldRuns / fail
  test('should not reach verify when a run that was in tdd has no record', async () => {
    const fx = await atTdd();
    try {
      await fx.leaveTdd();
      await fx.cli('next');
      assert.equal(await fx.step(), 'review');
    } finally { fx.done(); }
  });
});
