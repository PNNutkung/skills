// Tests for the pure perf statistics and checks (ADR 0014): median and range, the exact one-sided Mann-Whitney U, the verdict,
// the section lines, the plan entry check and the wall-time pattern.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  checkPerfEntry, median, perfLines, runsNeeded, smallestP, spread, targetMet, timeTargets, uTest, verdict,
} from './perf.mjs';
import { RUNS_MAX } from './flags.mjs';

const P_MAX = 0.05;
const RUNS_MIN = 5;
const OPTS = { runsMin: RUNS_MIN, pMax: P_MAX };
const SEPARATED_5_5_P = 1 / 252;
const DODCHECK = fileURLToPath(new URL('../definition-of-done/dodcheck.mjs', import.meta.url));

// the concept-board numbers from ADR 0014
const BEFORE = [95.1, 96.0, 96.8, 98.2, 99.0];
const AFTER = [74.2, 74.9, 75.4, 76.6, 77.9];
const NOISE_A = [10.0, 10.4, 10.1, 10.6, 10.2];
const NOISE_B = [10.3, 10.0, 10.5, 10.2, 10.4];

const goodPerf = (perf = {}) => ({
  id: 'PerfSuite', env: 'cloud', run: 'node rules/checks/run-tests.mjs',
  perf: { claim: 'faster', limiter: 'the slowest test file on 4 cores', matters: 'CI and every local run wait for the suite', ...perf },
});
const errsOf = (perf, opts = OPTS) => checkPerfEntry(goodPerf(perf), opts).join('\n');

describe('MannWhitney', () => {
  test('should give the smallest p for the split when the two sides do not overlap', () => {
    assert.equal(uTest(BEFORE, AFTER, 'faster').p, SEPARATED_5_5_P);
    assert.equal(uTest(BEFORE, AFTER, 'faster').u, 0);
  });

  test('should give a p above the limit when the sides overlap like noise', () => {
    const { p } = uTest(NOISE_A, NOISE_B, 'faster');
    assert.ok(p >= P_MAX && p <= 1, String(p));
  });

  test('should count every tied split by midranks when values tie', () => {
    // midranks 1.5, 1.5, 3: the after side's 1.5 is matched or beaten by 2 of the 3 one-element splits
    assert.equal(uTest([1, 2], [1], 'faster').p, 2 / 3);
    assert.equal(uTest([2, 3], [1], 'faster').p, 1 / 3);
    assert.equal(uTest([4, 4, 4], [4, 4], 'faster').p, 1);
    assert.equal(uTest([4, 4, 4], [4, 4], 'slower').p, 1);
  });

  test('should compute the exact p fast when each side has 30 runs with ties', () => {
    const before = Array.from({ length: 30 }, (_, i) => 10 + (i % 7) / 10);
    const after = Array.from({ length: 30 }, (_, i) => 9.8 + (i % 5) / 10);
    const start = performance.now();
    const { p } = uTest(before, after, 'faster');
    assert.ok(performance.now() - start < 1000, 'over 1 s');
    assert.ok(p > 0 && p <= 1, String(p));
  });

  test('should return p = 1 when a side has no runs', () => {
    assert.equal(uTest([], [1, 2], 'faster').p, 1);
    assert.equal(uTest([1, 2], [], 'slower').p, 1);
  });

  test('should give p = 1 and u = 0 when one or both sides have no runs', () => {
    for (const [b, a] of [[[], []], [[], [3, 3, 1]], [[2, 2], []]]) {
      for (const dir of ['faster', 'slower']) assert.deepEqual(uTest(b, a, dir), { p: 1, u: 0 }, `${b} | ${a} ${dir}`);
    }
  });

  test('should find no measurable difference when p equals the limit', () => {
    const v = verdict({ before: [4, 5, 6], after: [1, 2, 3], claim: 'faster', pMax: 0.05 });
    assert.equal(v.p, 0.05);
    assert.deepEqual({ measurable: v.measurable, direction: v.direction, pass: v.pass }, { measurable: false, direction: null, pass: false });
  });

  test('should give 1 / C(n1 + n2, n1) as the smallest p when asked for the run counts', () => {
    assert.equal(smallestP(5, 5), SEPARATED_5_5_P);
    assert.equal(smallestP(3, 3), 1 / 20);
    assert.equal(smallestP(1, 1), 1 / 2);
  });
});

