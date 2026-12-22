// Integration: verify.mjs run and record with a numeric expect (ADR 0032): the issue cases, the section lines and remote entries.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { KPI_WHY, NODE_WHY, VERIFY_FILE, kpi, nodes, opened, prints } from './number-fixture.mjs';

describe('the issue cases', () => {
  // Cases / happy
  it('should pass both issue cases when the sizes are right', async () => {
    const s = await opened(['Kpi', 'Merge']);
    s.plan([kpi('Kpi', '55,800,000'), nodes('Merge', '6,300', { baseline: { run: prints('nodes: 6,348') }, dropMaxPercent: 5 })]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.deepEqual(r.out.passed, ['Kpi', 'Merge']);
  });

  // Cases / fail
  it('should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes', async () => {
    const s = await opened(['Kpi', 'Merge']);
    s.plan([kpi('Kpi', '646,418'), nodes('Merge', '587', { baseline: { run: prints('nodes: 6,348') }, dropMaxPercent: 5 })]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.failed, [
      { id: 'Kpi', why: ['number 646,418 is outside [50,000,000, 60,000,000]'] },
      { id: 'Merge', why: ['number 587 is 90.75% below baseline 6,348 (drop limit 5%)'] },
    ]);
  });

  // Cases / edge
  it('should fail the drop case with a plan number baseline too when no baseline command is given', async () => {
    const s = await opened(['Merge']);
    s.plan([nodes('Merge', '587', { baseline: 6348, dropMaxPercent: 5 })]);
    const r = await s.cli(['run']);
    assert.deepEqual(r.out.failed, [{ id: 'Merge', why: ['number 587 is 90.75% below baseline 6,348 (drop limit 5%)'] }]);
    assert.match(s.sec('Merge'), /^baseline: 6,348 \(plan\)$/m);
  });
});

describe('the section of a number check', () => {
  // Section / happy
  it('should show the check on the expect line and the value on the number line when the item passes', async () => {
    const s = await opened(['Kpi']);
    s.plan([kpi('Kpi', '55,800,000')]);
    await s.cli(['run']);
    const sec = s.sec('Kpi');
    assert.match(sec, /^result: pass$/m);
    assert.ok(sec.includes(`\nexpect: exit 0; text "total:"; number /total: ([\\d,]+)/ in [50,000,000, 60,000,000]; why: ${KPI_WHY}\n`), sec);
    assert.match(sec, /^number: 55,800,000$/m);
    assert.equal((await s.cli(['status'])).out.items[0].intact, true);
  });

  // Section / fail
  it('should show the value, the baseline and the change on the number line when the item fails', async () => {
    const s = await opened(['Merge']);
    s.plan([nodes('Merge', '587', { baseline: { run: prints('nodes: 6,348') }, dropMaxPercent: 5 })]);
    await s.cli(['run']);
    const sec = s.sec('Merge');
    assert.match(sec, /^result: fail$/m);
    assert.match(sec, /^number: 587; baseline 6,348; change -90\.75%$/m);
    assert.match(sec, /^baseline: try 1 6,348$/m);
    assert.match(sec, /drop <= 5% vs baseline of printf/);
  });

  // Section / edge
  it('should break the section when a hand edit changes the value on the number line', async () => {
    const s = await opened(['Kpi']);
    s.plan([kpi('Kpi', '55,800,000')]);
    await s.cli(['run']);
    const file = VERIFY_FILE(s.repo);
    writeFileSync(file, s.md().replace('number: 55,800,000', 'number: 55,800,001'));
    const st = await s.cli(['status']);
    assert.equal(st.out.items.find(i => i.id === 'Kpi').intact, false);
  });
});

describe('a remote entry with a number', () => {
  const remote = (number, more = {}) => ({ id: 'Rem', env: 'cloud', run: 'node merge.mjs', expect: 'nodes:', remote: true, approved: 'A1', number: { from: '/nodes: ([\\d,]+)/', why: NODE_WHY, ...number }, ...more });
  const openedRemote = async number => {
    const s = await opened(['Rem']);
    writeFileSync(join(s.run, 'answers.md'), 'A1: yes, run it on my machine\n');
    s.plan([remote(number)]);
    return s;
  };
  const record = (s, output) => s.cli(['record', '--id', 'Rem', '--from', 'Remote Control on nut-wsl', '--exit', '0'], { stdin: output });

  // Remote / happy
  it('should check the recorded output against the number baseline when record runs', async () => {
    const s = await openedRemote({ baseline: 6348, dropMaxPercent: 5 });
    const r = await record(s, 'nodes: 6,348\n');
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.match(s.sec('Rem'), /^number: 6,348; baseline 6,348; change 0%$/m);
    assert.match(s.sec('Rem'), /^baseline: 6,348 \(plan\)$/m);
  });

  // Remote / edge
  it('should check only the range and write no baseline line when a remote entry has no baseline', async () => {
    const s = await openedRemote({ min: 6000, max: 7000 });
    const r = await record(s, 'nodes: 587\n');
    assert.deepEqual(r.out.why, ['number 587 is outside [6,000, 7,000]']);
    assert.match(s.sec('Rem'), /^number: 587$/m);
    assert.doesNotMatch(s.sec('Rem'), /^baseline: /m);
  });

  // Remote / fail
  it('should fail record when the recorded number dropped past the limit', async () => {
    const s = await openedRemote({ baseline: 6348, dropMaxPercent: 5 });
    const r = await record(s, 'nodes: 587\n');
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.why, ['number 587 is 90.75% below baseline 6,348 (drop limit 5%)']);
  });

  // Remote / edge
  it('should refuse record before anything is written when a remote entry has a baseline command', async () => {
    const s = await openedRemote({ baseline: { run: 'node src.mjs' }, dropMaxPercent: 5 });
    const r = await record(s, 'nodes: 6,348\n');
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.errors, ['Rem: a remote entry takes a number baseline only: a baseline command would run on this machine, not where the output was made']);
  });
});

