// Unit: the numeric expect wired into judge, the plan check, the expect line and the perf phase (ADR 0032), with injected runs.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { describeExpect, judge } from './expect.mjs';
import { runPerf } from './perfrun.mjs';
import { checkPlan } from './plan.mjs';

const WHY = 'the merge keeps every source node; the source has about 6,348';
const NODES = { from: '/nodes: ([\\d,]+)/', min: 6000, max: 7000, why: WHY };
const ok = output => ({ code: 0, output, timedOut: false });
const entry = (number, more = {}) => ({ id: 'N1', env: 'cloud', run: 'node merge.mjs', expect: 'merged', number, ...more });
const items = ids => ids.map(id => ({ id, text: `${id} holds` }));
const plan = (...entries) => checkPlan({ items: entries }, { items: items(entries.map(e => e.id)), booked: ['cloud'], answers: { A1: 'yes' } });

describe('judge with a number', () => {
  // Field / happy
  it('should pass only when exit, expect and number all hold', () => {
    const r = judge(entry(NODES), ok('merged\nnodes: 6,348\n'));
    assert.deepEqual(r, { pass: true, why: [], numberLine: 'number: 6,348', numberValue: 6348 });
  });

  // Field / fail
  it('should fail when the number is out of range even though exit and expect hold, and when expect fails with a good number', () => {
    const r = judge(entry(NODES), ok('merged\nnodes: 587\n'));
    assert.equal(r.pass, false);
    assert.deepEqual(r.why, ['number 587 is outside [6,000, 7,000]']);
    const e = judge(entry(NODES), ok('nodes: 6,348\n'));
    assert.deepEqual(e.why, ['output does not contain "merged"']);
    assert.equal(e.numberLine, 'number: 6,348');
  });

  // Field / edge
  it('should list the exit and the number why together when both fail, and pass the baseline through', () => {
    const r = judge(entry(NODES), { code: 1, output: 'merged\nnodes: 1\n', timedOut: false });
    assert.deepEqual(r.why, ['exit 1, expected 0', 'number 1 is outside [6,000, 7,000]']);
    const drop = { from: NODES.from, dropMaxPercent: 5, baseline: { run: 'node src.mjs' }, why: WHY };
    assert.deepEqual(judge(entry(drop), ok('merged nodes: 587'), { baseline: { value: 6348 } }).why, ['number 587 is 90.75% below baseline 6,348 (drop limit 5%)']);
    assert.equal(judge(entry(drop), ok('merged nodes: 6,348'), { baseline: { value: 6348 } }).pass, true);
  });

  // Compat / happy
  it('should give the same pass, why and keys as before when the entry has no number', () => {
    assert.deepEqual(judge({ id: 'A', run: 'x', expect: 'merged' }, ok('merged')), { pass: true, why: [] });
    assert.deepEqual(judge({ id: 'A', run: 'x', expect: 'merged' }, ok('nodes: 1')), { pass: false, why: ['output does not contain "merged"'] });
  });

  // Compat / fail
  it('should keep the timeout result as it was when the run timed out', () => {
    assert.deepEqual(judge(entry(NODES), { code: null, output: 'nodes: 6,348', timedOut: true, seconds: 3 }), { pass: false, why: ['timeout after 3s'] });
  });

  // Compat / edge
  it('should give the same plan entries and expect line as before when no entry has number', () => {
    const r = plan({ id: 'A', env: 'cloud', run: 'node a.mjs', expect: 'done here' });
    assert.equal(r.ok, true, r.errors.join());
    assert.equal(r.entries[0].expectLine, 'exit 0; text "done here"');
    assert.equal('number' in r.entries[0], false);
    assert.equal(describeExpect({ id: 'A', run: 'x', expect: '/a b/' }), 'exit 0; regex /a b/');
  });
});

