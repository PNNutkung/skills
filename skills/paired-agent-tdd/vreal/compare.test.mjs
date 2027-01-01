// compare.mjs: the records of old and new runs, and a pass or fail for each limit (ADR 0053, D14).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('./compare.mjs', import.meta.url));
const load = () => import('./compare.mjs');

const result = (usd, ms, session) => JSON.stringify({ type: 'result', subtype: 'success', total_cost_usd: usd, duration_ms: ms, session_id: session });
const log = (...lines) => `${lines.join('\n')}\n`;
const rec = (over = {}) => ({ skill: 'paired-agent-tdd', usd: 2.5, minutes: 7, dod: [51, 51], mutants: [23, 23], final: true, findings: 2, byHand: 0, ...over });
const three = (over = {}) => [rec(over), rec(over), rec(over)];
/** three good new runs, the second one changed */
const oneBad = over => [rec(), rec(over), rec()];
const judge = async args => (await load()).compareRuns({ old: three(), new: three(), ...args });
const failed = out => out.checks.filter(c => c.pass === false).map(c => `${c.name}: ${c.why}`);
/** the run fails, and exactly one check says so, about `what` */
function failsFor(out, what) {
  assert.equal(out.pass, false);
  assert.equal(failed(out).length, 1, failed(out).join(' | '));
  assert.match(failed(out)[0], what);
}

function folder(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'compare-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  return dir;
}
const cli = (dir, ...args) => spawnSync(process.execPath, [CLI, ...args], { cwd: dir, encoding: 'utf8' });
const oneLine = r => { assert.equal(r.stdout.trimEnd().split('\n').length, 1, `stdout: ${r.stdout}${r.stderr}`); return JSON.parse(r.stdout); };
const records = (prefix, list) => Object.fromEntries(list.map((r, i) => [`${prefix}${i}.json`, `${JSON.stringify(r)}\n`]));
const sides = (old, neu) => ({ files: { ...records('o', old), ...records('n', neu) }, args: ['--old', ...old.map((_, i) => `o${i}.json`), '--new', ...neu.map((_, i) => `n${i}.json`)] });

// Compare / happy
test('should give the middle value when the list has an odd length and is not sorted', async () => {
  const { middle } = await load();
  assert.equal(middle([10, 9, 100]), 10);
  assert.equal(middle([7]), 7);
});

// Compare / edge
test('should give the mean of the two middle values when the list has an even length', async () => {
  const { middle } = await load();
  assert.equal(middle([100, 2, 9, 10]), 9.5);
  assert.equal(middle([3, 1]), 2);
});

// Compare / edge
test('should give the chosen center when fuzzed lists hold pairs at equal distance around it in any order', async () => {
  const { middle } = await load();
  let seed = 20270101;
  const next = n => { seed = (seed * 48271) % 2147483647; return seed % n; };
  for (let round = 0; round < 500; round += 1) {
    const center = next(2000) - 1000, odd = next(2) === 1, near = next(50);
    // odd: the center itself is in the list; even: the two middle values are center - near and center + near
    const list = odd ? [center] : [center - near, center + near];
    for (let i = next(6); i > 0; i -= 1) { const far = near + next(500); list.push(center - far, center + far); }
    for (let i = list.length - 1; i > 0; i -= 1) { const j = next(i + 1); [list[i], list[j]] = [list[j], list[i]]; }
    assert.equal(middle(list), center, `middle of ${JSON.stringify(list)}`);
  }
});

// Compare / happy
test('should add the cost and the time of the last result line of each log when the logs are two sessions', async () => {
  const { recordOf } = await load();
  const first = log(JSON.stringify({ type: 'system', subtype: 'init' }), result(0.5, 60000, 's1'), result(1.25, 300000, 's1'));
  const out = recordOf({ skill: 'definition-of-done', logs: [first, log(result(0.5, 150000, 's2'))] });
  assert.equal(out.skill, 'definition-of-done');
  assert.equal(out.usd, 1.75);
  assert.equal(out.minutes, 7.5);
  assert.deepEqual([out.dod, out.mutants, out.final], [null, null, null]);
});

