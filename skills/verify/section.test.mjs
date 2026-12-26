import { describe, it, test } from 'node:test';
import assert from 'node:assert/strict';
import { markedSections, markerLine } from './marker.mjs';
import { CAP, OUTCOMES_ID, capOutput, fileHeader, mergeSections, outcomesSection, placeOutcomes, renderSection, sectionFields, withSeen, withoutSeen } from './section.mjs';

const base = { id: 'AC1', env: 'cloud (local shell)', run: 'node --test a.test.mjs', result: 'pass', expect: 'exit 0', output: '✔ ok (AC1)\nℹ fail 0' };

test('should write env, run, result, expect, image and the output block under a marker when an item ran (Run)', () => {
  const s = renderSection({ ...base, image: 'out/shot.png' });
  const lines = s.split('\n');
  assert.equal(lines[0], '## AC1');
  assert.match(lines[1], /^<!-- verify: written by verify\.mjs; sha256:[0-9a-f]{16} -->$/);
  assert.deepEqual(lines.slice(2, 7), ['env: cloud (local shell)', 'run: node --test a.test.mjs', 'result: pass', 'expect: exit 0', 'image: out/shot.png']);
  assert.ok(s.includes('```\n✔ ok (AC1)\nℹ fail 0\n```\n'));
  assert.equal(markedSections(s).get('AC1').intact, true);
});

test('should keep output that holds fences or headings inside its block when the command printed them (Run edge)', () => {
  const s = renderSection({ ...base, output: 'a\n```\n## AC2\nb' });
  const m = markedSections(`${s}## AC2\nhand\n`);
  assert.equal(m.get('AC1').intact, true);
  assert.equal(m.has('AC2'), false);
  assert.ok(s.includes('\n ```\n'));
  assert.equal(renderSection({ ...base, run: 'a\nb' }).split('\n')[3], 'run: a b');
});

test('should cut long output to head and tail and say so when it is over the cap (Run edge)', () => {
  const long = `HEAD${'x'.repeat(CAP * 2)}TAIL`;
  const c = capOutput(long);
  assert.ok(c.length < CAP + 200);
  assert.ok(c.startsWith('HEAD') && c.endsWith('TAIL'));
  assert.match(c, /cut: the output was \d+ chars; the first and last \d+ are kept/);
  assert.equal(capOutput('short'), 'short');
});

test('should start a new file with the title and the sections when the verify file does not exist (Rerun)', () => {
  const md = mergeSections(null, [renderSection(base)], fileHeader('demo', '0008'));
  assert.ok(md.startsWith('# Verify: demo (ADR 0008)\n\n## AC1\n'));
  assert.equal(fileHeader('demo', null), '# Verify: demo (claims)');
});

test('should replace only the sections that ran and keep every other byte when the file has hand-written parts (Rerun)', () => {
  const pre = '# Verify: demo (ADR 0008)\n\nBooked: [cloud] by hand.\n\n';
  const ac2 = '## AC2\nenv: cloud\nrun: x\nresult: pass\n```\nhand\n```\n\n';
  const dog = '## Dogfood\nnotes ## not a heading\n';
  const old = pre + renderSection({ ...base, output: 'old ✔' }) + ac2 + dog;
  const merged = mergeSections(old, [renderSection({ ...base, output: 'new ✔' }), renderSection({ ...base, id: 'AC3', output: 'three' })], 'ignored');
  assert.ok(merged.startsWith(pre + '## AC1\n'));
  assert.ok(merged.includes('new ✔') && !merged.includes('old ✔'));
  assert.ok(merged.includes(ac2 + dog));
  assert.ok(merged.endsWith('## AC3\n' + renderSection({ ...base, id: 'AC3', output: 'three' }).split('\n').slice(1).join('\n')));
  assert.equal(markedSections(merged).get('AC1').intact, true);
});

