// End to end for ADR 0019 (the DoD gate reads a `<Id> / <kind>` tag above each test): the REAL tdd.mjs gates, in-process through the shared fixture, on the issue's shape:
// 4 groups, 7 DoD items, 21 (item, kind) pairs, every group through RED and GREEN.
//   a: tests named with their ids (test_ac1_happy), matrix rows that name them, no tag (the old way)
//   b: named with ids at RED and GREEN, then renamed to `should ... when ...` with a tag above each test; rows.json and the return still hold the OLD names
//   c: Python, `test_should_..._when_...` names plus tags from the first commit (a decorator sits between tag and test); the return has no row for one pair
//   d: `should ... when ...` names plus tags and NO matrix row at all, and three bad tags (unknown id, bad kind, a tag on the last line)
// The fixture's command (bin/check.sh) runs the `check:` comment lines of a test file, so no node or python starts per test run.
//   node --test e2e.tags.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fixture, put, verify } from './fixtures/test-fixture.mjs';

const FLAG = 'PTDD_DOD_TAG_ENABLED';
const KINDS = ['happy', 'fail', 'edge'];
const CHECK_SH = "sed -n -e 's@^// check: @@p' -e 's@^# check: @@p' \"$1\" | sh -e\n";
const ITEMS = ['AC1', 'AC2', 'AC3', 'AC4', 'AC5', 'AC6', 'AC7'];
const GROUPS = { a: { file: 'tests/a.test.mjs', dod: ['AC1', 'AC2'] }, b: { file: 'tests/b.test.mjs', dod: ['AC3', 'AC4'] }, c: { file: 'tests/test_c.py', dod: ['AC5', 'AC6'] }, d: { file: 'tests/d.test.mjs', dod: ['AC7'] } };
const PLAN = {
  cmd: 'sh bin/check.sh {file}',
  dod: ITEMS.map(id => ({ id, text: `item ${id}`, source: 'assumed' })),
  groups: Object.entries(GROUPS).map(([id, g]) => ({ id, tests: [g.file], src: [`src/${id}.txt`], dod: g.dod, after: [] })),
};

const ORD = ['first', 'second'];
const pairs = gid => GROUPS[gid].dod.flatMap((dod, i) => KINDS.map(kind => ({ dod, kind, ord: ORD[i] })));
const idName = p => `test_${p.dod.toLowerCase()}_${p.kind}`;
const jsName = (gid, p) => `should keep the ${p.kind} case of the ${p.ord} item when ${gid} is written`;
const pyName = p => `test_should_keep_${p.kind}_case_of_${p.ord}_item_when_c_is_written`;
const call = name => ['test', `('${name}', () => {});`].join(''); // built here, so no line of this file reads as a test of its own
const jsFile = (gid, tests, tail = []) => ["import { test } from 'node:test';", `// check: grep -qs ${gid} src/${gid}.txt`, '', ...tests.flatMap(t => [...(t.tag ? [`// ${t.tag}`] : []), call(t.name), '']), ...tail].join('\n');
const pyFile = tests => ['import pytest', '# check: grep -qs c src/c.txt', '', ...tests.flatMap(t => [`# ${t.tag}`, '@pytest.mark.unit', ['def', ` ${t.name}():`].join(''), '    assert True', ''])].join('\n');
const tag = p => `${p.dod} / ${p.kind}`;

const TESTS = {
  a: jsFile('a', pairs('a').map(p => ({ name: idName(p) }))),
  b: jsFile('b', pairs('b').map(p => ({ name: idName(p) }))),
  bRenamed: jsFile('b', pairs('b').map(p => ({ name: jsName('b', p), tag: tag(p) }))),
  c: pyFile(pairs('c').map(p => ({ name: pyName(p), tag: tag(p) }))),
  d: jsFile('d', [...pairs('d').map(p => ({ name: jsName('d', p), tag: tag(p) })),
    { name: 'should ignore a stray tag when its id is not in the DoD', tag: 'AC9 / happy' },
    { name: 'should ignore a stray tag when its kind is unknown', tag: 'AC7 / weird' }], ['// AC7 / edge', '']),
};
const rowOf = (gid, p, name) => ({ dod: p.dod, kind: p.kind, test: name, file: GROUPS[gid].file });
const ROWS = {
  a: pairs('a').map(p => rowOf('a', p, idName(p))),
  b: pairs('b').map(p => rowOf('b', p, idName(p))), // the OLD names: what rows.json and the return hold after the rename
  c: pairs('c').filter(p => !(p.dod === 'AC6' && p.kind === 'edge')).map(p => rowOf('c', p, pyName(p))), // AC6/edge: a tag and no row
  d: [], // tags only
};
const rowArg = r => ['--row', `${r.dod}:${r.kind}:${r.test}:${r.file}`];
const RET = () => ({ groups: Object.fromEntries(Object.keys(GROUPS).map(id => [id, { state: 'done', red: { verdict: 'PASS' }, green: { verdict: 'PASS' }, matrix: ROWS[id] }])), clusters: [] });

