// Unit: the numeric expect of a plan entry (ADR 0032): parse, last capture, lint, check, describe and the perf before-side value.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { checkNumber, describeNumber, lastCapture, lintNumber, parseNumber, sameValues } from './number.mjs';

const WHY = 'three months at about 600k a day is about 55M';
const spec = (more = {}) => ({ from: '/total: ([\\d,.]+)/', min: 50000000, max: 60000000, why: WHY, ...more });
const entry = (number, more = {}) => ({ id: 'N1', env: 'cloud', run: 'node kpi.mjs', number, ...more });
const lint = (number, kind = 'run', more = {}) => lintNumber(entry(number, more), kind);

describe('read the number', () => {
  // Parse / happy
  it('should read separators, signs, decimals and exponents when the text is a number', () => {
    assert.deepEqual(parseNumber('1,234'), { value: 1234 });
    assert.deepEqual(parseNumber('1_234_567'), { value: 1234567 });
    assert.deepEqual(parseNumber('-2.5'), { value: -2.5 });
    assert.deepEqual(parseNumber('1.2e6'), { value: 1200000 });
    assert.deepEqual(parseNumber('+7E-2'), { value: 0.07 });
    assert.deepEqual(parseNumber('646,418'), { value: 646418 });
    assert.deepEqual(parseNumber(' 42 '), { value: 42 });
  });

  // Parse / fail
  it('should name the text as not a number when it has a unit, bad groups or junk', () => {
    for (const t of ['55.8M', '1,23', '12,3456', '1,234_567', '1.2.3', 'abc', '', '-', '1e', '.5', '1,,234', '0,123', 'NaN', 'Infinity', '0x10']) {
      assert.deepEqual(parseNumber(t), { error: `"${t}" is not a number` }, t);
    }
  });

  // Parse / edge
  it('should refuse a number too big to hold when the exponent overflows, and read zero and a bare group', () => {
    assert.deepEqual(parseNumber('1e400'), { error: '"1e400" is not a number' });
    assert.deepEqual(parseNumber('-0'), { value: -0 });
    assert.deepEqual(parseNumber('999'), { value: 999 });
    assert.deepEqual(parseNumber('1234567'), { value: 1234567 });
    assert.deepEqual(parseNumber(String(12)), { value: 12 });
    assert.deepEqual(parseNumber(undefined), { error: '"undefined" is not a number' });
  });

  // Last / happy
  it('should take the last match when from matches the output more than once', () => {
    assert.deepEqual(lastCapture('/total: (\\d+)/', 'total: 1\ntotal: 2\ntotal: 3\n'), { text: '3' });
    assert.deepEqual(lastCapture('/total: (\\d+)/g', 'total: 1 total: 9'), { text: '9' });
  });

  // Last / fail
  it('should give null when from does not match or is not a /regex/', () => {
    assert.equal(lastCapture('/total: (\\d+)/', 'nodes: 5'), null);
    assert.equal(lastCapture('total', 'total: 5'), null);
    assert.equal(lastCapture('/(/', 'x'), null);
    assert.equal(lastCapture(undefined, 'x'), null);
    assert.equal(lastCapture('/(a)/', undefined), null);
  });

  // Last / edge
  it('should give an empty text when the group of the last match did not take part, and honour the flags, when matches differ', () => {
    assert.deepEqual(lastCapture('/n=(\\d+)|end/', 'n=4 n=5 end'), { text: '' });
    assert.deepEqual(checkNumber({ from: '/total: (?:(\\d+)|n\\/a)/', min: 1, why: WHY }, 'total: 55\ntotal: n/a').why, ['number: "" is not a number']);
    assert.deepEqual(lastCapture('/^rows: (\\d+)$/m', 'rows: 10\nrows: 20 old\n'), { text: '10' });
    assert.deepEqual(lastCapture('/ROWS: (\\d+)/i', 'rows: 8'), { text: '8' });
    assert.deepEqual(lastCapture('/(\\d*)/', 'ab'), { text: '' });
  });
});

