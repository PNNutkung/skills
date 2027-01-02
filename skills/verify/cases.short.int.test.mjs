// Integration (ADR 0054): the verify command on a fixture repo: the short Cases section, cases.txt in the run folder, and a verify file of an earlier version.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openCases } from './cases.mjs';
import { ALL, ENV, LINES, SETUP, WHY, closes, plan, putCases, shut } from './fixtures/cases.mjs';
import { goodTries, greet, makeRepo } from './fixtures/realrun.mjs';
import { markedSections, markerLine } from './marker.mjs';

describe('the short Cases section', { concurrency: true }, () => {
  // ShortCases / happy
  test('should list the cases under their reason and keep every case in cases.txt when verify has run', async t => {
    const fx = makeRepo(t, SETUP), r = await fx.verify(plan([LINES])), file = join(fx.run_dir, 'cases.txt');
    assert.equal(r.out.casesFile, file);
    assert.equal(fx.allCases(), ALL);
    assert.equal(fx.section('Cases:').trimEnd(), [
      'result: pass', `commit: ${fx.git('rev-parse', 'HEAD')}`, 'ran: 4 of 6 cases had a real run (all cases: cases.txt in the run folder)', '```',
      `2 cases, no real run: ${WHY}`, '  src/a.mjs:2 "n === 1" true', '  src/a.mjs:3 "n === 2" true', '```',
    ].join('\n'));
  });

  // ShortCases / edge
  test('should replace cases.txt and keep it for the owner only when an earlier one is there', async t => {
    const fx = makeRepo(t, SETUP);
    await fx.open();
    const file = join(fx.run_dir, 'cases.txt');
    writeFileSync(file, 'an old list that is longer\n'.repeat(100));
    chmodSync(file, 0o644);
    fx.putPlan(plan([LINES]));
    await fx.run();
    assert.equal(fx.allCases(), ALL);
    assert.equal(statSync(file).mode & 0o777, 0o600);
  });

  // ShortCases / edge
  test('should leave no case of an earlier run in cases.txt when the branch has no new condition', async t => {
    const fx = makeRepo(t, { env: ENV });
    await fx.open();
    const file = join(fx.run_dir, 'cases.txt');
    writeFileSync(file, 'src/a.mjs:1 "x" true: AC1\n');
    fx.putPlan({ items: [greet()], tries: goodTries() });
    await fx.run();
    assert.match(fx.section('Cases:'), /^```\nno new condition on the changed lines\n```$/m);
    assert.equal(existsSync(file) ? fx.allCases().trim() : '', '');
  });

  // ShortCases / fail
  test('should give no path and write no list when the cases check flag is false', async t => {
    const fx = makeRepo(t, { ...SETUP, env: { ...ENV, VERIFY_CASES_CHECK_ENABLED: 'false' } }), r = await fx.verify(plan(undefined));
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.equal(r.out.casesFile, undefined);
    assert.throws(() => fx.allCases(), { code: 'ENOENT' });
  });

  // OpenShut / fail
  test('should keep close shut when an open case is in the short section', async t => {
    const fx = makeRepo(t, SETUP), open = 'src/a.mjs:4 "n > 0" false: no real run and no reason';
    const r = await fx.verify(plan([LINES], '6'));
    assert.equal(r.code, 1);
    assert.match(fx.section('Cases:'), /^```\nsrc\/a\.mjs:4 "n > 0" false: no real run and no reason\n2 cases, no real run: /m);
    await fx.noneFound();
    await shut(fx, [open]);
  });

  // OpenShut / happy
  test('should open close when the last open case gets its run', async t => {
    const fx = makeRepo(t, SETUP);
    await fx.verify(plan([LINES], '6'));
    fx.putPlan(plan([LINES], '-1'));
    await fx.run();
    await fx.noneFound();
    assert.equal((await fx.status()).code, 0);
    await closes(fx);
  });
});

describe('a file of an earlier version', { concurrency: true }, () => {
  const old = (...lines) => { const body = ['result: pass', '```', ...lines, '```', ''].join('\n'); return `## Cases:\n${markerLine(body)}\n${body}\n`; };

  // OldFiles / happy
  test('should pass status and close when the section holds the full list of today', async t => {
    const fx = makeRepo(t, SETUP);
    await fx.verify(plan([LINES]));
    await fx.noneFound();
    putCases(fx, old(...ALL.trimEnd().split('\n')));
    assert.equal((await fx.status()).code, 0);
    await closes(fx);
  });

  // OldFiles / fail
  test('should keep status and close shut when the full list of today has an open case', async t => {
    const fx = makeRepo(t, SETUP), open = 'src/a.mjs:4 "n > 0" false: no real run and no reason';
    await fx.verify(plan([LINES]));
    await fx.noneFound();
    putCases(fx, old('src/a.mjs:4 "n > 0" true: AC1', open));
    assert.deepEqual((await fx.status()).out.errors, [open]);
    await shut(fx, [open]);
  });

  // OldFiles / edge
  test('should find nothing open when it reads the verify file of #192 with 1,822 cases', () => {
    const md = readFileSync(new URL('../../docs/verify/verify-real-run.md', import.meta.url), 'utf8');
    assert.equal(markedSections(md).get('Cases:').intact, true);
    assert.deepEqual(openCases(md), []);
  });
});
