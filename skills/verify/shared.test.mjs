// Unit and fuzz: which plan entries may share one run, and how the entries of a run are grouped (ADR 0043).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { KIND } from './plan.mjs';
import { canShare, runGroups } from './shared.mjs';

const CMD = 'sh tool.sh';
const plain = (id, run = CMD, more = {}) => ({ id, env: 'cloud', kind: KIND.run, run, expect: 'tool ran', ...more });
const FLAG = { name: 'DEMO_X_ENABLED', default: 'true' };
const PERF = { target: 10, limiter: 'the sleep in tool.sh', matters: 'every caller waits' };
const FROM = '/nodes: (\\d+)/';
const idsOf = groups => groups.map(g => g.map(e => e.id));

describe('entries that may share a run', () => {
  // SharedAlone / happy
  it('should allow sharing when a local run has only expect, exit or number bounds', () => {
    for (const more of [{}, { exit: 3 }, { expect: undefined }, { number: { from: FROM, min: 1 } }, { flag: undefined, image: undefined, perf: undefined, number: undefined }])
      assert.equal(canShare(plain('AC1', CMD, more)), true, JSON.stringify(more));
  });

  // SharedAlone / fail
  it('should refuse sharing when an entry has a flag, an image, a perf target or a number baseline', () => {
    for (const more of [{ flag: FLAG }, { image: 'out/kpi.png' }, { perf: PERF }, { number: { from: FROM, baseline: { run: CMD }, dropMaxPercent: 5 } }, { number: { from: FROM, baseline: 100, dropMaxPercent: 5 } }])
      assert.equal(canShare(plain('AC1', CMD, more)), false, JSON.stringify(more));
  });

  // SharedAlone / edge
  it('should refuse sharing when the entry is not a local run or its number baseline is 0', () => {
    assert.equal(canShare(plain('AC1', CMD, { number: { from: FROM, baseline: 0, riseMaxPercent: 5 } })), false);
    for (const kind of [KIND.remote, KIND.ci, KIND.accept]) assert.equal(canShare(plain('AC1', CMD, { kind })), false, kind);
  });
});

describe('groups of one run', () => {
  // SharedRun / happy
  it('should put all entries in one group when 16 entries have the same command', () => {
    const entries = Array.from({ length: 16 }, (_, i) => plain(`AC${i + 1}`));
    const groups = runGroups(entries, true);
    assert.equal(groups.length, 1);
    assert.equal(groups[0].length, entries.length);
    groups[0].forEach((e, i) => assert.equal(e, entries[i], 'the same entry object, in plan order'));
  });

  // SharedRun / fail
  it('should keep entries apart when their commands differ by one space or one letter case', () => {
    const entries = [plain('AC1', 'sh tool.sh'), plain('AC2', 'sh  tool.sh'), plain('AC3', 'sh tool.sh '), plain('AC4', 'sh Tool.sh')];
    assert.deepEqual(idsOf(runGroups(entries, true)), [['AC1'], ['AC2'], ['AC3'], ['AC4']]);
  });

  // SharedRun / edge
  it('should order groups by their first entry when the same commands are mixed in the plan', () => {
    const entries = [plain('AC1', 'a'), plain('AC2', 'b'), plain('AC3', 'c'), plain('AC4', 'b'), plain('AC5', 'a')];
    assert.deepEqual(idsOf(runGroups(entries, true)), [['AC1', 'AC5'], ['AC2', 'AC4'], ['AC3']]);
    assert.deepEqual(runGroups([], true), []);
  });

  // SharedAlone / edge
  it('should group only the plain entries when entries that may not share have the same command', () => {
    const entries = [plain('AC1', CMD, { flag: FLAG }), plain('AC2'), plain('AC3', CMD, { perf: PERF }), plain('AC4'), plain('AC5', CMD, { image: 'out/a.png' }), plain('AC6', CMD, { kind: KIND.remote }), plain('AC7', CMD, { flag: FLAG })];
    assert.deepEqual(idsOf(runGroups(entries, true)), [['AC1'], ['AC2', 'AC4'], ['AC3'], ['AC5'], ['AC6'], ['AC7']]);
  });

  // SharedAlone / edge
  it('should keep each entry alone when ci and accepted entries have no command', () => {
    const entries = [{ id: 'AC1', kind: KIND.ci, ci: 'unit' }, { id: 'AC2', kind: KIND.ci, ci: 'unit' }, { id: 'AC3', kind: KIND.accept, accepted: 'A1' }, { id: 'AC4', kind: KIND.accept, accepted: 'A1' }];
    assert.deepEqual(idsOf(runGroups(entries, true)), [['AC1'], ['AC2'], ['AC3'], ['AC4']]);
  });

  // SharedFlag / happy
  it('should give each entry its own group when sharing is off', () => {
    assert.deepEqual(idsOf(runGroups([plain('AC1'), plain('AC2'), plain('AC3')], false)), [['AC1'], ['AC2'], ['AC3']]);
  });
});

