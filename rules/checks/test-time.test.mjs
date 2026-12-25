// Unit tests for test-time.mjs, its CLI, and the reporter run by a real node --test. Run: node --test test-time.test.mjs
import { describe, it, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_SECONDS, FLAG, FlagError, checkTimings, gateLines, main, parseTimings, readCaps, timeFiles, warnLines } from './test-time.mjs';

const CHECK = join(dirname(fileURLToPath(import.meta.url)), 'test-time.mjs');
const jsonl = rows => rows.map(r => JSON.stringify(r)).join('\n') + '\n';
// a node --test started from inside a test sees NODE_TEST_CONTEXT (even empty) and runs no files of its own
const withoutTestContext = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT'));
const tmp = t => { const d = mkdtempSync(join(tmpdir(), 'tt-')); t.after(() => rmSync(d, { recursive: true, force: true })); return d; };
const cli = (args, env = {}) => {
  const r = spawnSync(process.execPath, [CHECK, ...args], { encoding: 'utf8', env: { ...process.env, [FLAG.file]: '', [FLAG.suite]: '', [FLAG.fileWarn]: '', [FLAG.suiteWarn]: '', ...env } });
  return { code: r.status, out: JSON.parse(r.stdout.trim().split('\n').pop()), stderr: r.stderr };
};
const CAPS = { file: 30, suite: 120, fileWarn: 20, suiteWarn: 100 };

test('should use 30 s per file, 120 s for the suite and warn over 20 s a file when no flag is set', () => {
  assert.deepEqual(readCaps({}), { file: 30, suite: 120, fileWarn: 20, suiteWarn: 100 });
  assert.deepEqual(DEFAULT_SECONDS, { file: 30, suite: 120, fileWarn: 20, suiteWarn: 100 });
  assert.equal(FLAG.fileWarn, 'CHECKS_TEST_FILE_WARN_SECONDS_MAX');
});

test('should read a number, unlimited in any case, and an empty value as the default when the flags are set', () => {
  assert.deepEqual(readCaps({ [FLAG.file]: ' 45 ', [FLAG.suite]: 'Unlimited', [FLAG.fileWarn]: 'UNLIMITED' }), { file: 45, suite: null, fileWarn: null, suiteWarn: 100 });
  assert.deepEqual(readCaps({ [FLAG.file]: '', [FLAG.suite]: '  ', [FLAG.fileWarn]: '' }), { file: 30, suite: 120, fileWarn: 20, suiteWarn: 100 });
  assert.equal(readCaps({ [FLAG.fileWarn]: '15' }).fileWarn, 15);
});

test('should throw a FlagError naming the fix when a flag value is not valid', () => {
  for (const v of ['0', '-5', '1.5', 'thirty', 'true']) {
    assert.throws(() => readCaps({ [FLAG.file]: v }), e => e instanceof FlagError && e.message.includes(`${FLAG.file}=${v} is not valid`), v);
    assert.throws(() => readCaps({ [FLAG.suite]: v }), FlagError, v);
  }
  for (const v of ['0', '-1', '1.5', 'abc', ' 20x']) assert.throws(() => readCaps({ [FLAG.fileWarn]: v }), e => e instanceof FlagError && e.message.includes(`${FLAG.fileWarn}=${v} is not valid`), v);
});

test('should never throw anything but a FlagError when the warn level is random (WarnFlag fuzz)', () => {
  const chars = 'aZ09 -_.+eUnLiMiTeDก\0\n';
  for (let i = 0; i < 500; i++) {
    const v = Array.from({ length: i % 9 }, (_, j) => chars[(i * 7 + j * 13) % chars.length]).join('');
    let w;
    try { w = readCaps({ [FLAG.fileWarn]: v }).fileWarn; } catch (e) { assert.ok(e instanceof FlagError, String(e)); continue; }
    assert.ok(w === null || (Number.isInteger(w) && w > 0), JSON.stringify([v, w]));
    assert.equal(w, !v.trim() ? 20 : v.trim().toLowerCase() === 'unlimited' ? null : Number(v.trim()), JSON.stringify(v));
  }
});

test('should warn about a file over the warn level and not one at it when every file is under the cap', () => {
  const t = parseTimings(jsonl([{ file: 'at.test.mjs', ms: 20000 }, { file: 'over.test.mjs', ms: 20100 }, { file: 'cap.test.mjs', ms: 31000 }]));
  const r = checkTimings(t, CAPS);
  assert.deepEqual(r.warn, [{ file: 'over.test.mjs', sec: 20.1, max: 20 }, { file: 'cap.test.mjs', sec: 31, max: 20 }]);
  assert.deepEqual(checkTimings(parseTimings(jsonl([{ file: 'just.test.mjs', ms: 20001 }])), CAPS).warn, [{ file: 'just.test.mjs', sec: 20, max: 20 }], 'one ms over is over');
  assert.deepEqual(checkTimings(t, { ...CAPS, file: null }).ok, true, 'a warning never fails the check');
  assert.deepEqual(checkTimings(t, { ...CAPS, fileWarn: null }).warn, [], 'unlimited turns the warning off');
  assert.deepEqual(warnLines(r.warn, CAPS), [
    '::warning file=over.test.mjs::over.test.mjs took 20.1 s, over the warn level of 20 s (cap 30 s)',
    '::warning file=cap.test.mjs::cap.test.mjs took 31 s, over the warn level of 20 s (cap 30 s)',
  ]);
  assert.match(warnLines(r.warn, { ...CAPS, file: null })[0], /over the warn level of 20 s \(no cap\)$/);
});

