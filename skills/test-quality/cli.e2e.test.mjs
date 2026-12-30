// End-to-end test of the test-quality CLI (ADR 0028 DoD Fail, Blank, Kill, E2eSkip, Scope, Branch): `node tq.mjs check` on a temp git repo with planted
// cheats (JS), every stage on, with a real cover command and a mutation.json from the mutation skill. Checks the exit code, the JSON line and stderr.
//   node --test skills/test-quality/cli.e2e.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeRepo } from './fixtures/gitrepo.mjs';

const TQ = fileURLToPath(new URL('./tq.mjs', import.meta.url));
const MUTATION_CLI = fileURLToPath(new URL('../mutation/cli.mjs', import.meta.url));
const RUNNER = fileURLToPath(new URL('../paired-agent-tdd/direct-run.mjs', import.meta.url));
const repos = [];
after(() => repos.forEach(r => r.cleanup()));

const SRC = 'export function total(items) {\n  return items.reduce((s, i) => s + i.price, 0);\n}\n';
const SRC_NEW = 'export function total(items) {\n  if (items.length === 0) return 0;\n  return items.reduce((s, i) => s + i.price, 0);\n}\n';
const TEST = [
  "import { test } from 'node:test';",
  "import assert from 'node:assert/strict';",
  "import { total } from '../src/cart.mjs';",
  '',
  "test('should sum the prices when the cart has items', () => { assert.equal(total([{ price: 2 }, { price: 3 }]), 5); });",
  "test('should hold three when the limit is read', () => { const limit = 3; assert.equal(limit, 3); });",
  "test('should be a function when imported', () => { assert.equal(typeof total, 'function'); });",
  '',
].join('\n');
const UI = [
  "import { test, expect } from '@playwright/test';",
  "test('should show the cart when the cart link is clicked', async ({ page }) => {",
  "  await page.goto('/');",
  "  await page.getByRole('link', { name: 'Cart' }).click();",
  "  await expect(page).toHaveURL('/cart');",
  '});',
  '',
].join('\n');
const COVER = 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} test/cart.test.mjs';

function planted() {
  const r = makeRepo({ 'src/cart.mjs': SRC, 'test/old.test.mjs': "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\ntest('old', () => { assert.equal(1, 1); });\n" });
  repos.push(r);
  r.branch('feat');
  r.write({ 'src/cart.mjs': SRC_NEW, 'test/cart.test.mjs': TEST, 'e2e/cart.spec.mjs': UI, 'pkg/cart_test.go': 'package pkg\n' });
  r.commit('feat');
  return r;
}
const tq = (r, args) => spawnSync(process.execPath, [TQ, 'check', '--repo', r.dir, '--base', 'main', '--test-cmd', 'node --test {file}', '--cover-cmd', COVER, ...args], { encoding: 'utf8' });

describe('a branch with planted cheats', () => {
  // Fail / happy
  it('should exit 1 and report each cheat with its check, file and line when every stage runs', () => {
    const r = planted();
    const mutation = join(r.dir, '..', `${r.dir.split('/').pop()}-mutation.json`);
    writeFileSync(mutation, execFileSync(process.execPath, [MUTATION_CLI, '--repo', r.dir, '--base', 'main', '--cmd', 'node --test {file}', '--runner', RUNNER, '--tests', 'test/cart.test.mjs'], { encoding: 'utf8' }));
    repos.push({ cleanup: () => execFileSync('rm', ['-f', mutation]) });
    const p = tq(r, ['--mutation', mutation]);
    assert.equal(p.status, 1, p.stderr);
    const out = JSON.parse(p.stdout);
    assert.deepEqual(out.findings.map(f => `${f.check} ${f.file}:${f.line}`), [
      'Branch src/cart.mjs:2', 'Condition src/cart.mjs:2',
      'Blank test/cart.test.mjs:6', 'Taut test/cart.test.mjs:6',
      'Blank test/cart.test.mjs:7',
    ]);
    // neither runs a line a killed mutant changes (6 never calls total, 7 reads only its type): Kill notes them instead of flagging them
    assert.deepEqual(out.notes.filter(n => /not checked by Kill/.test(n)), [6, 7].map(l => `test/cart.test.mjs:${l} ${TEST.split('\n')[l - 1].match(/test\('([^']+)'/)[1]}: no mutant on the lines it ran; not checked by Kill`));
    assert.deepEqual(out.skipped, [{ file: 'e2e/cart.spec.mjs', reason: 'e2e: dynamic checks skipped' }]);
    assert.deepEqual(out.notChecked, ['pkg/cart_test.go']);
    assert.equal(out.ok, false);
    assert.equal(out.branch.min, 100);
    assert.ok(out.branch.pct < 100);
    const lines = p.stderr.trim().split('\n').filter(l => l.startsWith('TQ '));
    assert.equal(lines.length, out.findings.length);
    assert.match(lines.find(l => l.startsWith('TQ Taut')), /^TQ Taut test\/cart\.test\.mjs:6 .+; fix: .+/);
    assert.equal(r.git('status', '--porcelain'), '');
  });

  // Fail / fail
  it('should exit 0 with ok when the branch tests check the code and cover every changed branch', () => {
    const r = planted();
    r.write({ 'test/cart.test.mjs': `${TEST.split('\n').slice(0, 5).join('\n')}\ntest('should be zero when the cart is empty', () => { assert.equal(total([]), 0); });\n` });
    r.commit('fix');
    const p = tq(r, ['--stage', 'static,branch,blank']);
    assert.equal(p.status, 0, p.stdout + p.stderr);
    assert.deepEqual(JSON.parse(p.stdout), { ok: true, findings: [], skipped: [{ file: 'e2e/cart.spec.mjs', reason: 'e2e: dynamic checks skipped' }], notChecked: ['pkg/cart_test.go'], notes: [], branch: { pct: 100, min: 100 }, condition: { total: null, ran: null } });
  });

  // Fail / edge
  it('should exit 2 and name the flag when the cover command is missing', () => {
    const r = planted();
    const p = spawnSync(process.execPath, [TQ, 'check', '--repo', r.dir, '--base', 'main', '--test-cmd', 'node --test {file}'], { encoding: 'utf8' });
    assert.equal(p.status, 2);
    assert.match(JSON.parse(p.stdout).error, /--cover-cmd/);
  });
});
