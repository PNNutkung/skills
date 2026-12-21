import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { checkPlan, flipped } from './plan.mjs';

const items = [{ id: 'AC1', text: 't' }, { id: 'AC2', text: 't' }];
const ctx = { items, booked: ['cloud', 'ci'], newFlags: [], answers: { A1: 'ok', A4: 'run it on my box' } };
const good = { items: [{ id: 'AC1', env: 'cloud', run: 'node --test a.test.mjs' }, { id: 'AC2', env: 'ci', ci: 'test' }] };
const errs = (plan, c = ctx) => checkPlan(plan, c).errors.join('\n');

test('should accept a plan that covers every item and booked env and fill the preset expect when it is complete (Plan)', () => {
  const r = checkPlan(good, ctx);
  assert.equal(r.ok, true, r.errors.join());
  assert.deepEqual(r.entries.map(e => e.kind), ['run', 'ci']);
  assert.match(r.entries[0].expectLine, /node --test preset/);
  assert.deepEqual(r.needsAsk, []);
});

test('should refuse a plan that misses a DoD item or a booked env and list every error when it is incomplete (Plan fail)', () => {
  const e = errs({ items: [{ id: 'AC1', env: 'cloud', run: 'node --test' }] });
  assert.match(e, /AC2: no plan entry/);
  assert.match(e, /booked env \[ci\] has no entry/);
});

test('should refuse an unknown id, a duplicate, an unbooked env and a missing env when entries are wrong (Plan edge)', () => {
  const e = errs({ items: [...good.items, { id: 'AC1', env: 'cloud', run: 'x' }, { id: 'ZZ', env: 'staging', run: 'node a.mjs' }] });
  assert.match(e, /duplicate entry AC1/);
  assert.match(e, /ZZ is not a DoD item/);
  assert.match(e, /env "staging" is not booked/);
  assert.match(errs({ items: [{ id: 'AC1', run: 'node a.mjs' }] }, { ...ctx, booked: [] }), /AC1: no env/);
  assert.match(errs(null), /plan.json must be an object with items/);
  assert.match(errs({ items: [] }, { ...ctx, items: [] }), /no items to verify/);
});

test('should accept any env name when the ADR books none (Envs edge)', () => {
  assert.equal(checkPlan({ items: [{ id: 'AC1', env: 'laptop', run: 'node a.mjs' }, { id: 'AC2', env: 'x', run: 'node b.mjs' }] }, { ...ctx, booked: [] }).ok, true);
});

test('should refuse a weak expect with the reason when the plan has one (ExpectLint)', () => {
  assert.match(errs({ items: [good.items[0], { id: 'AC2', env: 'ci', run: 'node a.mjs', expect: 'ok' }] }), /bare word/);
  assert.match(errs({ items: [good.items[0], { id: 'AC2', env: 'ci', run: 'npm test' }] }), /looks like a test run/);
});

test('should need an entry with the flag for every new flag and work out the flipped value when flags are added (FlagRuns)', () => {
  const c = { ...ctx, newFlags: ['DEMO_X_ENABLED'] };
  assert.match(errs(good, c), /new flag DEMO_X_ENABLED has no entry/);
  const plan = { items: [good.items[0], { id: 'AC2', env: 'ci', run: 'node tool.mjs', expect: '/x=/', flag: { name: 'DEMO_X_ENABLED', default: 'true' } }] };
  assert.equal(checkPlan(plan, c).ok, true, errs(plan, c));
  assert.equal(flipped({ name: 'A_ENABLED', default: 'TRUE' }), 'false');
  assert.equal(flipped({ name: 'A_ENABLED', default: 'false' }), 'true');
  assert.equal(flipped({ name: 'A_MAX', default: 'unlimited', flipped: '5' }), '5');
});