test('should escape the file name the way GitHub reads workflow commands when it holds %, :, a comma or a line break (WarnFlag)', () => {
  const [line] = warnLines([{ file: 'a%b::c,d\n::error::x.test.mjs', sec: 21, max: 20 }], CAPS);
  assert.equal(line, '::warning file=a%25b%3A%3Ac%2Cd%0A%3A%3Aerror%3A%3Ax.test.mjs::a%25b::c,d%0A::error::x.test.mjs took 21 s, over the warn level of 20 s (cap 30 s)');
  assert.equal(line.split('\n').length, 1, 'one line, so the name cannot start its own command');
});

test('should pass and list the slowest files when every file and the suite are under their caps', () => {
  const r = checkTimings(parseTimings(jsonl([{ file: 'a.test.mjs', ms: 1000 }, { file: 'b.test.mjs', ms: 29999 }, { suite: 90000 }])), { file: 30, suite: 120 });
  assert.equal(r.ok, true);
  assert.deepEqual(r.over, []);
  assert.deepEqual(r.slowest, [{ file: 'b.test.mjs', sec: 30 }, { file: 'a.test.mjs', sec: 1 }]);
  assert.equal(r.suiteSec, 90);
});

test('should fail naming the file and the suite when either takes longer than its cap', () => {
  const r = checkTimings(parseTimings(jsonl([{ file: 'slow.test.mjs', ms: 72000 }, { file: 'ok.test.mjs', ms: 30000 }, { suite: 121000 }])), { file: 30, suite: 120 });
  assert.equal(r.ok, false);
  assert.deepEqual(r.over, [{ file: 'slow.test.mjs', sec: 72, max: 30 }, { suite: true, sec: 121, max: 120 }]);
});

test('should never fail when both caps are unlimited, and skip the suite cap when the run line is missing', () => {
  const t = parseTimings(jsonl([{ file: 'slow.test.mjs', ms: 999999 }]));
  assert.equal(t.suiteMs, null);
  assert.equal(checkTimings(t, { file: null, suite: null }).ok, true);
  assert.equal(checkTimings(t, { file: null, suite: 1 }).ok, true);
});

test('should throw when a timings line is not JSON, and ignore blank lines and lines of another shape', () => {
  assert.throws(() => parseTimings('{"file":"a","ms":1}\nnot json\n'), /line 2 is not JSON/);
  assert.deepEqual(parseTimings('\n{"other":1}\n{"file":"a","ms":"x"}\n{"file":"a","ms":5}\n'), { files: [{ file: 'a', ms: 5 }], suiteMs: null });
});

test('should exit 0, 1 or 2 when the CLI reads timings under the caps, over a cap, or with a flag that is not valid', t => {
  const d = tmp(t), f = join(d, 't.jsonl');
  writeFileSync(f, jsonl([{ file: 'a.test.mjs', ms: 31000 }, { suite: 40000 }]));
  const over = cli([f]);
  assert.equal(over.code, 1);
  assert.deepEqual(over.out.over, [{ file: 'a.test.mjs', sec: 31, max: 30 }]);
  assert.deepEqual(over.out.caps, CAPS);
  assert.equal(cli([f], { [FLAG.file]: '40' }).code, 0);
  assert.equal(cli([f], { [FLAG.file]: 'unlimited' }).code, 0);
  const bad = cli([f], { [FLAG.suite]: 'fast' });
  assert.equal(bad.code, 2);
  assert.match(bad.out.error, /CHECKS_TEST_SUITE_SECONDS_MAX=fast is not valid/);
});

