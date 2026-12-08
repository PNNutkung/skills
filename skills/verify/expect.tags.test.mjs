// Unit: a preset credits an item from a tagged test title as well as from the id in the name (ADR 0024).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { describeExpect, judge, titleOnLine } from './expect.mjs';
import { checkPlan } from './plan.mjs';

const T = 'should export rows when asked';
const run = output => ({ code: 0, output, timedOut: false });
const with_ = (entry, output, titles) => judge(entry, run(output), { titles: new Set(titles) });
const NODE = `✔ ${T} (1.2ms)\nℹ tests 1\nℹ pass 1\nℹ fail 0\n`;

describe('preset credit from a tagged title', () => {
  // Tag / happy
  it('should pass the item when a tagged title passes in node, pytest, vitest or jest output', () => {
    assert.equal(with_({ id: 'AC1', run: 'node --test a.test.mjs' }, NODE, [T]).pass, true);
    assert.equal(with_({ id: 'AC1', run: 'node --test a.test.mjs' }, `ok 1 - ${T}\n# pass 1\n# fail 0\n`, [T]).pass, true);
    assert.equal(with_({ id: 'AC1', run: 'pytest -v' }, 'tests/test_a.py::test_should_a_when_b PASSED [100%]\n=== 1 passed ===', ['test_should_a_when_b']).pass, true);
    assert.equal(with_({ id: 'AC1', run: 'npx vitest run' }, ` ✓ a.test.ts > export flow > ${T} 2ms\n      Tests  1 passed (1)`, [T]).pass, true);
    assert.equal(with_({ id: 'AC1', run: 'npx jest --verbose' }, `  export flow\n    ✓ ${T} (3 ms)\nTests:       1 passed, 1 total`, [T]).pass, true);
  });

  // NoTag / fail
  it('should fail the item and say named or tagged when no passing test has the id or a tag', () => {
    const r = with_({ id: 'AC1', run: 'node --test a.test.mjs' }, NODE, []);
    assert.equal(r.pass, false);
    assert.match(r.why.join(), /no passing test named or tagged with AC1/);
    assert.equal(judge({ id: 'AC1', run: 'node --test a.test.mjs' }, run(NODE)).pass, false);
  });

  // Tag / fail
  it('should fail the item when the tagged test failed and only its title is on a fail line', () => {
    const out = `✖ ${T} (1ms)\nℹ tests 1\nℹ pass 0\nℹ fail 1\n`;
    assert.equal(with_({ id: 'AC1', run: 'node --test a.test.mjs' }, out, [T]).pass, false);
    assert.equal(with_({ id: 'AC1', run: 'pytest -v' }, 't.py::test_should_a_when_b FAILED\n=== 1 failed, 1 passed ===', ['test_should_a_when_b']).pass, false);
  });

  // Name / happy
  it('should still pass the item when a passing test has the id in its name and no tag', () => {
    assert.equal(with_({ id: 'AC1', run: 'node --test a.test.mjs' }, `✔ ${T} (AC1) (1ms)\nℹ pass 1\nℹ fail 0\n`, []).pass, true);
    assert.equal(judge({ id: 'AC1', run: 'node --test' }, run(`✔ ${T} (AC1) (1ms)\nℹ pass 1\nℹ fail 0\n`)).pass, true);
  });

  // Kind / edge
  it('should ignore tagged titles when the preset is go test', () => {
    const out = '--- PASS: TestShouldXWhenY (0.00s)\nPASS\nok  x 0.1s';
    assert.equal(with_({ id: 'AC1', run: 'go test -v ./...' }, out, ['TestShouldXWhenY']).pass, false);
  });
});

