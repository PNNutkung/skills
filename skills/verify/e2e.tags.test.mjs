// e2e: verify.mjs run and record on a fixture repo whose tests have should/when names and // <Id> / <kind> tags, no id (ADR 0024).
// flags: defaults (the first test sets no VERIFY_ flag)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OLD_RULES, SLUG, goodPlan, makeRepo } from './fixture.mjs';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'verify.mjs');
const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('VERIFY_') && k !== 'NODE_TEST_CONTEXT'));
clean.VERIFY_FACTS_CHECK_ENABLED = 'false'; // these repos have no facts (ADR 0041)
clean.REVIEW_PAGE_LANGUAGE = 'en'; // pages in English: this file is not about the page language (ADR 0026)

const TAGGED = `import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
describe('tool output', () => {
  // AC1 / happy
  it('should print x when the tool runs', () => {
    assert.match(execFileSync(process.execPath, [new URL('./tool.mjs', import.meta.url).pathname], { encoding: 'utf8' }), /x=/);
  });
});
`;
const UNTAGGED = TAGGED.replace('  // AC1 / happy\n', '');
const PY = '# AC1 / happy\ndef test_should_print_x_when_the_tool_runs():\n    pass\n';
// a stand-in for pytest -v: prints the lines real pytest prints for one passing test
const FAKE_PYTEST = '#!/bin/sh\necho "tests/test_tool.py::test_should_print_x_when_the_tool_runs PASSED [100%]"\necho "==== 1 passed in 0.01s ===="\n';

function fixture(files = { 'tool.test.mjs': TAGGED }) {
  const fx = makeRepo({ files: { ...files, 'tests/test_tool.py': PY, 'bin/pytest': FAKE_PYTEST } });
  chmodSync(join(fx.repo, 'bin/pytest'), 0o755);
  const env = { ...clean, PATH: `${join(fx.repo, 'bin')}:${clean.PATH}`, ...OLD_RULES, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: `e2e-${Math.random().toString(16).slice(2)}` };
  const cli = (args, extra = {}, input) => {
    const r = spawnSync(process.execPath, [CLI, ...args], { cwd: fx.repo, env: { ...env, ...extra }, encoding: 'utf8', input });
    return { code: r.status, out: JSON.parse(r.stdout.trim().split('\n').pop() || '{}'), stderr: r.stderr };
  };
  return { ...fx, cli };
}

function openWithPlan(fx, plan, extra = {}) {
  const o = fx.cli(['open', '--slug', SLUG], extra);
  assert.equal(o.code, 0, JSON.stringify(o));
  writeFileSync(join(o.out.run, 'plan.json'), JSON.stringify(plan));
  return o.out;
}

const planWith = ac1 => ({ items: [ac1, goodPlan().items[1]] });
const NODE_AC1 = { id: 'AC1', env: 'cloud', run: 'node --test tool.test.mjs' };

describe('verify run with tagged should/when tests', () => {
  // Tag / happy
  it('should pass the item when its only test is tagged and named should/when with no id', () => {
    const fx = fixture();
    const o = openWithPlan(fx, planWith(NODE_AC1));
    const r = fx.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    const md = readFileSync(o.verifyFile, 'utf8');
    assert.match(md, /## AC1\n[^\n]*\nenv: cloud \(local shell\)\nrun: node --test tool\.test\.mjs\nresult: pass\n/);
    assert.match(md, /expect: [^\n]*a passing test named or tagged with AC1/);
    assert.doesNotMatch(md, /should print x when the tool runs \(AC1\)/);
  });

  // Tag / happy
  it('should pass the item when pytest -v prints the tagged python test as passed', () => {
    const fx = fixture();
    openWithPlan(fx, planWith({ id: 'AC1', env: 'cloud', run: 'pytest -v tests/test_tool.py' }));
    const r = fx.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
  });

  // NoTag / fail
  it('should fail the item when the test has no tag and no id', () => {
    const fx = fixture({ 'tool.test.mjs': UNTAGGED });
    const o = openWithPlan(fx, planWith(NODE_AC1));
    const r = fx.cli(['run']);
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.failed.map(f => f.id), ['AC1']);
    assert.match(readFileSync(o.verifyFile, 'utf8'), /why: [^\n]*no passing test named or tagged with AC1/);
  });

  // Files / happy
  it('should read tags from the test files the branch changed when the command names none', () => {
    const fx = fixture({ 'tool.test.mjs': UNTAGGED });
    const git = (...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { cwd: fx.repo, stdio: 'ignore' });
    git('checkout', '-q', '-b', 'work');
    writeFileSync(join(fx.repo, 'tool.test.mjs'), TAGGED);
    git('commit', '-qam', 'tag the test');
    openWithPlan(fx, planWith({ id: 'AC1', env: 'cloud', run: 'node --test' }));
    const r = fx.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
  });

  // Files / fail
  it('should not credit a tagged test the branch did not change when the command names none', () => {
    const fx = fixture();
    execFileSync('git', ['checkout', '-q', '-b', 'work'], { cwd: fx.repo, stdio: 'ignore' });
    openWithPlan(fx, planWith({ id: 'AC1', env: 'cloud', run: 'node --test' }));
    const r = fx.cli(['run']);
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.failed.map(f => f.id), ['AC1']);
  });

  // Path / fail
  it('should warn on stderr and in the JSON with the path when a named test file is missing', () => {
    const fx = fixture();
    openWithPlan(fx, planWith({ id: 'AC1', env: 'cloud', run: 'node --test tool.test.mjs gone.test.mjs' }));
    const r = fx.cli(['run']);
    assert.match(r.stderr, /warning: gone\.test\.mjs: cannot read gone\.test\.mjs/);
    assert.deepEqual(r.out.warnings, [{ file: 'gone.test.mjs', why: 'cannot read gone.test.mjs' }]);
  });

  // Bad / edge
  it('should list a bad tag in the JSON warnings and still pass the item when another test has a good tag', () => {
    const fx = fixture({ 'tool.test.mjs': TAGGED.replace("describe('tool output', () => {\n", "describe('tool output', () => {\n  // AC9 / happy\n  it('should do nothing when idle', () => {});\n") });
    openWithPlan(fx, planWith(NODE_AC1));
    const r = fx.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.deepEqual(r.out.warnings, [{ file: 'tool.test.mjs', line: 5, why: 'unknown DoD id' }]);
  });
});