/** Plan, then every group through RED, dod, GREEN, dod with `env` on each command; b is renamed after its GREEN. -> { fx, args, cmds: gate commands per group } */
async function build(t, env = {}) { // t: anything with after(fn), which removes the fixture
  const fx = fixture(t, { files: { 'bin/check.sh': CHECK_SH }, plan: PLAN });
  const r = await fx.tdd('plan', ['--plan', join(fx.dir, 'plan.json')], env);
  assert.equal(r.status, 0, r.err);
  const args = JSON.parse(r.out.trim().split('\n').pop());
  fx.run = args.runDir;
  const cmds = {};
  const gate = async (gid, cmd, extra = []) => {
    (cmds[gid] ??= []).push(cmd);
    const x = await fx.tdd(cmd, ['--group', gid, ...extra], env);
    assert.equal(x.status, 0, `${cmd} ${gid}: ${x.err}`);
    return x;
  };
  put(fx.repo, { [GROUPS.a.file]: TESTS.a, [GROUPS.b.file]: TESTS.b, [GROUPS.c.file]: TESTS.c, [GROUPS.d.file]: TESTS.d });
  for (const gid of Object.keys(GROUPS)) {
    assert.match((await gate(gid, 'red')).out, new RegExp(`^RED ${gid} ok=true`), gid);
    await gate(gid, 'dod', ['--stage', 'red', ...ROWS[gid].flatMap(rowArg)]);
  }
  put(fx.repo, Object.fromEntries(Object.keys(GROUPS).map(gid => [`src/${gid}.txt`, `${gid}\n`])));
  for (const gid of Object.keys(GROUPS)) {
    assert.match((await gate(gid, 'green')).out, new RegExp(`^GREEN ${gid} ok=true`), gid);
    await gate(gid, 'dod', ['--stage', 'green', ...ROWS[gid].flatMap(rowArg)]);
  }
  put(fx.repo, { [GROUPS.b.file]: TESTS.bRenamed }); // the naming hook's rename, after the gates saw the id names
  return { fx, args, cmds };
}
const verifyWith = async (fx, env) => { const f = join(fx.dir, 'ret.json'); writeFileSync(f, JSON.stringify(RET())); const r = await fx.tdd('verify', ['--ret', f], env); assert.equal(r.status, 0, r.err); return JSON.parse(r.out.trim().split('\n').pop()); };

// one default run serves the rename, tag-only, old-name and bad-tag tests (rules/performance.md): built once, verified once, read by each test
let sharedRun;
const atExit = { after: fn => process.on('exit', fn) }; // the shared fixture outlives the test that first builds it
const shared = () => (sharedRun ??= (async () => { const b = await build(atExit); return { ...b, v: await verify(b.fx, RET()) }; })());

// RenameE2E / happy
// TagAnchor / happy
test('should cover all 21 pairs with no phantom when one group renames its tests to should-when names with tags after GREEN', async () => {
  const { args, cmds, v } = await shared();
  assert.equal(args.dodTag, true, 'plan writes the flag into the Workflow args');
  assert.deepEqual([v.dod.covered, v.dod.total, v.dod.gaps, v.dod.phantom], [21, 21, [], []], JSON.stringify(v.dod));
  assert.deepEqual(v.notDone, []);
  assert.deepEqual(cmds.b, cmds.a, 'the renamed group needed no gate command the others did not');
});