test('should exit 0 with a warning on stderr when a file is over the warn level, and 1 when another is over the cap', t => {
  const d = tmp(t), warnOnly = join(d, 'w.jsonl'), both = join(d, 'b.jsonl');
  writeFileSync(warnOnly, jsonl([{ file: 'a.test.mjs', ms: 25000 }, { file: 'b.test.mjs', ms: 1000 }, { suite: 40000 }]));
  const w = cli([warnOnly]);
  assert.equal(w.code, 0, w.stderr);
  assert.equal(w.out.ok, true);
  assert.deepEqual(w.out.warn, [{ file: 'a.test.mjs', sec: 25, max: 20 }]);
  assert.deepEqual(w.out.caps, CAPS);
  assert.equal(w.stderr, '::warning file=a.test.mjs::a.test.mjs took 25 s, over the warn level of 20 s (cap 30 s)\n');
  const off = cli([warnOnly], { [FLAG.fileWarn]: 'unlimited' });
  assert.deepEqual([off.code, off.out.warn, off.stderr], [0, [], '']);
  writeFileSync(both, jsonl([{ file: 'a.test.mjs', ms: 25000 }, { file: 'slow.test.mjs', ms: 31000 }, { suite: 40000 }]));
  const b = cli([both]);
  assert.equal(b.code, 1);
  assert.deepEqual(b.out.over, [{ file: 'slow.test.mjs', sec: 31, max: 30 }]);
  assert.equal(b.out.warn.length, 2);
  for (const v of ['0', '-1', '1.5', 'abc', ' 20x']) {
    const bad = cli([warnOnly], { [FLAG.fileWarn]: v });
    assert.equal(bad.code, 2, v);
    assert.ok(bad.out.error.includes(`${FLAG.fileWarn}=${v} is not valid: use a whole number of seconds above 0, or unlimited`), bad.out.error);
  }
});

test('should exit 2 when the timings file is missing, empty or the arguments are wrong', t => {
  const d = tmp(t), empty = join(d, 'empty.jsonl');
  writeFileSync(empty, '');
  assert.match(cli([empty]).out.error, /no test file timings/);
  assert.equal(cli([empty]).code, 2);
  assert.equal(cli([join(d, 'nope.jsonl')]).code, 2);
  assert.equal(cli([]).code, 2);
  assert.equal(cli(['--help']).code, 2);
  assert.equal(main(['a', 'b'], {}).code, 2);
});

test('should write one line per test file and one for the run when node --test runs it as a reporter', t => {
  const d = tmp(t);
  writeFileSync(join(d, 'a.test.mjs'), "import { test } from 'node:test';\ntest('a', () => new Promise(r => setTimeout(r, 200)));\n");
  writeFileSync(join(d, 'b.test.mjs'), "import { test } from 'node:test';\nawait new Promise(r => setTimeout(r, 300));\ntest('b', () => {});\n");
  const r = spawnSync(process.execPath, ['--test', '--test-reporter', CHECK, '--test-reporter-destination', 'out.jsonl', 'a.test.mjs', 'b.test.mjs'], { cwd: d, encoding: 'utf8', env: withoutTestContext() });
  assert.equal(r.status, 0, r.stderr);
  const { files, suiteMs } = parseTimings(readFileSync(join(d, 'out.jsonl'), 'utf8'));
  assert.deepEqual(files.map(f => f.file).sort(), ['a.test.mjs', 'b.test.mjs']);
  assert.ok(files.find(f => f.file === 'a.test.mjs').ms >= 150, JSON.stringify(files));
  assert.ok(files.find(f => f.file === 'b.test.mjs').ms >= 250, 'a file time includes its top-level await: ' + JSON.stringify(files));
  assert.ok(suiteMs >= 250, String(suiteMs));
});

test('should warn about the suite over 100 s by default, and read a number or unlimited when the suite warn level is set (SuiteWarn)', () => {
  assert.equal(FLAG.suiteWarn, 'CHECKS_TEST_SUITE_WARN_SECONDS_MAX');
  assert.equal(readCaps({ [FLAG.suiteWarn]: ' 90 ' }).suiteWarn, 90);
  assert.equal(readCaps({ [FLAG.suiteWarn]: 'Unlimited' }).suiteWarn, null);
  const t = parseTimings(jsonl([{ file: 'a.test.mjs', ms: 1000 }, { suite: 104500 }]));
  const r = checkTimings(t, CAPS);
  assert.equal(r.ok, true, 'a warning never fails the check');
  assert.deepEqual(r.suiteWarn, { sec: 104.5, max: 100 });
  assert.deepEqual(warnLines(r.warn, CAPS, r.suiteWarn), ['::warning::the test suite took 104.5 s, over the warn level of 100 s (cap 120 s)']);
  assert.deepEqual(warnLines([], { ...CAPS, suite: null }, r.suiteWarn), ['::warning::the test suite took 104.5 s, over the warn level of 100 s (no cap)']);
});

test('should throw a FlagError naming the fix when the suite warn level is not a whole number above 0 or unlimited (SuiteWarn)', () => {
  for (const v of ['0', '-1', '1.5', 'abc', ' 100s', 'true']) {
    assert.throws(() => readCaps({ [FLAG.suiteWarn]: v }), e => e instanceof FlagError && e.message === `${FLAG.suiteWarn}=${v} is not valid: use a whole number of seconds above 0, or unlimited`, v);
  }
});

