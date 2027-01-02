// Unit (ADR 0054): one reason for many cases, the number that it must carry, the short Cases section and what of it is open.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { applyReasons, caseList, casesSection, openCases } from './cases.mjs';
import { markedSections, markerLine } from './marker.mjs';
import { openThings } from './realrun.mjs';

const WHY = 'the disk cannot be made full', WIN = 'only Windows comes here';
const row = (line, c = 'true', more = {}) => ({ file: 'src/a.mjs', line, text: `x${line}`, case: c, runs: [], told: true, ...more });
const ran = (line, c, ...runs) => row(line, c, { runs });
const meta = { commit: 'abc1234' };
const NOT_CHECKED = 'Cases: the cases were not checked: verify.mjs run';
/** The section without its marker line, after a check that the marker fits. */
const shown = (rows, more = meta) => {
  const s = casesSection(rows, more);
  assert.equal(markedSections(s).get('Cases:').intact, true);
  return s.split('\n').filter((l, i) => i !== 1).join('\n').trimEnd();
};
const section = (...lines) => ['## Cases:', ...lines, '```'].join('\n');
/** The errors, and the reason of each row (null when it has none). */
const given = (rows, ...entries) => {
  const got = applyReasons(rows, entries);
  return { errors: got.errors, reasons: got.rows.map(r => r.reason ?? null) };
};
const refused = (rows, entry, error) => assert.deepEqual(given(rows, entry), { errors: [error], reasons: rows.map(() => null) });
/** A section as an earlier version wrote it, with a marker that fits. */
const oldSection = (result, ...lines) => {
  const body = [`result: ${result}`, 'commit: abc1234', '```', ...lines, '```', ''].join('\n');
  return `## Cases:\n${markerLine(body)}\n${body}\n`;
};

describe('the short section', () => {
  // ShortCases / happy
  test('should list only the cases with no real run when other cases ran', () => {
    const rows = [ran(1, 'true', 'AC1'), row(2, 'true', { reason: WHY }), row(3, 'false', { told: false }), ran(4, 'false', 'T1', 'T2'), row(5, 'false', { reason: WIN }), row(6, 'true', { reason: WHY }), row(7, 'no round', { told: false })];
    assert.equal(shown(rows), section(
      'result: pass', 'commit: abc1234', 'ran: 2 of 7 cases had a real run (all cases: cases.txt in the run folder)', '```',
      `2 cases, no real run: ${WHY}`, '  src/a.mjs:2 "x2" true', '  src/a.mjs:6 "x6" true',
      `1 case, no real run: ${WIN}`, '  src/a.mjs:5 "x5" false',
      '2 cases cannot be told from the run counts', '  src/a.mjs:3 "x3" false', '  src/a.mjs:7 "x7" no round',
    ));
  });

  // ShortCases / fail
  test('should put the open cases first with no indent when other cases have a reason or cannot be told', () => {
    const rows = [row(1, 'true', { reason: WHY }), row(2, 'true', { told: false }), row(3), row(4, 'false')];
    assert.equal(shown(rows), section(
      'result: fail', 'commit: abc1234', 'ran: 0 of 4 cases had a real run (all cases: cases.txt in the run folder)', '```',
      'src/a.mjs:3 "x3" true: no real run and no reason', 'src/a.mjs:4 "x4" false: no real run and no reason',
      `1 case, no real run: ${WHY}`, '  src/a.mjs:1 "x1" true',
      '1 case cannot be told from the run counts', '  src/a.mjs:2 "x2" true',
    ));
  });

  // ShortCases / edge
  test('should say that every case had a real run when none is left to list', () => {
    assert.equal(shown([ran(1, 'true', 'AC1')]), section('result: pass', 'commit: abc1234', 'ran: 1 of 1 cases had a real run (all cases: cases.txt in the run folder)', '```', 'every case had a real run'));
  });

  // ShortCases / edge
  test('should count a case as ran when one run reached it and another could not tell', () => {
    assert.equal(shown([row(1, 'true', { runs: ['AC1'], told: false })]), section('result: pass', 'commit: abc1234', 'ran: 1 of 1 cases had a real run (all cases: cases.txt in the run folder)', '```', 'every case had a real run'));
  });

  // ShortCases / edge
  test('should write the ran line, the notes and then the errors when the section has all three', () => {
    assert.equal(shown([ran(1, 'true', 'AC1')], { ...meta, notes: ['first', 'second'], errors: ['cases: src/b.mjs covers no open case: remove the entry'] }), section(
      'result: fail', 'commit: abc1234', 'ran: 1 of 1 cases had a real run (all cases: cases.txt in the run folder)', 'note: first', 'note: second',
      'cases: src/b.mjs covers no open case: remove the entry', '```', 'every case had a real run',
    ));
  });

  // ShortCases / edge
  test('should write no ran line when there are no rows', () => {
    assert.equal(shown([]), section('result: pass', 'commit: abc1234', '```', 'no new condition on the changed lines'));
    assert.equal(shown([], { ...meta, notes: ['no skill'], result: 'not checked' }), section('result: not checked', 'commit: abc1234', 'note: no skill', '```'));
  });

  // ShortCases / edge
  test('should keep a reason on one line when it has line breaks and many spaces', () => {
    const why = 'nobody books\n\n```\n  src/a.mjs:9 "x"   true: no real run and no reason';
    const s = shown([row(1, 'true', { reason: why })]);
    assert.equal(s.split('\n')[5], '1 case, no real run: nobody books ``` src/a.mjs:9 "x" true: no real run and no reason');
    assert.deepEqual(openCases(casesSection([row(1, 'true', { reason: why })], meta)), []);
  });
});

