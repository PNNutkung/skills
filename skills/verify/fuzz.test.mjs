// Fuzz: random plans, outputs and files never make the core throw, and never turn into a pass the input does not hold.
import { describe, it, test } from 'node:test';
import assert from 'node:assert/strict';
import { judge, lintExpect } from './expect.mjs';
import { markedSections, splitSections } from './marker.mjs';
import { median, uTest, verdict } from './perf.mjs';
import { checkNumber, lintNumber, parseNumber } from './number.mjs';
import { checkPlan } from './plan.mjs';
import { mergeSections, renderSection, sectionFields, withSeen, withoutSeen } from './section.mjs';
import { BARE_WORDS, SEEN_MIN, checkImageEntry, checkSeenText, readOk } from './seen.mjs';

let seed = 0x2545f491;
const rand = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 2 ** 32; };
const pick = a => a[Math.floor(rand() * a.length)];
const RUNS = 500;
const OUT_PIECES = ['✔ ', 'ok 1 - ', 'ℹ pass 1', 'ℹ pass 0', 'ℹ fail 0', 'ℹ fail 2', '# fail 0', '(AC1)', 'AC1x', 'AC1', '\n', ' ', 'PASSED', '3 passed', '1 failed', 'Tests: 2 passed', '✓ ', '--- PASS: TestAC1', 'FAIL', 'ok', '```', '## X', 'é', '\u0000'];
const text = (pieces, n = 30) => Array.from({ length: Math.floor(rand() * n) }, () => pick(pieces)).join('');
const VALUES = [undefined, null, '', 'x', 'AC1', 'AC2', 'cloud', 'ci', 'staging', 'A1', 'A9', true, false, 0, 2, 'node --test', 'npm test', 'echo ok', 'ok', '/.*/', '/(/', '/AC1/', {}, []];
const entry = () => Object.fromEntries(['id', 'env', 'run', 'expect', 'exit', 'ci', 'remote', 'approved', 'accepted', 'image', 'flag'].filter(() => rand() < 0.5).map(k => [k, k === 'flag' && rand() < 0.5 ? { name: pick(['A_ENABLED', 'bad', 'B_MAX']), default: pick(['true', 'false', 'unlimited', undefined]) } : pick(VALUES)]));

test('should never throw and never accept a plan that misses an item when plans are random (Plan)', () => {
  const ctx = { items: [{ id: 'AC1' }, { id: 'AC2' }], booked: ['cloud'], newFlags: rand() < 0.5 ? ['A_ENABLED'] : [], answers: { A1: 'yes' } };
  for (let i = 0; i < RUNS; i++) {
    const plan = rand() < 0.1 ? pick(VALUES) : { items: Array.from({ length: Math.floor(rand() * 4) }, entry) };
    const r = checkPlan(plan, ctx);
    assert.equal(r.ok, r.errors.length === 0);
    if (r.ok) {
      const ids = r.entries.map(e => e.id);
      assert.ok(ids.includes('AC1') && ids.includes('AC2'), JSON.stringify(plan));
      for (const e of r.entries) if (e.kind === 'run' || e.kind === 'remote') assert.deepEqual(lintExpect(e), []);
    }
  }
});

