// Offline checks for the speed flags at the gates (quick, gate reuse, verify reuse). Part 2: tdd.speed.probe.test.mjs. tdd.mjs runs in-process through the shared fixture (test-fixture.mjs). Run: node --test tdd.speed.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SPEED_OFF_ENV } from './speed.mjs';
import { put, TEST_ALPHA, TEST_BETA, dod, RET, BETA_ROW, verify, ON_ENV, testRuns, plannedWith, redThenCode } from './fixtures/test-fixture.mjs';

// Each test has its own repo and run folder, so they run side by side (not indented: the block is only for that).
describe('the speed flags in the gates', { concurrency: true }, () => {
test('pquick: green --quick runs no mutants, says so, and marks its gate file quick; without it the gate mutates as before', async t => {
  const { fx } = await plannedWith(t, ON_ENV, { files: { 'src/calc.sh': 'echo 1\n' } });
  await redThenCode(fx);
  const q = await fx.tdd('green', ['--group', 'a', '--quick']);
  assert.match(q.out, /^GREEN a ok=true \(quick: no mutants; the last run and the navigator's run mutate\)/, q.out + q.err);
  assert.match(q.out, /mutation: skipped \(--quick\)/);
  assert.deepEqual([fx.gate('a.green.json').quick, fx.gate('a.green.json').mutation.reason], [true, 'skipped (--quick)']);
  assert.equal(existsSync(join(fx.run, 'gates', 'a.green.cache.json')), false, 'a quick run stores nothing to reuse');
  const ret = join(fx.dir, 'ret.json');
  writeFileSync(ret, JSON.stringify({ groups: { a: { state: 'done', red: { verdict: 'PASS' }, green: { verdict: 'PASS' }, matrix: [{ dod: 'AC1', kind: 'happy', test: 'test_ac1_happy', file: 'tests/test_alpha.sh' }] } } }));
  await fx.tdd('resume', ['--ret', ret]);
  assert.equal(JSON.parse(readFileSync(join(fx.run, 'continue.json'), 'utf8')).groups.a.next, 'green-check', 'a quick gate is never the last word: the navigator judges a full run');
  const full = await fx.tdd('green', ['--group', 'a']);
  assert.match(full.out, /^GREEN a ok=true snapshot/);
  assert.equal('quick' in fx.gate('a.green.json'), false);
  assert.match(fx.gate('a.green.json').mutation.reason, /no mutable changed lines/);
});

test('preuse: a full run stores its result; green --reuse on byte-identical files reuses it and re-runs only the flake check; any change, or a garbled entry, runs in full', async t => {
  const { fx } = await plannedWith(t, ON_ENV);
  await redThenCode(fx);
  const first = await fx.tdd('green', ['--group', 'a']);
  assert.match(first.out, /^GREEN a ok=true/, first.out + first.err);
  const cache = join(fx.run, 'gates', 'a.green.cache.json');
  assert.ok(existsSync(cache), 'stored for the navigator');
  const before = testRuns(fx), again = await fx.tdd('green', ['--group', 'a', '--reuse']);
  assert.match(again.out, /^GREEN a ok=true/);
  assert.match(again.out, /reused: test probe, mutants and coverage of the last full run on these exact files; flake check re-run \(2 run\(s\) per test file\)/);
  assert.deepEqual([testRuns(fx) - before, fx.gate('a.green.json').reused, fx.gate('a.green.json').tests.map(x => [x.verdict, x.head, x.base, x.nondeterministic])], [2, true, [['exercises-change', 0, 1, false]]]);
  const fullRuns = await (async () => { const b = testRuns(fx); await fx.tdd('green', ['--group', 'a']); return testRuns(fx) - b; })();
  assert.ok(fullRuns > 2, `a full run tests more than the flake check (${fullRuns})`);
  put(fx.repo, { 'src/alpha.txt': 'new\nmore\n' });
  const changed = await fx.tdd('green', ['--group', 'a', '--reuse']);
  assert.doesNotMatch(changed.out, /reused:/, 'a changed file runs the gate in full');
  assert.equal('reused' in fx.gate('a.green.json'), false);
  writeFileSync(cache, '{"version":1,"key":');
  assert.doesNotMatch((await fx.tdd('green', ['--group', 'a', '--reuse'])).out, /reused:/, 'a garbled entry runs the gate in full');
  const retest = await fx.tdd('green', ['--group', 'a', '--retest', '--reuse']);
  assert.doesNotMatch(retest.out, /reused:/, 'other gate arguments are another key');
});

test('preuse, fcompat: with the flags off a full run stores nothing; an explicit --reuse still stores and reuses', async t => {
  const { fx } = await plannedWith(t, SPEED_OFF_ENV);
  await redThenCode(fx);
  await fx.tdd('green', ['--group', 'a']);
  assert.deepEqual(readdirSync(join(fx.run, 'gates')).filter(f => /cache/.test(f)), []);
  await fx.tdd('green', ['--group', 'a', '--reuse']);
  assert.match((await fx.tdd('green', ['--group', 'a', '--reuse'])).out, /reused:/);
});

test('pvreuse: verify takes final.json from the cache when the snapshot is unchanged since the last final run, and runs final again when it is not or the flag is off', async t => {
  const run = async env => {
    const { fx } = await plannedWith(t, env);
    put(fx.repo, { 'tests/test_alpha.sh': TEST_ALPHA, 'tests/test_beta.sh': TEST_BETA, 'src/alpha.txt': 'new\n', 'src/beta.txt': 'beta\n' });
    for (const g of ['a', 'b']) { await fx.tdd('red', ['--group', g]); await fx.tdd('green', ['--group', g]); }
    assert.match((await fx.tdd('final', ['--again'])).out, /^FINAL ok=true/m);
    return fx;
  };
  const on = await run(ON_ENV), b = testRuns(on), v = await verify(on, RET(BETA_ROW));
  assert.deepEqual([v.final, testRuns(on) - b, v.finalReused], [true, 0, true], 'no test ran again');
  put(on.repo, { 'notes.txt': 'stray\n' });
  const v3 = await verify(on, RET(BETA_ROW));
  assert.deepEqual([v3.final, v3.finalReused], [false, true], 'a stray file outside the snapshot is scanned again: reuse never hides it');
  put(on.repo, { 'notes.txt': null, 'src/beta.txt': 'beta\nmore\n' });
  const b2 = testRuns(on), v2 = await verify(on, RET(BETA_ROW));
  assert.ok(testRuns(on) - b2 > 0 && !('finalReused' in v2), 'a changed file runs final again');
  const off = await run(SPEED_OFF_ENV), b3 = testRuns(off), v4 = await verify(off, RET(BETA_ROW));
  assert.ok(testRuns(off) - b3 > 0 && !('finalReused' in v4), 'flag off: verify runs final again, as in v2.0.0');
  assert.equal(existsSync(join(off.run, 'gates', 'final.cache.json')), false);
});
});