// TagNoRow / happy
test('should close a pair from its tag when the return holds no matrix row for it', async () => {
  const { fx, v } = await shared();
  const matrix = readFileSync(v.report, 'utf8');
  for (const name of [pyName({ kind: 'edge', ord: 'second' }), jsName('d', { kind: 'happy', ord: 'first' }), jsName('d', { kind: 'fail', ord: 'first' }), jsName('d', { kind: 'edge', ord: 'first' })]) {
    assert.ok(matrix.includes(name), `${name} closes its pair in dod-matrix.md`);
  }
  const d = await fx.tdd('dod', ['--group', 'd', '--stage', 'green']);
  assert.match(d.out, /^DOD d stage=green ok=true covered 3\/3/, d.out);
  const both = pyName({ kind: 'happy', ord: 'first' }); // c: an agent row AND a tag name this test
  assert.equal(matrix.split(both).length - 1, 1, `${both} is listed once in dod-matrix.md when its row and its tag both name it`);
});

// TagAnchor / happy
test('should hand the next run each tag row once when resume merges saved rows, the last return and the tags', async () => {
  const { fx } = await shared();
  const f = join(fx.dir, 'ret-resume.json');
  writeFileSync(f, JSON.stringify(RET()));
  const r = await fx.tdd('resume', ['--ret', f]);
  assert.equal(r.status, 0, r.err);
  const cont = JSON.parse(readFileSync(join(fx.run, 'continue.json'), 'utf8'));
  const key = x => `${x.dod}/${x.kind} ${x.test}`;
  assert.deepEqual(cont.groups.d.matrix.map(key).sort(), pairs('d').map(p => `${p.dod}/${p.kind} ${jsName('d', p)}`).sort(), 'group d has no saved row: its matrix is its tags');
  for (const gid of Object.keys(GROUPS)) {
    const keys = cont.groups[gid].matrix.map(key);
    assert.equal(new Set(keys).size, keys.length, `${gid}: a row in rows.json, the return and a tag is listed once`);
  }
});

// TagAnchor / edge
// OldNames / happy
test('should drop the old names without a phantom and keep id names closing when dod reads saved rows after a rename', async () => {
  const { fx } = await shared();
  const b = await fx.tdd('dod', ['--group', 'b', '--stage', 'green', ...ROWS.b.flatMap(rowArg)]);
  assert.match(b.out, /covered 6\/6/, b.out);
  assert.doesNotMatch(b.out, /rows with no such test/, 'an old name whose tag closes the same pair is no phantom');
  const a = await fx.tdd('dod', ['--group', 'a', '--stage', 'green', ...ROWS.a.flatMap(rowArg)]);
  assert.match(a.out, /^DOD a stage=green ok=true covered 6\/6/, a.out);
});

// BadTag / happy
// BadTag / fail
test('should list bad tags in dod and verify without failing either when a group has stray tags', async () => {
  const { fx, v } = await shared();
  const d = await fx.tdd('dod', ['--group', 'd', '--stage', 'green']);
  assert.equal(d.status, 0, d.err);
  assert.match(d.out, /ok=true/, d.out);
  assert.match(d.out, /bad tags: /, d.out);
  for (const why of ['unknown DoD id', 'kind must be happy, fail or edge', 'no test line under it']) assert.match(d.out, new RegExp(why), d.out);
  assert.ok(Array.isArray(v.dod.badTags), JSON.stringify(v.dod));
  assert.equal(v.dod.badTags.length, 3, JSON.stringify(v.dod.badTags));
  for (const why of ['unknown DoD id', 'kind must be happy, fail or edge', 'no test line under it']) assert.match(JSON.stringify(v.dod.badTags), new RegExp(why));
  assert.deepEqual([v.dod.covered, v.dod.gaps, v.notDone], [21, [], []], 'a bad tag alone shuts nothing');
});

// FlagOff / happy
// FlagOff / edge
test('should match ids in names only and read no tag when PTDD_DOD_TAG_ENABLED is false', async t => {
  const off = { [FLAG]: 'false' };
  const { fx, args } = await build(t, off);
  assert.ok(!('dodTag' in args), 'with the flag off the Workflow args are as before: no dodTag key');
  const v = await verifyWith(fx, off);
  assert.deepEqual([v.dod.covered, v.dod.total], [6, 21], JSON.stringify(v.dod));
  assert.deepEqual(v.dod.phantom.sort(), ROWS.b.map(r => `${r.dod}/${r.kind}: ${r.test} is not in ${r.file}`).sort());
  assert.equal(v.dod.gaps.length, 15);
  assert.ok(!('badTags' in v.dod), 'no badTags field with the flag off');
  const d = await fx.tdd('dod', ['--group', 'd', '--stage', 'green'], off);
  assert.doesNotMatch(d.out, /bad tags/);
});

