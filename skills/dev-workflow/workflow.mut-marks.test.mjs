// Review fix (ADR 0011 A16): a hand-written RUN/mutation-equivalent.json obeys the same rules as one `equivalent --add` wrote (reason of 20+ characters, a judge).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { main } from './workflow.mjs';
import { CALC, CALC_SRC, CALC_TEST, PR, TEST_CMD, WEAK, mrepo, mutationJson, names, survivorsOf, toReview } from './fixtures/mutation.mjs';

const noGh = () => { throw new Error('no gh'); };
const hand = (surv, over) => JSON.stringify({ schema: 1, marks: surv.map(m => ({ id: m.id, file: m.file, line: m.line, reason: 'no input can tell this edit from the original line', judge: 'judge-1', ...over })) });

for (const [what, over] of [['a reason under 20 characters', { reason: 'too short' }], ['an empty judge', { judge: '' }]]) {
  test(`should keep the gate shut and list the survivors when a hand-written equivalent file has ${what}`, async () => {
    const fx = mrepo({ branch: { [CALC]: CALC_SRC, [CALC_TEST]: WEAK } });
    try {
      const call = (argv, env = {}) => main(argv, { env: { ...fx.env, ...env }, cwd: fx.repo, gh: noGh, dodMjs: '/none' });
      const opened = await call(['open', '--slug', 'demo']);
      assert.equal(opened.code, 0, JSON.stringify(opened.out));
      const run = opened.out.run;
      fx.run = run;
      toReview(fx);
      const next = () => call(['next', '--pr', PR, '--pr-body', fx.body, '--test-cmd', TEST_CMD]);
      assert.equal((await next()).code, 1);
      const surv = survivorsOf(mutationJson(run));
      assert.ok(surv.length >= 2);
      writeFileSync(join(run, 'mutation-equivalent.json'), hand(surv, over));
      const r = await next();
      assert.equal(r.code, 1, JSON.stringify(r.out));
      for (const s of surv) assert.ok(names(r.out.errors ?? [], s), `survivor ${s.id} not listed in ${(r.out.errors ?? []).join('\n')}`);
      assert.ok(survivorsOf(mutationJson(run)).length >= 2);
    } finally { fx.done(); }
  });
}