describe('plan with a number', () => {
  // Why / happy
  it('should print the why with the bounds on the expect line when the plan is checked', () => {
    const r = plan(entry(NODES));
    assert.equal(r.ok, true, r.errors.join());
    assert.equal(r.entries[0].expectLine, `exit 0; text "merged"; number /nodes: ([\\d,]+)/ in [6,000, 7,000]; why: ${WHY}`);
  });

  // Lint / fail
  it('should refuse the plan and list the number errors when the number check is broken', () => {
    const r = plan(entry({ from: '/nodes/', why: 'x' }));
    assert.equal(r.ok, false);
    assert.deepEqual(r.errors, [
      'N1: number.from /nodes/ has no capture group: wrap the number in ( )',
      'N1: number has no bound: give min, max, or a baseline with dropMaxPercent or riseMaxPercent',
      'N1: number.why "x" is a bare word: say where the expected size comes from (one sentence)',
    ]);
  });

  // Kinds / fail
  it('should refuse number on flag, ci and accepted entries when the plan is checked', () => {
    const r = plan(
      entry(NODES, { id: 'F', flag: { name: 'X_ENABLED', default: 'true' } }),
      { id: 'C', env: 'cloud', ci: 'test (node 24)', number: NODES },
      { id: 'D', env: 'cloud', accepted: 'A1', missed: false, number: NODES },
    );
    assert.ok(r.errors.includes('F: number cannot be on a flag entry: give the number check its own entry'), r.errors.join('\n'));
    assert.ok(r.errors.includes('C: number needs a run, remote or perf entry, not ci'), r.errors.join('\n'));
    assert.ok(r.errors.includes('D: number needs a run, remote or perf entry, not accept'), r.errors.join('\n'));
  });

  // Kinds / edge
  it('should allow a change limit with no baseline only when the perf entry has a claim', () => {
    const perf = more => entry({ ...NODES, riseMaxPercent: 0 }, { perf: { limiter: 'the merge loop', matters: 'every import waits for it', ...more } });
    assert.equal(plan(perf({ claim: 'notSlower' })).ok, true);
    assert.deepEqual(plan(perf({ target: 5 })).errors, ['N1: number.riseMaxPercent needs a baseline (a number or { "run": "<command>" })']);
  });

  // Remote / fail
  it('should refuse a baseline command on a remote entry when the plan is checked', () => {
    const r = plan(entry({ ...NODES, baseline: { run: 'node src.mjs' }, dropMaxPercent: 5 }, { remote: true, approved: 'A1' }));
    assert.deepEqual(r.errors, ['N1: a remote entry takes a number baseline only: a baseline command would run on this machine, not where the output was made']);
  });
});

// ---- the perf phase: every counted run judged with number, with injected runs (rules/flaky-tests.md timing-verdict) ----
const BEFORE = 'node merge-old.mjs';
const BASE_CMD = 'node source.mjs';
const NOTES = { limiter: 'the merge loop', matters: 'every import waits for it' };
/** runPerf with a fake run: the before command prints before[i], the after command after[i] (by call), each in 10 ms or 20 ms. */
function perfWith(e, { before = [], after = [], baseline = [] } = {}) {
  const calls = [], n = { [BEFORE]: 0, [e.run]: 0, [BASE_CMD]: 0 };
  const lists = { [BEFORE]: before, [e.run]: after, [BASE_CMD]: baseline };
  const run = async cmd => {
    calls.push(cmd);
    const list = lists[cmd], i = n[cmd]++;
    const out = list[Math.min(i, list.length - 1)];
    return { code: typeof out === 'object' ? out.code : 0, output: typeof out === 'object' ? out.output : `merged\nnodes: ${out}\n`, timedOut: false, ms: cmd === BEFORE ? 20 : 10 };
  };
  return { calls, result: runPerf(e, { env: {}, timeoutSec: 10, runsMin: 5, pMax: 0.05, repo: tmpdir(), runDir: tmpdir(), run }) };
}
const perfEntry = (number, perf) => entry(number, { perf: { ...NOTES, ...perf } });
const line = (extra, name) => extra.find(l => l.startsWith(`${name}: `));