describe('verify with VERIFY_PRESET_TAG_ENABLED set', () => {
  // Flag / happy
  it('should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false', () => {
    const fx = fixture();
    openWithPlan(fx, planWith(NODE_AC1));
    const off = { VERIFY_PRESET_TAG_ENABLED: 'false' };
    const r = fx.cli(['run'], off);
    assert.equal(r.code, 1);
    assert.equal(r.out.warnings, undefined);
    const named = fixture({ 'tool.test.mjs': TAGGED.replace("'should print x when the tool runs'", "'should print x when the tool runs (AC1)'") });
    openWithPlan(named, planWith(NODE_AC1), off);
    assert.equal(named.cli(['run'], off).code, 0);
  });

  // Name / happy
  it('should pass the item when the id is in the name and the flag is true', () => {
    const fx = fixture({ 'tool.test.mjs': UNTAGGED.replace("'should print x when the tool runs'", "'should print x when the tool runs (AC1)'") });
    openWithPlan(fx, planWith(NODE_AC1));
    assert.equal(fx.cli(['run'], { VERIFY_PRESET_TAG_ENABLED: 'true' }).code, 0);
  });

  // Flag / fail
  it('should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid', () => {
    const fx = fixture();
    for (const cmd of [['open', '--slug', SLUG], ['status']]) {
      const r = fx.cli(cmd, { VERIFY_PRESET_TAG_ENABLED: 'maybe' });
      assert.equal(r.code, 2, cmd.join(' '));
      assert.match(r.out.errors[0], /VERIFY_PRESET_TAG_ENABLED=maybe is not valid/);
    }
  });
});

describe('verify record with tagged tests', () => {
  // Record / happy
  it('should pass a relayed run when the tagged title passes in its output', () => {
    const fx = makeRepo({ booked: '[cloud] here; [nut-wsl] my machine', files: { 'tool.test.mjs': TAGGED } });
    const env = { ...clean, ...OLD_RULES, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: `e2e-${Math.random().toString(16).slice(2)}` };
    const cli = (args, input) => { const r = spawnSync(process.execPath, [CLI, ...args], { cwd: fx.repo, env, encoding: 'utf8', input }); return { code: r.status, out: JSON.parse(r.stdout.trim().split('\n').pop() || '{}') }; };
    const o = cli(['open', '--slug', SLUG]);
    writeFileSync(join(o.out.run, 'answers.md'), 'A1: yes, run it on my machine\n');
    writeFileSync(join(o.out.run, 'plan.json'), JSON.stringify(planWith({ id: 'AC1', env: 'nut-wsl', run: 'node --test tool.test.mjs', remote: true, approved: 'A1' })));
    assert.equal(cli(['run']).code, 0);
    const rec = cli(['record', '--id', 'AC1', '--from', 'Remote Control on nut-wsl', '--exit', '0'], '▶ tool output\n  ✔ should print x when the tool runs (2.1ms)\nℹ pass 1\nℹ fail 0\n');
    assert.equal(rec.code, 0, JSON.stringify(rec.out));
    assert.match(readFileSync(o.out.verifyFile, 'utf8'), /## AC1\n[^\n]*\nenv: nut-wsl \(relayed: Remote Control on nut-wsl\)\n[^\n]*\nresult: pass\n/);
  });

  // Record / fail
  it('should fail a relayed run when no passing line holds a tagged title or the id', () => {
    const fx = makeRepo({ booked: '[cloud] here; [nut-wsl] my machine', files: { 'tool.test.mjs': UNTAGGED } });
    const env = { ...clean, ...OLD_RULES, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: `e2e-${Math.random().toString(16).slice(2)}` };
    const cli = (args, input) => { const r = spawnSync(process.execPath, [CLI, ...args], { cwd: fx.repo, env, encoding: 'utf8', input }); return { code: r.status, out: JSON.parse(r.stdout.trim().split('\n').pop() || '{}') }; };
    const o = cli(['open', '--slug', SLUG]);
    writeFileSync(join(o.out.run, 'answers.md'), 'A1: yes\n');
    writeFileSync(join(o.out.run, 'plan.json'), JSON.stringify(planWith({ id: 'AC1', env: 'nut-wsl', run: 'node --test tool.test.mjs', remote: true, approved: 'A1' })));
    cli(['run']);
    const rec = cli(['record', '--id', 'AC1', '--from', 'x', '--exit', '0'], '✔ should print x when the tool runs (2.1ms)\nℹ pass 1\nℹ fail 0\n');
    assert.equal(rec.code, 1);
    assert.match(rec.out.why.join(), /no passing test named or tagged with AC1/);
  });
});
