// Integration: `workflow.mjs merge-check` in-process on a real git repo with a bare origin and fake gh and glab functions (ADR 0044):
// the result of each DoD item in the verify file (condition 3).
// The fixture may merge; each test changes one thing and expects the one reason that names it.
// flags: defaults (no test sets a flag of this skill)
// Run: node --test skills/dev-workflow/merge.check.items.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { ADR, ADR_FILE, CALC, T, VERIFY_FILE, cleanRound, inRepo, planOf } from './fixtures/merge.mjs';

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

describe('condition 3: the result of each DoD item', { concurrency: true }, () => {
  // MergeStrict / fail
  for (const [state, item] of [
    ['has no section', null],
    ['failed', { result: 'fail' }],
    ['was accepted by the user as missed', { result: 'accepted A3' }],
    ['has no commit line', { commit: null }],
    ['ran on a commit that is not there', { commit: 'f'.repeat(40) }],
  ]) {
    test(`should name the item when it ${state}`, inRepo(async fx => { fx.verify(fx.codeSha, { Edge: item }); await refusedFor(fx, /\bEdge\b/); }));
  }

  // MergeStrict / fail
  test('should name the item when it ran with uncommitted changes', inRepo(async fx => {
    fx.verify(fx.codeSha, { Calc: { commit: `${fx.codeSha} with uncommitted changes` } });
    await refusedFor(fx, /\bCalc\b/);
  }));

  // MergeStrict / fail
  test('should name the item when it ran on a commit with other product code', inRepo(async fx => {
    fx.verify(fx.codeSha, { Calc: { commit: fx.git(T.later, 'rev-parse', 'main') } });
    await refusedFor(fx, /\bCalc\b/);
  }));

  // MergeStrict / fail
  test('should name each item when product code changed after the verify', inRepo(async fx => {
    const sha = fx.commit({ [CALC]: 'export const isBig = n => n >= 11;\n' });
    fx.review(cleanRound(sha));
    fx.setState({ mutation: { commit: sha } });
    const text = (await refused(fx)).join('\n');
    for (const id of [/\bCalc\b/, /\bEdge\b/]) assert.match(text, id);
  }));

  /** the user approved this text of the ADR */
  const approved = (fx, adr) => { fx.commit({ [ADR_FILE]: adr }); fx.write(fx.dodRun, 'plan.json', planOf(adr)); };

  // MergeStrict / fail
  test('should ask when the approved Definition of done has no item', inRepo(async fx => {
    approved(fx, ADR.replace(/^- \[ \] .*\n/gm, '').replace('## Definition of done\n', '## Definition of done\n\nall of it\n'));
    await refusedFor(fx, /no item/);
  }));

  // MergeStrict / fail
  test('should read the approved section when another heading of the ADR names the same thing', inRepo(async fx => {
    approved(fx, ADR.replace('## Consequences', '## definition of done\n\n- [ ] Other (happy): an old list\n\n## Consequences'));
    fx.verify(fx.codeSha, { Edge: null });
    await refusedFor(fx, /\bEdge\b/);
  }));

  // MergeStrict / edge
  test('should ask when the commit has no verify file', inRepo(async fx => { fx.commit({ [VERIFY_FILE]: null }); await refusedNaming(fx, /verify/); }));
});