describe('OneSided', () => {
  test('should find the after side faster and not slower when it is lower', () => {
    assert.equal(uTest(BEFORE, AFTER, 'faster').p, SEPARATED_5_5_P);
    assert.equal(uTest(BEFORE, AFTER, 'slower').p, 1);
  });

  test('should find the after side slower and not faster when it is higher', () => {
    assert.equal(uTest(AFTER, BEFORE, 'slower').p, SEPARATED_5_5_P);
    assert.equal(uTest(AFTER, BEFORE, 'faster').p, 1);
  });

  test('should make the two one-sided p values add to at least 1 when the samples are the same', () => {
    const f = uTest(NOISE_A, NOISE_B, 'faster').p, s = uTest(NOISE_A, NOISE_B, 'slower').p;
    assert.ok(f + s >= 1 - 1e-12, `${f} + ${s}`);
  });

  test('should pass notSlower when the slower p equals the limit', () => {
    const v = verdict({ before: [1, 2, 3], after: [4, 5, 6], claim: 'notSlower', pMax: 0.05 });
    assert.equal(v.p, 0.05);
    assert.equal(v.pass, true);
  });
});

describe('Claim', () => {
  test('should pass a faster claim when the after side is measurably lower', () => {
    const v = verdict({ before: BEFORE, after: AFTER, claim: 'faster', pMax: P_MAX });
    assert.deepEqual({ measurable: v.measurable, direction: v.direction, pass: v.pass }, { measurable: true, direction: 'faster', pass: true });
    assert.equal(v.p, SEPARATED_5_5_P);
  });

  test('should fail a faster claim and report no measurable difference when the gap is noise', () => {
    const v = verdict({ before: NOISE_A, after: NOISE_B, claim: 'faster', pMax: P_MAX });
    assert.deepEqual({ measurable: v.measurable, direction: v.direction, pass: v.pass }, { measurable: false, direction: null, pass: false });
    assert.equal(v.p, uTest(NOISE_A, NOISE_B, 'faster').p);
  });

  test('should pass notSlower on noise and fail it when the after side is measurably higher', () => {
    const noise = verdict({ before: NOISE_A, after: NOISE_B, claim: 'notSlower', pMax: P_MAX });
    assert.equal(noise.pass, true);
    assert.equal(noise.p, uTest(NOISE_A, NOISE_B, 'slower').p);
    const slow = verdict({ before: AFTER, after: BEFORE, claim: 'notSlower', pMax: P_MAX });
    assert.deepEqual({ measurable: slow.measurable, direction: slow.direction, pass: slow.pass }, { measurable: true, direction: 'slower', pass: false });
  });

  test('should report slower and fail a faster claim when the after side is measurably higher', () => {
    const v = verdict({ before: AFTER, after: BEFORE, claim: 'faster', pMax: P_MAX });
    assert.deepEqual({ direction: v.direction, pass: v.pass }, { direction: 'slower', pass: false });
  });

  test('should pass notSlower when the after side is measurably faster', () => {
    assert.equal(verdict({ before: BEFORE, after: AFTER, claim: 'notSlower', pMax: P_MAX }).pass, true);
  });

  test('should write faster by, slower by or no measurable difference when the verdict says so', () => {
    const line = v => perfLines({ claim: 'faster', before: BEFORE, after: AFTER, v, warmup: 1, errors: 0, limiter: 'l x', matters: 'm x' })[0];
    assert.equal(line(verdict({ before: BEFORE, after: AFTER, claim: 'faster', pMax: P_MAX })),
      'perf: faster by 21.4 s (22.1 %), p = 0.004 (Mann-Whitney U, one-sided, 5 + 5 runs)');
    const slow = verdict({ before: [3.8, 3.9, 4.0, 4.1, 4.2], after: [4.4, 4.5, 4.6, 4.7, 4.8], claim: 'notSlower', pMax: P_MAX });
    assert.match(line(slow), /^perf: slower by 0\.60 s \(15\.0 %\), p = 0\.004 \(Mann-Whitney U, one-sided, 5 \+ 5 runs\)$/);
    const none = verdict({ before: NOISE_A, after: NOISE_B, claim: 'faster', pMax: P_MAX });
    assert.match(line(none), /^perf: no measurable difference, p = 0\.\d{3} \(Mann-Whitney U, one-sided, 5 \+ 5 runs\)$/);
  });

  test('should write not judged in place of the perf line when a comparison has no verdict', () => {
    assert.deepEqual(perfLines({ claim: 'faster', before: [], after: [1.5], errors: { before: 5, after: 4 }, limiter: 'l x', matters: 'm x' }), [
      'perf: not judged: a side has no successful counted run',
      'before: runs 0, errors 5, warm-up: 1',
      'after: median 1.5 s, min 1.5 s, max 1.5 s, runs 1, errors 4, warm-up: 1',
      'limiter: l x',
      'matters: m x',
    ]);
  });
});