describe('the full list', () => {
  // ShortCases / happy
  test('should give one line for each case in the order of the rows when they end in different ways', () => {
    const rows = [row(1), ran(2, 'false', 'AC1', 'T1'), row(3, 'true', { reason: WHY }), row(4, 'no round', { told: false })];
    assert.equal(caseList(rows), [
      'src/a.mjs:1 "x1" true: no real run and no reason', 'src/a.mjs:2 "x2" false: AC1, T1',
      'src/a.mjs:3 "x3" true: no real run (the disk cannot be made full)', 'src/a.mjs:4 "x4" no round: cannot be told', '',
    ].join('\n'));
  });

  // ShortCases / edge
  test('should keep one line for a case when its reason has a line break', () => {
    assert.equal(caseList([row(1, 'true', { reason: 'the disk\ncannot be made full' })]), 'src/a.mjs:1 "x1" true: no real run (the disk cannot be made full)\n');
  });
});

describe('what is open', () => {
  // OpenShut / happy
  test('should give nothing open when each case ran, has a reason or cannot be told', () => {
    assert.deepEqual(openCases(casesSection([ran(1, 'true', 'AC1'), row(2, 'true', { reason: WHY }), row(3, 'true', { told: false })], meta)), []);
  });

  // OpenShut / fail
  test('should give the line of each open case and each wrong entry when the section is short', () => {
    const error = 'cases: src/b.mjs covers no open case: remove the entry';
    const md = `# Verify\n\n${casesSection([row(1), row(2, 'true', { reason: WHY }), row(3, 'false')], { ...meta, errors: [error] })}`;
    assert.deepEqual(openCases(md), [error, 'src/a.mjs:1 "x1" true: no real run and no reason', 'src/a.mjs:3 "x3" false: no real run and no reason']);
  });

  // OpenShut / edge
  test('should read only the open case as open when texts and reasons hold the words of an open line', () => {
    const text = 'say("a: no real run and no reason") ? "b" : "cases: c"', odd = (line, more) => row(line, 'true', { text, ...more });
    const rows = [odd(1, { reason: 'they wrote: no real run and no reason' }), odd(2, { told: false }), odd(3, { runs: ['AC1'] }), odd(4)];
    assert.deepEqual(openCases(casesSection(rows, meta)), [`src/a.mjs:4 "${text}" true: no real run and no reason`]);
    assert.deepEqual(openCases(casesSection(rows.slice(0, 3), meta)), []);
  });

  // OpenShut / edge
  test('should ask for a new run when a line of the short section was taken out by hand', () => {
    const md = casesSection([row(1), row(2, 'true', { reason: WHY })], meta);
    assert.deepEqual(openCases(md.replace('src/a.mjs:1 "x1" true: no real run and no reason\n', '')), ['Cases: the section was edited by hand: run verify again']);
  });

  // NoCases / fail
  test('should say that the cases were not checked when the verify file has no Cases section', () => {
    assert.deepEqual(openCases('# Verify\n\n## AC1\nresult: pass\n'), [NOT_CHECKED]);
    assert.deepEqual(openCases(''), [NOT_CHECKED]);
  });

  // NoCases / edge
  test('should say that the cases were not checked when only the marker is gone or the heading is in an output', () => {
    const md = casesSection([ran(1, 'true', 'AC1')], meta);
    assert.deepEqual(openCases(md.replace(/^<!-- verify.*\n/m, '')), [NOT_CHECKED]);
    assert.deepEqual(openCases(`## AC1\nresult: pass\n\`\`\`\n${md.split('\n').slice(0, 3).join('\n')}\n\`\`\`\n`), [NOT_CHECKED]);
  });

  // NoCases / happy
  test('should ask for the section only when the cases check is on', () => {
    const on = { real: false, cases: true, bugs: false };
    assert.deepEqual(openThings('# Verify\n', {}, on, '/nowhere'), [NOT_CHECKED]);
    assert.deepEqual(openThings(casesSection([], meta), {}, on, '/nowhere'), []);
    assert.deepEqual(openThings('# Verify\n', {}, { ...on, cases: false }, '/nowhere'), []);
  });
});