test('should refuse a flag entry with a bad name, no flipped value, or not run locally when the flag part is wrong (FlagRuns fail)', () => {
  const mk = flag => ({ items: [good.items[0], { id: 'AC2', env: 'ci', run: 'node t.mjs', expect: 'x=1', ...flag }] });
  assert.match(errs(mk({ flag: { name: 'lower', default: 'true' } })), /flag name/);
  assert.match(errs(mk({ flag: { name: 'A_MAX', default: 'unlimited' } })), /flipped/);
  assert.match(errs(mk({ flag: { name: 'A_ENABLED', default: 'true' }, remote: true, approved: 'A4' })), /flag runs need a local run/);
});

test('should refuse a remote entry with no approved answer and list it in needsAsk when the user was not asked (Ask)', () => {
  const plan = { items: [good.items[0], { id: 'AC2', env: 'ci', run: 'node a.mjs', remote: true }] };
  const r = checkPlan(plan, ctx);
  assert.equal(r.ok, false);
  assert.match(r.errors.join(), /AC2: remote run needs the user's approval/);
  assert.deepEqual(r.needsAsk, ['AC2']);
  const ok = checkPlan({ items: [good.items[0], { ...plan.items[1], approved: 'A4' }] }, ctx);
  assert.equal(ok.ok, true, ok.errors.join());
  assert.equal(ok.entries[1].kind, 'remote');
  assert.match(errs({ items: [good.items[0], { ...plan.items[1], approved: 'A7' }] }), /A7 is not in answers.md/);
});

test('should refuse an entry with no command, ci, remote or accepted answer and accept an image or an accepted answer when the plan has them (Image)', () => {
  assert.match(errs({ items: [good.items[0], { id: 'AC2', env: 'ci', image: 'shot.png' }] }), /AC2: no command, no ci, no remote and no accepted answer/);
  const r = checkPlan({ items: [good.items[0], { id: 'AC2', env: 'ci', accepted: 'A1', missed: false }] }, ctx);
  assert.equal(r.ok, true, r.errors.join());
  assert.equal(r.entries[1].kind, 'accept');
  assert.match(errs({ items: [good.items[0], { id: 'AC2', env: 'ci', accepted: 'A2', missed: false }] }), /A2 is not in answers.md/);
  assert.equal(checkPlan({ items: [good.items[0], { id: 'AC2', env: 'ci', run: 'node shot.mjs', image: 'out/s.png', want: 'the export page with one row per order' }] }, ctx).ok, true);
  assert.match(errs({ items: [good.items[0], { id: 'AC2', env: 'ci', run: 'node s.mjs', image: '/abs.png' }] }), /image must be a path inside the repo/);
});

test('should refuse an exit that is not a whole number from 0 to 255 when the plan names one (Expect edge)', () => {
  assert.match(errs({ items: [good.items[0], { id: 'AC2', env: 'ci', run: 'node a.mjs', exit: 'x' }] }), /exit must be a whole number/);
});

test('should accept exit 0 and exit 255 when the plan names a must-pass or must-fail code (Expect edge)', () => {
  for (const exit of [0, 255]) assert.equal(checkPlan({ items: [good.items[0], { id: 'AC2', env: 'ci', run: 'node a.mjs', exit, expect: 'failed: no input' }] }, ctx).ok, true, String(exit));
});

test('should refuse an entry with no id and not throw when an entry is an object without id or not an object (Plan edge)', () => {
  assert.match(errs({ items: [...good.items, { env: 'cloud', run: 'node a.mjs' }] }), /\{"env":"cloud","run":"node a.mjs"\} has no id/);
  assert.match(errs({ items: [...good.items, null] }), /entry null has no id/);
});

test('should accept a flag name with digits 2 to 9 when the flag entry names one (FlagRuns edge)', () => {
  const r = checkPlan({ items: [{ id: 'AC1', env: 'cloud', run: 'node --test a.test.mjs', flag: { name: 'V2_ENABLED', default: true } }, good.items[1]] }, { ...ctx, newFlags: ['V2_ENABLED'] });
  assert.equal(r.ok, true, r.errors.join());
});

test('should refuse a remote entry when its env is the env of a local run entry in the same plan (Envs, Ask)', () => {
  const remote = { id: 'AC2', env: 'Cloud ', run: 'node --test a.test.mjs', remote: true, approved: 'A4' };
  const r = checkPlan({ items: [good.items[0], remote] }, ctx);
  assert.equal(r.ok, false);
  assert.match(r.errors.join(), /AC2: env "Cloud " is where this session runs commands \(AC1 runs there\): run it with verify\.mjs run, not remote/);
  assert.equal(checkPlan({ items: [{ ...good.items[0], env: 'ci' }, { ...remote, env: 'cloud' }] }, ctx).ok, true, 'no local run there');
  assert.equal(checkPlan({ items: [{ id: 'AC1', env: 'cloud', ci: 'test' }, remote] }, { ...ctx, booked: ['cloud'] }).ok, true, 'a ci entry is not a local run');
});

const TIME_ITEM_TEXT = 'the suite runs in <= 80 s';
const notes = { limiter: 'the slowest test file on 4 cores', matters: 'CI waits for the suite' };
const timeCtx = { ...ctx, items: [{ id: 'AC1', text: TIME_ITEM_TEXT }, { id: 'AC2', text: 't' }] };
const perfEntry = perf => ({ id: 'AC1', env: 'cloud', run: 'node suite.mjs', expect: 'suite done in', perf: { ...notes, ...perf } });
const withAC1 = e => ({ items: [e, good.items[1]] });

describe('PerfKind', () => {
  test('should accept a perf entry with a target and a claim and keep perf on the entry when the plan is checked', () => {
    const r = checkPlan(withAC1(perfEntry({ target: 80, claim: 'faster' })), timeCtx);
    assert.equal(r.ok, true, r.errors.join());
    assert.equal(r.entries[0].perf.target, 80);
  });

  test('should refuse a perf entry with neither target nor claim when the plan is checked', () => {
    assert.match(errs(withAC1(perfEntry({})), timeCtx), /AC1: perf needs a target/);
  });

  test('should refuse perf on an accepted or ci entry when the plan is checked', () => {
    assert.match(errs(withAC1({ id: 'AC1', env: 'cloud', ci: 'test', perf: { ...notes, target: 1 } }), timeCtx), /AC1: perf needs a local run \(run:\), not ci/);
    assert.match(errs(withAC1({ id: 'AC1', env: 'cloud', accepted: 'A1', perf: { ...notes, target: 1 } }), timeCtx), /not accept/);
  });
});

describe('Reachable', () => {
  test('should use the runsMin and pMax options when the plan is checked', () => {
    assert.equal(checkPlan(withAC1(perfEntry({ claim: 'faster', target: 80 })), { ...timeCtx, runsMin: 4, pMax: 0.05 }).ok, true);
    assert.match(errs(withAC1(perfEntry({ claim: 'faster' })), { ...timeCtx, runsMin: 3, pMax: 0.05 }), /AC1: 3 \+ 3 runs can never give p below 0\.05/);
  });

  test('should default to 5 runs and p 0.05 when the options leave them out', () => {
    assert.equal(checkPlan(withAC1(perfEntry({ claim: 'faster', target: 80, runs: 5 })), timeCtx).ok, true);
    assert.match(errs(withAC1(perfEntry({ claim: 'faster', runs: 4 })), timeCtx), /below VERIFY_PERF_RUNS_MIN=5/);
  });

  test('should refuse the entry when its runs cannot reach the p limit even with a target set', () => {
    assert.match(errs(withAC1(perfEntry({ claim: 'notSlower', target: 9 })), { ...timeCtx, runsMin: 5, pMax: 0.001 }), /use 7 runs or more/);
  });
});

describe('TimeItems', () => {
  const refusal = 'AC1 sets a wall-time target: add a perf entry, or accepted A<n> for a limit such as a timeout (VERIFY_PERF_CHECK_ENABLED=false turns this off)';

  test('should accept a DoD item with a wall-time target when its entry has perf or an accepted answer', () => {
    assert.equal(checkPlan(withAC1(perfEntry({ target: 80 })), timeCtx).ok, true);
    assert.equal(checkPlan(withAC1({ id: 'AC1', env: 'cloud', accepted: 'A1', missed: true }), timeCtx).ok, true);
  });

  test('should refuse a DoD item with a wall-time target when its entry is a plain run', () => {
    const e = checkPlan(withAC1({ id: 'AC1', env: 'cloud', run: 'node suite.mjs', expect: 'suite done in' }), timeCtx).errors;
    assert.ok(e.includes(refusal), e.join('\n'));
  });

  test('should refuse it once only and leave items without a time alone when the item has two targets or none', () => {
    const two = { ...timeCtx, items: [{ id: 'AC1', text: 'under 2 min and <= 80 s' }, { id: 'AC2', text: 'takes 80 s today' }] };
    const e = checkPlan({ items: [{ id: 'AC1', env: 'cloud', run: 'node a.mjs', expect: 'a done' }, good.items[1]] }, two).errors;
    assert.equal(e.filter(x => x === refusal).length, 1, e.join('\n'));
    assert.ok(!e.some(x => x.startsWith('AC2')), e.join('\n'));
  });
});

describe('CheckFlag', () => {
  test('should refuse the time item by default when perfCheck is not given', () => {
    assert.match(errs(withAC1({ id: 'AC1', env: 'cloud', run: 'node a.mjs', expect: 'a done' }), timeCtx), /AC1 sets a wall-time target/);
  });

  test('should accept the time item as before when perfCheck is false', () => {
    const r = checkPlan(withAC1({ id: 'AC1', env: 'cloud', run: 'node a.mjs', expect: 'a done' }), { ...timeCtx, perfCheck: false });
    assert.equal(r.ok, true, r.errors.join());
  });

  test('should still check perf entries when perfCheck is false', () => {
    assert.match(errs(withAC1(perfEntry({})), { ...timeCtx, perfCheck: false }), /AC1: perf needs a target/);
    assert.equal(checkPlan(withAC1(perfEntry({ target: 80 })), { ...timeCtx, perfCheck: false }).ok, true);
  });
});

describe('TimeItems', () => {
  const noTarget = 'AC1 sets a wall-time target of 80 s: its perf entry needs a target of 80 s or less (perf.target), not only a claim';

  test('should refuse a DoD item with a wall-time target when its perf entry has only a claim', () => {
    const e = checkPlan(withAC1(perfEntry({ claim: 'faster' })), timeCtx).errors;
    assert.ok(e.includes(noTarget), e.join('\n'));
  });

  test('should refuse a perf target above the item time and accept one at or below it when the item sets 80 s', () => {
    const e = checkPlan(withAC1(perfEntry({ target: 81 })), timeCtx).errors;
    assert.ok(e.includes('AC1 sets a wall-time target of 80 s: perf.target 81 is above it'), e.join('\n'));
    assert.equal(checkPlan(withAC1(perfEntry({ target: 80, claim: 'faster' })), timeCtx).ok, true);
  });

  test('should hold the perf target to the smallest time when the item has two targets', () => {
    const two = { ...timeCtx, items: [{ id: 'AC1', text: 'under 2 min and <= 80 s' }, { id: 'AC2', text: 't' }] };
    assert.match(checkPlan(withAC1(perfEntry({ target: 100 })), two).errors.join('\n'), /AC1 sets a wall-time target of 80 s: perf\.target 100 is above it/);
  });
});

describe('PerfKind', () => {
  test('should accept a flag entry when the flag name ends in _MIN', () => {
    const plan = { items: [{ id: 'AC1', env: 'cloud', run: 'node a.mjs', expect: 'a done', flag: { name: 'VERIFY_PERF_RUNS_MIN', default: '5', flipped: '7' } }, good.items[1]] };
    assert.equal(errs(plan).includes('flag name must look like'), false, errs(plan));
  });
});

describe('image entries (ADR 0027)', () => {
  const WANT = 'the export page with one row per order';
  const withImage = (e2, c = ctx) => checkPlan({ items: [good.items[0], { id: 'AC2', env: 'ci', ...e2 }] }, c);

  // Want / happy
  test('should accept a run entry with image and want when the image check is on by default', () => {
    const r = withImage({ run: 'node shot.mjs', image: 'out/s.png', want: WANT });
    assert.equal(r.ok, true, r.errors.join());
    assert.equal(r.entries[1].want, WANT);
  });

  // Want / fail
  test('should refuse an image entry with no want and name the fix when the image check is on', () => {
    const r = withImage({ run: 'node shot.mjs', image: 'out/s.png' });
    assert.equal(r.ok, false);
    assert.ok(r.errors.includes('AC2: image needs want: what the image must show (one line), written before the run'), r.errors.join());
  });

  // Want / edge
  test('should accept an image entry with no want when imageSeen is false', () => {
    assert.equal(withImage({ run: 'node shot.mjs', image: 'out/s.png' }, { ...ctx, imageSeen: false }).ok, true);
  });

  // Kinds / fail
  test('should refuse an image on remote, ci and accepted entries when the image check is on', () => {
    const c = { ...ctx, answers: { ...ctx.answers } };
    assert.match(withImage({ ci: 'test', image: 's.png', want: WANT }, c).errors.join(), /AC2: image is only for run entries \(this one is ci\)/);
    assert.match(withImage({ accepted: 'A1', image: 's.png', want: WANT }, c).errors.join(), /AC2: image is only for run entries \(this one is accepted\)/);
    assert.match(withImage({ run: 'node s.mjs', remote: true, approved: 'A4', image: 's.png', want: WANT }, { ...c, booked: ['cloud', 'ci', 'box'] }).errors.join(), /AC2: image is only for run entries \(this one is remote\)/);
  });

  // Kinds / happy
  test('should accept an image on a perf run entry when it has want', () => {
    const r = withImage({ run: 'node bench.mjs', image: 'p.png', want: WANT, perf: { target: 5, limiter: 'the disk read of the input file', matters: 'the user waits for the export to end' } });
    assert.equal(r.errors.some(e => /image/.test(e)), false, r.errors.join());
  });

  // Kinds / edge
  test('should keep an image on a ci entry when imageSeen is false', () => {
    assert.equal(withImage({ ci: 'test', image: 's.png' }, { ...ctx, imageSeen: false }).ok, true);
  });
});

describe('checkPlan defaults', () => {
  test('should write the expect line with test names only when checkPlan is called without the tags option', () => {
    const line = checkPlan(good, ctx).entries[0].expectLine;
    assert.match(line, /a passing test named with AC1$/);
    assert.doesNotMatch(line, /tagged/);
    assert.match(checkPlan(good, { ...ctx, tags: true }).entries[0].expectLine, /a passing test named or tagged with AC1$/);
  });
});

describe('accepted entry says whether its target was missed (ADR 0029)', () => {
  const acc = extra => ({ items: [good.items[0], { id: 'AC2', env: 'ci', accepted: 'A1', ...extra }] });
  const fix = 'AC2: an accepted entry needs missed: true (the target was missed) or missed: false (no command to run)';

  // Required / happy
  test('should accept an accepted entry and keep missed on it when missed is true or false', () => {
    for (const missed of [true, false]) {
      const r = checkPlan(acc({ missed }), ctx);
      assert.equal(r.ok, true, r.errors.join());
      assert.equal(r.entries[1].missed, missed);
    }
  });
  // Required / fail
  test('should refuse an accepted entry and name the fix when it has no missed key', () => {
    const r = checkPlan(acc({}), ctx);
    assert.equal(r.ok, false);
    assert.deepEqual(r.errors, [fix]);
  });
  // Required / edge
  test('should refuse an accepted entry when missed is not the boolean true or false', () => {
    for (const missed of ['true', 'false', 1, 0, null, 'yes', {}]) assert.deepEqual(checkPlan(acc({ missed }), ctx).errors, [fix], String(missed));
  });
  // Required / edge
  test('should ask for no missed key when the entry is not accepted', () => {
    assert.equal(checkPlan(good, ctx).errors.some(e => e.includes('missed')), false);
  });
});