test('should not warn when the suite is exactly at the warn level, has no run line, or the level is unlimited (SuiteWarn)', () => {
  assert.equal(checkTimings(parseTimings(jsonl([{ file: 'a', ms: 1 }, { suite: 100000 }])), CAPS).suiteWarn, null, 'at the level is not over it');
  assert.deepEqual(checkTimings(parseTimings(jsonl([{ file: 'a', ms: 1 }, { suite: 100001 }])), CAPS).suiteWarn, { sec: 100, max: 100 }, 'one ms over is over');
  assert.equal(checkTimings(parseTimings(jsonl([{ file: 'a', ms: 1 }])), CAPS).suiteWarn, null);
  assert.equal(checkTimings(parseTimings(jsonl([{ file: 'a', ms: 1 }, { suite: 999999 }])), { ...CAPS, suiteWarn: null }).suiteWarn, null);
  assert.equal(checkTimings(parseTimings(jsonl([{ file: 'a', ms: 1 }, { suite: 999999 }])), { file: 30, suite: 120 }).suiteWarn, null, 'caps without the key: no warning');
});

test('should exit with the same code and print the suite warning on stderr when the CLI reads a suite over the warn level (SuiteWarn)', t => {
  const d = tmp(t), slow = join(d, 's.jsonl'), over = join(d, 'o.jsonl');
  writeFileSync(slow, jsonl([{ file: 'a.test.mjs', ms: 1000 }, { suite: 110000 }]));
  const w = cli([slow]);
  assert.deepEqual([w.code, w.out.ok, w.out.suiteWarn, w.out.caps], [0, true, { sec: 110, max: 100 }, CAPS]);
  assert.equal(w.stderr, '::warning::the test suite took 110 s, over the warn level of 100 s (cap 120 s)\n');
  const off = cli([slow], { [FLAG.suiteWarn]: 'unlimited' });
  assert.deepEqual([off.code, off.out.suiteWarn, off.stderr], [0, null, '']);
  assert.deepEqual([cli([slow], { [FLAG.suiteWarn]: '110' }).stderr], [''], 'exactly at the level');
  writeFileSync(over, jsonl([{ file: 'a.test.mjs', ms: 1000 }, { suite: 121000 }]));
  const b = cli([over]);
  assert.equal(b.code, 1, 'over the cap still fails');
  assert.match(b.stderr, /^::warning::the test suite took 121 s, over the warn level of 100 s \(cap 120 s\)\n$/);
  const bad = cli([slow], { [FLAG.suiteWarn]: 'soon' });
  assert.equal(bad.code, 2);
  assert.equal(bad.out.error, `${FLAG.suiteWarn}=soon is not valid: use a whole number of seconds above 0, or unlimited`);
});

// ---------------------------------------------------------------- CPU time of the run (CpuTrend, ADR 0017 row 10): trend only, never fails the job

test('should add the user+sys CPU seconds to the JSON line and print a notice with wall and CPU time when the CPU file holds two numbers', t => {
  const d = tmp(t), f = join(d, 't.jsonl'), cpu = join(d, 'test-cpu.txt'), over = join(d, 'o.jsonl');
  writeFileSync(f, jsonl([{ file: 'a.test.mjs', ms: 1000 }, { suite: 40000 }]));
  writeFileSync(cpu, '180.123 42.36\n');
  const r = cli([f, '--cpu', cpu]);
  assert.deepEqual([r.code, r.out.ok, r.out.cpu, r.out.suiteSec], [0, true, 222.5, 40]);
  assert.equal(r.stderr, '::notice::the test suite took 40 s wall, 222.5 CPU-s\n');
  assert.deepEqual(cli(['--cpu', cpu, f]).out.cpu, 222.5, 'the option may come first');
  writeFileSync(over, jsonl([{ file: 'a.test.mjs', ms: 31000 }, { suite: 40000 }]));
  const o = cli([over, '--cpu', cpu]);
  assert.deepEqual([o.code, o.out.cpu], [1, 222.5], 'over a cap still fails, with the CPU time');
  assert.equal(o.stderr, '::warning file=a.test.mjs::a.test.mjs took 31 s, over the warn level of 20 s (cap 30 s)\n::notice::the test suite took 40 s wall, 222.5 CPU-s\n');
  const plain = cli([f]);
  assert.deepEqual([plain.code, 'cpu' in plain.out, plain.stderr], [0, false, ''], 'no --cpu: no cpu field, no notice');
});

test('should keep the exit code and print a note instead of the notice when the CPU file is missing', t => {
  const d = tmp(t), f = join(d, 't.jsonl'), over = join(d, 'o.jsonl'), cpu = join(d, 'test-cpu.txt');
  writeFileSync(f, jsonl([{ file: 'a.test.mjs', ms: 1000 }, { suite: 40000 }]));
  writeFileSync(over, jsonl([{ file: 'a.test.mjs', ms: 31000 }, { suite: 40000 }]));
  for (const [file, code] of [[f, 0], [over, 1]]) {
    const r = cli([file, '--cpu', cpu]);
    assert.equal(r.code, code);
    assert.equal('cpu' in r.out, false);
    assert.match(r.stderr, /^note: no CPU time for the trend: cannot read .*test-cpu\.txt: ENOENT$/m);
    assert.doesNotMatch(r.stderr, /::notice::|::error::/);
  }
  assert.equal(cli([f, '--cpu']).code, 2, '--cpu with no file is a usage error');
});

