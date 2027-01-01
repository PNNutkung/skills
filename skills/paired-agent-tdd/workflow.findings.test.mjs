// ADR 0053: a finding on a test file goes to the test writer of its group, a finding on code to the fixer. Canned agents, no git, no gate.
// Run: node --test workflow.findings.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPEED_OFF } from './speed.mjs';
import { loadWorkflow } from './fixtures/workflow-src.mjs';

const wf = loadWorkflow();
const parallel = ts => Promise.all(ts.map(async t => { try { return await t(); } catch { return null; } }));

const grp = (id, o = {}) => ({ id, goal: `goal of ${id}`, tests: [`tests/test_${id}.py`], src: [`src/${id}.py`], dod: [`${id.toUpperCase()}1`], after: [], ...o });
const ARGS = (groups = [grp('core')], o = {}) => ({
  repo: '/repo', base: '0123456789abcdef0123456789abcdef01234567', cmd: 'pytest -q {file}', skillDir: '/skill', runDir: '/tmp/pat-test', scratch: '/tmp/pat-scratch', maxRepairs: 40,
  mode: 'fast', testWriter: true, dod: groups.map(g => ({ id: g.dod[0], text: `behavior of ${g.id}`, source: 'assumed' })), groups, ...o,
});
const rows = g => g.dod.flatMap(id => ['happy', 'fail', 'edge'].map(kind => ({ dod: id, kind, test: `test_${id.toLowerCase()}_${kind}_case`, file: g.tests[0] })));
const finding = (title, file, severity = 'high') => ({ title, severity, file, startLine: 3, endLine: 4, hazard: `hazard of ${title}`, quote: 'q', proof: { mode: 'read', ref: `${file}:3-4`, quote: 'q' } });
const ON_TEST = finding('WeakAssert', 'tests/test_core.py'), ON_CODE = finding('MissingCheck', 'src/core.py');
const idsIn = prompt => [...new Set(prompt.match(/\b[RF]-[0-9a-z]+\b/g) || [])];

/** canned agents; `over` maps an exact label to a value, or to a function of (prompt) */
async function play({ findings = [], args = ARGS(), over = {} } = {}) {
  const calls = [];
  const agent = async (prompt, o) => {
    calls.push({ prompt, label: o.label, o });
    if (o.label in over) return structuredClone(typeof over[o.label] === 'function' ? over[o.label](prompt) : over[o.label]);
    const [node, gid] = o.label.split(':'), g = args.groups.find(x => x.id === gid);
    if (node === 'test-writer') return { done: true, rejected: [], matrix: rows(g), files: g.tests, reuse: 'none', gateOk: true };
    if (node === 'code-driver') return { done: true, testWrong: [], files: g.src, srcFiles: g.src, gateOk: true };
    if (node === 'tdd-driver') return { matrix: rows(g), files: g.tests, srcFiles: g.src, reuse: 'none', gateOk: true };
    if (node === 'green-navigator') return { verdict: 'PASS', defects: [], gateOk: true };
    if (node === 'judge') return { done: true, marked: [], unmarked: ['X-1'], finalOk: false };
    if (node === 'reviewer') return { findings, final: { ok: true, survivors: [] } };
    if (node === 'fixer') return { fixed: idsIn(prompt), notFixed: [], gateOk: true };
    if (node === 'final-verifier') return { ok: true, problems: [] };
    throw new Error(`no canned answer for ${o.label}`);
  };
  const out = await wf(agent, parallel, async () => [], () => {}, () => {}, args, {});
  const labels = calls.map(c => c.label);
  return {
    out, calls, labels,
    of: l => calls.filter(c => c.label === l),
    prompt: l => calls.find(c => c.label === l)?.prompt ?? assert.fail(`no agent with label ${l}; got ${labels.join(', ')}`),
    id: title => out.clusters.find(c => c.title === title).id,
  };
}
const giveBack = (why, extra = {}) => prompt => ({ fixed: [], notFixed: idsIn(prompt).map(id => ({ id, why, test: true })), gateOk: true, ...extra });
const FIXERS = labels => labels.filter(l => l.startsWith('fixer'));