describe('TargetMedian', () => {
  test('should meet the target when the median is at or below it', () => {
    assert.equal(targetMet(AFTER, 80), true);
    assert.equal(targetMet([1, 2, 3], 2), true);
  });

  test('should miss the target when the median is above it even if some runs are below', () => {
    assert.equal(targetMet([79, 81, 85], 80), false);
  });

  test('should take the mean of the two middle values when the run count is even', () => {
    assert.equal(median([4, 1, 3, 2]), 2.5);
    assert.equal(median([7]), 7);
    assert.deepEqual(spread([3, 1, 2]), { min: 1, max: 3 });
    assert.equal(targetMet([1, 4], 2.5), true);
    assert.equal(targetMet([1, 4.2], 2.5), false);
  });

  test('should show median, min, max, runs, errors and warm-up per side when the lines are written', () => {
    const v = verdict({ before: BEFORE, after: AFTER, claim: 'faster', pMax: P_MAX });
    const lines = perfLines({ claim: 'faster', target: 80, before: BEFORE, after: AFTER, v, warmup: 1, errors: { before: 0, after: 1 }, limiter: 'l x', matters: 'm x' });
    assert.deepEqual(lines.slice(1, 4), [
      'target: median 75.4 s <= 80 s',
      'before: median 96.8 s, min 95.1 s, max 99.0 s, runs 5, errors 0, warm-up: 1',
      'after: median 75.4 s, min 74.2 s, max 77.9 s, runs 5, errors 1, warm-up: 1',
    ]);
  });

  test('should write runs: and no perf or before line when the entry has only a target', () => {
    const lines = perfLines({ target: 0.5, after: [0.61, 0.62, 0.7], warmup: 1, errors: 0, limiter: 'l x', matters: 'm x' });
    assert.deepEqual(lines, [
      'target: median 0.62 s > 0.5 s',
      'runs: median 0.62 s, min 0.61 s, max 0.70 s, runs 3, errors 0, warm-up: 1',
      'limiter: l x',
      'matters: m x',
    ]);
  });

  test('should write two decimals below 1 s and one decimal from 1 s up when the times cross a second', () => {
    const lines = perfLines({ target: 2, after: [0.99, 1, 1.5], limiter: 'l x', matters: 'm x' });
    assert.deepEqual(lines.slice(0, 2), ['target: median 1.0 s <= 2 s', 'runs: median 1.0 s, min 0.99 s, max 1.5 s, runs 3, errors 0, warm-up: 1']);
  });

  test('should show errors 0 and warm-up: 1 per side when the counts are not given', () => {
    const v = verdict({ before: BEFORE, after: AFTER, claim: 'faster', pMax: P_MAX });
    const lines = perfLines({ claim: 'faster', before: BEFORE, after: AFTER, v, errors: {}, limiter: 'l x', matters: 'm x' });
    assert.match(lines[1], /^before: .*, runs 5, errors 0, warm-up: 1$/);
    assert.match(lines[2], /^after: .*, runs 5, errors 0, warm-up: 1$/);
  });
});