describe('a section of an earlier version', () => {
  // OldFiles / happy
  test('should give nothing open when the full list has a run, a reason or cannot be told on each line', () => {
    // the bytes that plugin 2.48.0 wrote, with its own hash
    const md = '## Cases:\n<!-- verify: written by verify.mjs; sha256:cc28014decafcb02 -->\nresult: pass\ncommit: abc1234\n```\nsrc/a.mjs:12 "a" true: AC1, T1\nsrc/a.mjs:12 "a" false: no real run (the disk cannot be made full)\nsrc/a.mjs:14 "list" no round: cannot be told\n```\n\n';
    assert.deepEqual(openCases(md), []);
  });

  // OldFiles / fail
  test('should give the open lines and the wrong entries when the full list holds them', () => {
    const open = 'src/a.mjs:20 "b" true: no real run and no reason', error = 'cases: src/a.mjs:99 true is not a case of this change';
    const body = ['result: fail', error, '```', 'src/a.mjs:12 "a" true: AC1', open, '```', ''].join('\n');
    assert.deepEqual(openCases(`## Cases:\n${markerLine(body)}\n${body}\n`), [error, open]);
  });

  // OldFiles / edge
  test('should not read a case as open when its text or its reason holds the words of an open line', () => {
    const md = oldSection('pass', 'src/a.mjs:1 "a: no real run and no reason" true: AC1', 'src/a.mjs:2 "b" true: no real run (they wrote: no real run and no reason)');
    assert.deepEqual(openCases(md), []);
  });

  // OldFiles / happy
  test('should take an entry of one place with no count when the plan is one of today', () => {
    assert.deepEqual(given([row(1), row(1, 'false'), row(2)], { at: 'src/a.mjs:1', case: 'true', why: WHY }), { errors: [], reasons: [WHY, null, null] });
  });

  // OldFiles / edge
  test('should take one entry with no count when two conditions of one line have the same side', () => {
    assert.deepEqual(given([row(1), row(1, 'true', { text: 'other' })], { at: 'src/a.mjs:1', case: 'true', why: WHY }), { errors: [], reasons: [WHY, WHY] });
  });
});

