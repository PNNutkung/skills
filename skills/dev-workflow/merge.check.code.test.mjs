// Integration: `workflow.mjs merge-check` in-process on a real git repo with a bare origin and fake gh and glab functions (ADR 0044):
// the review, the mutation gate and the default branch (conditions 4 to 6).
// The fixture may merge; each test changes one thing and expects the one reason that names it.
// flags: defaults (no test sets a flag of this skill)
// Run: node --test skills/dev-workflow/merge.check.code.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { CALC, T, inRepo } from './fixtures/merge.mjs';

const passes = async (fx, choice = 'A', argv = []) => assert.deepEqual(await fx.verdict(argv), { code: 0, ok: true, commit: fx.head(), choice, reasons: [], saved: fx.head() });
/** exit 1, the reasons, and nothing in RUN/merge.json that lets the merge run */
async function refused(fx, argv = [], deps) {
  const r = await fx.verdict(argv, deps);
  assert.deepEqual([r.code, r.ok, r.saved, r.reasons?.length > 0], [1, false, null, true], JSON.stringify(r));
  return r.reasons;
}
async function refusedFor(fx, reason, argv, deps) {
  const reasons = await refused(fx, argv, deps);
  assert.equal(reasons.length, 1, `one thing is wrong, so one reason: ${JSON.stringify(reasons)}`);
  assert.match(reasons[0], reason);
}
const refusedNaming = async (fx, reason) => assert.match((await refused(fx)).join('\n'), reason);

describe('condition 4: the review', { concurrency: true }, () => {
  const finding = (severity, state, more) => ({ id: 'F7', severity, title: 't', state, ...more });
  // MergeStrict / fail
  for (const [severity, state, more] of [['medium', 'accepted', { answer: 'A3' }], ['high', 'refuted', { reason: 'not true here' }], ['critical', 'accepted', { answer: 'A3' }]]) {
    test(`should name the finding when a ${severity} one is ${state}`, inRepo(async fx => {
      fx.review({ commit: fx.codeSha, reviewer: 'r', findings: [finding(severity, state, more)] });
      await refusedFor(fx, /\bF7\b/);
    }));
  }

  // MergeStrict / fail
  test('should ask when the review was skipped on an answer of the user', inRepo(async fx => {
    fx.review({ commit: fx.codeSha, skipped: 'A3' });
    await refusedFor(fx, /review.*skipped|skipped.*review/i);
  }));

  // MergeStrict / fail
  test('should name the commit when product code changed after the review', inRepo(async fx => {
    const sha = fx.commit({ 'src/other.mjs': 'export const two = 3;\n' });
    fx.setState({ mutation: { commit: sha } });
    fx.verify(sha);
    await refusedFor(fx, new RegExp(sha.slice(0, 7)));
  }));

  // LostRun / fail
  for (const [state, change] of [['is gone', fx => rmSync(join(fx.run, 'review.json'))], ['is not JSON', fx => fx.write(fx.run, 'review.json', 'not json')]]) {
    test(`should ask when the review record ${state}`, inRepo(async fx => { change(fx); await refusedFor(fx, /review/i); }));
  }
});

describe('condition 5: the mutation gate', () => {
  // MergeStrict / fail
  test('should ask when the mutation gate did not run', inRepo(fx => { fx.setState({ mutation: undefined }); return refusedFor(fx, /mutation/i); }));

  // MergeStrict / fail
  test('should name the commit when product code changed after the gate', inRepo(async fx => {
    const sha = fx.commit({ 'src/other.mjs': 'export const two = 3;\n' });
    fx.redo();
    fx.setState({ mutation: { commit: fx.codeSha } });
    await refusedFor(fx, new RegExp(`mutation gate: ${sha.slice(0, 7)} changed product code`));
  }));
});