// Compare / edge
test('should count the highest cost of a session once and every duration when resumed processes share the session', async () => {
  const { recordOf } = await load();
  // total_cost_usd grows over the session, also after --resume; the order of the files does not matter
  const logs = [log(result(1.5, 60000, 's1')), log(result(1.75, 120000, 's1')), log(result(0.75, 240000, 's1'))];
  const out = recordOf({ skill: 'definition-of-done', logs });
  assert.deepEqual([out.usd, out.minutes], [1.75, 7]);
});

// Compare / edge
test('should add the highest cost of each session when two sessions are spread over three logs', async () => {
  const { recordOf } = await load();
  const logs = [log(result(0.5, 60000, 's1')), log(result(2, 60000, 's2')), log(result(1.25, 60000, 's1'))];
  const out = recordOf({ skill: 'definition-of-done', logs });
  assert.deepEqual([out.usd, out.minutes], [3.25, 3]);
});

// Compare / edge
test('should count each result line as its own session when the lines have no session id', async () => {
  const { recordOf } = await load();
  const out = recordOf({ skill: 'definition-of-done', logs: [log(result(1.5, 60000)), log(result(1.5, 60000))] });
  assert.deepEqual([out.usd, out.minutes], [3, 2]);
});

// Compare / edge
test('should skip the lines that are not JSON or not a result when a log holds other text', async () => {
  const { recordOf } = await load();
  const text = log('Warning: something', '{"type":"result",', '', JSON.stringify({ type: 'assistant', total_cost_usd: 99, duration_ms: 999999 }), result(2, 120000), 'done');
  const out = recordOf({ skill: 'definition-of-done', logs: [text] });
  assert.deepEqual([out.usd, out.minutes], [2, 2]);
});

// Compare / happy
// allow: Blank Compare
test('should print one record with the DoD, mutants and final gate of the verify file when record gets all options', t => {
  const verify = { dod: { covered: 50, total: 51, gaps: ['x'] }, final: false, mutants: { killed: 22, total: 23 } };
  const dir = folder(t, { 'a.log': log(result(1.5, 240000, 's1')), 'b.log': log(result(1, 210000, 's2')), 'verify.json': `${JSON.stringify(verify)}\n` });
  const r = cli(dir, 'record', '--skill', 'paired-agent-tdd', '--log', 'a.log', 'b.log', '--verify', 'verify.json', '--by-hand', '1', '--findings', '4');
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(oneLine(r), { skill: 'paired-agent-tdd', usd: 2.5, minutes: 7.5, dod: [50, 51], mutants: [22, 23], final: false, findings: 4, byHand: 1 });
});

// Compare / edge
// allow: Blank Compare
test('should give null for the mutants when the verify output has none', t => {
  const dir = folder(t, { 'a.log': log(result(1, 60000)), 'verify.json': JSON.stringify({ dod: { covered: 3, total: 3 }, final: true }) });
  const r = cli(dir, 'record', '--skill', 'paired-agent-tdd', '--log', 'a.log', '--verify', 'verify.json');
  assert.equal(r.status, 0, r.stderr);
  const out = oneLine(r);
  assert.deepEqual([out.dod, out.mutants, out.final], [[3, 3], null, true]);
});

// Compare / fail
// allow: Blank Compare
test('should exit 2 and say that there is no result line when the log of record has none', t => {
  const dir = folder(t, { 'a.log': log(JSON.stringify({ type: 'assistant' }), 'text') });
  const r = cli(dir, 'record', '--skill', 'paired-agent-tdd', '--log', 'a.log');
  assert.equal(r.status, 2, r.stderr);
  assert.match(r.stdout + r.stderr, /result/);
});

// Compare / fail
// allow: Blank Compare
test('should exit 2 and name the file when record cannot read a log or the verify file', t => {
  const dir = folder(t, { 'a.log': log(result(1, 60000)) });
  const noLog = cli(dir, 'record', '--skill', 'paired-agent-tdd', '--log', 'gone.log');
  const noVerify = cli(dir, 'record', '--skill', 'paired-agent-tdd', '--log', 'a.log', '--verify', 'gone.json');
  assert.deepEqual([noLog.status, noVerify.status], [2, 2]);
  assert.match(noLog.stdout + noLog.stderr, /gone\.log/);
  assert.match(noVerify.stdout + noVerify.stderr, /gone\.json/);
});

