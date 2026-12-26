// The plan the user approves (ADR 0044), as pure functions: which text is in it, and which change gives another code.
// flags: none.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { codeOf } from './approval.mjs';
import { dodOf, planOf } from './plan.mjs';

const DOD = '- [ ] AC1 (happy): the page has an export button (A1)\n- [ ] AC2 (fail): an empty report is refused (A2)';
const IFACE = 'Command `export`.\n\n```mermaid\nflowchart LR\n  a --> b\n```';
const TICKET = '## Why\n\nStaff retype reports.';
const adrWith = ({ dod = DOD, iface = IFACE, consequences = 'A longer page.' } = {}) => [
  '---', 'dod: csv', '---', '# 7. Export', '', '## Context', '', 'Some context.', '', '## Interface', '', iface, '',
  '## Consequences', '', consequences, '', '## Definition of done', '', dod, '',
].join('\n');
const plan = (over = {}) => planOf({ adr: adrWith(), ticket: TICKET, notCounted: ['exam-gate'], slug: 'csv', ...over });
const parts = ({ dod, interface: iface, ticket }) => ({ dod, iface, ticket });

describe('definition of done of an ADR', () => {
  // PlanPage / happy
  it('should give the trimmed text of the section when the ADR has one', () => {
    assert.equal(dodOf(adrWith()), DOD);
    assert.equal(dodOf(`${adrWith()}\n## Notes\n\nlater\n`), DOD, 'the next section is not in it');
  });

  // PlanPage / fail
  it('should give an empty text when the ADR has no such section', () => {
    assert.equal(dodOf(''), '');
    assert.equal(dodOf('# 7. Export\n\n## Interface\n\nx\n'), '');
  });

  // PlanPage / edge
  it('should read the real section when an example in a code block has the same heading', () => {
    const example = '```md\n## Definition of done\n\n- [ ] Fake (happy): no\n```';
    assert.equal(dodOf(adrWith({ iface: example })), DOD);
  });
});

describe('plan text and codes', () => {
  // PlanPage / happy
  it('should hold the DoD, the Interface, the ticket and the names not counted when all are given', () => {
    const { text } = plan();
    for (const part of [DOD, IFACE, TICKET, 'exam-gate']) assert.ok(text.includes(part), part);
    assert.ok(!text.includes('A longer page.') && !text.includes('Some context.'), 'no other section');
  });

  // PlanBound / happy
  it('should give the code of the whole text and of each part when all are given', () => {
    const p = plan();
    assert.deepEqual(p, { text: p.text, code: codeOf(p.text), dod: codeOf(DOD), interface: codeOf(IFACE), ticket: codeOf(TICKET) });
    assert.deepEqual(plan(), p, 'the same input gives the same plan');
  });

  // PlanPage / edge
  it('should have no ticket code and no ticket text when there is no ticket', () => {
    const p = plan({ ticket: null });
    assert.equal(p.ticket, null);
    assert.ok(!p.text.includes('Staff retype reports.'));
    assert.notEqual(p.code, plan().code);
    assert.equal(p.dod, plan().dod);
  });

  // PlanBound / fail
  it('should change the plan code and the code of that part only when one part changes by one character', () => {
    const before = plan();
    for (const [name, after] of [
      ['dod', plan({ adr: adrWith({ dod: DOD.replace('refused', 'refuse') }) })],
      ['iface', plan({ adr: adrWith({ iface: IFACE.replace('export', 'exports') }) })],
      ['ticket', plan({ ticket: `${TICKET}!` })],
    ]) {
      assert.notEqual(after.code, before.code, name);
      const was = parts(before), now = parts(after);
      assert.deepEqual(Object.keys(was).filter(k => was[k] !== now[k]), [name]);
    }
  });

  // PlanBound / fail
  it('should change the plan code and no part code when the names not counted change', () => {
    const none = plan({ notCounted: [] }), other = plan({ notCounted: ['exam-gate', 'nightly'] });
    assert.equal(new Set([plan().code, none.code, other.code]).size, 3);
    assert.deepEqual([parts(none), parts(other)], [parts(plan()), parts(plan())]);
  });

  // allow: Kill PlanBound
  // PlanBound / edge
  it('should keep every code when only another section or the blank lines around a section change', () => {
    assert.deepEqual(plan({ adr: adrWith({ consequences: 'A shorter page.' }) }), plan());
    assert.deepEqual(plan({ adr: adrWith({ dod: `\n${DOD}\n\n`, iface: `\n${IFACE}\n\n` }) }), plan());
  });
});
