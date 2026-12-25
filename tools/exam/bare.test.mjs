// Unit and fuzz tests of the pure code of the check with no skill (ADR 0045). Run: node --test tools/exam/bare.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { asksForSkill, hiddenLine, isEmpty, isWeak, judge, keepTrue, shown } from './bare.mjs';

const MODEL = 'm1', SETUP = { model: MODEL, runs: 3 };
const caseOf = (name, more = {}) => ({ skill: 'alpha', name, hash: `h-${name}`, hidden: false, ...more });
const resultOf = (c, passed, more = {}) => ({ hash: c.hash, model: MODEL, runs: 3, passed, ...more });
const names = list => list.map(c => c.name);

describe('the check with no skill', () => {
  // Weak / edge
  it('should call a case weak when more than half of its runs pass', () => {
    assert.deepEqual([0, 1, 2, 3].map(passed => isWeak({ runs: 3, passed })), [false, false, true, true]);
    assert.deepEqual([1, 2, 3].map(passed => isWeak({ runs: 4, passed })), [false, false, true]);
  });

  // Once / happy
  it('should put each case in one list when some are good, weak or have no result', () => {
    const cases = ['a', 'b', 'c'].map(n => caseOf(n));
    const r = judge(cases, { 'alpha/a': resultOf(cases[0], 1), 'alpha/b': resultOf(cases[1], 2) }, SETUP);
    assert.deepEqual([names(r.good), names(r.weak), names(r.open)], [['a'], ['b'], ['c']]);
  });

  // Once / edge
  it('should open a case again when its files or the model changed, or its result has fewer runs', () => {
    const c = caseOf('a');
    for (const [now, result, model] of [[caseOf('a', { hash: 'other' }), resultOf(c, 0), MODEL], [c, resultOf(c, 0), 'm2'], [c, null, MODEL], [c, resultOf(c, 0, { runs: 1 }), MODEL]]) {
      assert.deepEqual(names(judge([now], { 'alpha/a': result }, { model, runs: 3 }).open), ['a']);
    }
  });

  // Once / fail
  it('should find no result when the name of a case is one that every object has', () => {
    const c = { skill: 'to', name: 'x', hash: 'h' };
    assert.deepEqual(names(judge([c], Object.create({ 'to/x': resultOf(c, 0) }), SETUP).open), ['x']);
  });

  // Once / edge
  it('should drop the results of a removed or changed case when the results are kept', () => {
    const a = caseOf('a'), b = caseOf('b'), gone = caseOf('gone');
    const results = { 'alpha/gone': resultOf(gone, 0), 'alpha/b': resultOf(b, 3), 'alpha/a': resultOf(a, 0) };
    assert.deepEqual(Object.keys(keepTrue([b, a], results, SETUP)), ['alpha/a', 'alpha/b']);
    assert.deepEqual(keepTrue([b], results, SETUP), { 'alpha/b': results['alpha/b'] });
    assert.deepEqual(keepTrue([caseOf('a', { hash: 'new' })], results, SETUP), {});
  });

  // Hidden / happy
  it('should give only numbers when it sums up the hidden cases of a skill', () => {
    const cases = ['velvet', 'walrus'].map(n => caseOf(n, { hidden: true }));
    const results = { 'alpha/velvet': resultOf(cases[0], 3), 'alpha/walrus': resultOf(cases[1], 0) };
    const line = hiddenLine(cases, results, SETUP, 'H');
    assert.deepEqual(line, { hash: 'H', model: MODEL, cases: 2, weak: 1 });
  });

  // Hidden / edge
  it('should give no line when a hidden case has no result or a skill has no hidden case', () => {
    const c = caseOf('velvet', { hidden: true });
    assert.equal(hiddenLine([c], {}, SETUP, 'H'), null);
    assert.equal(hiddenLine([], {}, SETUP, 'H'), null);
  });

  // Hidden / fail
  it('should show a number and no name when a case is hidden', () => {
    const list = [caseOf('b'), caseOf('a'), caseOf('velvet', { hidden: true }), caseOf('walrus', { hidden: true }), caseOf('velvet', { hidden: true, skill: 'beta' })];
    assert.deepEqual(shown(list), { practice: ['alpha/a', 'alpha/b'], hidden: { alpha: 2, beta: 1 } });
  });

  // Hidden / edge
  it('should count right when a skill has a name that every object has', () => {
    const list = ['constructor', '__proto__', '__proto__'].map(skill => caseOf('velvet', { hidden: true, skill }));
    assert.deepEqual(Object.entries(shown(list).hidden), [['constructor', 1], ['__proto__', 2]]);
  });

  // Hidden / edge
  it('should be empty only when there is no practice and no hidden case', () => {
    assert.deepEqual([shown([]), shown([caseOf('a')]), shown([caseOf('a', { hidden: true })])].map(isEmpty), [true, false, false]);
  });

  // UsedOnly / happy
  it('should know the grader of the Skill tool when its front matter names it', () => {
    for (const text of ['---\ntype: tool_used\ntool: Skill\ninput_match: x\n---\n', '---\r\ntype: tool_used\r\ntool: "Skill"  \r\n---\r\n', '---\ntype: tool_used # x\ntool: Skill # the skill\n---\n', "---\ntool: 'Skill'\ntype: 'tool_used'\n---"]) assert.equal(asksForSkill(text), true, text);
  });

  // UsedOnly / edge
  it('should keep a grader when it is of another type, of another tool, or only its text has the words', () => {
    for (const text of ['---\ntype: regex\npattern: "tool: Skill"\n---\n', '---\ntype: tool_used\ntool: SkillSearch\n---\n', '---\ntype: tool_used\ntool: Read\n---\ntool: Skill\n',
      '---\ntype: regex\ntool: Skill\n---\n', 'type: tool_used\ntool: Skill\n', '']) assert.equal(asksForSkill(text), false, text);
  });

  // CiFree / edge
  it('should lose no case and keep no old result when cases and results are random', () => {
    let seed = 7;
    const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
    for (let round = 0; round < 300; round++) {
      const cases = Array.from({ length: rnd(6) }, (_, i) => caseOf(`c${i}`, { hash: `h${rnd(3)}`, skill: ['alpha', 'beta'][rnd(2)] }));
      const results = Object.fromEntries(cases.concat(caseOf('gone')).filter(() => rnd(4)).map(c => [`${c.skill}/${c.name}`, { hash: `h${rnd(3)}`, model: ['m1', 'm2'][rnd(2)], runs: 3, passed: rnd(4) }]));
      const { good, weak, open } = judge(cases, results, SETUP);
      assert.equal(good.length + weak.length + open.length, cases.length);
      const kept = keepTrue(cases, results, SETUP), again = judge(cases, kept, SETUP);
      assert.deepEqual([names(again.good), names(again.weak), names(again.open)], [names(good), names(weak), names(open)]);
      assert.equal(Object.keys(kept).length, good.length + weak.length);
      for (const c of good) assert.ok(kept[`${c.skill}/${c.name}`].passed <= 1);
    }
  });
});
