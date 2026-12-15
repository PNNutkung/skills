// Unit tests for results.mjs testResults (ADR 0028 Interface): per-test results from JUnit XML (node --test, vitest, pytest) and jest --json, which the
// per-test kill check (DoD Kill) reads. Pure, no I/O.
//   node --test skills/test-quality/results.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { testResults } from './results.mjs';

const src = (...lines) => lines.join('\n');

describe('JUnit XML', () => {
  // Kill / happy
  it('should give each node --test case its name and status when the junit reporter wrote nested suites', () => {
    const xml = src(
      '<?xml version="1.0" encoding="utf-8"?>',
      '<testsuites>',
      '\t<testsuite name="grp &amp; &lt;x>" tests="4" failures="1" skipped="2">',
      '\t\t<testcase name="should a when &amp;quot;big&amp;quot;" time="0.0018" classname="test"/>',
      '\t\t<testcase name="fails" time="0.0015" classname="test" failure="\'c\' == \'x\'">',
      '\t\t\t<failure type="testCodeFailure" message="\'c\' == \'x\'">',
      'Error: at TestContext.&lt;anonymous> (file:///m.test.mjs:5:30)',
      '\t\t\t</failure>',
      '\t\t</testcase>',
      '\t\t<testcase name="sk" time="0.0001" classname="test">',
      '\t\t\t<skipped type="skipped" message="true"/>',
      '\t\t</testcase>',
      '\t\t<testcase name="td" classname="test"><skipped type="todo" message="true"/></testcase>',
      '\t</testsuite>',
      '\t<!-- <testcase name="commented"/> -->',
      '</testsuites>',
    );
    assert.deepEqual(testResults(xml, 'junit'), [
      { name: 'should a when "big"', file: '', status: 'passed' },
      { name: 'fails', file: '', status: 'failed' },
      { name: 'sk', file: '', status: 'skipped' },
      { name: 'td', file: '', status: 'skipped' },
    ]);
  });

  // Kill / happy
  it('should take the file from a file attribute or a path-like classname when pytest or vitest wrote the XML', () => {
    const pytest = src(
      '<testsuites><testsuite name="pytest">',
      '<testcase classname="tests.test_a" name="test_should_a_when_b" file="tests/test_a.py" line="3" time="0.01" />',
      "<testcase classname='tests.test_a' name='test_should_c_when_d' time='0'><error message='boom'/></testcase>",
      '<testcase classname="tests.test_a" name="test_x"><failure message="assert 1 == 2"><![CDATA[assert 1 == 2 </testcase>]]></failure></testcase>',
      '</testsuite></testsuites>',
    );
    assert.deepEqual(testResults(pytest, 'junit'), [
      { name: 'test_should_a_when_b', file: 'tests/test_a.py', status: 'passed' },
      { name: 'test_should_c_when_d', file: '', status: 'failed' },
      { name: 'test_x', file: '', status: 'failed' },
    ]);
    const vitest = '<testsuites><testsuite name="src/a.test.ts"><testcase classname="src/a.test.ts" name="cart &gt; should add when two" time="0.001"></testcase></testsuite></testsuites>';
    assert.deepEqual(testResults(vitest, 'junit'), [{ name: 'cart > should add when two', file: 'src/a.test.ts', status: 'passed' }]);
  });

  // Kill / edge
  it('should keep a failure, skip suite-level elements and read numeric entities when the XML has them', () => {
    const xml = src(
      '<testsuites><testsuite name="s" file="x.test.js"/>',
      '<testsuite name="t"><error message="setup failed"/><skipped/>',
      '<testcase name="a &#x0041;&#66;"><failure message="x"/><system-out>log</system-out><skipped/></testcase>',
      '</testsuite>',
      '<testsuite name="u" file="u.test.js"><testcase name="b"></testcase></testsuite></testsuites>',
    );
    assert.deepEqual(testResults(xml, 'junit'), [{ name: 'a AB', file: '', status: 'failed' }, { name: 'b', file: 'u.test.js', status: 'passed' }]);
  });

  // Kill / edge
  it('should give no results when the XML is empty or holds no test case', () => {
    assert.deepEqual(testResults('', 'junit'), []);
    assert.deepEqual(testResults('<testsuites/>', 'junit'), []);
    assert.deepEqual(testResults('not xml at all', 'junit'), []);
  });

  // Kill / edge
  it('should give an empty name and file when a test case has no name and a classname that is not a path', () => {
    assert.deepEqual(testResults('<testsuite><testcase classname="Calc"/><testcase classname="Calc" name="b"></testcase></testsuite>', 'junit'),
      [{ name: '', file: '', status: 'passed' }, { name: 'b', file: '', status: 'passed' }]);
  });
});