describe('perf runs with a number', () => {
  // Perf / happy
  it('should show the lowest and highest value per side when every counted run on both sides is judged with number', async () => {
    const { result } = perfWith(perfEntry(NODES, { claim: 'faster', before: BEFORE }), { before: [6348, 6300, 6348, 6400], after: [6348, 6348, 6350, 6349] });
    const r = await result;
    assert.equal(r.pass, true, r.why.join());
    assert.equal(line(r.extra, 'number'), 'number: before 6,300..6,400; after 6,348..6,350');
  });

  // Perf / fail
  it('should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number', async () => {
    const { result } = perfWith(perfEntry(NODES, { target: 60 }), { after: [6348, 6348, 587, 6348] });
    const r = await result;
    assert.equal(r.pass, false);
    assert.match(r.why[0], /^1 of 5 runs failed \(first: after: number 587 is outside \[6,000, 7,000\]\)$/);
    assert.equal(line(r.extra, 'number'), 'number: runs 587..6,348');
  });

  // Perf / edge
  it('should fail the item when the old code on the before side prints a number out of bounds', async () => {
    const { result } = perfWith(perfEntry(NODES, { claim: 'faster', before: BEFORE }), { before: [5], after: [6348] });
    const r = await result;
    assert.equal(r.pass, false);
    assert.match(r.why[0], /^5 of 10 runs failed \(first: before: number 5 is outside/);
    assert.equal(line(r.extra, 'number'), 'number: before 5..5; after 6,348..6,348');
  });

  // PerfBase / happy
  it('should use the before side as the baseline when a claim has change limits and no baseline', async () => {
    const spec = { from: NODES.from, dropMaxPercent: 2, why: WHY };
    const { result } = perfWith(perfEntry(spec, { claim: 'faster', before: BEFORE }), { before: [6348], after: [6300] });
    const r = await result;
    assert.equal(r.pass, true, r.why.join());
    assert.equal(line(r.extra, 'baseline'), 'baseline: before side 6,348');
    const drop = await perfWith(perfEntry(spec, { claim: 'faster', before: BEFORE }), { before: [6348], after: [587] }).result;
    assert.deepEqual(drop.why, ['after: number 587 is 90.75% below baseline 6,348 (drop limit 2%)']);
  });

  // PerfBase / fail
  it('should fail the item when only one counted after run in the middle drops past the limit', async () => {
    const spec = { from: NODES.from, dropMaxPercent: 2, why: WHY };
    // the first value is the warm-up, then five counted runs
    const r = await perfWith(perfEntry(spec, { claim: 'faster', before: BEFORE }), { before: [6348], after: [6348, 6348, 6348, 587, 6348, 6348] }).result;
    assert.deepEqual(r.why, ['after: number 587 is 90.75% below baseline 6,348 (drop limit 2%)']);
  });

  // PerfBase / fail
  it('should fail with before side counts differ and the values when the before side counts move', async () => {
    const spec = { from: NODES.from, dropMaxPercent: 2, why: WHY };
    const { result } = perfWith(perfEntry(spec, { claim: 'faster', before: BEFORE }), { before: [6348, 6348, 6350], after: [6348] });
    const r = await result;
    assert.equal(r.pass, false);
    assert.deepEqual(r.why, ['before side counts differ: 6,348, 6,350']);
    assert.equal(line(r.extra, 'baseline'), 'baseline: before side counts differ: 6,348, 6,350');
  });

  // PerfBase / edge
  it('should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one', async () => {
    const spec = { from: NODES.from, dropMaxPercent: 2, baseline: { run: BASE_CMD }, why: WHY };
    const { result, calls } = perfWith(perfEntry(spec, { claim: 'faster', before: BEFORE }), { before: [6348], after: [6348], baseline: [{ code: 1, output: 'down' }, 6348] });
    const r = await result;
    assert.equal(r.pass, true, r.why.join());
    assert.deepEqual(calls.slice(0, 4), [BASE_CMD, BASE_CMD, BEFORE, 'node merge.mjs']);
    assert.equal(calls.filter(c => c === BASE_CMD).length, 2);
    assert.equal(line(r.extra, 'baseline'), 'baseline: try 1 exit 1; try 2 6348');
    const none = await perfWith(perfEntry(spec, { target: 60 }), { after: [6348], baseline: [{ code: 3, output: '' }] }).result;
    assert.match(none.why[0], /^5 of 5 runs failed \(first: after: baseline: exit 3 \(3 tries\)\)$/);
  });

  // Perf / edge
  it('should show none for a side when no counted run printed a number', async () => {
    const r = await perfWith(perfEntry(NODES, { target: 60 }), { after: [{ code: 0, output: 'merged' }] }).result;
    assert.equal(r.pass, false);
    assert.equal(line(r.extra, 'number'), 'number: runs none');
  });

  // Compat / edge
  it('should add no number or baseline line when a perf entry has no number', async () => {
    const { result } = perfWith(entry(undefined, { perf: { ...NOTES, target: 60 } }), { after: [1] });
    const r = await result;
    assert.equal(r.pass, true, r.why.join());
    assert.equal(line(r.extra, 'number'), undefined);
    assert.equal(line(r.extra, 'baseline'), undefined);
  });
});
