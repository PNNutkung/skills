// Integration and e2e: verify.mjs run starts a command that several items share once, and judges each item alone (ADR 0043).
// Each start of count.sh adds one line to a log outside the repo, so the tests count real starts.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OLD_RULES, SLUG, makeRepo } from './fixture.mjs';
import { markerLine, splitSections } from './marker.mjs';
import { main } from './verify.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const CLI = join(HERE, 'verify.mjs');
const SHARED_FLAG = 'VERIFY_SHARED_RUN_ENABLED';
const ITEM_FLAG = 'DEMO_Y_ENABLED';
const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('VERIFY_') && k !== 'NODE_TEST_CONTEXT'));
clean.REVIEW_PAGE_LANGUAGE = 'en'; // pages in English: this file is not about the page language (ADR 0026)
clean.VERIFY_FACTS_CHECK_ENABLED = 'false'; // these repos have no facts (ADR 0041)

const CMD = 'sh count.sh';
// logs its start, prints the file SAID, exits with its first argument; an invalid ITEM_FLAG value is an error
const COUNT = `echo start >> "$STARTS_LOG"
if [ "$${ITEM_FLAG}" = maybe ]; then echo "${ITEM_FLAG}=maybe is not valid: use true or false"; exit 2; fi
cat "$SAID"
exit "\${1:-0}"
`;
const IMAGE = 'out/kpi.png';
// the image is moved into place, so a run at the same time never sees half a file
const SHOT = `echo start >> "$STARTS_LOG"
mkdir -p out
printf image > "$STARTS_LOG.$$"
mv "$STARTS_LOG.$$" ${IMAGE}
echo 'wrote the image'
`;
const adr = ids => `---
dod: ${SLUG}
---
# 1. Demo

## Definition of done

${ids.map(id => `- [ ] ${id} (happy): ${id} holds (A1)`).join('\n')}

- verify env: [cloud] this container
`;
const names = n => Array.from({ length: n }, (_, i) => `AC${i + 1}`);
const item = (id, more = {}) => ({ id, env: 'cloud', run: CMD, expect: 'tool ran', ...more });

/** A fixture repo with DoD items `ids`; removed after the test. cli: in-process; spawned: a started process. */
function setup(t, ids, { said = 'tool ran\n', files = {} } = {}) {
  const fx = makeRepo({ files: { 'docs/adr/0001-demo.md': adr(ids), 'count.sh': COUNT, 'shot.sh': SHOT, ...files } });
  t.after(() => rmSync(fx.base, { recursive: true, force: true }));
  const log = join(fx.base, 'starts.log'), saidFile = join(fx.base, 'said.txt');
  writeFileSync(saidFile, said);
  const env = { ...clean, HOME: fx.base, ...OLD_RULES, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: 'shared-run', STARTS_LOG: log, SAID: saidFile };
  const cli = (args, extra = {}) => main(args, { env: { ...env, ...extra }, cwd: fx.repo });
  const spawned = (args, extra = {}) => {
    const r = spawnSync(process.execPath, [CLI, ...args], { cwd: fx.repo, env: { ...env, ...extra }, encoding: 'utf8' });
    return { code: r.status, out: JSON.parse(r.stdout.trim().split('\n').pop() || '{}') };
  };
  const file = join(fx.repo, 'docs', 'verify', `${SLUG}.md`);
  const md = () => readFileSync(file, 'utf8');
  const section = id => splitSections(md()).find(p => p.id === id)?.text ?? '';
  return {
    ...fx, cli, spawned, file, md, section,
    say: text => writeFileSync(saidFile, text),
    starts: () => (existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).length : 0),
    head: id => section(id).split('\n```')[0], // the lines above the output block
    open: async entries => {
      const o = await cli(['open', '--slug', SLUG]);
      assert.equal(o.code, 0, JSON.stringify(o.out));
      writeFileSync(join(o.out.run, 'plan.json'), JSON.stringify({ items: entries }));
    },
  };
}
const failedIds = r => r.out.failed.map(f => f.id);
const whyOf = (r, id) => r.out.failed.find(f => f.id === id)?.why.join('; ') ?? '';