// TestFind / happy
test('should send the test finding to the test writer and the code finding to the fixer when the test writer is on', async () => {
  const r = await play({ findings: [ON_TEST, ON_CODE] });
  const tw = r.prompt('test-writer:core:findings'), fx = r.prompt('fixer:core');
  assert.ok(tw.includes(r.id('WeakAssert')) && tw.includes('WeakAssert') && tw.includes('hazard of WeakAssert'), tw.slice(0, 2000));
  assert.ok(!tw.includes('MissingCheck'), 'the test writer got the code finding');
  assert.ok(fx.includes(r.id('MissingCheck')) && !fx.includes('WeakAssert'), fx.slice(0, 2000));
  assert.equal(r.of('test-writer:core:findings')[0].o.phase, 'Fix');
  assert.ok(r.labels.indexOf('fixer:core') < r.labels.indexOf('test-writer:core:findings'), 'the fixer works first');
  assert.deepEqual([...r.out.fixes.core.fixed].sort(), [r.id('MissingCheck'), r.id('WeakAssert')].sort());
});

// TestFind / fail
test('should give the fixer both findings and leave notDone empty when the test writer is off', async () => {
  const r = await play({
    findings: [ON_TEST, ON_CODE], args: ARGS(undefined, { testWriter: false }),
    over: { 'fixer:core': giveBack('NEEDS-A-TEST') },
  });
  const fx = r.prompt('fixer:core');
  assert.ok(fx.includes('WeakAssert') && fx.includes('MissingCheck'), fx.slice(0, 2000));
  assert.match(fx, /Tests may be added or sharpened, never weakened, skipped or deleted\./);
  assert.deepEqual(r.labels.filter(l => l.startsWith('test-writer')), []);
  assert.deepEqual(r.out.notDone, []);
});

// TestFind / edge
test('should start no fixer and still run the final gate when a group has only findings on its tests', async () => {
  const r = await play({ findings: [ON_TEST] });
  assert.deepEqual(FIXERS(r.labels), []);
  assert.equal(r.of('test-writer:core:findings').length, 1);
  assert.deepEqual(r.out.fixes.core.fixed, [r.id('WeakAssert')]);
  assert.deepEqual(r.out.fixes.core.notFixed, []);
  assert.equal(r.of('final-verifier').length, 1);
});

// TestFind / edge
test('should give each test writer only its group and the fixer the file of no group when findings spread over files', async () => {
  const groups = [grp('core'), grp('web')];
  const r = await play({ args: ARGS(groups), findings: [finding('WebTestGap', 'tests/test_web.py'), finding('OutsideDoc', 'docs/guide.md')] });
  assert.ok(r.prompt('test-writer:web:findings').includes('WebTestGap'));
  assert.deepEqual(r.of('test-writer:core:findings'), []);
  assert.ok(r.prompt('fixer:_extra').includes('OutsideDoc'));
  assert.deepEqual(FIXERS(r.labels), ['fixer:_extra']);
});

// GiveBack / happy
test('should send a finding to the test writer once when the fixer gives it back for a test change', async () => {
  const r = await play({ findings: [ON_CODE], over: { 'fixer:core': giveBack('NEEDS-A-TEST') } });
  const id = r.id('MissingCheck'), tw = r.prompt('test-writer:core:findings');
  assert.ok(tw.includes(id) && tw.includes('MissingCheck') && tw.includes('hazard of MissingCheck'), tw.slice(0, 2000));
  assert.equal(r.of('test-writer:core:findings').length, 1);
  assert.deepEqual(r.out.fixes.core.fixed, [id]);
  assert.deepEqual(r.out.fixes.core.notFixed, []);
  assert.deepEqual(r.out.notDone, []);
});

// GiveBack / fail
test('should list the finding as not done with its why and not bounce it again when the test writer cannot fix it', async () => {
  const r = await play({
    findings: [ON_CODE],
    over: {
      'fixer:core': giveBack('NEEDS-A-TEST'),
      'test-writer:core:findings': prompt => ({ done: false, rejected: [], matrix: [], files: [], notFixed: [{ id: idsIn(prompt)[0], why: 'TW-CANNOT-DO-IT' }], gateOk: true }),
    },
  });
  const id = r.id('MissingCheck');
  assert.equal(r.of('test-writer:core:findings').length, 1);
  assert.equal(r.of('fixer:core').length, 1);
  assert.deepEqual(r.out.fixes.core.fixed, []);
  assert.deepEqual(r.out.fixes.core.notFixed.map(n => [n.id, n.why]), [[id, 'TW-CANNOT-DO-IT']]);
  assert.equal(r.out.notDone.length, 1, JSON.stringify(r.out.notDone));
  assert.ok(['core', id, 'TW-CANNOT-DO-IT'].every(p => r.out.notDone[0].includes(p)), r.out.notDone[0]);
});