// Compare / fail
// allow: Blank Compare
test('should exit 2 and name the missing option when record or compare lacks one', t => {
  const dir = folder(t, { 'a.log': log(result(1, 60000)), ...records('o', three()) });
  const noSkill = cli(dir, 'record', '--log', 'a.log');
  const noLog = cli(dir, 'record', '--skill', 'paired-agent-tdd');
  const noNew = cli(dir, 'compare', '--old', 'o0.json', 'o1.json', 'o2.json');
  assert.deepEqual([noSkill.status, noLog.status, noNew.status], [2, 2, 2]);
  assert.match(noSkill.stdout + noSkill.stderr, /--skill/);
  assert.match(noLog.stdout + noLog.stderr, /--log/);
  assert.match(noNew.stdout + noNew.stderr, /--new/);
});

// Compare / fail
// allow: Blank Compare
test('should exit 2 when the command is unknown, a limit is not a number or a record file is missing', t => {
  const { files, args } = sides(three(), three());
  const dir = folder(t, files);
  const unknown = cli(dir, 'diff');
  const limit = cli(dir, 'compare', ...args, '--usd-max', 'cheap');
  const gone = cli(dir, 'compare', '--old', 'gone.json', '--new', 'n0.json');
  assert.deepEqual([unknown.status, limit.status, gone.status], [2, 2, 2]);
  assert.match(limit.stdout + limit.stderr, /usd-max/);
  assert.match(gone.stdout + gone.stderr, /gone\.json/);
});

// Compare / happy
// allow: Copy Compare
test('should give the runs, middle cost, middle minutes and records of both sides when all limits are met', async () => {
  const old = [rec({ usd: 4, minutes: 9 }), rec({ usd: 3, minutes: 11 }), rec({ usd: 5, minutes: 8 })];
  const neu = [rec({ usd: 2, minutes: 7 }), rec({ usd: 9, minutes: 30 }), rec({ usd: 2.5, minutes: 6 })];
  const out = (await load()).compareRuns({ old, new: neu, usdMax: 2.8, minutesMax: 7.5 });
  assert.equal(out.pass, true, failed(out).join(' | '));
  assert.equal(out.skill, 'paired-agent-tdd');
  assert.deepEqual(out.old, { runs: 3, usd: 4, minutes: 9 });
  assert.deepEqual(out.new, { runs: 3, usd: 2.5, minutes: 7 });
  assert.match(JSON.stringify(out.records), /"usd":9,"minutes":30/);
  assert.equal(out.checks.every(c => c.pass === true && typeof c.why === 'string' && c.why !== ''), true);
});

// Compare / edge
test('should pass when the middle cost and minutes are exactly the limits', async () => {
  const neu = [rec({ usd: 1, minutes: 5 }), rec({ usd: 2, minutes: 6 }), rec({ usd: 3, minutes: 7 }), rec({ usd: 4, minutes: 8 })];
  const out = await judge({ new: neu, usdMax: 2.5, minutesMax: 6.5 });
  assert.equal(out.pass, true, failed(out).join(' | '));
});

// Compare / fail
test('should fail the cost check only when the middle cost is above the limit', async () => {
  failsFor(await judge({ new: three({ usd: 2.81, minutes: 7 }), usdMax: 2.8, minutesMax: 7.5 }), /usd|cost/i);
});

// Compare / fail
test('should fail the time check only when the middle minutes are above the limit', async () => {
  failsFor(await judge({ new: three({ usd: 2.5, minutes: 7.6 }), usdMax: 2.8, minutesMax: 7.5 }), /minute|time/i);
});

// Compare / edge
test('should not judge the cost or the minutes when no limit is given', async () => {
  const out = await judge({ new: three({ usd: 900, minutes: 900 }) });
  assert.equal(out.pass, true, failed(out).join(' | '));
});

