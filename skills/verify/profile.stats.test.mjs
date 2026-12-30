// The pure part of the profile (ADR 0052): when a time counts as slower, and which functions take the most CPU time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { uTest } from './perf.mjs';
import { hotFunctions, slower } from './profile.mjs';

const P_MAX = 0.05;
const five = v => [v, v, v, v, v];

// Slower / happy
test('should say slow with the exact one-sided p when the new times are far above the old ones', () => {
  const before = [100, 101, 102, 103, 104];
  const after = [200, 201, 202, 203, 204];
  assert.deepEqual(slower(before, after, P_MAX), { slow: true, p: uTest(before, after, 'slower').p, direction: 'slower' });
});

// Slower / fail
test('should say faster and not slow when the new times are far below the old ones', () => {
  const r = slower([200, 201, 202, 203, 204], [100, 101, 102, 103, 104], P_MAX);
  assert.equal(r.slow, false);
  assert.equal(r.direction, 'faster');
});

// Slower / edge
test('should give no direction when the two sides are noise', () => {
  const r = slower([100, 300, 120, 280, 200], [110, 290, 130, 270, 210], P_MAX);
  assert.equal(r.slow, false);
  assert.equal(r.direction, null);
});

// Slower / edge
test('should need more than 20 percent and more than 50 ms when the difference is proved', () => {
  const cases = [
    [1000, 1200, false], // exactly 20 %
    [1000, 1201, true],
    [100, 150, false], // exactly 50 ms
    [100, 151, true],
    [1000, 1100, false], // above 50 ms only
    [10, 40, false], // above 20 % only
  ];
  for (const [before, after, slow] of cases) {
    const r = slower(five(before), five(after), P_MAX);
    assert.equal(r.slow, slow, `${before} -> ${after}`);
    assert.equal(r.direction, 'slower', `${before} -> ${after}`);
  }
});

// Slower / edge
test('should not say slow when p is not below the limit', () => {
  const before = five(100);
  const after = five(300);
  const { p } = uTest(before, after, 'slower');
  const r = slower(before, after, p);
  assert.equal(r.slow, false);
  assert.equal(r.direction, null);
});

const node = (id, functionName, url = 'file:///x/a.mjs') => ({ id, callFrame: { functionName, url } });
/** A .cpuprofile where the node id i has counts[i] samples of 1 ms each. */
const profile = (nodes, counts) => {
  const samples = Object.entries(counts).flatMap(([id, n]) => Array(n).fill(Number(id)));
  return { nodes, samples, timeDeltas: samples.map(() => 1000) };
};

// Function / happy
test('should list the 3 functions with the most self time in ms when a profile has more', () => {
  const p = profile([node(1, 'read'), node(2, 'parse'), node(3, 'write'), node(4, 'log')], { 1: 8, 2: 12, 3: 5, 4: 1 });
  assert.deepEqual(hotFunctions([p]), [{ name: 'parse', ms: 12 }, { name: 'read', ms: 8 }, { name: 'write', ms: 5 }]);
  assert.deepEqual(hotFunctions([p], 1), [{ name: 'parse', ms: 12 }]);
});

// Function / edge
test('should add up one function of one file over nodes and profiles when it shows more than once', () => {
  const a = profile([node(1, 'parse'), node(2, 'parse'), node(3, 'parse', 'file:///x/b.mjs')], { 1: 2, 2: 3, 3: 4 });
  const b = profile([node(1, 'parse')], { 1: 6 });
  assert.deepEqual(hotFunctions([a, b]), [{ name: 'parse', ms: 11 }, { name: 'parse', ms: 4 }]);
});

// Function / edge
test('should leave out the runtime entries and name an empty function anonymous when they are sampled', () => {
  const nodes = [node(1, '(root)', ''), node(2, '(idle)', ''), node(3, '(program)', ''), node(4, '(garbage collector)', ''), node(5, '')];
  const p = profile(nodes, { 1: 9, 2: 9, 3: 9, 4: 9, 5: 2 });
  assert.deepEqual(hotFunctions([p]), [{ name: '(anonymous)', ms: 2 }]);
});

// Function / fail
test('should give an empty list when there is no profile', () => {
  assert.deepEqual(hotFunctions([]), []);
});
