// Unit tests for the shared outcome rule (ADR 0029): item states from result lines, and the 4-label outcome rule (A5).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LABEL, MISSED_NOTE, acceptedLine, itemState, outcomeLabel } from './outcome.mjs';

describe('accepted result line', () => {
  // Missed / happy
  it('should add the missed note when the target was missed', () => {
    assert.equal(acceptedLine('A6', true), `accepted A6 ${MISSED_NOTE}`);
    assert.equal(itemState(acceptedLine('A6', true)), 'missed');
  });
  // NoMiss / happy
  it('should write the bare accepted line when the target was not missed', () => {
    assert.equal(acceptedLine('A6', false), 'accepted A6');
    assert.equal(itemState(acceptedLine('A6', false)), 'accepted');
  });
  // Missed / edge
  it('should add no note when missed is not the boolean true', () => {
    for (const m of ['true', 1, undefined, null]) assert.equal(acceptedLine('A2', m), 'accepted A2');
  });
});

describe('item state from a result line', () => {
  // OldLine / happy
  it('should read accepted when an old line has no missed note', () => {
    assert.equal(itemState('accepted A6'), 'accepted');
    assert.equal(itemState('accepted'), 'accepted');
  });
  // Missed / happy
  it('should read missed when the line ends with the missed note in any case and spacing', () => {
    assert.equal(itemState('accepted A6 (target missed)'), 'missed');
    assert.equal(itemState('  ACCEPTED   A12   (Target  Missed)  '), 'missed');
    assert.equal(itemState('accepted (target missed)'), 'missed');
  });
  // Missed / edge
  it('should read missed when it gets the bare state word missed', () => {
    assert.equal(itemState(' Missed '), 'missed');
    assert.equal(itemState(itemState('accepted A6 (target missed)')), 'missed');
  });
  // Order / happy
  it('should read pass and fail when the line holds them in any case', () => {
    assert.equal(itemState('pass'), 'pass');
    assert.equal(itemState(' PASS '), 'pass');
    assert.equal(itemState('fail'), 'fail');
    assert.equal(itemState('Fail'), 'fail');
  });
  // OldLine / fail
  it('should read null when the line is open, waiting, unknown or missing', () => {
    for (const r of ['open', 'waiting', 'passed', 'failing', 'acceptedA6', 'missed A6', '', '   ', undefined, null]) assert.equal(itemState(r), null, String(r));
  });
  // Missed / fail
  it('should read accepted when the missed note is not at the end of the line', () => {
    assert.equal(itemState('accepted A6 (target missed) later'), 'accepted');
    assert.equal(itemState('accepted A6 target missed'), 'accepted');
  });
  // OldLine / edge
  it('should never throw when the result is not a string', () => {
    for (const r of [0, 1, true, {}, [], ['pass'], Symbol('x'), () => 'pass', { toString: () => { throw new Error('boom'); } }]) assert.equal(itemState(r), null);
  });
});

describe('outcome label from item states', () => {
  // Order / happy
  it('should say met when every state is pass or accepted', () => {
    assert.equal(outcomeLabel(['pass', 'accepted']), LABEL.met);
    assert.equal(outcomeLabel(['accepted']), LABEL.met);
  });
  // Order / fail
  it('should say not met when any state is fail, even next to a missed one', () => {
    assert.equal(outcomeLabel(['pass', 'fail']), LABEL.notMet);
    assert.equal(outcomeLabel(['missed', 'fail', null]), LABEL.notMet);
  });
  // Table / happy
  it('should say not met (accepted) when one state is missed and none failed', () => {
    assert.equal(outcomeLabel(['pass', 'missed']), LABEL.notMetAccepted);
    assert.equal(outcomeLabel(['missed', null]), LABEL.notMetAccepted);
  });
  // Order / edge
  it('should say not run when the list is empty or a state is missing and none failed or missed', () => {
    assert.equal(outcomeLabel([]), LABEL.notRun);
    assert.equal(outcomeLabel(['pass', null]), LABEL.notRun);
    assert.equal(outcomeLabel(['pass', 'open']), LABEL.notRun);
  });
  // Order / edge
  it('should say not run and never throw when the states are not an array', () => {
    for (const s of [undefined, null, 'pass', 3, {}, { length: 1, 0: 'pass' }]) assert.equal(outcomeLabel(s), LABEL.notRun);
  });
});