test('should pass a node --test run only when the output really holds the preset lines when output is random (Presets, Expect)', () => {
  const e = { id: 'AC1', run: 'node --test t.mjs' };
  for (let i = 0; i < RUNS; i++) {
    const out = text(OUT_PIECES, 60);
    const r = judge(e, { code: rand() < 0.8 ? 0 : 1, output: out, timedOut: rand() < 0.05, seconds: 1 });
    if (r.pass) {
      assert.match(out, /^\s*(?:ℹ|#) fail 0\s*$/m);
      assert.match(out, /^\s*(?:ℹ|#) pass [1-9]\d*\s*$/m);
      assert.ok(out.split('\n').some(l => /^\s*(?:✔ |ok \d+ - )/.test(l) && /(?<![A-Za-z0-9])AC1(?![A-Za-z0-9])/.test(l)), out);
    }
  }
});

test('should never pass when a text expect is not in the random output or the exit is wrong (Expect)', () => {
  for (let i = 0; i < RUNS; i++) {
    const out = text(OUT_PIECES);
    const want = text(OUT_PIECES, 4) || 'x';
    const code = pick([0, 1, 2, null]);
    const r = judge({ id: 'X', run: 'node a.mjs', expect: want, exit: 0 }, { code, output: out, timedOut: false });
    assert.equal(r.pass, code === 0 && out.includes(want));
  }
});

test('should keep every hand-written byte and leave each new section intact when files and outputs are random (Rerun)', () => {
  for (let i = 0; i < RUNS; i++) {
    const hand = `# Verify\n\n${text(['note ', 'x', '\n', '- a\n'], 10)}\n## Hand\n${text(['h', ' ', '\n'], 10)}\n`;
    const ids = ['AC1', 'AC2'].filter(() => rand() < 0.7);
    const old = mergeSections(hand, ids.map(id => renderSection({ id, env: 'cloud', run: 'r', result: 'pass', output: text(OUT_PIECES) })), 'h');
    const id = pick(['AC1', 'AC2', 'AC3']);
    const merged = mergeSections(old, [renderSection({ id, env: 'cloud', run: 'r', result: pick(['pass', 'fail']), output: text(OUT_PIECES) })], 'h');
    assert.ok(merged.startsWith(hand.slice(0, hand.indexOf('## Hand'))));
    assert.ok(splitSections(merged).some(p => p.id === 'Hand' && hand.includes(p.text.trimEnd())));
    assert.equal(markedSections(merged).get(id).intact, true);
    for (const [, v] of markedSections(merged)) assert.equal(v.intact, true);
  }
});

// all C(n1+n2, n2) splits of the pooled ranks, counted one by one: the slow reference the dynamic program must match
function bruteP(before, after, direction) {
  const all = [...before, ...after];
  const rank = x => all.filter(y => y < x).length + (all.filter(y => y === x).length + 1) / 2;
  const ranks = all.map(rank);
  const observed = after.reduce((s, x) => s + rank(x), 0);
  let hits = 0, total = 0;
  const walk = (start, left, sum) => {
    if (left === 0) { total++; if (direction === 'faster' ? sum <= observed + 1e-9 : sum >= observed - 1e-9) hits++; return; }
    for (let i = start; i <= ranks.length - left; i++) walk(i + 1, left - 1, sum + ranks[i]);
  };
  walk(0, after.length, 0);
  return hits / total;
}

const FEW_VALUES = [1, 1.5, 2, 2, 3, 10];
const sample = (max, values = null) => Array.from({ length: 1 + Math.floor(rand() * max) }, () => (values ? pick(values) : Math.round(rand() * 1000) / 100));
const PERF_RUNS = 300;
const PERF_P_LIMITS = [0.001, 0.01, 0.05, 0.2];

describe('MannWhitney', () => {
  test('should give a p in (0, 1] when samples are random', () => {
    for (let i = 0; i < PERF_RUNS; i++) {
      const before = sample(12), after = sample(12);
      for (const d of ['faster', 'slower']) {
        const { p } = uTest(before, after, d);
        assert.ok(p > 0 && p <= 1, `${d} ${before} | ${after} -> ${p}`);
      }
    }
  });

  test('should give the brute-force p exactly when samples are small and full of ties', () => {
    for (let i = 0; i < PERF_RUNS; i++) {
      const before = sample(6, FEW_VALUES), after = sample(6, FEW_VALUES);
      for (const d of ['faster', 'slower']) {
        assert.ok(Math.abs(uTest(before, after, d).p - bruteP(before, after, d)) < 1e-12, `${d} ${before} | ${after}`);
      }
    }
  });
});

describe('Claim', () => {
  test('should never throw and keep pass consistent with p when samples and claims are random', () => {
    for (let i = 0; i < PERF_RUNS; i++) {
      const before = sample(10), after = sample(10), claim = pick(['faster', 'notSlower']), pMax = pick(PERF_P_LIMITS);
      const v = verdict({ before, after, claim, pMax });
      const pf = uTest(before, after, 'faster').p, ps = uTest(before, after, 'slower').p;
      assert.equal(v.pass, claim === 'faster' ? pf < pMax : !(ps < pMax), JSON.stringify({ before, after, claim, pMax }));
      assert.equal(v.measurable, v.direction !== null);
      assert.ok(v.p > 0 && v.p <= 1);
      assert.ok(Math.abs(v.gapSec - (median(before) - median(after))) < 1e-9);
    }
  });
});

describe('image seen (ADR 0027)', () => {
  const SEEN_PIECES = ['ok', 'OK', ' ', '  ', '.', '!', 'looks', 'good', 'blue', 'tile', '55.8M', 'rows', '\n', '\r', 'é', '\u0000', '```', '## X', 'result: pass', 'seen: x', '-', '0', 'a'];
  const PATHS = ['out/kpi.png', './out/kpi.png', '../x.png', '/abs.png', 'a b/c.png', 'é/ü.png', '', 'out/../kpi.png', 'C:\\x.png'];
  const IDS = ['AC1', 'Flag1', 'X', '', '## x', 'a b', 'é'];
  const decorate = w => pick([w, w.toUpperCase(), ` ${w} `, `${w}.`, `${w}!`, w.replace(' ', '   ')]);

  // SeenText / edge
  it('should never throw and always refuse a bare word when the seen text is random or a decorated bare word', () => {
    for (let i = 0; i < RUNS; i++) {
      const want = rand() < 0.2 ? pick(VALUES) : text(SEEN_PIECES, 12);
      const t = rand() < 0.1 ? pick(VALUES) : text(SEEN_PIECES, 20);
      const errs = checkSeenText(t, want);
      assert.ok(Array.isArray(errs));
      if (typeof t !== 'string' || t.trim().length < SEEN_MIN) assert.ok(errs.length > 0, JSON.stringify(t));
      assert.ok(checkSeenText(decorate(pick(BARE_WORDS)), want).length > 0);
    }
  });

  // SeenText / happy
  it('should always accept the text when it is one line of 20 or more characters, not the want and not a bare word', () => {
    for (let i = 0; i < RUNS; i++) {
      const t = `${text(SEEN_PIECES.filter(x => !/[\r\n]/.test(x)), 20)} ${'x'.repeat(SEEN_MIN)}`;
      const want = text(SEEN_PIECES.filter(x => !/[\r\n]/.test(x)), 20);
      if (t.replace(/\s/g, '').toLowerCase() === want.replace(/\s/g, '').toLowerCase()) continue;
      assert.deepEqual(checkSeenText(t, want), [], JSON.stringify([t, want]));
    }
  });

  // Want / edge
  it('should never throw on random ids, paths, wants and kinds when an image entry is checked', () => {
    for (let i = 0; i < RUNS; i++) {
      const e = { id: pick(IDS), image: rand() < 0.8 ? pick(PATHS) : pick(VALUES), want: rand() < 0.5 ? text(SEEN_PIECES, 10) : pick(VALUES) };
      const kind = pick(['run', 'remote', 'ci', 'accept', null, undefined]);
      const errs = checkImageEntry(e, kind);
      if (e.image === undefined) assert.deepEqual(errs, []);
      else if (kind !== 'run') assert.ok(errs.some(x => x.includes('image is only for run entries')), JSON.stringify([e, kind]));
      const r = checkPlan({ items: [{ id: 'AC1', env: 'cloud', run: 'node shot.mjs', expect: 'wrote', image: e.image, want: e.want }] }, { items: [{ id: 'AC1' }], booked: ['cloud'] });
      assert.equal(r.ok, r.errors.length === 0);
      if (r.ok && e.image !== undefined) assert.ok(typeof e.want === 'string' && e.want.trim() !== '' && !/[\r\n]/.test(e.want), JSON.stringify(e));
    }
  });

  // Read / edge
  it('should never throw and match only an exact session, path and hash when read records are random', () => {
    for (let i = 0; i < RUNS; i++) {
      const recs = Array.from({ length: Math.floor(rand() * 4) }, () => (rand() < 0.2 ? pick(VALUES) : { session: pick(['s1', 's2', '', undefined]), path: pick(PATHS), sha256: pick(['a', 'b', '', null]) }));
      const q = { session: pick(['s1', 's2', '', undefined]), path: pick(PATHS), sha256: pick(['a', 'b', '', null]) };
      const ok = readOk(recs, q);
      assert.equal(ok, Boolean(q.session && q.path && q.sha256) && recs.some(r => r && r.session === q.session && r.path === q.path && r.sha256 === q.sha256));
    }
  });

  // Seen / edge
  it('should keep the hash intact and give the waiting section back when withSeen and withoutSeen round trip random sections', () => {
    for (let i = 0; i < RUNS; i++) {
      const id = pick(['AC1', 'Flag1', 'X9']);
      const waiting = renderSection({ id, env: 'cloud (local shell)', run: text(SEEN_PIECES, 6), result: 'waiting', expect: 'exit 0', image: pick(PATHS) || 'o.png', want: text(SEEN_PIECES, 8) || 'w', imageSha: 'ab'.repeat(32), output: text(OUT_PIECES, 30) });
      const seen = text(SEEN_PIECES, 25);
      const passed = withSeen(waiting, { seen });
      if (!seen.replace(/\s*\n\s*/g, ' ').trim()) continue; // an empty seen line is not written back as text
      assert.ok(passed, JSON.stringify(waiting));
      assert.equal(markedSections(passed).get(id).intact, true);
      assert.equal(sectionFields(passed).result, 'pass');
      assert.equal(withoutSeen(passed), waiting);
      assert.equal(markedSections(withoutSeen(passed)).get(id).intact, true);
    }
  });
});

// ---- the numeric expect (ADR 0032 T2): random numbers, formats and junk never crash the parser, plan or judge, and never pass out of bounds ----
const NUM_PIECES = ['1', '2', '0', '9', '123', ',', '_', '.', 'e', 'E', '-', '+', ' ', 'M', 'k', '%', 'x', '1,234', '1_000', '1.2e6', '-2.5', 'NaN', 'Infinity', '\u0000', 'é'];
const NUM_VALUES = [undefined, null, 0, -1, 5, 1e6, 6348, 1.5, -0, '5', 'x', NaN, {}, [], { run: 'echo 1' }, { run: '' }, true];
const numberSpec = () => Object.fromEntries([
  ['from', () => pick(['/n: (\\S+)/', '/n: ([\\d,._eE+-]+)/', '/n: \\S+/', '/(/', 'n', 5, undefined])],
  ['min', () => pick(NUM_VALUES)], ['max', () => pick(NUM_VALUES)], ['baseline', () => pick(NUM_VALUES)],
  ['dropMaxPercent', () => pick(NUM_VALUES)], ['riseMaxPercent', () => pick(NUM_VALUES)], ['why', () => pick(['about 55M a quarter', 'ok', '', undefined, 3])],
].filter(() => rand() < 0.7).map(([k, f]) => [k, f()]));
const small = () => Math.round((rand() - 0.5) * 2000) / pick([1, 1, 10]);
/** A spec that passes lint about half the time: a good from, random bounds, a sentence why. */
const goodSpec = () => {
  const s = { from: '/n: (\\S+)/', why: 'about 55M a quarter' };
  if (rand() < 0.7) s.min = small();
  if (rand() < 0.7 || s.min === undefined) s.max = small();
  return s;
};
/** A random number in one of the formats the parser reads, or junk. */
const numText = () => {
  if (rand() < 0.3) return text(NUM_PIECES, 6);
  const v = small();
  return pick([String(v), v.toLocaleString('en-US'), v.toLocaleString('en-US').replace(/,/g, '_'), v.toExponential(), `${v}x`]);
};

describe('numeric expect fuzz', () => {
  // Fuzz / happy
  it('should never throw and give a finite value or a not a number error when the captured text is random', () => {
    for (let i = 0; i < RUNS; i++) {
      const t = text(NUM_PIECES, 8);
      const r = parseNumber(t);
      if ('value' in r) {
        assert.ok(Number.isFinite(r.value), t);
        assert.match(t.trim(), /^[+-]?[\d,_]+(?:\.\d+)?(?:[eE][+-]?\d+)?$/);
      } else assert.equal(r.error, `"${t.trim()}" is not a number`);
    }
  });

  // Fuzz / edge
  it('should never throw in plan or judge and never pass a value outside its bounds when number specs and outputs are random', () => {
    let checked = 0;
    for (let i = 0; i < RUNS; i++) {
      const spec = rand() < 0.1 ? pick(NUM_VALUES) : rand() < 0.7 ? goodSpec() : numberSpec();
      const e = { id: 'AC1', env: 'cloud', run: 'node count.mjs', expect: 'n:', number: spec };
      const kind = pick(['run', 'run', 'remote', 'ci', 'accept']);
      const lint = lintNumber(e, kind);
      assert.ok(Array.isArray(lint));
      checkPlan({ items: [e] }, { items: [{ id: 'AC1' }], booked: ['cloud'] });
      const out = `n: ${numText()}\n`;
      const baseline = pick([undefined, { value: pick([0, 100, -3, 6348]) }, { error: 'exit 1 (3 tries)' }]);
      const j = judge(e, { code: 0, output: out, timedOut: false }, { baseline });
      if (spec !== undefined && !lint.length && kind === 'run' && j.pass) {
        const n = checkNumber(spec, out, { baseline });
        assert.ok(Number.isFinite(n.value), out);
        if (spec.min !== undefined) assert.ok(n.value >= spec.min, `${n.value} < ${spec.min}`);
        if (spec.max !== undefined) assert.ok(n.value <= spec.max, `${n.value} > ${spec.max}`);
        checked++;
      }
    }
    assert.ok(checked >= 20, `${checked} random specs were clean and passed`); // else the fuzz checks almost nothing
  });
});