test('should keep the exit code and print a note when the CPU file is garbled', t => {
  const d = tmp(t), f = join(d, 't.jsonl'), cpu = join(d, 'test-cpu.txt');
  writeFileSync(f, jsonl([{ file: 'a.test.mjs', ms: 1000 }, { suite: 40000 }]));
  for (const text of ['', '\n', '12.5', '1 2 3', '-1 2', '1,5 2', 'abc def', 'NaN 1', 'Infinity 1', '1e3 2', '0x10 1', 'real 1m2s', '1 2\n3']) {
    writeFileSync(cpu, text);
    const r = main([f, '--cpu', cpu], {});
    assert.equal(r.code, 0, JSON.stringify(text));
    assert.equal('cpu' in r.out, false, JSON.stringify(text));
    assert.equal(r.notes.length, 1, JSON.stringify(text));
    assert.match(r.notes[0], /^note: no CPU time for the trend: .*test-cpu\.txt does not hold "<user> <sys>" seconds: /, JSON.stringify(text));
  }
  writeFileSync(cpu, 'garbage');
  const r = cli([f, '--cpu', cpu]);
  assert.deepEqual([r.code, 'cpu' in r.out], [0, false]);
  assert.equal(r.stderr, `note: no CPU time for the trend: ${cpu} does not hold "<user> <sys>" seconds: "garbage"\n`, 'the CLI prints the note and no notice');
});

test('should never throw or change the exit code and give either a CPU time or a note when the CPU file holds random bytes (CpuTrend fuzz)', t => {
  const d = tmp(t), f = join(d, 't.jsonl'), cpu = join(d, 'test-cpu.txt');
  writeFileSync(f, jsonl([{ file: 'a.test.mjs', ms: 31000 }, { suite: 40000 }]));
  const want = main([f], {}).code;
  let seed = 58;
  const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const alphabet = [...'0123456789 .\n\t-+e,x', '\u0000', ' ', '٣', '\u{1F600}'];
  for (let i = 0; i < 300; i++) {
    const text = i % 3 === 0
      ? Buffer.from(Array.from({ length: Math.floor(rand() * 40) }, () => Math.floor(rand() * 256)))
      : Array.from({ length: Math.floor(rand() * 16) }, () => alphabet[Math.floor(rand() * alphabet.length)]).join('');
    writeFileSync(cpu, text);
    const r = main([f, '--cpu', cpu], {});
    assert.equal(r.code, want, String(text));
    if ('cpu' in r.out) assert.ok(Number.isFinite(r.out.cpu) && r.out.cpu >= 0 && r.notes.length === 0, String(text));
    else assert.ok(r.notes.length === 1 && r.notes[0].startsWith('note: no CPU time for the trend: '), String(text));
  }
});

test('should time the CI test run into test-cpu.txt and pass it to the time check when the workflow runs the suite (CpuTrend)', () => {
  const yml = readFileSync(join(dirname(CHECK), '..', '..', '.github', 'workflows', 'test.yml'), 'utf8');
  const run = yml.split(/\n(?=\s+- name: )/).find(s => /- name: Run tests\b/.test(s));
  assert.match(run, /shell: bash\n/, 'GitHub runs bash with -e -o pipefail: a failing run still fails the step');
  assert.match(run, /TIMEFORMAT='%U %S'/);
  assert.match(run, /\{ time node rules\/checks\/run-tests\.mjs [^}]*2>&3 ; \} 3>&2 2> test-cpu\.txt/);
  assert.match(yml, /run: node rules\/checks\/test-time\.mjs test-time\.jsonl --cpu test-cpu\.txt\n/);
});

test('should exit 2 with ok false and no CPU note when --cpu is given but the arguments, a flag or the timings file are wrong', t => {
  const d = tmp(t), f = join(d, 't.jsonl'), empty = join(d, 'empty.jsonl'), cpu = join(d, 'test-cpu.txt');
  writeFileSync(f, jsonl([{ file: 'a.test.mjs', ms: 1000 }, { suite: 40000 }]));
  writeFileSync(empty, '');
  writeFileSync(cpu, '1 2\n');
  const cases = [
    [[f, '--cpu'], {}, /^usage: test-time\.mjs <timings\.jsonl> \[--cpu <cpu\.txt>\]/],
    [[f, '--cpu', '--x'], {}, /^usage: /],
    [['--cpu', cpu], {}, /^usage: /],
    [[f, '--cpu', cpu], { [FLAG.suite]: 'fast' }, /CHECKS_TEST_SUITE_SECONDS_MAX=fast is not valid/],
    [[join(d, 'nope.jsonl'), '--cpu', cpu], {}, /^cannot read .*nope\.jsonl: /],
    [[empty, '--cpu', cpu], {}, /^no test file timings in /],
  ];
  for (const [argv, env, error] of cases) {
    const r = main(argv, env);
    assert.deepEqual([r.code, r.out.ok, r.notes, 'cpu' in r.out], [2, false, [], false], argv.join(' '));
    assert.match(r.out.error, error, argv.join(' '));
  }
});