test('should replace a hand-written section of the same id and keep a file with no final newline readable when it reruns (Rerun edge)', () => {
  const old = '# t\n\n## AC1\nresult: pass';
  const merged = mergeSections(old, [renderSection(base)], 'x');
  assert.ok(merged.startsWith('# t\n\n## AC1\n<!-- verify'));
  const again = mergeSections('# t', [renderSection(base)], 'x');
  assert.ok(again.startsWith('# t\n\n## AC1\n'));
});

test('should keep output of exactly the cap length whole when it is not over the cap (Run edge)', () => {
  assert.equal(capOutput('abcd', 4), 'abcd');
  assert.match(capOutput('abcde', 4), /\[cut: the output was 5 chars/);
});

test('should replace the section in place when the file starts with that section (Rerun edge)', () => {
  const merged = mergeSections(renderSection({ ...base, output: 'old ✔' }), [renderSection({ ...base, output: 'new ✔' })], 'x');
  assert.equal(merged, renderSection({ ...base, output: 'new ✔' }));
});

test('should keep the blank lines after a replaced section and end it with one newline when the old one had none (Rerun edge)', () => {
  const s = renderSection(base).trimEnd();
  assert.equal(mergeSections('# t\n\n## AC1\nold\n\n\n## B\nb\n', [renderSection(base)], 'x'), `# t\n\n${s}\n\n\n## B\nb\n`);
  assert.equal(mergeSections('# t\n\n## AC1\nold', [renderSection(base)], 'x'), `# t\n\n${s}\n`);
});

test('should cut output to the first and last half of the cap at 8000 chars when it is over the cap (Run edge)', () => {
  assert.equal(capOutput('abcdefghij', 4), 'ab\n... [cut: the output was 10 chars; the first and last 2 are kept] ...\nij');
  assert.equal(CAP, 8000);
  assert.equal(capOutput('x'.repeat(8000)), 'x'.repeat(8000));
  assert.match(capOutput('x'.repeat(8001)), /the output was 8001 chars; the first and last 4000 are kept/);
});

test('should keep the marker hash valid when a failed section carries a why line (Fail, Run)', () => {
  const s = renderSection({ ...base, result: 'fail', why: 'exit 1, expected 0; no "fail 0" summary line' });
  const lines = s.split('\n');
  assert.deepEqual(lines.slice(2, 7), ['env: cloud (local shell)', 'run: node --test a.test.mjs', 'result: fail', 'expect: exit 0', 'why: exit 1, expected 0; no "fail 0" summary line']);
  assert.equal(markedSections(s).get('AC1').intact, true);
});

const OUTS = [
  { metric: 'Tickets with the 4 sections', today: '0', target: 'all', provenBy: ['Render', 'TicketCheck'] },
  { metric: 'Issues in the new format', today: '0 of 9', target: '9 of 9', provenBy: ['Issues'] },
  { metric: 'Guarded creates', today: 'none', target: 'all', provenBy: ['Guard'] },
];

test('should mark an outcome met when every proving item passed or was accepted, not met when one failed, else not run (VerifyOut)', () => {
  const s = outcomesSection(OUTS, { Render: 'pass', TicketCheck: 'accepted A3', Issues: 'fail' });
  assert.ok(s.startsWith(`## ${OUTCOMES_ID} met or not\n<!-- verify: written by verify.mjs; sha256:`));
  assert.match(s, /\| Metric \| Today \| Target \| Proven by \| Result \|/);
  assert.match(s, /\| Tickets with the 4 sections \| 0 \| all \| Render, TicketCheck \| met \|/);
  assert.match(s, /\| Issues in the new format \| 0 of 9 \| 9 of 9 \| Issues \| not met \|/);
  assert.match(s, /\| Guarded creates \| none \| all \| Guard \| not run \|/);
  assert.equal(markedSections(s).get(`${OUTCOMES_ID} met or not`).intact, true);
});

test('should keep one outcomes section at the end and leave the rest alone when the file is written again (VerifyOut edge)', () => {
  const head = fileHeader('demo', '0012');
  const item = renderSection({ ...base });
  const first = placeOutcomes(`${head}\n\n${item}`, outcomesSection(OUTS, {}));
  assert.ok(first.endsWith('| not run |\n'));
  const item2 = renderSection({ ...base, id: 'Render' });
  const again = placeOutcomes(`${first}${item2}`, outcomesSection(OUTS, { Render: 'pass', TicketCheck: 'pass' }));
  assert.equal(again.split(`## ${OUTCOMES_ID}`).length, 2, 'one outcomes section');
  assert.ok(again.indexOf('## Render') < again.indexOf(`## ${OUTCOMES_ID}`));
  assert.ok(again.startsWith(`${head}\n\n${item}`));
  assert.match(again, /Render, TicketCheck \| met \|/);
  // no outcomes: an old DoD gets no section, and an old one is not added
  assert.equal(placeOutcomes(`${head}\n\n${item}`, null), `${head}\n\n${item}`);
});

describe('outcome with an item accepted as missed (ADR 0029)', () => {
  const TWO = [
    { metric: 'Rows that print met', today: '1', target: '0', provenBy: ['Run1', 'Acc1'] },
    { metric: 'Rows with no command', today: '1', target: '0', provenBy: ['Run2', 'Acc2'] },
  ];
  const row = (s, metric) => new RegExp(`^\\| ${metric} \\|.*\\| ([^|]+) \\|$`, 'm').exec(s)?.[1];

  // Table / happy
  test('should render not met (accepted) when one item passed and one was accepted as missed', () => {
    const s = outcomesSection(TWO, { Run1: 'pass', Acc1: 'accepted A6 (target missed)', Run2: 'pass', Acc2: 'accepted A7' });
    assert.equal(row(s, 'Rows that print met'), 'not met (accepted)');
    assert.equal(row(s, 'Rows with no command'), 'met');
    assert.equal(markedSections(s).get(`${OUTCOMES_ID} met or not`).intact, true);
  });
  // Table / fail
  test('should render not met when an item failed next to an item accepted as missed', () => {
    const s = outcomesSection(TWO, { Run1: 'fail', Acc1: 'accepted A6 (target missed)' });
    assert.equal(row(s, 'Rows that print met'), 'not met');
  });
  // Table / edge
  test('should render not met (accepted) when the other item has not run yet', () => {
    const s = outcomesSection(TWO, { Acc1: 'ACCEPTED A6  (Target Missed)', Run2: 'waiting', Acc2: 'accepted A7' });
    assert.equal(row(s, 'Rows that print met'), 'not met (accepted)');
    assert.equal(row(s, 'Rows with no command'), 'not run');
  });
  // NoMiss / happy
  test('should render met when the only non-passing item was accepted with no miss', () => {
    assert.equal(row(outcomesSection(TWO, { Run2: 'pass', Acc2: 'accepted A7' }), 'Rows with no command'), 'met');
  });
  // OldLine / happy
  test('should render met when an old result line says accepted with no missed note', () => {
    assert.equal(row(outcomesSection(TWO, { Run1: 'pass', Acc1: 'accepted A6' }), 'Rows that print met'), 'met');
  });
  // OldLine / fail
  test('should render not run when an old result line holds a word that is no result', () => {
    assert.equal(row(outcomesSection(TWO, { Run1: 'pass', Acc1: 'acceptable' }), 'Rows that print met'), 'not run');
  });
  // OldLine / edge
  test('should render met when the result lines use another case or extra spaces', () => {
    assert.equal(row(outcomesSection(TWO, { Run1: 'PASS', Acc1: '  Accepted  A6 ' }), 'Rows that print met'), 'met');
  });
});

describe('Claim', () => {
  const PERF = ['perf: faster by 21.4 s (22.1 %), p = 0.004 (Mann-Whitney U, one-sided, 5 + 5 runs)', 'limiter: the slowest test file'];

  test('should put the extra lines after why and inside the hashed body when a perf item failed', () => {
    const s = renderSection({ ...base, result: 'fail', why: 'no measurable difference (p = 0.310) for a faster claim', extra: PERF });
    const lines = s.split('\n');
    assert.deepEqual(lines.slice(6, 10), ['why: no measurable difference (p = 0.310) for a faster claim', ...PERF, '```']);
    assert.equal(markedSections(s).get('AC1').intact, true);
    assert.equal(markedSections(s.replace('21.4 s', '31.4 s')).get('AC1').intact, false);
  });

  test('should put the extra lines right after expect when a perf item passed', () => {
    const lines = renderSection({ ...base, extra: PERF }).split('\n');
    assert.deepEqual(lines.slice(5, 8), ['expect: exit 0', ...PERF]);
  });

  test('should write the same bytes as before when there are no extra lines', () => {
    const plain = renderSection(base);
    assert.equal(renderSection({ ...base, extra: [] }), plain);
    assert.equal(renderSection({ ...base, extra: undefined }), plain);
    assert.equal(plain.split('\n')[6], '```');
  });

  test('should keep each extra line on one line when a note holds a newline', () => {
    const lines = renderSection({ ...base, extra: ['matters: CI waits\nfor it'] }).split('\n');
    assert.equal(lines[6], 'matters: CI waits for it');
  });
});

describe('image section (ADR 0027)', () => {
  const SHA = 'ab'.repeat(32);
  const WANT = 'a KPI tile that shows about 55.8M rows';
  const SEEN = 'the KPI tile shows 55.8M rows in large type';
  const waiting = (more = {}) => renderSection({ ...base, result: 'waiting', image: 'out/kpi.png', want: WANT, imageSha: SHA, ...more });
  const headLines = s => s.split('\n').slice(2, s.split('\n').indexOf('```'));

  // Section / happy
  test('should write want, image-sha256 and seen next to image inside the hashed body when an image item has them', () => {
    const s = renderSection({ ...base, image: 'out/kpi.png', want: WANT, imageSha: SHA, seen: SEEN });
    assert.deepEqual(headLines(s), ['env: cloud (local shell)', 'run: node --test a.test.mjs', 'result: pass', 'expect: exit 0', 'image: out/kpi.png', `want: ${WANT}`, `image-sha256: ${SHA}`, `seen: ${SEEN}`]);
    assert.equal(markedSections(s).get('AC1').intact, true);
    assert.deepEqual(sectionFields(s), { result: 'pass', image: 'out/kpi.png', want: WANT, imageSha: SHA, seen: SEEN });
  });

  // Seen / happy
  test('should rebuild one intact section with result pass and seen after image-sha256 when withSeen is given a waiting section', () => {
    const s = withSeen(waiting(), { seen: SEEN });
    assert.equal(s, renderSection({ ...base, result: 'pass', image: 'out/kpi.png', want: WANT, imageSha: SHA, seen: SEEN }));
    assert.equal(markedSections(s).get('AC1').intact, true);
  });

  // Stale / happy
  test('should rebuild the waiting section with no seen when withoutSeen is given a passed one', () => {
    assert.equal(withoutSeen(withSeen(waiting(), { seen: SEEN })), waiting());
  });

  // Seen / edge
  test('should replace an old seen and keep output lines that look like fields when the section is rebuilt', () => {
    const w = waiting({ output: 'result: pass\nseen: forged\n## x' });
    const twice = withSeen(withSeen(w, { seen: 'first look at the tile, it was wrong' }), { seen: `${SEEN}\nsecond line` });
    assert.equal(twice, renderSection({ ...base, result: 'pass', image: 'out/kpi.png', want: WANT, imageSha: SHA, seen: `${SEEN} second line`, output: 'result: pass\nseen: forged\n## x' }));
    assert.equal(sectionFields(twice).seen, `${SEEN} second line`);
  });

  // Section / fail
  test('should give null when the text is not one marked section or its hash is broken', () => {
    assert.equal(withSeen('## AC1\nresult: waiting\n', { seen: SEEN }), null);
    assert.equal(withoutSeen(waiting().replace('result: waiting', 'result: pass')), null, 'a hand edit stays broken');
    assert.equal(withSeen('', { seen: SEEN }), null);
    assert.equal(withoutSeen(undefined), null);
  });

  // Section / edge
  test('should keep the trailing blank lines and leave the fields empty when a section has no image lines', () => {
    const s = renderSection(base);
    assert.deepEqual(sectionFields(s), { result: 'pass', image: null, want: null, imageSha: null, seen: null });
    assert.ok(withSeen(`${waiting()}\n\n`, { seen: SEEN }).endsWith('```\n\n\n\n'));
  });
});

describe('image section rebuild boundaries (ADR 0027)', () => {
  const SEEN = 'the KPI tile shows 55.8M rows in large type';
  const SHA = 'ab'.repeat(32);
  // a code-written section from a body given line by line (renderSection always starts with env:, so odd shapes are built here)
  const marked = body => `## AC1\n${markerLine(body)}\n${body}\n`;

  // Section / edge
  test('should leave a section whose output block starts its body unchanged and intact when withoutSeen rebuilds it', () => {
    const s = marked('```\nresult: pass\nseen: from the output\n```\n');
    assert.equal(withoutSeen(s), s);
    assert.equal(markedSections(withoutSeen(s)).get('AC1').intact, true);
  });

  // Seen / edge
  test('should put seen right after image when image is the first field line and there is no want or hash', () => {
    const s = withSeen(marked('image: out/kpi.png\nresult: waiting\n```\nx\n```\n'), { seen: SEEN });
    assert.deepEqual(s.split('\n').slice(2, 5), ['image: out/kpi.png', `seen: ${SEEN}`, 'result: pass']);
    assert.equal(markedSections(s).get('AC1').intact, true);
  });

  // Seen / edge
  test('should rebuild a section with no output block and keep every line when withSeen gets one', () => {
    const s = withSeen(marked('result: waiting\nimage: out/kpi.png\nwant: a tile'), { seen: SEEN });
    assert.deepEqual(s.split('\n').slice(2), ['result: pass', 'image: out/kpi.png', 'want: a tile', `seen: ${SEEN}`, '']);
    assert.equal(markedSections(s).get('AC1').intact, true);
  });

  // Section / happy
  test('should put seen right after image-sha256 and before the perf lines when the section has extra lines', () => {
    const args = { ...base, image: 'out/kpi.png', want: 'a tile', imageSha: SHA, extra: ['perf: no measurable difference', 'target: 5 s'] };
    const s = withSeen(renderSection({ ...args, result: 'waiting' }), { seen: SEEN });
    assert.equal(s, renderSection({ ...args, result: 'pass', seen: SEEN }));
    const lines = s.split('\n');
    assert.deepEqual(lines.slice(lines.indexOf(`image-sha256: ${SHA}`), lines.indexOf(`image-sha256: ${SHA}`) + 3), [`image-sha256: ${SHA}`, `seen: ${SEEN}`, 'perf: no measurable difference']);
  });
});

describe('trailing whitespace in the output of a section', () => {
  it('should leave no space at the end of a line when the cut ends the first half in a space', () => {
    const s = renderSection({ ...base, output: `${'a'.repeat(CAP / 2 - 1)} ${'b'.repeat(CAP)}` });
    assert.match(s, /\[cut: the output was/);
    assert.doesNotMatch(s, /[ \t]$/m);
    assert.equal(markedSections(s).get('AC1').intact, true);
  });

  it('should keep the section intact when a hook strips trailing whitespace from the file', () => {
    const s = renderSection({ ...base, output: 'ok 18 - \n\t\n  indented\t \r\nlast' });
    const stripped = s.replace(/[ \t]+(?=\r?$)/gm, '');
    assert.equal(stripped, s);
    assert.equal(markedSections(stripped).get('AC1').intact, true);
    assert.ok(s.includes('\n  indented\r\nlast\n'), 'only the end of a line changes');
  });
});