describe('whole title on a pass line', () => {
  // Whole / happy
  it('should find the whole title when a duration, a TAP directive or a pytest param follows it', () => {
    assert.equal(titleOnLine('node', T, `✔ ${T} (0.5ms)`), true);
    assert.equal(titleOnLine('node', T, `  ✔ ${T}`), true);
    assert.equal(titleOnLine('node', T, `ok 3 - ${T} # time=1.2ms`), true);
    assert.equal(titleOnLine('pytest', 'test_a', 't.py::Cls::test_a[1-2] PASSED'), true);
    assert.equal(titleOnLine('jest', T, `✓ ${T} (12 ms)`), true);
    assert.equal(titleOnLine('vitest', T, `✓ f.test.ts > g > ${T} 4ms`), true);
  });

  // Whole / fail
  it('should not find a title when the TAP line says the test was skipped or is a todo', () => {
    assert.equal(titleOnLine('node', T, `ok 3 - ${T} # SKIP`), false);
    assert.equal(titleOnLine('node', T, `ok 3 - ${T} # skip not ready`), false);
    assert.equal(titleOnLine('node', T, `ok 3 - ${T} # TODO`), false);
    const out = `ok 1 - ${T} # SKIP\nok 2 - other (AC2)\n# pass 1\n# fail 0\n`;
    assert.equal(with_({ id: 'AC1', run: 'node --test --test-reporter=tap a.test.mjs' }, out, [T]).pass, false);
    assert.equal(with_({ id: 'AC1', run: 'node --test --test-reporter=tap a.test.mjs' }, `ok 1 - ${T} (AC1) # SKIP\nok 2 - x\n# pass 1\n# fail 0\n`, []).pass, false);
  });

  // Whole / fail
  it('should not credit a pytest title when PASSED is not the result word right after it', () => {
    assert.equal(titleOnLine('pytest', 'test_a', 't.py::test_a XFAIL (reason: PASSED)'), false);
    assert.equal(titleOnLine('pytest', 'test_a', 't.py::test_a SKIPPED PASSED later'), false);
    assert.equal(titleOnLine('pytest', 'test_a', 't.py::test_a[x] PASSED [ 50%]'), true);
  });

  // Whole / fail
  it('should not find a title when the line holds a longer title that starts with it', () => {
    assert.equal(titleOnLine('node', T, `✔ ${T} twice (1ms)`), false);
    assert.equal(titleOnLine('pytest', 'test_a', 't.py::test_ab PASSED'), false);
    assert.equal(titleOnLine('jest', T, `✓ ${T} and more (1 ms)`), false);
    assert.equal(titleOnLine('vitest', T, `✓ f > not ${T} 1ms`), false);
  });

  // Whole / edge
  it('should find no title and not throw when the preset has no tags or the title is empty', () => {
    assert.equal(titleOnLine('go', T, `--- PASS: ${T} (0.00s)`), false);
    assert.equal(titleOnLine('mocha', T, `✔ ${T}`), false);
    assert.equal(titleOnLine('node', '', '✔ (1ms)'), false);
  });

  // Whole / edge
  it('should not find a title when the line is a fail line or the title is only part of the text', () => {
    assert.equal(titleOnLine('node', T, `✖ ${T} (1ms)`), false);
    assert.equal(titleOnLine('node', T, `not ok 1 - ${T}`), false);
    assert.equal(titleOnLine('pytest', 'test_a', 't.py::test_a FAILED'), false);
    assert.equal(titleOnLine('node', T, `# Subtest: ${T}`), false);
    assert.equal(titleOnLine('node', 'should a.b when c', '✔ should aXb when c (1ms)'), false);
  });
});

describe('expect line of a preset section', () => {
  // Tag / edge
  it('should say named or tagged when tags are on and named when they are off', () => {
    const e = { id: 'AC1', run: 'node --test a.test.mjs' };
    assert.match(describeExpect(e, { tags: true }), /a passing test named or tagged with AC1/);
    assert.match(describeExpect(e), /a passing test named with AC1/);
    assert.doesNotMatch(describeExpect(e), /tagged/);
  });
});

describe('expect line the plan check writes', () => {
  const plan = { items: [{ id: 'AC1', env: 'cloud', run: 'node --test a.test.mjs' }] };
  const ctx = { items: [{ id: 'AC1' }], booked: ['cloud'] };

  // Flag / edge
  it('should write named or tagged only when the plan check is told tags are on', () => {
    assert.match(checkPlan(plan, { ...ctx, tags: true }).entries[0].expectLine, /named or tagged with AC1/);
    assert.match(checkPlan(plan, ctx).entries[0].expectLine, /a passing test named with AC1/);
  });
});