// GiveBack / edge
test('should list only an open finding of medium or higher as not done when the fixer gives none back for a test', async () => {
  const r = await play({
    findings: [finding('MediumOpen', 'src/core.py', 'medium'), finding('LowOpen', 'src/core.py', 'low')],
    over: { 'fixer:core': prompt => ({ fixed: [], notFixed: idsIn(prompt).map(id => ({ id, why: `WHY-${id}` })), gateOk: true }) },
  });
  const medium = r.id('MediumOpen'), low = r.id('LowOpen'), text = r.out.notDone.join('\n');
  assert.deepEqual(r.of('test-writer:core:findings'), []);
  assert.ok(text.includes('core') && text.includes(medium) && text.includes(`WHY-${medium}`), text);
  assert.ok(!text.includes(low), text);
});

// GiveBack / edge
test('should count a finding as fixed only for done true when the test writer names no ids', async () => {
  for (const [answer, fixed] of [[{ done: true }, true], [{ done: false }, false], [null, false]]) {
    const r = await play({ findings: [ON_TEST], over: { 'test-writer:core:findings': answer && { rejected: [], matrix: [], files: [], gateOk: true, ...answer } } });
    const id = r.id('WeakAssert');
    assert.deepEqual(r.out.fixes.core.fixed, fixed ? [id] : [], JSON.stringify(answer));
    assert.deepEqual(r.out.fixes.core.notFixed.map(n => n.id), fixed ? [] : [id], JSON.stringify(answer));
  }
});

// GiveBack / edge
test('should keep the gate result of the test writer when it runs after the fixer', async () => {
  for (const last of [true, false]) {
    const r = await play({
      findings: [ON_TEST, ON_CODE],
      over: {
        'fixer:core': prompt => ({ fixed: idsIn(prompt), notFixed: [], gateOk: !last }),
        'test-writer:core:findings': { done: true, rejected: [], matrix: [], files: [], gateOk: last },
      },
    });
    assert.equal(r.of('test-writer:core:findings').length, 1);
    assert.equal(r.out.fixes.core.gateOk, last);
  }
});

// GiveBack / happy
test('should send a finding given back after the final gate to the test writer of each round when the gate keeps failing', async () => {
  const red = { ok: false, problems: [{ file: 'src/core.py', group: 'core', what: 'FINALWHAT still failing' }] };
  const r = await play({
    findings: [ON_CODE],
    over: { 'final-verifier': red, 'final-verifier:2': red, 'fixer:core:final': giveBack('ROUND1'), 'fixer:core:final2': giveBack('ROUND2') },
  });
  for (const [fixer, writer] of [['fixer:core:final', 'test-writer:core:final'], ['fixer:core:final2', 'test-writer:core:final2']]) {
    assert.match(r.prompt(writer), /FINALWHAT still failing/);
    assert.ok(r.labels.indexOf(fixer) < r.labels.indexOf(writer), `${writer} runs after ${fixer}`);
    assert.equal(r.of(writer).length, 1);
  }
});

// TestFind / happy
test('should hand a final gate problem on a test file to the test writer and start no fixer when the gate fails', async () => {
  const r = await play({
    findings: [ON_TEST],
    over: { 'final-verifier': { ok: false, problems: [{ file: 'tests/test_core.py', group: 'core', what: 'FLAKY-TEST-PROBLEM' }] } },
  });
  assert.match(r.prompt('test-writer:core:final'), /FLAKY-TEST-PROBLEM/);
  assert.deepEqual(FIXERS(r.labels), []);
});

// TestFind / edge
test('should give the fixer a problem on a test file in the same round when the test writer says that the code is wrong', async () => {
  const red = { ok: false, problems: [{ file: 'tests/test_core.py', group: 'core', what: 'REGRESSION-IN-CODE' }] };
  const r = await play({
    findings: [ON_CODE], args: ARGS(undefined, { rounds: 1 }),
    over: { 'final-verifier': red, 'test-writer:core:final': p => ({ done: false, rejected: [], matrix: [], files: [], notFixed: idsIn(p).map(id => ({ id, why: 'THE-TEST-IS-RIGHT' })), gateOk: false }) },
  });
  const fx = r.prompt('fixer:core:final:code');
  assert.ok(fx.includes('REGRESSION-IN-CODE') && fx.includes('THE-TEST-IS-RIGHT'), fx.slice(0, 1500));
  assert.deepEqual(r.labels.slice(-4), ['final-verifier', 'test-writer:core:final', 'fixer:core:final:code', 'final-verifier:2']);
  assert.deepEqual([r.out.verified.ok, r.out.verified.fixers[0].fixed.length, r.out.verified.fixers[0].gateOk], [true, 1, true]);
});