// FlagOff / fail
test('should stop plan, dod and resume with exit 2 naming the flag and the value when PTDD_DOD_TAG_ENABLED is maybe', async t => {
  const fx = fixture(t, { files: { 'bin/check.sh': CHECK_SH }, plan: PLAN });
  const bad = { [FLAG]: 'maybe' }, want = 'tdd: PTDD_DOD_TAG_ENABLED=maybe is not valid: use true or false';
  const p = await fx.tdd('plan', ['--plan', join(fx.dir, 'plan.json')], bad);
  assert.deepEqual([p.status, p.err.trim()], [2, want]);
  assert.equal((await fx.plan()).status, 0);
  for (const [cmd, args] of [['dod', ['--group', 'a', '--stage', 'red']], ['resume', []]]) {
    const r = await fx.tdd(cmd, args, bad);
    assert.deepEqual([r.status, r.err.trim()], [2, want], cmd);
  }
});

// TagAnchor / fail
// TagAccepted / fail
test('should credit nothing when a tagged test is written after GREEN or a tag names an id of another group', async t => {
  const F = 'tests/a.test.mjs', plan = { cmd: 'sh bin/check.sh {file}', dod: [{ id: 'AC1', text: 'x', source: 'assumed' }, { id: 'AC2', text: 'y', source: 'assumed' }], groups: [{ id: 'a', tests: [F], src: ['src/a.txt'], dod: ['AC1'], after: [] }, { id: 'b', tests: ['tests/b.test.mjs'], src: ['src/b.txt'], dod: ['AC2'], after: [] }] };
  const fx = fixture(t, { files: { 'bin/check.sh': CHECK_SH }, plan });
  const p = await fx.tdd('plan', ['--plan', join(fx.dir, 'plan.json')]);
  fx.run = JSON.parse(p.out.trim().split('\n').pop()).runDir;
  const head = ["import { test } from 'node:test';", '// check: grep -qs a src/a.txt', '', '// AC1 / happy', call('should h when x'), '', '// AC1 / fail', call('should f when x'), '', '// AC2 / happy', call('should claim another group when x'), ''];
  put(fx.repo, { [F]: head.join('\n') });
  assert.match((await fx.tdd('red', ['--group', 'a'])).out, /^RED a ok=true/);
  put(fx.repo, { 'src/a.txt': 'a\n' });
  assert.match((await fx.tdd('green', ['--group', 'a'])).out, /^GREEN a ok=true/);
  const before = await fx.tdd('dod', ['--group', 'a', '--stage', 'green']);
  assert.match(before.out, /covered 2\/3/, before.out);
  assert.match(before.out, /bad tags: .*AC2 \/ happy: id belongs to another group/, before.out);
  put(fx.repo, { [F]: [...head, '// AC1 / edge', call('should e when x'), ''].join('\n') }); // a strengthening pass after GREEN
  assert.match((await fx.tdd('green', ['--group', 'a', '--retest'])).out, /^GREEN a ok=true/);
  const after = await fx.tdd('dod', ['--group', 'a', '--stage', 'green']);
  assert.match(after.out, /covered 2\/3/, `a test that did not exist at RED never closes a pair: ${after.out}`);
  const ret = { groups: { a: { state: 'done', red: { verdict: 'PASS' }, green: { verdict: 'PASS' }, matrix: [] } }, clusters: [] };
  const v = await verify(fx, ret);
  assert.deepEqual([v.dod.covered, v.dod.gaps.includes('AC1/edge: missing')], [2, true], JSON.stringify(v.dod));
  put(fx.repo, { 'tests/b.test.mjs': ["import { test } from 'node:test';", '', '// AC2 / happy', call('should b when x'), ''].join('\n') }); // b has no RED gate yet
  assert.equal((await fx.tdd('resume', [])).status, 0);
  const b = JSON.parse(readFileSync(join(fx.run, 'continue.json'), 'utf8')).groups.b.matrix;
  assert.deepEqual(b.map(r => [r.dod, r.kind, r.test, !!r.late]), [['AC2', 'happy', 'should b when x', false]], 'before RED no test is late: RED will judge it');
});