describe('one start of a shared command', () => {
  // flags: defaults (this process gets no VERIFY_ flag, the way a real run starts)
  // SharedRun / happy
  it('should start the command once and pass every item when 16 items have the same command', async t => {
    const ids = names(16), s = setup(t, ids);
    await s.open(ids.map(id => item(id)));
    const r = s.spawned(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(s.starts(), 1);
    assert.deepEqual(r.out.passed, ids);
    assert.deepEqual(r.out.shared, [{ run: CMD, ids }]);
    for (const id of ids) assert.match(s.section(id), /\nresult: pass\n[\s\S]*\ntool ran\n/, id);
  });

  // SharedRun / fail
  it('should start the command once and fail every item when the shared command exits non-zero', async t => {
    const ids = names(3), s = setup(t, ids);
    await s.open(ids.map(id => item(id, { run: `${CMD} 1` })));
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    assert.equal(s.starts(), 1);
    assert.deepEqual(failedIds(r), ids);
    for (const id of ids) assert.match(whyOf(r, id), /exit 1, expected 0/, id);
  });

  // SharedRun / edge
  it('should start the command once for the chosen items when --only names a part of the group', async t => {
    const ids = names(5), s = setup(t, ids);
    await s.open(ids.map(id => item(id)));
    const r = await s.cli(['run', '--only', 'AC2,AC4,AC5']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(s.starts(), 1);
    assert.deepEqual(r.out.ran, ['AC2', 'AC4', 'AC5']);
    assert.deepEqual(r.out.shared, [{ run: CMD, ids: ['AC2', 'AC4', 'AC5'] }]);
    assert.equal(s.section('AC1'), '');
  });

  // SharedRun / edge
  it('should start each command once in plan order when the plan mixes two shared commands and one that differs by a space', async t => {
    const ids = names(5), s = setup(t, ids);
    const other = `${CMD} 0`, spaced = 'sh  count.sh';
    await s.open([item('AC1'), item('AC2', { run: other }), item('AC3', { run: spaced }), item('AC4', { run: other }), item('AC5')]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(s.starts(), 3);
    assert.deepEqual(r.out.ran, ids);
    assert.deepEqual(r.out.shared, [{ run: CMD, ids: ['AC1', 'AC5'] }, { run: other, ids: ['AC2', 'AC4'] }]);
  });
});

describe('each item judged alone on the shared output', () => {
  // SharedJudge / happy
  it('should pass each item by its own rule when expect and number rules differ on one output', async t => {
    const ids = names(3), s = setup(t, ids, { said: 'tool ran\nnodes: 120\nedges: 7\n' });
    await s.open([item('AC1'), item('AC2', { expect: 'nodes:', number: { from: '/nodes: (\\d+)/', min: 100, why: 'the source has about 120 nodes' } }), item('AC3', { expect: '/^edges: 7$/m', number: { from: '/edges: (\\d+)/', max: 10, why: 'the source has under 10 edges' } })]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(s.starts(), 1);
    assert.match(s.section('AC2'), /^number: 120\b/m);
    assert.match(s.section('AC3'), /^number: 7\b/m);
    assert.doesNotMatch(s.section('AC1'), /^number:/m);
  });

  // SharedJudge / fail
  it('should fail only one item when its expect is not in the shared output', async t => {
    const ids = names(3), s = setup(t, ids);
    await s.open([item('AC1'), item('AC2', { expect: 'never printed' }), item('AC3')]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    assert.equal(s.starts(), 1);
    assert.deepEqual(r.out.passed, ['AC1', 'AC3']);
    assert.deepEqual(r.out.failed, [{ id: 'AC2', why: ['output does not contain "never printed"'] }]);
    assert.match(s.section('AC2'), /^result: fail$/m);
    assert.doesNotMatch(s.section('AC1') + s.section('AC3'), /^why:/m);
  });

  // SharedJudge / fail
  it('should fail only the item over its bound when two items check one number', async t => {
    const s = setup(t, names(2), { said: 'nodes: 120\n' });
    const number = { from: '/nodes: (\\d+)/', why: 'the source has about 120 nodes' };
    await s.open([item('AC1', { expect: 'nodes:', number: { ...number, min: 100 } }), item('AC2', { expect: 'nodes:', number: { ...number, max: 100 } })]);
    const r = await s.cli(['run']);
    assert.equal(s.starts(), 1);
    assert.deepEqual(r.out.passed, ['AC1']);
    assert.deepEqual(failedIds(r), ['AC2']);
  });

  // SharedJudge / edge
  it('should pass only the item that wants exit 3 when the shared command exits 3', async t => {
    const s = setup(t, names(2));
    const run = `${CMD} 3`;
    await s.open([item('AC1', { run }), item('AC2', { run, exit: 3 })]);
    const r = await s.cli(['run']);
    assert.equal(s.starts(), 1);
    assert.deepEqual(r.out.passed, ['AC2']);
    assert.deepEqual(r.out.failed, [{ id: 'AC1', why: ['exit 3, expected 0'] }]);
  });

  // SharedJudge / edge
  it('should fail only the item with no passing test of its own when a shared node --test run is judged', async t => {
    const start = "import { appendFileSync } from 'node:fs'; import { test } from 'node:test'; appendFileSync(process.env.STARTS_LOG, 'start\\n');";
    const s = setup(t, names(3), { files: { 'unit.test.mjs': `${start} test('should add when called (AC1)', () => {}); test('should subtract when called (AC2)', () => {});\n` } });
    await s.open(names(3).map(id => ({ id, env: 'cloud', run: 'node --test unit.test.mjs' })));
    const r = await s.cli(['run']);
    assert.equal(s.starts(), 1);
    assert.deepEqual(r.out.passed, ['AC1', 'AC2']);
    assert.deepEqual(failedIds(r), ['AC3']);
    assert.match(whyOf(r, 'AC3'), /no passing test named or tagged with AC3/);
  });

  // SharedJudge / edge (review F2): the tags of the test files count as they were before the command, the same as for an item alone
  it('should credit only the tags there were before the start when the shared command writes or removes its test file', async t => {
    const test = "import { test } from 'node:test';\n// AC1 / happy\ntest('should add when called', () => {});\n// AC2 / happy\ntest('should subtract when called', () => {});\n";
    const cases = [
      { run: 'cp tests.txt gen.test.mjs && node --test gen.test.mjs', before: false, passed: [] },
      { run: 'node --test gen.test.mjs && rm gen.test.mjs', before: true, passed: names(2) },
    ];
    for (const { run, before, passed } of cases) {
      const s = setup(t, names(2), { files: { 'tests.txt': test, '.gitignore': 'gen.test.mjs\n' } });
      if (before) writeFileSync(join(s.repo, 'gen.test.mjs'), test);
      await s.open(names(2).map(id => ({ id, env: 'cloud', run })));
      const r = await s.cli(['run']);
      assert.deepEqual(r.out.shared, [{ run, ids: names(2) }]);
      assert.deepEqual(r.out.passed, passed, run);
    }
  });

  // SharedJudge / edge (review F5): an item that shares nothing reads its tags when it starts, as before
  it('should credit the tag of a perf item when another item makes its test file first', async t => {
    const test = "import { test } from 'node:test';\n// AC2 / happy\ntest('should add when called', () => {});\n";
    const s = setup(t, names(2), { files: { 'tests.txt': test, '.gitignore': 'gen.test.mjs\n' } });
    await s.open([
      { id: 'AC1', env: 'cloud', run: 'sleep 0.5; cp tests.txt gen.test.mjs; echo made it', expect: 'made it' },
      { id: 'AC2', env: 'cloud', run: 'node --test gen.test.mjs', perf: { target: 100, limiter: 'the start of node', matters: 'every caller waits for the test' } },
    ]);
    const r = await s.cli(['run'], { VERIFY_PERF_RUNS_MIN: '3' });
    assert.deepEqual(r.out.passed, names(2), JSON.stringify(r.out));
  });

  // SharedJudge / edge
  it('should fail every item of the group when the shared command is stopped by the timeout', async t => {
    const ids = names(3), s = setup(t, ids);
    const run = `${CMD}; sleep 20`;
    await s.open([item('AC1', { run }), item('AC2', { run }), item('AC3')]);
    const r = await s.cli(['run'], { VERIFY_RUN_TIMEOUT_MAX: '1' });
    assert.equal(r.code, 1);
    assert.equal(s.starts(), 2);
    assert.deepEqual(r.out.failed, ['AC1', 'AC2'].map(id => ({ id, why: ['timeout after 1s'] })));
    assert.deepEqual(r.out.passed, ['AC3']);
  });
});

describe('items that never share a run', () => {
  const nodes = more => ({ from: '/nodes: (\\d+)/', why: 'the source has about 120 nodes', ...more });

  // SharedAlone / happy
  it('should start a flag item three times by itself when plain items have the same command', async t => {
    const s = setup(t, names(3));
    await s.open([item('AC1', { flag: { name: ITEM_FLAG, default: 'true' } }), item('AC2'), item('AC3')]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(s.starts(), 3 + 1);
    assert.deepEqual(r.out.shared, [{ run: CMD, ids: ['AC2', 'AC3'] }]);
    assert.doesNotMatch(s.section('AC1'), /^shared:/m);
    assert.match(s.section('AC1'), /--- 3\/3 DEMO_Y_ENABLED=maybe \(invalid\): exit 2 ---/);
  });

  // SharedAlone / fail
  it('should fail only the baseline item when its number dropped and plain items share the same command', async t => {
    const s = setup(t, names(3), { said: 'nodes: 120\n' });
    const plain = { expect: 'nodes:' };
    await s.open([item('AC1', { ...plain, number: nodes({ baseline: 1000, dropMaxPercent: 5 }) }), item('AC2', plain), item('AC3', plain)]);
    const r = await s.cli(['run']);
    assert.equal(s.starts(), 1 + 1);
    assert.deepEqual(failedIds(r), ['AC1']);
    assert.deepEqual(r.out.passed, ['AC2', 'AC3']);
    assert.deepEqual(r.out.shared, [{ run: CMD, ids: ['AC2', 'AC3'] }]);
  });

  // SharedAlone / edge
  it('should run the baseline command and the item command apart when the baseline is the shared command too', async t => {
    const s = setup(t, names(3), { said: 'nodes: 120\n' });
    const plain = { expect: 'nodes:' };
    await s.open([item('AC1', plain), item('AC2', { ...plain, number: nodes({ baseline: { run: CMD }, dropMaxPercent: 5 }) }), item('AC3', plain)]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(s.starts(), 2 + 1);
    assert.deepEqual(r.out.shared, [{ run: CMD, ids: ['AC1', 'AC3'] }]);
  });

  // SharedAlone / edge
  it('should start an image item by itself when plain items have the same command', async t => {
    const s = setup(t, names(3));
    const run = 'sh shot.sh', expect = 'wrote the image';
    await s.open([item('AC1', { run, expect, image: IMAGE }), item('AC2', { run, expect }), item('AC3', { run, expect })]);
    const r = await s.cli(['run'], { VERIFY_IMAGE_SEEN_ENABLED: 'false' });
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(s.starts(), 1 + 1);
    assert.deepEqual(r.out.shared, [{ run, ids: ['AC2', 'AC3'] }]);
  });

  // SharedAlone / edge
  it('should keep all timed runs of a perf item when plain items have the same command', async t => {
    const s = setup(t, names(3));
    const few = { VERIFY_PERF_RUNS_MIN: '3' };
    await s.open([item('AC1', { perf: { target: 100, limiter: 'the start of sh', matters: 'every caller waits for the tool' } }), item('AC2'), item('AC3')]);
    assert.equal((await s.cli(['run', '--only', 'AC1'], few)).code, 0);
    const alone = s.starts();
    assert.ok(alone >= 3, `${alone} starts`);
    const r = await s.cli(['run'], few);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(s.starts() - alone, alone + 1);
    assert.deepEqual(r.out.shared, [{ run: CMD, ids: ['AC2', 'AC3'] }]);
  });
});

describe('the shared line of a section', () => {
  const LINE = 'shared: one run for AC1, AC2';
  const intact = async s => Object.fromEntries((await s.cli(['status'])).out.items.map(i => [i.id, i.intact]));

  // SharedNote / happy
  it('should name the items of the run in intact sections that dev-workflow accepts when two items share it', async t => {
    const s = setup(t, names(2));
    await s.open([item('AC1'), item('AC2')]);
    await s.cli(['run']);
    for (const id of names(2)) assert.ok(s.head(id).split('\n').includes(LINE), s.section(id));
    assert.deepEqual(await intact(s), { AC1: true, AC2: true });
    const { checkVerify } = await import(new URL('../dev-workflow/check.mjs', import.meta.url).href);
    assert.deepEqual(checkVerify(s.md(), names(2), {}, { booked: ['cloud'] }), { ok: true, errors: [], tickable: names(2), warnings: [] });
  });

  // SharedNote / fail
  it('should report the section as not intact when the shared line is edited by hand', async t => {
    const s = setup(t, names(2));
    await s.open([item('AC1'), item('AC2')]);
    await s.cli(['run']);
    const md = s.md();
    assert.ok(md.includes(LINE), md);
    writeFileSync(s.file, md.replace(LINE, 'shared: one run for AC1, AC9')); // the first match: the section of AC1
    assert.deepEqual(await intact(s), { AC1: false, AC2: true });
  });

  // SharedNote / edge
  it('should leave the line and the shared key out when no other item of the run has the command', async t => {
    const s = setup(t, names(3));
    await s.open([item('AC1'), item('AC2'), item('AC3', { run: `${CMD} 0` })]);
    const all = await s.cli(['run']);
    assert.deepEqual(all.out.shared, [{ run: CMD, ids: ['AC1', 'AC2'] }]);
    assert.doesNotMatch(s.section('AC3'), /^shared:/m);
    const lone = await s.cli(['run', '--only', 'AC1']);
    assert.equal(lone.code, 0, JSON.stringify(lone.out));
    assert.equal('shared' in lone.out, false);
    assert.doesNotMatch(s.section('AC1'), /^shared:/m);
    assert.ok(s.head('AC2').split('\n').includes(LINE), 'the section of an item that did not run stays');
  });

  // SharedNote / edge
  it('should keep the shared line in the hashed body when one item of the group fails', async t => {
    const s = setup(t, names(2));
    await s.open([item('AC1'), item('AC2', { expect: 'never printed' })]);
    await s.cli(['run']);
    for (const id of names(2)) assert.ok(s.head(id).split('\n').includes(LINE), s.section(id));
    assert.deepEqual(await intact(s), { AC1: true, AC2: true });
  });
});

describe('a second run of a shared command', () => {
  // FreshCode / happy
  it('should start the command again when run is called a second time', async t => {
    const s = setup(t, names(2));
    await s.open([item('AC1'), item('AC2')]);
    assert.equal((await s.cli(['run'])).code, 0);
    assert.equal(s.starts(), 1);
    assert.equal((await s.cli(['run'])).code, 0);
    assert.equal(s.starts(), 2);
  });

  // FreshCode / fail
  it('should fail the items on the new output when the command stops printing the expected line after a passing run', async t => {
    const s = setup(t, names(2));
    await s.open([item('AC1'), item('AC2')]);
    assert.equal((await s.cli(['run'])).code, 0);
    s.say('tool broke\n');
    const r = await s.cli(['run']);
    assert.equal(s.starts(), 2);
    assert.deepEqual(failedIds(r), names(2));
    assert.match(s.section('AC2'), /\nresult: fail\n[\s\S]*\ntool broke\n/);
  });

  // FreshCode / edge
  it('should run the new code when a commit changed it between two verify runs', async t => {
    const s = setup(t, names(2));
    const plan = [item('AC1'), item('AC2')];
    await s.open(plan);
    assert.equal((await s.cli(['run'])).code, 0);
    assert.equal((await s.cli(['close'])).code, 0);
    writeFileSync(join(s.repo, 'count.sh'), COUNT.replace('cat "$SAID"', "echo 'new code'"));
    execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qam', 'new code'], { cwd: s.repo, stdio: 'ignore' });
    await s.open(plan);
    const r = await s.cli(['run']);
    assert.equal(s.starts(), 2);
    assert.deepEqual(failedIds(r), names(2));
    assert.match(s.section('AC1'), /\nnew code\n/);
  });
});

describe('the switch for shared runs', () => {
  // SharedFlag / happy
  it('should start the command once per item with no shared note when the switch is false', async t => {
    const s = setup(t, names(3));
    await s.open(names(3).map(id => item(id)));
    const r = s.spawned(['run'], { [SHARED_FLAG]: 'false' });
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(s.starts(), 3);
    assert.equal('shared' in r.out, false);
    assert.doesNotMatch(s.md(), /^shared:/m);
  });

  // SharedFlag / fail
  it('should exit 2 with the fix and start nothing when the switch is not true or false', async t => {
    const s = setup(t, names(2));
    await s.open(names(2).map(id => item(id)));
    for (const value of ['maybe', '0', 'unlimited']) {
      const r = await s.cli(['run'], { [SHARED_FLAG]: value });
      assert.equal(r.code, 2, value);
      assert.match(r.out.errors[0], new RegExp(`${SHARED_FLAG}=${value}\\b.*true or false`));
    }
    assert.equal(s.starts(), 0);
  });

  // SharedFlag / edge
  it('should read the switch in any letter case and as on when it is empty', async t => {
    const s = setup(t, names(2));
    await s.open(names(2).map(id => item(id)));
    let before = 0;
    for (const [value, want] of [['', 1], [' TRUE ', 1], ['False', 2]]) {
      const r = await s.cli(['run'], { [SHARED_FLAG]: value });
      assert.equal(r.code, 0, JSON.stringify(r.out));
      assert.equal(s.starts() - before, want, JSON.stringify(value));
      before = s.starts();
    }
  });
});

describe('plans and verify files of an older version', () => {
  /** A section as verify.mjs wrote it before shared runs. */
  const oldSection = id => {
    const body = `env: cloud (local shell)\nrun: ${CMD}\nresult: pass\nexpect: exit 0; text "tool ran"\n\`\`\`\ntool ran\n\`\`\`\n`;
    return `## ${id}\n${markerLine(body)}\n${body}\n`;
  };
  const oldFile = ids => `# Verify: ${SLUG} (ADR 1)\n\n${ids.map(oldSection).join('')}`;
  const withOldFile = (t, ids) => setup(t, ids, { files: { [`docs/verify/${SLUG}.md`]: oldFile(ids) } });

  // OldPlans / happy
  it('should run an old plan and share its repeated command when the plan has only the old fields', async t => {
    const s = withOldFile(t, names(2));
    await s.open([{ id: 'AC1', env: 'cloud', run: CMD }, { id: 'AC2', env: 'cloud', run: CMD, expect: 'tool ran' }]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(s.starts(), 1);
    assert.equal(s.md().match(/^## AC/gm).length, 2, 'the new sections replace the old ones');
  });

  // OldPlans / fail
  it('should fail both items of an old plan after one start when their repeated command exits non-zero', async t => {
    const s = withOldFile(t, names(3)), run = `${CMD} 4`;
    await s.open([{ id: 'AC1', env: 'cloud', run }, { id: 'AC2', env: 'cloud', run, expect: 'tool ran' }, { id: 'AC3', env: 'cloud', run: CMD }]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.failed, ['AC1', 'AC2'].map(id => ({ id, why: ['exit 4, expected 0'] })));
    assert.deepEqual(r.out.passed, ['AC3']);
    assert.equal(s.starts(), 2);
    assert.match(s.section('AC1'), /\nresult: fail\n/, 'the old pass is replaced');
  });

  // OldPlans / edge
  it('should keep an old section byte for byte and intact when only other items run again', async t => {
    const s = withOldFile(t, names(3));
    await s.open(names(3).map(id => item(id)));
    const before = await s.cli(['status']);
    assert.deepEqual(before.out.items.map(i => [i.result, i.intact]), names(3).map(() => ['pass', true]));
    const r = await s.cli(['run', '--only', 'AC1,AC2']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(s.starts(), 1);
    assert.equal(s.section('AC3').trim(), oldSection('AC3').trim());
    assert.equal((await s.cli(['status'])).out.items.every(i => i.intact), true);
  });
});