describe('refuse a captured part of a longer number', () => {
  const part = (from, out) => checkNumber({ from, max: 1e12, why: WHY }, out).why;
  const says = (text, whole) => [`number: captured "${text}" is only a part of "${whole}": make from capture the whole number`];

  // Parse / fail
  it('should fail and name both texts when the capture stops inside the number', () => {
    assert.deepEqual(part('/total: (\\d+)/', 'total: 1,234'), says('1', '1,234'));
    assert.deepEqual(part('/total: (\\d+).*/', 'total: 587_000 rows'), says('587', '587_000'));
    assert.deepEqual(part('/total: ([\\d,]+)/', 'total: 55.8M'), says('55', '55.8'));
    assert.deepEqual(part('/total: ([\\d,]+)/', 'total: 1,234.5.'), says('1,234', '1,234.5'));
    assert.deepEqual(part('/total: (\\d,\\d+)/', 'total: 1,234,567'), says('1,234', '1,234,567'));
    assert.deepEqual(part('/rate: ([\\d.]+)/', 'rate: 1.2e6'), says('1.2', '1.2e6'));
    assert.deepEqual(part('/rate: ([\\d.]+)/', 'rate: 5E-3'), says('5', '5E-3'));
    assert.deepEqual(part('/n: (\\d\\d)/', 'n: 1234'), says('12', '1234'));
  });

  // Parse / fail
  it('should fail and name both texts when the capture starts inside the number', () => {
    assert.deepEqual(part('/delta: \\D*(\\d+)/', 'delta: -500'), says('500', '-500'));
    assert.deepEqual(part('/^\\D*(\\d+)/', '-5'), says('5', '-5'));
    assert.deepEqual(part('/delta: \\D*(\\d+)/', 'delta: -$500'), says('500', '-$500'));
    assert.deepEqual(part('/(\\d+) rows/', '1,234 rows'), says('234', '1,234'));
    assert.deepEqual(part('/(\\d+) rows/', '1,234,567 rows'), says('567', '1,234,567'));
    assert.deepEqual(part('/(\\d+)M/', '55.8M'), says('8', '55.8'));
    assert.deepEqual(part('/n: \\D*(\\d+)/', 'n: .5'), says('5', '.5'));
    assert.deepEqual(part('/(\\d)$/', 'n: 1.2e6'), says('6', '1.2e6'));
    assert.deepEqual(part('/(\\d)$/', 'n: 2e-6'), says('6', '2e-6'));
    assert.deepEqual(part('/(\\d)$/', 'n: 47'), says('7', '47'));
  });

  // Parse / edge
  it('should quote 40 characters on each side when the number in the output is very long', () => {
    const digits = '1'.repeat(60), start = '9';
    assert.deepEqual(part('/(\\d)$/', digits), says('1', '1'.repeat(41)));
    assert.deepEqual(part('/^(\\d)/', start + digits), says('9', start + '1'.repeat(40)));
  });

  // Parse / happy
  it('should read the capture when the text beside it is not part of the number', () => {
    const value = (from, out) => checkNumber({ from, max: 1e12, why: WHY }, out).value;
    assert.equal(value('/took (\\d+)/', 'took 12ms'), 12);
    assert.equal(value('/total: ([\\d.]+)/', 'total: 55.8M'), 55.8);
    assert.equal(value('/rows: (\\d+)/', 'rows: 5. Next, 6'), 5);
    assert.equal(value('/rows: (\\d+)/', 'rows: 5, 600'), 5);
    assert.equal(value('/^kpi,(\\d+)/', 'kpi,646418,300'), 646418);
    assert.equal(value('/^kpi,(\\d+)/', 'kpi,5,3000'), 5);
    assert.equal(value('/,(\\d+)$/', 'kpi,6464,300'), 300);
    assert.equal(value('/,(\\d+)$/', 'kpi,5,3000'), 3000);
    assert.equal(value('/-(\\d+)$/', 'day 2026-12-22'), 22);
    assert.equal(value('/-(\\d+)$/', 'build-22'), 22);
    assert.equal(value('/- (\\d+)/', '- 22 rows'), 22);
    assert.equal(value('/\\.(\\d+)/', 'rows...22'), 22);
    assert.equal(value('/e(\\d+)/', 'node7 e30'), 30);
    assert.equal(value('/n=(\\d+)/', 'n=5else'), 5);
    assert.equal(value('/(-\\d+)/', 'n: -5'), -5);
  });
});