describe('a JUnit report with comments', () => {
  // Kill / edge
  it('should leave out a test case inside a comment when the comment starts the report', () => {
    const out = testResults('<!-- <testcase name="ghost"/> --><testsuite><testcase name="a"/></testsuite>', 'junit');
    assert.deepEqual(out.map(r => [r.name, r.status]), [['a', 'passed']]);
  });

  // Kill / edge
  it('should end a comment only at a --> after its opening when the comment starts with <!-->', () => {
    const out = testResults('<testsuite><!--><testcase name="ghost"/>--><testcase name="a"/></testsuite>', 'junit');
    assert.deepEqual(out.map(r => [r.name, r.status]), [['a', 'passed']]);
  });

  // Kill / edge
  it('should read the attributes after a comment when the comment sits inside a testcase tag', () => {
    const out = testResults('<testsuite><testcase name="a" <!-- c --> file="f.mjs"/></testsuite>', 'junit');
    assert.deepEqual(out, [{ name: 'a', file: 'f.mjs', status: 'passed' }]);
  });
});

describe('a hostile JUnit report', () => {
  for (const [what, unit] of [['unclosed comments', '<!--'], ['unclosed CDATA sections', '<![CDATA[']]) {
    // Kill / edge
    it(`should read 50,000 ${what} in under a second and keep the test cases before them when the report has them`, () => {
      const t = performance.now();
      const out = testResults(`<testsuite><testcase name="a"/>${unit.repeat(50000)}`, 'junit');
      const ms = performance.now() - t;
      assert.deepEqual(out.map(r => [r.name, r.status]), [['a', 'passed']]);
      assert.ok(ms < 1000, `${Math.round(ms)} ms`);
    });
  }
});

describe('jest and vitest JSON', () => {
  // Kill / happy
  it('should give each assertion result its title, file and status when jest --json wrote the report', () => {
    const json = JSON.stringify({
      testResults: [
        { name: '/repo/a.test.js', assertionResults: [
          { title: 'should a when b', fullName: 'grp should a when b', status: 'passed' },
          { title: 'should c when d', status: 'failed' },
          { title: 'should e when f', status: 'pending' },
          { title: 'should g when h', status: 'todo' },
          { title: 'should i when j', status: 'skipped' },
          { title: 'should k when l', status: 'disabled' },
        ] },
        { testFilePath: '/repo/b.test.js', assertionResults: [{ title: 'should m when n', status: 'passed' }] },
      ],
    });
    assert.deepEqual(testResults(json, 'jest-json'), [
      { name: 'should a when b', file: '/repo/a.test.js', status: 'passed' },
      { name: 'should c when d', file: '/repo/a.test.js', status: 'failed' },
      { name: 'should e when f', file: '/repo/a.test.js', status: 'skipped' },
      { name: 'should g when h', file: '/repo/a.test.js', status: 'skipped' },
      { name: 'should i when j', file: '/repo/a.test.js', status: 'skipped' },
      { name: 'should k when l', file: '/repo/a.test.js', status: 'skipped' },
      { name: 'should m when n', file: '/repo/b.test.js', status: 'passed' },
    ]);
  });

  // Kill / fail
  it('should throw a usage error when the format is unknown or the JSON cannot be read', () => {
    assert.throws(() => testResults('{}', 'tap'), /unknown format "tap".*junit.*jest-json/);
    assert.throws(() => testResults('{not json', 'jest-json'), /jest-json/);
  });

  // Kill / edge
  it('should give no results when the JSON has no test results', () => {
    assert.deepEqual(testResults('{}', 'jest-json'), []);
    assert.deepEqual(testResults(JSON.stringify({ testResults: [{ name: 'a' }] }), 'jest-json'), []);
  });

  // Kill / edge
  it('should take the full name, else an empty name and file, when a report entry has no title or no file', () => {
    const json = JSON.stringify({ testResults: [{ assertionResults: [{ fullName: 'grp should a when b', status: 'passed' }, { status: 'failed' }] }] });
    assert.deepEqual(testResults(json, 'jest-json'), [{ name: 'grp should a when b', file: '', status: 'passed' }, { name: '', file: '', status: 'failed' }]);
  });
});