// P3: a gate added to a shared e2e fixture pushed e2e.default.test.mjs to 35.1 s against the 30 s cap, and only CI found it
// side by side: a hanging file is stopped twice (6 s each, ADR 0043), and the other tests here mostly wait too
describe('the per-file time cap at a workflow gate', { concurrency: 4 }, () => {
  // P3 / happy
  it('should give an error naming the file and the cap when a changed test file takes longer than the per-file cap', () => {
    const r = gateLines([{ file: 'a.test.mjs', ms: 35_100 }, { file: 'b.test.mjs', ms: 1_000 }], CAPS);
    assert.deepEqual(r.errors, ['test time: a.test.mjs took 35.1 s, over the CI per-file cap of 30 s (CHECKS_TEST_FILE_SECONDS_MAX): split the file or make its tests faster before the push']);
    assert.deepEqual(r.notes, []);
  });

  // P3 / edge
  it('should give only a note when a changed test file is over the warn level and under the cap', () => {
    const r = gateLines([{ file: 'a.test.mjs', ms: 21_000 }], CAPS);
    assert.deepEqual(r, { errors: [], notes: ['test time: a.test.mjs took 21 s, over the warn level of 20 s (CHECKS_TEST_FILE_WARN_SECONDS_MAX; CI cap 30 s)'] });
    assert.deepEqual(gateLines([{ file: 'a.test.mjs', ms: 99_000 }], { ...CAPS, file: null, fileWarn: null }), { errors: [], notes: [] });
  });

  // P3 / happy
  it('should time each test file once with the test command when the gate runs it', async t => {
    const dir = tmp(t);
    writeFileSync(join(dir, 'log.sh'), 'echo "$1" >> runs.txt; [ "$1" = "slow file.test.mjs" ] && sleep 0.4; exit 0\n');
    const out = await timeFiles({ files: ['fast.test.mjs', 'slow file.test.mjs'], cmd: 'sh log.sh {file}', cwd: dir, caps: CAPS });
    assert.deepEqual(out.map(f => f.file), ['fast.test.mjs', 'slow file.test.mjs']);
    assert.ok(out[1].ms >= 400, JSON.stringify(out)); // no compare of the two real times: a busy macOS runner made the fast one 7 ms longer
    assert.deepEqual(readFileSync(join(dir, 'runs.txt'), 'utf8').trim().split('\n').sort(), ['fast.test.mjs', 'slow file.test.mjs']); // side by side: either may start first
    const free = await timeFiles({ files: ['slow file.test.mjs'], cmd: 'sh log.sh {file}', cwd: dir, caps: { ...CAPS, file: null } });
    assert.ok(free[0].ms >= 400, 'no cap: no time limit');
  });

  // P3 / edge
  it('should stop a run 5 s after the cap and count it over the cap when a test file hangs', async t => {
    const dir = tmp(t);
    const out = await timeFiles({ files: ['hang.test.mjs'], cmd: 'sleep 30 # {file}', cwd: dir, caps: { ...CAPS, file: 1 } });
    assert.ok(out[0].ms >= 6000 && out[0].ms < 15_000, JSON.stringify(out));
    assert.equal(gateLines(out, { ...CAPS, file: 1 }).errors.length, 1);
  });

  // ADR 0043: the files run side by side; one that failed or was slow there is timed again alone. Every command logs `start <file>` and `end <file>`.
  describe('changed test files timed side by side', { concurrency: 4 }, () => {
    const RUN = 'sh run.sh {file}';
    // n: which start of this file it is. until_true <tries> <condition>: polls every 0.05 s, with an upper bound.
    const HEAD = `f="$1"
  echo "start $f" >> log.txt
  echo x >> "n.$f"
  n=$(grep -c x "n.$f")
  until_true() { i=0; while [ $i -lt "$1" ] && ! eval "$2"; do sleep 0.05; i=$((i+1)); done; }
  finish() { echo "end $f" >> log.txt; exit "$1"; }
  `;
    /** A temp folder with run.sh = HEAD + body; -> { dir, time(opts), log(), starts(file) }. */
    const bench = (t, body) => {
      const dir = tmp(t);
      mkdirSync(join(dir, 'in'));
      writeFileSync(join(dir, 'run.sh'), `${HEAD}${body}\nfinish 0\n`);
      const log = () => readFileSync(join(dir, 'log.txt'), 'utf8').trim().split('\n');
      return { dir, log, starts: f => log().filter(l => l === `start ${f}`).length, time: opts => timeFiles({ cmd: RUN, cwd: dir, caps: CAPS, ...opts }) };
    };
    // each run is in the folder in/ for about 0.3 s and notes how many runs it sees there
    const CROWD = `: > "in/$f"
  i=0; while [ $i -lt 6 ]; do ls in | wc -l >> seen.txt; sleep 0.05; i=$((i+1)); done
  rm "in/$f"`;
    const peak = dir => Math.max(...readFileSync(join(dir, 'seen.txt'), 'utf8').trim().split('\n').map(Number));
    const many = n => Array.from({ length: n }, (_, i) => `f${i}`);

    // TimeTogether / happy
    it('should run four files at the same time when jobs is 4', async t => {
      // each run stays until it sees all four starts, at most 2 s
      const b = bench(t, `until_true 40 '[ $(grep -c start log.txt) -ge 4 ]'`);
      const files = many(4);
      const out = await b.time({ files, jobs: 4 });
      assert.deepEqual(b.log().slice(0, 4).sort(), files.map(f => `start ${f}`), 'all four started before one ended');
      assert.deepEqual(out.map(f => f.file), files);
    });

    // TimeTogether / fail
    it('should never run more files at once than jobs allows when there are more files than jobs', async t => {
      for (const jobs of [1, 2]) {
        const b = bench(t, CROWD);
        const out = await b.time({ files: many(5), jobs });
        assert.equal(peak(b.dir), jobs);
        assert.equal(out.length, 5);
      }
    });

    // TimeTogether / edge
    it('should run at most one file per core when jobs is left out', async t => {
      const cores = availableParallelism(), files = many(cores + 2), b = bench(t, CROWD);
      const out = await b.time({ files });
      assert.deepEqual(out.map(f => f.file), files);
      const seen = peak(b.dir);
      assert.ok(seen <= cores && seen >= Math.min(2, cores), `${seen} at once on ${cores} cores`);
    });

    // TimeTogether / edge
    it('should return the times in the order of the files when the first file ends last', async t => {
      const b = bench(t, `[ "$f" != first ] || until_true 40 'grep -q "end second" log.txt && grep -q "end third" log.txt'`);
      const out = await b.time({ files: ['first', 'second', 'third'], jobs: 3 });
      assert.equal(b.log().at(-1), 'end first');
      assert.deepEqual(out.map(f => f.file), ['first', 'second', 'third']);
      assert.ok(out.every(f => Number.isInteger(f.ms)), JSON.stringify(out));
      assert.deepEqual(await b.time({ files: [], jobs: 3 }), []);
    });

    // TimeAlone / happy
    it('should run a file again alone after all others ended when it failed beside them', async t => {
      // the good file stays until a second start of a bad file shows (a bug), at most 0.5 s after both bad ones ended
      const b = bench(t, `case "$f" in
  bad*) [ "$n" -ge 2 ] || finish 1;;
  *) until_true 40 'grep -q "end bad1" log.txt && grep -q "end bad2" log.txt'; until_true 10 '[ $(grep -c "start bad" log.txt) -gt 2 ]';;
  esac`);
      const out = await b.time({ files: ['bad1', 'good', 'bad2'], jobs: 3 });
      assert.deepEqual(out.map(f => f.file), ['bad1', 'good', 'bad2']);
      assert.deepEqual(['bad1', 'good', 'bad2'].map(b.starts), [2, 1, 2]);
      const again = b.log().slice(6);
      assert.ok(b.log().slice(0, 6).includes('end good'), b.log().join(', '));
      assert.deepEqual([again[0], again[2]].sort(), ['start bad1', 'start bad2']);
      assert.deepEqual([again[1], again[3]], [again[0], again[2]].map(l => l.replace('start', 'end')), 'one after the other');
    });

    // TimeAlone / fail
    it('should return only the last time when a file passed the lowest set level in the first round', async t => {
      const levels = [{ file: 30, fileWarn: 1 }, { file: 1, fileWarn: null }, { file: 1, fileWarn: 20 }];
      await Promise.all(levels.map(async level => {
        const caps = { ...CAPS, ...level }, b = bench(t, '[ "$f" != slow ] || [ "$n" -ge 2 ] || sleep 1.3');
        const out = await b.time({ files: ['slow', 'fast'], jobs: 2, caps });
        assert.deepEqual([b.starts('slow'), b.starts('fast')], [2, 1], JSON.stringify(level));
        assert.deepEqual(out.map(f => f.file), ['slow', 'fast']);
        assert.ok(out[0].ms < 1000, JSON.stringify(out));
      }));
    });

    // TimeAlone / edge
    it('should run only the killed file again when a signal stopped it in the first round', async t => {
      const b = bench(t, '[ "$f" != killed ] || [ "$n" -ge 2 ] || kill -9 $$');
      const out = await b.time({ files: ['killed', 'fast'], jobs: 2 });
      assert.deepEqual([b.starts('killed'), b.starts('fast')], [2, 1]);
      assert.deepEqual(out.map(f => f.file), ['killed', 'fast']);
    });

    // TimeSame / happy
    it('should not refuse a file when it is over the cap beside others and under it alone', async t => {
      const caps = { ...CAPS, file: 1, fileWarn: null }, b = bench(t, '[ "$f" != slow ] || [ "$n" -ge 2 ] || sleep 1.3');
      const out = await b.time({ files: ['slow', 'fast'], jobs: 2, caps });
      assert.deepEqual(gateLines(out, caps), { errors: [], notes: [] });
    });

    // TimeSame / fail
    it('should still refuse a file when it is over the cap alone too', async t => {
      const caps = { ...CAPS, file: 1, fileWarn: null }, b = bench(t, '[ "$f" != slow ] || sleep 1.3');
      const { errors } = gateLines(await b.time({ files: ['slow', 'fast'], jobs: 2, caps }), caps);
      assert.equal(errors.length, 1);
      assert.match(errors[0], /^test time: slow took \d+(\.\d+)? s, over the CI per-file cap of 1 s/);
      assert.deepEqual([b.starts('slow'), b.starts('fast')], [2, 1]);
    });

    // TimeSame / edge
    it('should give one time and no refusal when a fast file fails both times', async t => {
      const b = bench(t, '[ "$f" != bad ] || finish 1');
      const out = await b.time({ files: ['bad', 'fast'], jobs: 2 });
      assert.deepEqual(out.map(f => f.file), ['bad', 'fast']);
      assert.deepEqual([b.starts('bad'), b.starts('fast')], [2, 1]);
      assert.deepEqual(gateLines(out, CAPS), { errors: [], notes: [] });
    });

    // TimeSame / fail (review F1): the first run leaves a folder behind, so the second one fails at once and says nothing about the time
    it('should still refuse a slow file when its run alone fails fast on what the first run left behind', async t => {
      const caps = { ...CAPS, file: 1, fileWarn: null }, b = bench(t, '[ "$f" != slow ] || { mkdir left || finish 1; sleep 1.3; }');
      const out = await b.time({ files: ['slow', 'fast'], jobs: 2, caps });
      assert.deepEqual([b.starts('slow'), b.starts('fast')], [2, 1]);
      assert.ok(out[0].ms >= 1300, JSON.stringify(out));
      assert.equal(gateLines(out, caps).errors.length, 1);
    });

    // TimeSame / edge
    it('should keep the time of the run alone when that run fails too and took longer', async t => {
      const b = bench(t, '[ "$f" != bad ] || { [ "$n" -lt 2 ] || sleep 0.6; finish 1; }');
      const out = await b.time({ files: ['bad'], jobs: 1 });
      assert.ok(out[0].ms >= 600, JSON.stringify(out));
    });

    // TimeTogether / edge (review F3)
    it('should run the files one at a time when jobs is not a number above 0', async t => {
      for (const jobs of [0, -1, NaN]) {
        const b = bench(t, CROWD);
        assert.deepEqual((await b.time({ files: many(2), jobs })).map(f => f.file), many(2));
        assert.equal(peak(b.dir), 1, String(jobs));
      }
    });

    // TimeSame / edge
    it('should time a slow passing file once when no level is set', async t => {
      const b = bench(t, 'sleep 0.2');
      const out = await b.time({ files: ['a', 'b'], jobs: 2, caps: { ...CAPS, file: null, fileWarn: null } });
      assert.deepEqual([b.starts('a'), b.starts('b')], [1, 1]);
      assert.deepEqual(gateLines(out, { ...CAPS, file: null, fileWarn: null }), { errors: [], notes: [] });
    });
  });
});