// Compare / fail
test('should fail when the old side or the new side has fewer than 3 records', async () => {
  const two = [rec(), rec()];
  for (const args of [{ old: two }, { new: two }]) {
    const out = await judge(args);
    assert.equal(out.pass, false);
    assert.match(failed(out).join(' | '), /3/);
  }
});

// Compare / fail
test('should fail when the records hold two skills', async () => {
  const out = await judge({ new: oneBad({ skill: 'definition-of-done' }) });
  assert.equal(out.pass, false);
  assert.match(failed(out).join(' | '), /skill/i);
});

// Compare / fail
test('should fail the DoD check when one new run leaves a pair uncovered', async () => {
  failsFor(await judge({ new: oneBad({ dod: [50, 51] }) }), /dod/i);
});

// Compare / fail
test('should fail the mutant check when one new run leaves a mutant alive', async () => {
  failsFor(await judge({ new: oneBad({ mutants: [22, 23] }) }), /mutant/i);
});

// Compare / fail
test('should fail the final gate check when the final gate of one new run is not ok', async () => {
  failsFor(await judge({ new: oneBad({ final: false }) }), /final/i);
});

// Compare / fail
test('should fail when one new run needed a repair by hand', async () => {
  failsFor(await judge({ new: oneBad({ byHand: 1 }) }), /hand/i);
});

// Compare / fail
test('should fail when a new paired-agent-tdd run has no DoD pair, no mutant count or no final gate', async () => {
  for (const [over, what] of [[{ dod: null }, /dod/i], [{ mutants: null }, /mutant/i], [{ final: null }, /final/i]]) failsFor(await judge({ new: oneBad(over) }), what);
});

// Compare / edge
test('should pass when the new runs of another skill have no DoD pair, mutant count or final gate', async () => {
  const none = { skill: 'definition-of-done', dod: null, mutants: null, final: null };
  const out = await judge({ old: three(none), new: three(none) });
  assert.equal(out.pass, true, failed(out).join(' | '));
  assert.equal(out.skill, 'definition-of-done');
});

// Compare / fail
test('should fail when a new run of another skill has a DoD pair uncovered', async () => {
  const none = { skill: 'definition-of-done', dod: null, mutants: null, final: null };
  const out = await judge({ old: three(none), new: [rec(none), rec({ ...none, dod: [3, 4] }), rec(none)] });
  failsFor(out, /dod/i);
});

// Compare / edge
test('should pass when only the old runs miss values and needed repairs by hand', async () => {
  const out = await judge({ old: three({ dod: null, mutants: null, final: null, byHand: 2 }) });
  assert.equal(out.pass, true, failed(out).join(' | '));
});

// Compare / happy
// allow: Blank Compare
test('should exit 0 with one JSON line when compare reads records that record printed', t => {
  const dir = folder(t, { 'a.log': log(result(2.5, 420000)), 'verify.json': JSON.stringify({ dod: { covered: 5, total: 5 }, final: true, mutants: { killed: 4, total: 4 } }) });
  const made = cli(dir, 'record', '--skill', 'paired-agent-tdd', '--log', 'a.log', '--verify', 'verify.json');
  assert.equal(made.status, 0, made.stderr);
  writeFileSync(join(dir, 'r.json'), made.stdout);
  const r = cli(dir, 'compare', '--old', 'r.json', 'r.json', 'r.json', '--new', 'r.json', 'r.json', 'r.json', '--usd-max', '2.5', '--minutes-max', '7');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const out = oneLine(r);
  assert.deepEqual([out.pass, out.new], [true, { runs: 3, usd: 2.5, minutes: 7 }]);
});

// Compare / fail
// allow: Blank Compare
test('should exit 1 with one JSON line when compare gets a limit that is not met', t => {
  const { files, args } = sides(three(), three());
  const dir = folder(t, files);
  for (const limit of [['--usd-max', '2.4'], ['--minutes-max', '6.9']]) {
    const r = cli(dir, 'compare', ...args, ...limit);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.equal(oneLine(r).pass, false);
  }
});