// GiveBack / fail
test('should list a finding as not done when the fixer does not say what it did with it', async () => {
  const other = finding('SecondCheck', 'src/core.py');
  const r = await play({ findings: [ON_CODE, other], over: { 'fixer:core': p => ({ fixed: idsIn(p).slice(0, 1), notFixed: [], gateOk: true }) } });
  const open = ['MissingCheck', 'SecondCheck'].map(r.id).find(id => !r.out.fixes.core.fixed.includes(id));
  assert.deepEqual(r.out.fixes.core.notFixed.map(n => n.id), [open]);
  assert.ok(r.out.notDone.length === 1 && r.out.notDone[0].includes(open), r.out.notDone.join());
});

// SameGood / edge
test('should run the final gate again and hand its problem back when the test writer reports its own gate ok with the courier skip on', async () => {
  const args = ARGS([grp('core')], { speed: { ...SPEED_OFF, pipeline: 'fast', courierSkip: true } }), couriers = r => r.labels.filter(l => l.startsWith('final-verifier'));
  const red = { ok: false, problems: [{ file: 'tests/test_core.py', group: 'core', what: 'STILLWEAK kills none of the mutants' }] };
  for (const findings of [[ON_TEST], [ON_TEST, ON_CODE]]) {
    const r = await play({ args, findings, over: { 'final-verifier': red } });
    assert.deepEqual(couriers(r), ['final-verifier', 'final-verifier:2']);
    assert.match(r.prompt('test-writer:core:final'), /STILLWEAK/);
    assert.deepEqual([r.out.verified.ok, 'courierSkipped' in r.out, r.out.notDone], [true, false, []]);
  }
  const code = await play({ args, findings: [ON_CODE] });
  assert.deepEqual([couriers(code), code.out.courierSkipped], [[], true], 'a fix of the code alone keeps the skip');
});

// SameGood / edge
test('should run the final gate again when tests changed without the test writer of a finding', async () => {
  const speed = { ...SPEED_OFF, pipeline: 'fast', courierSkip: true }, couriers = r => r.labels.filter(l => l.startsWith('final-verifier'));
  const survivor = { id: 'X-1', file: 'src/core.py', line: 1, op: 'const-inc', before: 'x', after: 'y' };
  for (const [name, findings, skip] of [['survivor alone', [], true], ['survivor and code', [ON_CODE], true], ['survivor, skip off', [], false]]) {
    const r = await play({ args: ARGS([grp('core')], { speed: { ...speed, courierSkip: skip } }), findings, over: { reviewer: { findings, final: { ok: false, survivors: [survivor] } } } });
    assert.equal(r.of('test-writer:core:survivors').length, 1, name);
    assert.deepEqual([couriers(r), r.out.verified.ok, 'courierSkipped' in r.out], [['final-verifier'], true, false], name);
  }
  const fixerOnly = findings => play({ args: ARGS([grp('core')], { speed, testWriter: false }), findings });
  assert.deepEqual(couriers(await fixerOnly([ON_TEST])), ['final-verifier'], 'the fixer edits tests when the test writer is off');
  assert.deepEqual(couriers(await fixerOnly([ON_CODE])), []);
});

// GiveBack / edge
test('should list each finding as open with a reason when the fixer or the test writer says little or nothing', async () => {
  for (const [findings, label, answer, why] of [
    [[ON_CODE], 'fixer:core', null, /fixer returned nothing/],
    [[ON_CODE], 'fixer:core', { fixed: [], gateOk: true }, /did not say what it did/],
    [[ON_TEST], 'test-writer:core:findings', { done: true, rejected: [], matrix: [], files: [], gateOk: true, fixed: ['R-other'] }, /the test writer did not fix it/],
    [[ON_TEST], 'test-writer:core:findings', null, /test writer returned nothing/],
    [[ON_TEST], 'test-writer:core:findings', { done: false, rejected: [], matrix: [], files: [], gateOk: true }, /the test writer did not fix it/],
    [[ON_TEST], 'test-writer:core:findings', { done: false, rejected: [], matrix: [], files: [], gateOk: true, notes: 'NOTEWHY' }, /NOTEWHY/],
  ]) {
    const r = await play({ findings, over: { [label]: answer } });
    assert.match(r.out.fixes.core.notFixed[0].why, why);
    assert.match(r.out.notDone.join('\n'), why);
  }
});

// TestFind / edge
test('should put the lines or the fix of the reviewer in the prompt when a finding brings them', async () => {
  const r = await play({ findings: [{ ...ON_CODE, anchorable: true, replacement: 'NEWLINES' }, { ...finding('Other', 'src/core.py'), suggestedFix: 'FIXTEXT' }] });
  assert.match(r.prompt('fixer:core'), /replacement for those lines:\nNEWLINES/);
  assert.match(r.prompt('fixer:core'), /\| fix: FIXTEXT/);
});