describe('one reason for many cases', () => {
  // OneReason / happy
  test('should cover each open case of a file when a reason names the file or a range of its lines', () => {
    const other = more => ({ ...row(10), ...more });
    const rows = [row(9), row(10), row(25, 'false'), row(40), row(41), ran(20, 'true', 'AC1'), other({ file: 'src/a.mjs.bak' }), other({ file: 'lib/src/a.mjs' })];
    assert.deepEqual(given(rows, { at: 'src/a.mjs', count: 5, why: WHY }), { errors: [], reasons: [WHY, WHY, WHY, WHY, WHY, null, null, null] });
    assert.deepEqual(given(rows, { at: 'src/a.mjs:10-40', count: 3, why: WHY }), { errors: [], reasons: [null, WHY, WHY, WHY, null, null, null, null] });
  });

  // OneReason / happy
  test('should cover only one side when the entry of a file or a range has a case', () => {
    const rows = [row(1), row(1, 'false'), row(5), row(9)];
    assert.deepEqual(given(rows, { at: 'src/a.mjs', case: 'true', count: 3, why: WHY }), { errors: [], reasons: [WHY, null, WHY, WHY] });
    assert.deepEqual(given(rows, { at: 'src/a.mjs:1-5', case: 'true', count: 2, why: WHY }), { errors: [], reasons: [WHY, null, WHY, null] });
  });

  // OneReason / happy
  test('should cover both sides of a line when the entry of one place has no case', () => {
    assert.deepEqual(given([row(1), row(1, 'false'), row(2)], { at: 'src/a.mjs:1', count: 2, why: WHY }), { errors: [], reasons: [WHY, WHY, null] });
  });

  // OneReason / edge
  test('should give a place its own reason first when an entry of its file stands before it in the plan', () => {
    const got = given([row(1), row(2), row(3)], { at: 'src/a.mjs', count: 2, why: WHY }, { at: 'src/a.mjs:2', case: 'true', why: WIN });
    assert.deepEqual(got, { errors: [], reasons: [WHY, WIN, WHY] });
  });

  // OneReason / edge
  test('should give a case to the first entry of the plan when a range and a file both hold it', () => {
    const range = { at: 'src/a.mjs:1-2', count: 2, why: WIN }, file = count => ({ at: 'src/a.mjs', count, why: WHY }), rows = [row(1), row(2), row(3)];
    assert.deepEqual(given(rows, range, file(1)), { errors: [], reasons: [WIN, WIN, WHY] });
    assert.deepEqual(given(rows, file(3), range), { errors: ['cases: src/a.mjs:1-2 covers no open case: remove the entry'], reasons: [WHY, WHY, WHY] });
  });

  // OneReason / edge
  test('should leave its cases to the next entry when an entry before it is refused', () => {
    const file = { at: 'src/a.mjs', count: 2, why: WHY };
    assert.deepEqual(given([row(1), row(2)], { at: 'src/a.mjs:1', case: 'true', why: 'too short' }, file), { errors: ['cases: src/a.mjs:1 true needs why (3 words or more)'], reasons: [WHY, WHY] });
    assert.deepEqual(given([row(1), row(2)], { at: 'src/a.mjs:1-2', count: 1, why: WIN }, file), { errors: ['cases: src/a.mjs:1-2 says 1 case and covers 2 now: read the new ones, then write "count": 2'], reasons: [WHY, WHY] });
  });

  // OneReason / fail
  test('should refuse the entry when it covers no open case', () => {
    const rows = [ran(1, 'true', 'AC1'), row(3, 'true', { told: false })], none = at => `cases: ${at} covers no open case: remove the entry`;
    for (const at of ['src/a.mjs', 'src/a.mjs:1-3', 'src/a.mjs:1', 'src/b.mjs', 'src']) refused(rows, { at, count: 1, why: WHY }, none(at));
    refused(rows, { at: 'src/a.mjs', case: 'true', count: 1, why: WHY }, none('src/a.mjs true'));
  });

  // OneReason / fail
  test('should cover no open case when the range goes down or is not made of numbers', () => {
    for (const at of ['src/a.mjs:40-10', 'src/a.mjs:a-b', 'src/a.mjs:10-', 'src/a.mjs:-40']) refused([row(10), row(20), row(40)], { at, count: 3, why: WHY }, `cases: ${at} covers no open case: remove the entry`);
  });

  // OneReason / fail
  test('should refuse the entry of a file when its why has fewer than 3 words', () => {
    for (const why of ['no disk', undefined, 7]) refused([row(1)], { at: 'src/a.mjs', count: 1, why }, 'cases: src/a.mjs needs why (3 words or more)');
  });

  // OneReason / edge
  test('should not count or cover a case that cannot be told when the entry names its file', () => {
    assert.deepEqual(given([row(1), row(2, 'true', { told: false })], { at: 'src/a.mjs', count: 1, why: WHY }), { errors: [], reasons: [WHY, null] });
  });
});