// Compare / edge
test('should count the wait between the turns when one process prints a result for each turn', async () => {
  const { recordOf } = await load();
  const at = (stamp, more) => JSON.stringify({ type: 'system', ...more, ...stamp });
  const turns = [
    at({ written_at: '2027-01-01T10:00:00.000Z' }), at({ timestamp: '2027-01-01T10:01:00.000Z' }), at({ timestamp: 'not a time' }), result(1, 60000, 's'),
    at({ written_at: '2027-01-01T10:09:00.000Z' }), result(2, 30000, 's'),
  ];
  assert.deepEqual([recordOf({ skill: 'x', logs: [log(...turns)] })].map(r => [r.usd, r.minutes]), [[2, 9]]);
  assert.equal(recordOf({ skill: 'x', logs: [log(...turns), log(...turns)] }).minutes, 18, 'each process counts');
  assert.equal(recordOf({ skill: 'x', logs: [log(at({ timestamp: '2027-01-01T10:00:00.000Z' }), result(1, 60000, 's'))] }).minutes, 1, 'never less than the last turn');
});

// Compare / fail
// allow: Blank Compare
test('should exit 2 when a result line or a record has no cost or time', t => {
  const bare = JSON.stringify({ type: 'result', duration_ms: 5 }), dir = folder(t, { 'bad.jsonl': `${bare}\n` });
  const r = cli(dir, 'record', '--skill', 'x', '--log', 'bad.jsonl');
  assert.equal(r.status, 2);
  assert.match(oneLine(r).error, /total_cost_usd/);
  const { files, args } = sides(three(), [rec({ usd: null }), rec(), rec()]);
  const c = cli(folder(t, files), 'compare', ...args);
  assert.equal(c.status, 2);
  assert.match(oneLine(c).error, /usd or minutes/);
});

// Compare / fail
test('should fail when a new run counted no mutant at all', async () => {
  failsFor(await judge({ new: oneBad({ mutants: [0, 0] }) }), /mutants.*run 2/);
});

// Compare / fail
// allow: Blank Compare
test('should exit 2 and say what is wrong when an option or a record file is not usable', t => {
  const dir = folder(t, { 'a.log': log(result(1, 60000)), 'bad.json': 'not json', 'null.json': '5' });
  for (const [args, say] of [
    [[], /usage/], [['record', 'a.log'], /unexpected a\.log/], [['record', '--price', '1'], /unknown option --price/],
    [['record', '--skill', 'x', '--log'], /--log has no value/], [['compare', '--old', 'bad.json', '--new', 'bad.json'], /bad\.json is not JSON/],
    [['compare', '--old', 'null.json', '--new', 'null.json'], /no number for usd/],
  ]) {
    const r = cli(dir, ...args);
    assert.equal(r.status, 2, `${args.join(' ')}: ${r.stderr}`);
    assert.match(oneLine(r).error, say);
    assert.equal(oneLine(r).ok, false);
  }
});

// Compare / edge
test('should fail the limits and not crash when one side has no run', async () => {
  const out = (await load()).compareRuns({ old: [rec()], new: [], usdMax: 2.8, minutesMax: 7.5 });
  assert.deepEqual([out.pass, out.new.usd, out.new.minutes, out.new.runs], [false, null, null, 0]);
  assert.deepEqual(out.checks.filter(c => ['usd', 'minutes', 'runs'].includes(c.name)).map(c => c.pass), [false, false, false]);
});

// Compare / edge
// allow: Blank Compare
test('should print nothing when another program imports compare.mjs', () => {
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(new URL('./compare.mjs', import.meta.url).href)})`], { encoding: 'utf8' });
  assert.deepEqual([r.status, r.stdout, r.stderr], [0, '', '']);
});

// Compare / edge
test('should give 0 minutes and no repair by hand when the log has no time stamp and no count is given', async () => {
  const out = (await load()).recordOf({ skill: 'x', logs: [log(result(1, 0))] });
  assert.deepEqual([out.minutes, out.byHand], [0, 0]);
});