describe('check the number', () => {
  // Bounds / happy
  it('should pass and show the value on the number line when the value is inside the inclusive bounds', () => {
    const r = checkNumber(spec(), 'total: 55,800,000\n');
    assert.deepEqual(r, { value: 55800000, why: [], line: 'number: 55,800,000' });
    assert.deepEqual(checkNumber(spec(), 'total: 50,000,000').why, []);
    assert.deepEqual(checkNumber(spec(), 'total: 60,000,000').why, []);
  });

  // Bounds / fail
  it('should fail with the value and the range when the value is outside the bounds', () => {
    const r = checkNumber(spec(), 'total: 646,418');
    assert.equal(r.value, 646418);
    assert.deepEqual(r.why, ['number 646,418 is outside [50,000,000, 60,000,000]']);
    assert.equal(r.line, 'number: 646,418');
    assert.deepEqual(checkNumber(spec(), 'total: 60,000,001').why, ['number 60,000,001 is outside [50,000,000, 60,000,000]']);
    assert.deepEqual(checkNumber(spec({ max: undefined }), 'total: 49,999,999.5').why, ['number 49,999,999.5 is outside >= 50,000,000']);
    assert.deepEqual(checkNumber(spec({ min: undefined }), 'total: 70,000,000').why, ['number 70,000,000 is outside <= 60,000,000']);
  });

  // Section / edge
  it('should cut the captured text when it is long and not a number', () => {
    const s = n => checkNumber({ from: '/(a+)/', min: 0, why: WHY }, 'a'.repeat(n)).line;
    assert.equal(s(80), `number: "${'a'.repeat(80)}" is not a number`);
    assert.equal(s(300000), `number: "${'a'.repeat(80)}..." is not a number`);
  });

  // Bounds / edge
  it('should fail the item when from has no match, and when the captured text is not a number', () => {
    const none = checkNumber(spec(), 'nothing here');
    assert.deepEqual(none, { value: null, why: ['number: no match for /total: ([\\d,.]+)/'], line: 'number: no match for /total: ([\\d,.]+)/' });
    const bad = checkNumber(spec({ from: '/total: (\\S+)/' }), 'total: 55.8M');
    assert.deepEqual(bad, { value: null, why: ['number: "55.8M" is not a number'], line: 'number: "55.8M" is not a number' });
    assert.deepEqual(checkNumber({ ...spec(), min: 5, max: 5 }, 'total: 5').why, []);
    assert.equal(checkNumber({ from: '/n: (\\S+)/', min: 0, why: WHY }, 'n: 0.1234567').line, 'number: 0.123457');
  });

  // Change / happy
  it('should pass and show the baseline and the change when a drop or a rise is inside its limit', () => {
    const drop = { from: '/nodes: ([\\d,]+)/', dropMaxPercent: 5, riseMaxPercent: 10, baseline: 6348, why: WHY };
    const r = checkNumber(drop, 'nodes: 6,100', { baseline: { value: 6348 } });
    assert.deepEqual(r.why, []);
    assert.equal(r.line, 'number: 6,100; baseline 6,348; change -3.91%');
    assert.equal(checkNumber(drop, 'nodes: 100', { baseline: { value: 100 } }).line, 'number: 100; baseline 100; change 0%');
    assert.deepEqual(checkNumber(drop, 'nodes: 95', { baseline: { value: 100 } }).why, []);
    assert.deepEqual(checkNumber(drop, 'nodes: 110', { baseline: { value: 100 } }).why, []);
  });

  // Change / fail
  it('should fail and name value, baseline and change when the drop or the rise is past its limit', () => {
    const s = { from: '/nodes: ([\\d,]+)/', dropMaxPercent: 5, riseMaxPercent: 10, baseline: 6348, why: WHY };
    const drop = checkNumber(s, 'nodes: 587', { baseline: { value: 6348 } });
    assert.deepEqual(drop.why, ['number 587 is 90.75% below baseline 6,348 (drop limit 5%)']);
    assert.equal(drop.line, 'number: 587; baseline 6,348; change -90.75%');
    assert.deepEqual(checkNumber(s, 'nodes: 111', { baseline: { value: 100 } }).why, ['number 111 is 11% above baseline 100 (rise limit 10%)']);
    assert.deepEqual(checkNumber(s, 'nodes: 94', { baseline: { value: 100 } }).why, ['number 94 is 6% below baseline 100 (drop limit 5%)']);
  });

  // Change / edge
  it('should pass when the change is exactly the limit and fail when it is just past it', () => {
    const why = (value, baseline, limits) => checkNumber({ from: '/n: (\\S+)/', baseline, why: WHY, ...limits }, `n: ${value}`).why.length;
    assert.equal(why(930, 1000, { dropMaxPercent: 7 }), 0);
    assert.equal(why(929, 1000, { dropMaxPercent: 7 }), 1);
    assert.equal(why(1.1, 1, { riseMaxPercent: 10 }), 0);
    assert.equal(why(1.100001, 1, { riseMaxPercent: 10 }), 1);
    assert.equal(why(999999999999, 1000000000000, { dropMaxPercent: 0 }), 1);
    assert.equal(why(1000000000001, 1000000000000, { riseMaxPercent: 0 }), 1);
    // the slack for rounding is 2^-45 of the two sizes together, here 1 and 3: a rise of 200%
    assert.equal(why(3, 1, { riseMaxPercent: 200 - 2 ** -43 }), 0);
    assert.equal(why(3, 1, { riseMaxPercent: 200 - 2 ** -43 - 2 ** -45 }), 1);
    for (const p of [1, 5, 7, 10, 14]) {
      for (let b = 100; b <= 2000; b += 100) {
        assert.equal(why(b - (b / 100) * p, b, { dropMaxPercent: p }), 0, `${b} -${p}%`);
        assert.equal(why(b + (b / 100) * p, b, { riseMaxPercent: p }), 0, `${b} +${p}%`);
      }
    }
  });

  // Change / edge
  it('should check only the side that has a limit when one limit is given, and use the plan number when no baseline is passed', () => {
    const dropOnly = { from: '/n: (\\d+)/', dropMaxPercent: 0, baseline: 100, why: WHY };
    assert.deepEqual(checkNumber(dropOnly, 'n: 1000').why, []);
    assert.deepEqual(checkNumber(dropOnly, 'n: 99').why, ['number 99 is 1% below baseline 100 (drop limit 0%)']);
    const riseOnly = { from: '/n: (\\d+)/', riseMaxPercent: 0, baseline: 100, why: WHY };
    assert.deepEqual(checkNumber(riseOnly, 'n: 1').why, []);
    assert.deepEqual(checkNumber(riseOnly, 'n: 101').why, ['number 101 is 1% above baseline 100 (rise limit 0%)']);
    assert.deepEqual(checkNumber({ ...riseOnly, from: '/n: (-?\\d+)/', baseline: -100 }, 'n: -50').why, ['number -50 is 50% above baseline -100 (rise limit 0%)']);
  });

  // BaseFail / happy
  it('should pass with a usable baseline and add no baseline why when the baseline was read', () => {
    const s = { from: '/n: (\\d+)/', dropMaxPercent: 5, baseline: { run: 'node count.mjs' }, why: WHY };
    assert.deepEqual(checkNumber(s, 'n: 100', { baseline: { value: 100 } }).why, []);
  });

  // BaseFail / fail
  it('should fail and name the problem when the baseline could not be read', () => {
    const s = { from: '/n: (\\d+)/', dropMaxPercent: 5, baseline: { run: 'node count.mjs' }, why: WHY };
    const r = checkNumber(s, 'n: 100', { baseline: { error: 'exit 1 (3 tries)' } });
    assert.deepEqual(r.why, ['baseline: exit 1 (3 tries)']);
    assert.equal(r.line, 'number: 100; baseline: exit 1 (3 tries)');
    assert.deepEqual(checkNumber(s, 'n: 100').why, ['baseline: not read']);
    assert.deepEqual(checkNumber(s, 'n: 100', { baseline: { error: '"x" is not a number' } }).why, ['baseline: "x" is not a number']);
  });

  // BaseFail / edge
  it('should fail with percent not defined when the baseline is 0', () => {
    const s = { from: '/n: (\\d+)/', riseMaxPercent: 5, baseline: 0, why: WHY };
    const r = checkNumber(s, 'n: 0');
    assert.deepEqual(r.why, ['baseline is 0: percent not defined']);
    assert.equal(r.line, 'number: 0; baseline 0');
    assert.deepEqual(checkNumber({ ...s, baseline: { run: 'x' } }, 'n: 3', { baseline: { value: 0 } }).why, ['baseline is 0: percent not defined']);
  });

  // Field / happy
  it('should check bounds and change together when both are given', () => {
    const s = { from: '/n: (\\d+)/', min: 90, max: 200, dropMaxPercent: 5, baseline: 100, why: WHY };
    assert.deepEqual(checkNumber(s, 'n: 96').why, []);
    assert.deepEqual(checkNumber(s, 'n: 80').why, ['number 80 is outside [90, 200]', 'number 80 is 20% below baseline 100 (drop limit 5%)']);
  });

  // Field / fail
  it('should never throw and fail the check when the spec or the output is broken', () => {
    assert.deepEqual(checkNumber(undefined, 'n: 1').why, ['number: no match for undefined']);
    assert.deepEqual(checkNumber({ from: '/(/' }, undefined).why, ['number: no match for /(/']);
    assert.equal(checkNumber(null, null).value, null);
  });
});

