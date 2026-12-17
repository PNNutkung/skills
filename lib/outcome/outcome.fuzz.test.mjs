// Fuzz (ADR 0029 Fuzz): random mixes of item results give one of the 4 labels, follow the Order rule (A5), and the verify Outcomes table
// and ticket-writer outcomeResults agree. The oracle below counts the states on its own; it is not a copy of outcomeLabel.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LABEL, acceptedLine, itemState, outcomeLabel } from './outcome.mjs';
import { outcomesSection } from '../../skills/verify/section.mjs';
import { outcomeResults } from '../../skills/ticket-writer/why.mjs';

let seed = 0x9e3779b9;
const rand = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 2 ** 32; };
const pick = a => a[Math.floor(rand() * a.length)];
const RUNS = 600;
// result texts as a verify file holds them, and junk; each with the state the oracle expects
const RESULTS = [
  ['pass', 'pass'], ['PASS', 'pass'], ['fail', 'fail'], [' fail ', 'fail'], ['accepted A3', 'accepted'], ['accepted', 'accepted'],
  [acceptedLine('A6', true), 'missed'], ['Accepted A1  (Target Missed)', 'missed'], ['open', null], ['waiting', null], [undefined, null],
  ['', null], ['passed', null], ['x', null], ['accepted A2 (target missed) later', 'accepted'],
];
const GARBAGE = [null, undefined, 7, {}, [], 'missing', 'MET', true];

/** The Order rule (A5) told by counts: a different shape from outcomeLabel's checks. */
function oracle(states) {
  const n = { pass: 0, fail: 0, accepted: 0, missed: 0, other: 0 };
  for (const s of states) n[Object.hasOwn(n, s) && s !== 'other' ? s : 'other'] += 1;
  if (n.fail > 0) return 'not met';
  if (n.missed > 0) return 'not met (accepted)';
  if (n.other === 0 && n.pass + n.accepted > 0) return 'met';
  return 'not run';
}

const cellOf = (section, metric) => new RegExp(`^\\| ${metric} \\|.*\\| ([^|]+) \\|$`, 'm').exec(section)?.[1];

describe('random mixes of item results', () => {
  // Fuzz / happy
  it('should give one of the 4 labels that follows the Order rule when the states are random', () => {
    for (let i = 0; i < RUNS; i++) {
      const states = Array.from({ length: Math.floor(rand() * 6) }, () => (rand() < 0.15 ? pick(GARBAGE) : pick(['pass', 'fail', 'accepted', 'missed', null])));
      const label = outcomeLabel(states);
      assert.ok(Object.values(LABEL).includes(label), label);
      assert.equal(label, oracle(states), JSON.stringify(states));
    }
  });

  // Fuzz / happy
  it('should give the same label in the verify table and in ticket-writer when the result texts are random', () => {
    for (let i = 0; i < RUNS; i++) {
      const picks = Array.from({ length: Math.floor(rand() * 5) }, (_, k) => ({ id: `I${k}`, r: pick(RESULTS) }));
      const results = Object.fromEntries(picks.map(p => [p.id, p.r[0]]));
      const outcomes = [{ id: 'O1', metric: 'm', today: '0', target: '1', provenBy: picks.map(p => p.id) }];
      const want = oracle(picks.map(p => p.r[1]));
      const verifyCell = cellOf(outcomesSection(outcomes, results), 'm');
      const prCell = outcomeResults(outcomes, results).O1;
      assert.equal(verifyCell, want, JSON.stringify(results));
      assert.equal(prCell, want, JSON.stringify(results));
    }
  });

  // Fuzz / fail
  it('should give not met whenever one item failed, whatever the other items hold', () => {
    for (let i = 0; i < RUNS; i++) {
      const states = [...Array.from({ length: Math.floor(rand() * 4) }, () => pick([...GARBAGE, 'pass', 'accepted', 'missed'])), 'fail'];
      states.sort(() => rand() - 0.5);
      assert.equal(outcomeLabel(states), 'not met', JSON.stringify(states));
    }
  });

  // Fuzz / edge
  it('should never throw and give a known state when the result text is random', () => {
    const pieces = ['accepted', 'pass', 'fail', ' ', '(', ')', 'target', 'missed', 'A6', '\n', 'é', '\u0000', 'ACCEPTED', '\t'];
    for (let i = 0; i < RUNS; i++) {
      const text = Array.from({ length: Math.floor(rand() * 8) }, () => pick(pieces)).join('');
      assert.ok([null, 'pass', 'fail', 'accepted', 'missed'].includes(itemState(text)), JSON.stringify(text));
    }
  });
});