describe('GainShown', () => {
  test('should give the median gap in seconds and percent of the before median when after is faster', () => {
    const v = verdict({ before: BEFORE, after: AFTER, claim: 'faster', pMax: P_MAX });
    assert.ok(Math.abs(v.gapSec - 21.4) < 1e-9, String(v.gapSec));
    assert.ok(Math.abs(v.gapPct - 21.4 / 96.8 * 100) < 1e-9, String(v.gapPct));
  });

  test('should give a negative gap when after is slower, with no minimum gain', () => {
    const v = verdict({ before: [1.0, 1.0, 1.0, 1.0, 1.0], after: [1.01, 1.01, 1.01, 1.01, 1.01], claim: 'notSlower', pMax: P_MAX });
    assert.ok(v.gapSec < 0 && v.measurable, JSON.stringify(v));
  });

  test('should pass a faster claim with a tiny gap when it is measurable', () => {
    const v = verdict({ before: [1.003, 1.004, 1.005, 1.006, 1.007], after: [1.0, 1.0, 1.001, 1.001, 1.002], claim: 'faster', pMax: P_MAX });
    assert.equal(v.pass, true);
    const line = perfLines({ claim: 'faster', before: [1.003, 1.004, 1.005, 1.006, 1.007], after: [1.0, 1.0, 1.001, 1.001, 1.002], v, warmup: 1, errors: 0, limiter: 'l x', matters: 'm x' })[0];
    assert.match(line, /^perf: faster by 0\.00 s \(0\.4 %\), p = 0\.004/);
  });

  test('should write p < 0.001 when p is below a thousandth', () => {
    const before = Array.from({ length: 8 }, (_, i) => 20 + i), after = Array.from({ length: 8 }, (_, i) => 10 + i);
    const v = verdict({ before, after, claim: 'faster', pMax: P_MAX });
    assert.match(perfLines({ claim: 'faster', before, after, v, warmup: 1, errors: 0, limiter: 'l x', matters: 'm x' })[0], /, p < 0\.001 \(Mann-Whitney U, one-sided, 8 \+ 8 runs\)$/);
  });

  test('should write p = 0.001 when p is exactly a thousandth', () => {
    const v = { p: 0.001, direction: 'faster', gapSec: 1, gapPct: 10 };
    assert.match(perfLines({ claim: 'faster', before: [10], after: [9], v, limiter: 'l x', matters: 'm x' })[0], /, p = 0\.001 \(/);
  });
});

describe('Notes', () => {
  test('should write limiter and matters as the last lines when the entry has them', () => {
    const v = verdict({ before: BEFORE, after: AFTER, claim: 'faster', pMax: P_MAX });
    const lines = perfLines({ claim: 'faster', before: BEFORE, after: AFTER, v, warmup: 1, errors: 0, limiter: 'the slowest file', matters: 'CI waits' });
    assert.deepEqual(lines.slice(-2), ['limiter: the slowest file', 'matters: CI waits']);
  });

  test('should refuse the entry when limiter or matters is missing, empty or a bare word', () => {
    assert.deepEqual(checkPerfEntry(goodPerf(), OPTS), []);
    assert.match(errsOf({ limiter: undefined }), /PerfSuite: perf\.limiter/);
    assert.match(errsOf({ matters: '  ' }), /PerfSuite: perf\.matters/);
    assert.match(errsOf({ limiter: 'OK' }), /PerfSuite: perf\.limiter "OK" is a bare word/);
    assert.match(errsOf({ matters: 'done' }), /PerfSuite: perf\.matters "done" is a bare word/);
  });

  test('should refuse the entry when limiter is not text', () => {
    assert.match(errsOf({ limiter: 42 }), /perf\.limiter/);
  });
});

describe('PerfKind', () => {
  test('should accept a target, a claim, or both when the entry runs a command', () => {
    assert.deepEqual(checkPerfEntry(goodPerf({ claim: undefined, target: 80 }), OPTS), []);
    assert.deepEqual(checkPerfEntry(goodPerf({ target: 80, base: 'origin/main' }), OPTS), []);
    assert.deepEqual(checkPerfEntry(goodPerf({ before: 'node old.mjs' }), OPTS), []);
  });

  test('should refuse the entry when it has no target and no claim, a bad claim or a bad target', () => {
    assert.match(errsOf({ claim: undefined }), /PerfSuite: perf needs a target \(seconds\), a claim \(faster or notSlower\), or both/);
    assert.match(errsOf({ claim: 'quicker' }), /PerfSuite: perf\.claim "quicker" is not faster or notSlower/);
    for (const target of [0, -1, '80', Infinity, NaN]) assert.match(errsOf({ target }), /PerfSuite: perf\.target .* is not a number of seconds above 0/, String(target));
  });

  test('should refuse the entry when it has both before and base, perf is not an object, or the entry is not a run', () => {
    assert.match(errsOf({ before: 'node old.mjs', base: 'main' }), /PerfSuite: perf has both before and base: give one/);
    assert.match(checkPerfEntry({ ...goodPerf(), perf: 'fast' }, OPTS).join(), /PerfSuite: perf must be an object/);
    assert.match(checkPerfEntry({ ...goodPerf(), ci: 'test' }, OPTS).join(), /PerfSuite: perf needs a local run \(run:\), not ci/);
    assert.match(checkPerfEntry({ ...goodPerf(), kind: 'remote', remote: true }, OPTS).join(), /not remote/);
  });

  test('should refuse the entry when it is marked remote without a kind', () => {
    assert.match(checkPerfEntry({ ...goodPerf(), remote: true }, OPTS).join(), /PerfSuite: perf needs a local run \(run:\), not remote/);
  });
});

describe('RunsMin', () => {
  test('should accept the entry when runs is at or above the minimum', () => {
    assert.deepEqual(checkPerfEntry(goodPerf({ runs: RUNS_MIN }), OPTS), []);
    assert.deepEqual(checkPerfEntry(goodPerf({ runs: 30 }), OPTS), []);
  });

  test('should refuse the entry when runs is below the minimum or not a whole number', () => {
    assert.match(errsOf({ runs: 4 }), /PerfSuite: perf\.runs 4 is below VERIFY_PERF_RUNS_MIN=5/);
    for (const runs of [5.5, '5', -1]) assert.match(errsOf({ runs }), /PerfSuite: perf\.runs .* is not a whole number/, String(runs));
  });

  test('should call runs 0 below the minimum when the entry asks for no runs', () => {
    assert.match(errsOf({ runs: 0 }), /PerfSuite: perf\.runs 0 is below VERIFY_PERF_RUNS_MIN=5/);
  });

  test('should accept runs at the raised minimum when the team raises it', () => {
    assert.deepEqual(checkPerfEntry(goodPerf({ runs: 8 }), { runsMin: 8, pMax: P_MAX }), []);
    assert.match(checkPerfEntry(goodPerf({ runs: 7 }), { runsMin: 8, pMax: P_MAX }).join(), /below VERIFY_PERF_RUNS_MIN=8/);
  });
});

describe('Reachable', () => {
  test('should return the smallest run count when a p limit is given', () => {
    assert.equal(runsNeeded(0.05), 4);
    assert.equal(runsNeeded(0.5), 3);
    assert.equal(runsNeeded(0.001), 7);
    for (const p of [0.05, 0.01, 0.001, 1e-6]) {
      const n = runsNeeded(p);
      assert.ok(smallestP(n, n) < p && (n === 3 || smallestP(n - 1, n - 1) >= p), `${p} -> ${n}`);
    }
  });

  test('should need no finite run count when the p limit is 0 or not a number', () => {
    for (const p of [0, -1, NaN]) assert.equal(runsNeeded(p), Infinity, String(p));
  });

  test('should refuse a comparison and name both ways to raise runs when its runs can never give p below the limit', () => {
    const e = checkPerfEntry(goodPerf({ runs: 5 }), { runsMin: 5, pMax: 0.001 }).join('\n');
    assert.match(e, /PerfSuite: 5 \+ 5 runs can never give p below 0\.001 \(smallest p 0\.00397\): use 7 runs or more \(perf\.runs, or VERIFY_PERF_RUNS_MIN\)/);
  });

  test('should refuse a comparison but allow a target-only entry when VERIFY_PERF_RUNS_MIN and VERIFY_PERF_P_MAX can never pass', () => {
    assert.match(checkPerfEntry(goodPerf(), { runsMin: 3, pMax: 0.05 }).join(), /3 \+ 3 runs can never give p below 0\.05 .*use 4 runs or more/);
    assert.deepEqual(checkPerfEntry(goodPerf({ claim: undefined, target: 1 }), { runsMin: 3, pMax: 0.05 }), []);
    assert.deepEqual(checkPerfEntry(goodPerf({ runs: 4 }), { runsMin: 3, pMax: 0.05 }), []);
  });
});

describe('TimeItems', () => {
  test('should read seconds and minutes when the text sets a wall-time target', () => {
    assert.deepEqual(timeTargets('the suite runs in <= 80 s'), [80]);
    assert.deepEqual(timeTargets('under 2 min, within 30 seconds'), [120, 30]);
    assert.deepEqual(timeTargets('ไม่เกิน 60 วิ'), [60]);
  });

  test('should find no target when the text has a time but no bound', () => {
    assert.deepEqual(timeTargets('takes 80 s today'), []);
    assert.deepEqual(timeTargets('under 5 sessions'), []);
    assert.deepEqual(timeTargets(undefined), []);
  });

  test('should give the same targets as the definition-of-done pattern when both are run on the same text', { skip: !existsSync(DODCHECK) }, async () => {
    const dod = await import(DODCHECK);
    const samples = ['<= 80 s', '≤1.5 min', 'under 3 seconds', 'within 10 secs', 'at most 4 mins', 'ภายใน 2 นาที', '< 5 s and < 6 sx', 'no time here', 'under 5 sessions', ''];
    for (const s of samples) assert.deepEqual(timeTargets(s), dod.timeTargets(s), s);
  });
});

describe('OneSided', () => {
  test('should fail a faster claim when the after side is slower and VERIFY_PERF_P_MAX is 0.5 or more', () => {
    const v = verdict({ before: [1, 2, 3, 4, 5], after: [1.5, 2.5, 3.5, 4.5, 5.5], claim: 'faster', pMax: 0.9 });
    assert.equal(v.pass, false, JSON.stringify(v));
    assert.equal(v.direction, 'slower');
  });

  test('should fail a notSlower claim when the after side is slower and VERIFY_PERF_P_MAX is 0.5 or more', () => {
    const v = verdict({ before: [1, 2, 3, 4, 5], after: [1.5, 2.5, 3.5, 4.5, 5.5], claim: 'notSlower', pMax: 0.9 });
    assert.equal(v.pass, false, JSON.stringify(v));
  });

  test('should pass a notSlower claim when the after side is faster and VERIFY_PERF_P_MAX is 0.5 or more', () => {
    const v = verdict({ before: [1.5, 2.5, 3.5, 4.5, 5.5], after: [1, 2, 3, 4, 5], claim: 'notSlower', pMax: 0.9 });
    assert.equal(v.pass, true, JSON.stringify(v));
    assert.equal(v.direction, 'faster');
  });
});

describe('PerfKind', () => {
  test('should refuse the entry when it has both flag and perf', () => {
    assert.match(checkPerfEntry({ ...goodPerf(), flag: 'VERIFY_PERF_CHECK_ENABLED' }, OPTS).join(), /PerfSuite: perf and flag cannot share an entry: give the flag runs their own entry/);
  });
});

describe('RunsMin', () => {
  test('should refuse the entry quickly when runs is above the cap', () => {
    const t0 = Date.now();
    assert.match(errsOf({ runs: RUNS_MAX + 1 }), new RegExp(`PerfSuite: perf\\.runs ${RUNS_MAX + 1} is above ${RUNS_MAX}`));
    assert.match(errsOf({ runs: 1e20 }), /PerfSuite: perf\.runs 100000000000000000000 is above/);
    assert.ok(Date.now() - t0 < 1000);
    assert.deepEqual(checkPerfEntry(goodPerf({ runs: RUNS_MAX }), OPTS), []);
  });

  test('should return quickly when smallestP gets a huge run count', () => {
    assert.equal(smallestP(1e20, 1e20), 0);
  });
});

describe('GainShown', () => {
  test('should give no percent and keep the line readable when the before median is 0', () => {
    const v = verdict({ before: [0, 0, 0, 0, 0], after: [1, 1, 1, 1, 1], claim: 'notSlower', pMax: P_MAX });
    assert.equal(v.gapPct, null);
    const lines = perfLines({ claim: 'notSlower', before: [0, 0, 0, 0, 0], after: [1, 1, 1, 1, 1], v, limiter: 'l x', matters: 'm x' });
    assert.ok(lines.includes('perf: slower by 1.0 s, p = 0.004 (Mann-Whitney U, one-sided, 5 + 5 runs)'), lines.join('\n'));
  });
});

describe('PerfKind', () => {
  test('should refuse before or base when the entry has a target and no claim', () => {
    assert.match(errsOf({ claim: undefined, target: 80, before: 'node old.mjs' }), /PerfSuite: perf\.before needs a claim: only a comparison runs a before side/);
    assert.match(errsOf({ claim: undefined, target: 80, base: 'main' }), /PerfSuite: perf\.base needs a claim: only a comparison runs a before side/);
  });
});