// TestFind / edge
test('should send a final gate problem to the fixer with the rule about tests and keep open findings out of notDone when the test writer is off', async () => {
  const red = { ok: false, problems: [{ file: 'tests/test_core.py', group: 'core', what: 'FINALWHAT' }, { file: '', group: 'core', what: 'NOFILE' }] };
  const r = await play({ args: ARGS([grp('core')], { testWriter: false }), findings: [ON_CODE], over: { 'final-verifier': red, 'fixer:core': { fixed: [], notFixed: [{ id: 'x', why: 'no' }], gateOk: true } } });
  assert.match(r.prompt('fixer:core:final'), /FINALWHAT.*never edit an existing test to make it pass/);
  assert.deepEqual(r.out.notDone, []);
  assert.match(r.prompt('fixer:core:final'), /NOFILE/);
  const bare = await play({ args: ARGS([grp('core')], { testWriter: false }), findings: [ON_CODE], over: { 'fixer:core': { fixed: ['x'], gateOk: true } } });
  assert.deepEqual([bare.out.fixes.core.notFixed, bare.out.fixes.core.outOfScope], [[], []]);
});

// GiveBack / edge
test('should pass on the reason, the extra files and the number of gate runs when the fixer gives a finding back to the test writer', async () => {
  const writer = (gateRuns, extra) => ({ done: true, rejected: [], matrix: [], files: [], gateOk: true, gateRuns, ...extra });
  for (const [fixerRuns, writerRuns, sum] of [[3, 2, 5], [undefined, 2, 2], [3, undefined, 3]]) {
    const r = await play({ findings: [ON_CODE], over: { 'fixer:core': giveBack('WHYBACK', { gateRuns: fixerRuns }), 'test-writer:core:findings': writer(writerRuns, { outOfScope: ['docs/x.md'] }) } });
    assert.match(r.prompt('test-writer:core:findings'), /MissingCheck .*\| given back: WHYBACK/);
    assert.deepEqual([r.out.fixes.core.gateRuns, r.out.fixes.core.outOfScope], [sum, ['docs/x.md']]);
  }
});

// GiveBack / edge
test('should cut long texts and list the findings over the cap of one agent when a group gets nine', async () => {
  const nine = Array.from({ length: 9 }, (_, i) => finding(`${'T'.repeat(130)}${i}`, 'src/core.py')).map((x, i) => ({ ...x, startLine: 3 + i * 20, endLine: 4 + i * 20, title: `${i}${x.title}` }));
  const r = await play({ findings: nine });
  assert.match(r.prompt('fixer:core'), / \dT{116}\.\.\. \|/, 'a title has 120 characters at most');
  assert.deepEqual(r.out.fixes.core.notFixed.map(n => n.why), ['over the 8-finding cap of one fixer']);
  const long = await play({ findings: [ON_TEST], over: { 'test-writer:core:findings': { done: false, rejected: [], matrix: [], files: [], gateOk: true, notes: 'n'.repeat(400) } } });
  assert.equal(long.out.fixes.core.notFixed[0].why, `${'n'.repeat(297)}...`);
});

// SameGood / edge
test('should not run the final gate again when the judge marks every surviving mutant equivalent', async () => {
  const survivor = { id: 'X-1', file: 'src/core.py', line: 1, op: 'const-inc', before: 'x', after: 'y' };
  const r = await play({ over: { reviewer: { findings: [], final: { ok: false, survivors: [survivor] } }, judge: { done: true, marked: ['X-1'], unmarked: [] } } });
  assert.deepEqual(r.labels.filter(l => /survivors|^final-verifier/.test(l)), []);
  assert.equal(r.out.verified, null);
});

// GiveBack / edge
test('should ask no second fixer and cut the reason in notDone when the fixer cannot fix a final gate problem in the code', async () => {
  const red = { ok: false, problems: [{ file: 'src/core.py', group: 'core', what: 'CODEWHAT' }, { file: 'tests/test_core.py', group: 'core', what: 'TESTWHAT' }] };
  const cannot = prompt => ({ fixed: [], notFixed: idsIn(prompt).map(id => ({ id, why: 'w'.repeat(400) })), gateOk: true });
  const r = await play({ findings: [ON_CODE], over: { 'final-verifier': red, 'fixer:core': cannot, 'fixer:core:final': cannot } });
  assert.deepEqual(FIXERS(r.labels), ['fixer:core', 'fixer:core:final']);
  assert.match(r.out.notDone[0], / is not fixed: w{297}\.\.\.$/);
});