describe('the number of cases of a reason', () => {
  const file = count => ({ at: 'src/a.mjs', count, why: WHY });

  // CaseCount / happy
  test('should pass the section and show the number when the count of the entry is right', () => {
    const got = applyReasons([row(1), row(2), ran(3, 'true', 'AC1')], [file(2)]);
    assert.equal(shown(got.rows, { ...meta, errors: got.errors }), section(
      'result: pass', 'commit: abc1234', 'ran: 1 of 3 cases had a real run (all cases: cases.txt in the run folder)', '```',
      `2 cases, no real run: ${WHY}`, '  src/a.mjs:1 "x1" true', '  src/a.mjs:2 "x2" true',
    ));
  });

  // CaseCount / fail
  test('should say the old and the new number when the entry covers more or fewer cases now', () => {
    refused([row(1), row(2), row(3)], file(2), 'cases: src/a.mjs says 2 cases and covers 3 now: read the new ones, then write "count": 3');
    refused([row(1)], file(2), 'cases: src/a.mjs says 2 cases and covers 1 now: read the new ones, then write "count": 1');
    refused([row(1), row(2)], file(1), 'cases: src/a.mjs says 1 case and covers 2 now: read the new ones, then write "count": 2');
    refused([row(1), row(1, 'false'), row(2)], { ...file(1), case: 'true' }, 'cases: src/a.mjs true says 1 case and covers 2 now: read the new ones, then write "count": 2');
  });

  // CaseCount / fail
  test('should ask for the count when the entry has none or it is not a whole number above 0', () => {
    for (const count of [undefined, null, 0, -2, 1.5, '2', true]) refused([row(1), row(2)], file(count), 'cases: src/a.mjs covers 2 open cases: read them, then write "count": 2');
    refused([row(1)], file(undefined), 'cases: src/a.mjs covers 1 open case: read it, then write "count": 1');
    refused([row(1)], { at: 'src/a.mjs:1', why: WHY }, 'cases: src/a.mjs:1 covers 1 open case: read it, then write "count": 1');
  });

  // CaseCount / edge
  test('should check the count of one place and side when the entry gives it', () => {
    const rows = [row(1), row(1, 'true', { text: 'other' })], place = count => ({ at: 'src/a.mjs:1', case: 'true', count, why: WHY });
    assert.deepEqual(given(rows, place(2)), { errors: [], reasons: [WHY, WHY] });
    refused(rows, place(3), 'cases: src/a.mjs:1 true says 3 cases and covers 2 now: read the new ones, then write "count": 2');
  });
});

// OneReason / fuzz
test('should give a reason only to rows that no run reached when the entries are random', () => {
  let seed = 0x2f6e2b1;
  const rand = k => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) % k; }, pick = list => list[rand(list.length)];
  const rows = [row(1), row(1, 'false'), ran(2, 'true', 'AC1'), row(3), row(4, 'true', { told: false })];
  for (let i = 0; i < 500; i++) {
    const entries = Array.from({ length: rand(4) }, () => ({ at: pick(['src/a.mjs', 'src/a.mjs:1-3', 'src/a.mjs:3-1', 'src/a.mjs:3', 'src/a.mjs:', ':', '', null, 7]), case: pick([undefined, 'true', 'false', null]), count: pick([1, 2, 3, 0, '1', undefined, {}]), why: pick([WHY, WIN, 'no', null]) }));
    const got = applyReasons(rows, entries), at = JSON.stringify(entries);
    assert.deepEqual(got.rows.map(r => ({ ...r, reason: undefined })), rows.map(r => ({ ...r, reason: undefined })), at);
    assert.deepEqual([got.rows[2].reason, got.rows[4].reason], [undefined, undefined], at);
    assert.ok(got.errors.every(e => e.startsWith('cases: ')) && got.errors.length <= entries.length, at);
  }
});