describe('groups of random plans', () => {
  const RUNS = 500;
  /** A seeded xorshift, so a failure repeats. */
  const random = start => { let s = start; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 2 ** 32; }; };
  const RUN_TEXTS = ['a', 'a ', ' a', 'A', 'a b', 'a  b', 'é', 'e\u0301', '__proto__', 'constructor', 'a\nb'];
  const EXTRAS = [{}, {}, {}, { exit: 2 }, { flag: FLAG }, { image: 'out/a.png' }, { perf: PERF }, { number: { from: FROM, min: 1 } }, { number: { from: FROM, baseline: 0 } }, { number: { from: FROM, baseline: { run: 'a' } } }];
  const plans = seed => {
    const rand = random(seed), pick = a => a[Math.floor(rand() * a.length)];
    return Array.from({ length: RUNS }, () => Array.from({ length: Math.floor(rand() * 14) }, (_, i) => plain(`AC${i}`, pick(RUN_TEXTS), { kind: rand() < 0.75 ? KIND.run : pick(Object.values(KIND)), ...pick(EXTRAS) })));
  };

  // SharedRun / edge
  it('should keep every entry exactly once and in plan order when plans are random', () => {
    for (const entries of plans(0x2545f491)) {
      const before = JSON.stringify(entries);
      const at = runGroups(entries, true).map(g => g.map(e => entries.indexOf(e)));
      assert.deepEqual(at.flat().sort((a, b) => a - b), entries.map((_, i) => i), before);
      for (const g of at) assert.deepEqual(g, [...g].sort((a, b) => a - b), `order in a group: ${before}`);
      const firsts = at.map(g => g[0]);
      assert.deepEqual(firsts, [...firsts].sort((a, b) => a - b), `order of groups: ${before}`);
      assert.equal(JSON.stringify(entries), before, 'the entries are not changed');
    }
  });

  // SharedAlone / fail
  it('should share only identical commands that may share when plans are random', () => {
    let shared = 0;
    for (const entries of plans(0x1b873593)) {
      const groups = runGroups(entries, true);
      for (const g of groups.filter(x => x.length > 1)) {
        shared++;
        assert.ok(g.every(e => canShare(e) && e.run === g[0].run), JSON.stringify(g));
      }
      const open = groups.filter(g => canShare(g[0])).map(g => g[0].run);
      assert.equal(new Set(open).size, open.length, `one group per command: ${JSON.stringify(entries)}`);
    }
    assert.ok(shared > 0, 'the random plans held shared commands');
  });

  // SharedFlag / edge
  it('should never make a group of two when sharing is off and plans are random', () => {
    for (const entries of plans(0x0badcafe)) {
      const groups = runGroups(entries, false);
      assert.equal(groups.length, entries.length);
      groups.forEach((g, i) => { assert.equal(g.length, 1); assert.equal(g[0], entries[i]); });
    }
  });
});