describe('condition 6: the default branch', { concurrency: true }, () => {
  const line = (at, text) => Array.from({ length: 9 }, (_, i) => (i === at ? text : `// ${i}`)).join('\n') + '\n';

  // MainMoved / happy
  test('should pass when main merged in with no conflict and CI and verify passed again', inRepo(async fx => {
    fx.serverMain({ 'src/other.mjs': 'export const two = 1 + 1;\n' });
    fx.fetch();
    fx.merge('origin/main');
    fx.redo();
    await passes(fx);
  }));

  // MainMoved / happy
  test('should pass when the branch was rebased on main with no conflict and CI and verify passed again', inRepo(async fx => {
    fx.serverMain({ 'src/other.mjs': 'export const two = 1 + 1;\n' });
    fx.fetch();
    fx.rebase('origin/main');
    fx.redo();
    await passes(fx);
  }));

  // MainMoved / fail
  test('should name main when another pull request merged and this repo does not have it yet', inRepo(async fx => {
    fx.serverMain({ 'docs/notes.md': 'from another pull request\n' });
    await refusedFor(fx, /\bmain\b/);
  }));

  // MainMoved / fail
  test('should name main when origin is a fork that is behind the repo of the pull request', inRepo(async fx => {
    fx.server.tip = () => 'e'.repeat(40);
    await refusedFor(fx, /main in the repo of the pull request \(eeeeeee\) is not in HEAD/);
  }));

  // MainMoved / edge
  test('should pass when origin is a fork that is ahead and HEAD has both', inRepo(async fx => {
    const old = fx.git(T.later, 'rev-parse', 'origin/main');
    fx.serverMain({ 'docs/notes.md': 'only in the fork\n' });
    fx.fetch();
    fx.merge('origin/main');
    fx.redo();
    fx.server.tip = () => old;
    await passes(fx);
  }));

  // MainMoved / edge
  test('should pass when origin is a fork that is behind and HEAD has main of the pull request', inRepo(async fx => {
    const old = fx.git(T.later, 'rev-parse', 'origin/main'), tip = fx.serverMain({ 'src/other.mjs': 'export const two = 1 + 1;\n' });
    fx.fetch();
    fx.merge('origin/main');
    fx.verify(fx.head());
    fx.setState({ mutation: { commit: fx.codeSha } }); // the gate ran before main came in: only code of others came after it
    fx.git(T.later, 'push', '-q', '-f', 'origin', `${old}:refs/heads/main`);
    fx.server.tip = () => tip;
    await passes(fx);
  }));

  // MainMoved / fail
  test('should ask when the branch of the pull request cannot be read', inRepo(async fx => { fx.server.down = /git\/ref/; await refusedFor(fx, /default branch/); }));

  // MainMoved / fail
  test('should name the item when main merged in and verify did not run again', inRepo(async fx => {
    fx.serverMain({ 'src/other.mjs': 'export const two = 1 + 1;\n' });
    fx.fetch();
    fx.merge('origin/main');
    await refusedNaming(fx, /\bCalc\b/);
  }));

  // MainMoved / fail
  for (const [how, move] of [['merge', (fx, files) => fx.merge('origin/main', files)], ['rebase', (fx, files) => fx.rebase('origin/main', files)]]) {
    test(`should name the file when a ${how} after the approval had a conflict in product code`, inRepo(async fx => {
      fx.serverMain({ [CALC]: 'export const isBig = n => n > 100;\n' });
      fx.fetch();
      move(fx, { [CALC]: 'export const isBig = n => n >= 100;\n' });
      fx.redo();
      await refusedFor(fx, /src\/calc\.mjs/);
    }));
  }

  // MainMoved / edge
  test('should pass when the merge had a conflict only in docs', inRepo(async fx => {
    fx.commit({ 'docs/notes.md': line(4, 'ours') });
    fx.serverMain({ 'docs/notes.md': line(4, 'theirs') });
    fx.fetch();
    fx.merge('origin/main', { 'docs/notes.md': line(4, 'both') });
    fx.redo();
    await passes(fx);
  }));

  // MainMoved / edge
  test('should ask when the approval has no time', inRepo(async fx => {
    fx.setPlan({ time: undefined });
    await refusedFor(fx, /history since the approval: the time of the approval is missing/);
  }));

  // MainMoved / edge
  for (const [state, move] of [['has no commit', ['symbolic-ref', 'HEAD', 'refs/heads/none']], ['is not a branch', ['update-ref', '--no-deref', 'HEAD', 'main']]]) {
    test(`should ask when HEAD of origin ${state}`, inRepo(async fx => {
      fx.git(T.later, '--git-dir', join(fx.dir, 'origin.git'), ...move);
      await refusedFor(fx, /origin names no default branch/);
    }));
  }

  // MainMoved / edge
  test('should ask when the server of the default branch cannot be read', inRepo(async fx => {
    fx.git(T.later, 'remote', 'set-url', 'origin', join(fx.dir, 'gone.git'));
    await refusedNaming(fx, /origin|default branch|\bmain\b/);
  }));
});