describe('describe and lint the number', () => {
  // Section / happy
  it('should name the regex, range, change limits and why when the expect line is written', () => {
    assert.equal(describeNumber(spec()), `number /total: ([\\d,.]+)/ in [50,000,000, 60,000,000]; why: ${WHY}`);
    assert.equal(describeNumber({ from: '/n: (\\d+)/', min: 1, dropMaxPercent: 5, riseMaxPercent: 10, baseline: 6348, why: WHY }),
      `number /n: (\\d+)/ >= 1; drop <= 5% vs baseline 6,348; rise <= 10% vs baseline 6,348; why: ${WHY}`);
  });

  // Section / edge
  it('should name the baseline command, or the before side, when the baseline is not a plan number', () => {
    assert.equal(describeNumber({ from: '/n: (\\d+)/', max: 9, dropMaxPercent: 2, baseline: { run: 'node src.mjs' }, why: WHY }),
      `number /n: (\\d+)/ <= 9; drop <= 2% vs baseline of node src.mjs; why: ${WHY}`);
    assert.equal(describeNumber({ from: '/n: (\\d+)/', riseMaxPercent: 0, why: WHY }), `number /n: (\\d+)/; rise <= 0% vs the before side; why: ${WHY}`);
  });

  // Why / happy
  it('should accept a why sentence when the bounds say where the size comes from', () => {
    assert.deepEqual(lint(spec()), []);
  });

  // Why / fail
  it('should refuse a missing why or a bare word when number is planned', () => {
    assert.deepEqual(lint(spec({ why: undefined })), ['N1: number.why is missing: say where the expected size comes from (one sentence)']);
    assert.deepEqual(lint(spec({ why: 'estimated' })), ['N1: number.why "estimated" is a bare word: say where the expected size comes from (one sentence)']);
    assert.deepEqual(lint(spec({ why: '   ' })), ['N1: number.why is missing: say where the expected size comes from (one sentence)']);
  });

  // Why / edge
  it('should refuse a why that is not text and accept two words when the why is short', () => {
    assert.deepEqual(lint(spec({ why: 42 })), ['N1: number.why is missing: say where the expected size comes from (one sentence)']);
    assert.deepEqual(lint(spec({ why: ' ok ' })), ['N1: number.why "ok" is a bare word: say where the expected size comes from (one sentence)']);
    assert.deepEqual(lint(spec({ why: 'about 55M' })), []);
    assert.deepEqual(lint(spec({ why: 'สามเดือนวันละประมาณหกแสนแถว' })), []);
    assert.deepEqual(lint(spec({ why: 'x'.repeat(20) })), []);
    assert.equal(lint(spec({ why: 'x'.repeat(19) })).length, 1);
  });

  // Kinds / happy
  it('should allow number when the entry is a run, remote or perf entry', () => {
    assert.deepEqual(lint(spec(), 'run'), []);
    assert.deepEqual(lint(spec(), 'remote', { remote: true }), []);
    assert.deepEqual(lint(spec(), 'run', { perf: { target: 1 } }), []);
    assert.deepEqual(lintNumber(entry(undefined), 'ci'), []);
  });

  // Kinds / fail
  it('should refuse number when the entry is a flag, ci or accepted entry', () => {
    assert.deepEqual(lint(spec(), 'run', { flag: { name: 'X_ENABLED', default: 'true' } }), ['N1: number cannot be on a flag entry: give the number check its own entry']);
    assert.deepEqual(lint(spec(), 'ci'), ['N1: number needs a run, remote or perf entry, not ci']);
    assert.deepEqual(lint(spec(), 'accept'), ['N1: number needs a run, remote or perf entry, not accept']);
  });

  // Kinds / edge
  it('should refuse a number that is not an object when an entry has one', () => {
    for (const bad of [5, 'x', [], null]) assert.deepEqual(lint(bad), ['N1: number must be an object: { from, min, max, baseline, dropMaxPercent, riseMaxPercent, why }'], JSON.stringify(bad));
  });

  // Remote / happy
  it('should accept the entry when a remote entry has a plan number baseline', () => {
    assert.deepEqual(lint({ ...spec(), baseline: 6348, dropMaxPercent: 5 }, 'remote', { remote: true }), []);
  });

  // Remote / fail
  it('should refuse the entry when a remote entry has a baseline command', () => {
    assert.deepEqual(lint({ ...spec(), baseline: { run: 'node src.mjs' }, dropMaxPercent: 5 }, 'remote', { remote: true }),
      ['N1: a remote entry takes a number baseline only: a baseline command would run on this machine, not where the output was made']);
  });

  // Remote / edge
  it('should allow a baseline command on a run entry when the same entry is not remote', () => {
    assert.deepEqual(lint({ ...spec(), baseline: { run: 'node src.mjs' }, dropMaxPercent: 5 }, 'run'), []);
  });

  // Lint / happy
  it('should accept every good shape when number has one bound or a change limit with a baseline', () => {
    const base = { from: '/n: (\\d+)/', why: WHY };
    assert.deepEqual(lint({ ...base, min: 1 }), []);
    assert.deepEqual(lint({ ...base, max: 0 }), []);
    assert.deepEqual(lint({ ...base, min: 3, max: 3 }), []);
    assert.deepEqual(lint({ ...base, baseline: 10, riseMaxPercent: 0 }), []);
    assert.deepEqual(lint({ ...base, riseMaxPercent: 1 }, 'run', { perf: { claim: 'faster' } }), []);
  });

  // Lint / fail
  it('should refuse every broken shape when number is planned', () => {
    const base = { from: '/n: (\\d+)/', why: WHY };
    const one = (n, more) => lint({ ...base, ...n }, 'run', more);
    assert.deepEqual(one({ from: 'n: 5', min: 1 }), ['N1: number.from "n: 5" must be a /regex/ with one capture group']);
    assert.deepEqual(one({ from: '/n: \\d+/', min: 1 }), ['N1: number.from /n: \\d+/ has no capture group: wrap the number in ( )']);
    assert.match(one({ from: '/n: (/', min: 1 })[0], /^N1: number.from \/n: \(\/ is not a valid regex: /);
    assert.deepEqual(one({ from: '/(\\d+) of (\\d+)/', min: 1 }), ['N1: number.from /(\\d+) of (\\d+)/ has 2 capture groups: keep one, and use (?: ) for the rest']);
    assert.deepEqual(one({ min: 1, dropMaxPercentage: 5, Max: 3 }), [
      'N1: number.dropMaxPercentage is not a known field: use from, min, max, baseline, dropMaxPercent, riseMaxPercent, why',
      'N1: number.Max is not a known field: use from, min, max, baseline, dropMaxPercent, riseMaxPercent, why',
    ]);
    assert.deepEqual(one({ baseline: { run: 'x', from: '/a/' }, dropMaxPercent: 1 }), ['N1: number.baseline.from is not a known field: use run']);
    assert.deepEqual(one({}), ['N1: number has no bound: give min, max, or a baseline with dropMaxPercent or riseMaxPercent']);
    assert.deepEqual(one({ min: 5, max: 4 }), ['N1: number.min 5 is above number.max 4']);
    assert.deepEqual(one({ dropMaxPercent: 5 }), ['N1: number.dropMaxPercent needs a baseline (a number or { "run": "<command>" })']);
    assert.deepEqual(one({ min: 1, baseline: 5 }), ['N1: number.baseline needs dropMaxPercent or riseMaxPercent']);
    assert.deepEqual(one({ baseline: 5, riseMaxPercent: -1 }), ['N1: number.riseMaxPercent -1 is below 0']);
    assert.deepEqual(one({ min: '5' }), ['N1: number.min "5" is not a finite number']);
    assert.deepEqual(one({ max: Infinity }), ['N1: number.max null is not a finite number']);
    assert.deepEqual(one({ baseline: 'x', dropMaxPercent: 1 }), ['N1: number.baseline must be a finite number or { "run": "<command>" }']);
    assert.deepEqual(one({ baseline: { run: ' ' }, dropMaxPercent: 1 }), ['N1: number.baseline must be a finite number or { "run": "<command>" }']);
    assert.deepEqual(one({ baseline: 1, dropMaxPercent: '5' }), ['N1: number.dropMaxPercent "5" is not a finite number']);
    assert.deepEqual(one({ riseMaxPercent: 1 }, { perf: { target: 1 } }), ['N1: number.riseMaxPercent needs a baseline (a number or { "run": "<command>" })']);
  });

  // Lint / edge
  it('should list every error at once when several rules break', () => {
    const r = lint({ from: 7, min: 9, max: 1, why: '' });
    assert.deepEqual(r, [
      'N1: number.from 7 must be a /regex/ with one capture group',
      'N1: number.min 9 is above number.max 1',
      'N1: number.why is missing: say where the expected size comes from (one sentence)',
    ]);
    assert.deepEqual(lintNumber({ number: { from: '/(a)/', min: 1, why: WHY } }, 'run'), []);
    assert.deepEqual(lintNumber({ number: { from: '/(a)/', why: WHY } }, 'run'), ['?: number has no bound: give min, max, or a baseline with dropMaxPercent or riseMaxPercent']);
  });
});

describe('the before side of a perf entry', () => {
  // PerfBase / happy
  it('should give the value when every before-side run prints the same number', () => {
    assert.deepEqual(sameValues([6348, 6348, 6348]), { value: 6348 });
  });

  // PerfBase / fail
  it('should name the values when the before-side counts differ', () => {
    assert.deepEqual(sameValues([6348, 6350, 6348]), { error: 'before side counts differ: 6,348, 6,350' });
  });

  // PerfBase / edge
  it('should give an error when the before side has no value', () => {
    assert.deepEqual(sameValues([]), { error: 'before side has no counted value' });
    assert.deepEqual(sameValues(undefined), { error: 'before side has no counted value' });
    assert.deepEqual(sameValues([0]), { value: 0 });
  });
});
