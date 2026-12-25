// ADR 0042 Flag: `cli.mjs --select coverage` started as a child process, and the options that it gives to the engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { DIRECT_RUNNER, MUTATION_DIR, NODE_CMD } from './fixtures/repo.mjs';
import { ADD, SRC, WEAK_BODY, covRepo, importing, testsRun, unrelated } from './fixtures/coverage.mjs';
import { optionsOf } from './cli.mjs';

const A = 'test/a.test.mjs', B = 'test/b.test.mjs';
const FILES = { [A]: importing('a', 'assert.equal(add(2, 1), 3);'), [B]: unrelated('b') };
const argv = (fx, ...more) => ['--repo', fx.repo, '--files', `${SRC}:${ADD}-${ADD}`, '--tests', `${A},${B}`, '--cmd', NODE_CMD, '--runner', DIRECT_RUNNER, '--env', `RUN_LOG=${fx.log}`, ...more];
const cli = args => spawnSync(process.execPath, [join(MUTATION_DIR, 'cli.mjs'), ...args], { encoding: 'utf8' });

// Flag / happy
test('should pick the tests by coverage and print the new fields when --select is coverage', t => {
  const fx = covRepo(t, FILES), r = cli(argv(fx, '--select', 'coverage'));
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.deepEqual(out.mutants.map(m => [m.line, m.result, m.by]), [[ADD, 'killed', A]]);
  assert.deepEqual(testsRun(fx.log), ['a']);
  assert.deepEqual(Object.keys(out.coverage).sort(), ['file', 'line', 'nocov', 'none', 'partial']);
  assert.deepEqual(Object.keys(out.testKeys).sort(), [A, B]);
});

// Flag / edge
test('should mark the progress lines of the sweep when a left-out test runs against a survivor', t => {
  const fx = covRepo(t, { [A]: importing('a', WEAK_BODY), [B]: unrelated('b') });
  const r = cli(argv(fx, '--select', 'coverage'));
  const id = JSON.parse(r.stdout).mutants[0].file;
  assert.deepEqual(r.stderr.split('\n').filter(l => l.startsWith('mutation: ')), [`mutation: 1/1 survived ${id}:${ADD}`, `mutation: sweep 1/1 survived ${id}:${ADD}`]);
});

// Flag / edge
test('should keep the choice and the time limit of today when --select is not coverage', t => {
  const fx = covRepo(t, FILES), none = optionsOf(argv(fx)), imports = optionsOf(argv(fx, '--select', 'imports'));
  assert.equal(none.select, undefined);
  assert.equal(imports.select, 'imports');
  for (const o of [none, imports]) assert.ok([undefined, 'fixed'].includes(o.hangLimit), o.hangLimit);
  const r = cli(argv(fx));
  assert.equal(r.status, 0, r.stderr);
  assert.equal('coverage' in JSON.parse(r.stdout), false);
});

// Limit / happy
test('should ask for the short hang limit when --select is coverage', t => {
  const fx = covRepo(t, FILES), o = optionsOf(argv(fx, '--select', 'coverage'));
  assert.deepEqual([o.select, o.hangLimit], ['coverage', 'baseline']);
});

// Flag / fail
test('should exit 2 and name the allowed values when --select has another value', t => {
  const fx = covRepo(t, FILES), r = cli(argv(fx, '--select', 'lines'));
  assert.equal('hangLimit' in optionsOf(argv(fx, '--select', 'lines')), false);
  assert.equal(r.status, 2);
  assert.equal(r.stdout, '');
  assert.match(r.stderr, /select must be one of .*coverage.*, got lines/);
  assert.deepEqual(testsRun(fx.log), []);
});