// P3 / happy
test('should give each file its own time when the clock gives exact times', async t => {
  const dir = tmp(t), clock = [0, 5, 100, 109], now = t.mock.method(performance, 'now', () => clock.shift());
  const out = await timeFiles({ files: ['a', 'b'], jobs: 1, cmd: ': {file}', cwd: dir, caps: CAPS }).finally(() => now.mock.restore());
  assert.deepEqual(out, [{ file: 'a', ms: 5 }, { file: 'b', ms: 9 }]);
});

// TimeAlone / edge: a set clock gives exact times; outside the describe above, whose tests run at the same time and read the clock too
test('should time a passing file again only when it took more than the lowest set level', async t => {
  const dir = tmp(t);
  for (const [ms, again] of [[20_000, false], [20_001, true]]) {
    const clock = [0, ms, 0, 7], now = t.mock.method(performance, 'now', () => clock.shift());
    const out = await timeFiles({ files: ['a'], jobs: 1, cmd: 'echo {file} >> runs.txt', cwd: dir, caps: { ...CAPS, file: 30, fileWarn: 20 } }).finally(() => now.mock.restore());
    assert.deepEqual(out, [{ file: 'a', ms: again ? 7 : ms }]);
  }
  assert.equal(readFileSync(join(dir, 'runs.txt'), 'utf8'), 'a\n'.repeat(3));
});
