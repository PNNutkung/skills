// Integration tests for quality.mjs (ADR 0028 Callers, paired-agent-tdd row): the test-quality check of one gate snapshot, run through the sibling
// test-quality skill in a throwaway git repo that borrows the user's objects (alternates). A tiny fixture repo: a clean test passes, a tautology fails.
//   node --test skills/paired-agent-tdd/quality.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readlinkSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkQuality, loadTestQuality, snapshotRepo } from './quality.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const dirs = [];
after(() => dirs.forEach(d => rmSync(d, { recursive: true, force: true })));
const GIT_ENV = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
const COVER = 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} {files}';
const SRC = 'export const sign = n => (n > 0 ? 1 : -1);\n';
const head = 'import { test } from \'node:test\';\nimport assert from \'node:assert/strict\';\nimport { sign } from \'../src/sign.mjs\';\n';
const CLEAN = `${head}test('should give 1 when n is above 0', () => { assert.equal(sign(5), 1); });\ntest('should give -1 when n is 0 or below', () => { assert.equal(sign(0), -1); });\n`;
const TAUT = `${CLEAN}test('should hold the limit when it is read', () => { const limit = 3; assert.equal(limit, 3); });\n`;

/** a repo whose base commit holds a README and whose head commit adds src/sign.mjs and tests/sign.test.mjs: -> {repo, base, head, scratch} */
function fixture(testText) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'pat-q-')));
  dirs.push(dir);
  const repo = join(dir, 'repo'), scratch = join(dir, 'scratch');
  mkdirSync(repo); mkdirSync(scratch);
  const git = (...a) => execFileSync('git', ['-C', repo, ...a], { env: GIT_ENV, encoding: 'utf8' }).trim();
  const put = files => { for (const [p, t] of Object.entries(files)) { mkdirSync(dirname(join(repo, p)), { recursive: true }); writeFileSync(join(repo, p), t); } };
  git('init', '-q');
  put({ 'README.md': 'x\n', 'package.json': '{"type":"module"}\n' }); git('add', '-A'); git('commit', '-qm', 'base');
  const base = git('rev-parse', 'HEAD');
  put({ 'src/sign.mjs': SRC, 'tests/sign.test.mjs': testText }); git('add', '-A'); git('commit', '-qm', 'head');
  return { repo, base, head: git('rev-parse', 'HEAD'), scratch, git };
}
const run = async (fx, more = {}) => checkQuality({ tq: await loadTestQuality({}, HERE), repo: fx.repo, base: fx.base, head: fx.head, scratch: fx.scratch, cmd: 'node --test {file}', cover: COVER, stages: ['static', 'branch', 'blank'], branchMin: 100, env: process.env, ...more });

describe('one gate snapshot', () => {
  // Where / happy
  it('should pass every stage and leave no file behind when the test is clean', async () => {
    const fx = fixture(CLEAN);
    const r = await run(fx);
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.deepEqual(r.stages, ['static', 'branch', 'blank']);
    assert.equal(r.branch.pct, 100);
    assert.deepEqual(readdirSync(fx.scratch), []);
    assert.equal(fx.git('status', '--porcelain'), '');
  });

  // Fail / fail
  it('should give a Taut and a Blank finding with file:line when a test asserts a test-local constant', async () => {
    const r = await run(fixture(TAUT));
    assert.equal(r.ok, false);
    assert.deepEqual(r.findings.map(f => `${f.check} ${f.file}:${f.line}`), ['Blank tests/sign.test.mjs:6', 'Taut tests/sign.test.mjs:6']);
  });

  // BranchMin / edge
  it('should give a Branch finding under the target and none when the target is 0', async () => {
    const fx = fixture(`${head}test('should give 1 when n is above 0', () => { assert.equal(sign(5), 1); });\n`);
    assert.deepEqual((await run(fx)).findings.map(f => f.check), ['Branch']);
    assert.equal((await run(fx, { branchMin: 0 })).ok, true);
  });

  // NoData / fail
  it('should give a NoData finding when the cover command writes no lcov', async () => {
    const r = await run(fixture(CLEAN), { cover: 'true {out}' });
    assert.deepEqual(r.findings.map(f => `${f.check} ${f.file}`), ['NoData src/sign.mjs']);
  });
});

describe('the kill stage and the sibling skill', () => {
  // Where / edge
  it('should note each test as not checked by Kill and give no finding when the mutation result has no killed mutant', async () => {
    const fx = fixture(CLEAN);
    const m = join(fx.scratch, '..', 'mutation.json');
    writeFileSync(m, JSON.stringify({ mutants: [] }));
    const r = await run(fx, { stages: ['kill'], mutation: m });
    assert.deepEqual([r.findings, r.notes], [[], [4, 5].map(l => `tests/sign.test.mjs:${l} ${CLEAN.split('\n')[l - 1].match(/test\('([^']+)'/)[1]}: no mutant on the lines it ran; not checked by Kill`)]);
  });

  // Where / fail
  it('should name how to install the skill when the test-quality folder is missing', async () => {
    const tq = await loadTestQuality({ TEST_QUALITY_DIR: join(tmpdir(), 'no-such-tq') }, HERE);
    assert.match(tq.error, /the test-quality skill is not at .*no-such-tq: install it next to paired-agent-tdd \(npx skills add PNNutkung\/skills --skill test-quality\) or set TEST_QUALITY_DIR/);
    const r = await checkQuality({ tq, repo: '/x', base: 'a', head: 'b', scratch: tmpdir(), cmd: 'x {file}', cover: 'x {out}', stages: ['static'], branchMin: 100, env: {} });
    assert.equal(r.error, tq.error);
  });

  // Fail / edge
  it('should give the usage error of the check when the cover command has no {out}', async () => {
    const r = await run(fixture(CLEAN), { cover: 'node --test' });
    assert.match(r.error, /^test-quality: .*cover/);
    assert.equal(existsSync(r.dir ?? '/nonexistent'), false);
  });
});

describe('the throwaway repo', () => {
  // Where / edge
  it('should return its folder with a link in place of a tracked folder when a link has the name of that folder', async () => {
    const fx = fixture(CLEAN);
    const target = mkdtempSync(join(fx.scratch, 'deps-')), dir = mkdtempSync(join(fx.scratch, 'snap-'));
    assert.equal(snapshotRepo({ repo: fx.repo, head: fx.head, dir, links: [['src', target]] }), dir);
    assert.ok(lstatSync(join(dir, 'src')).isSymbolicLink());
    assert.equal(readlinkSync(join(dir, 'src')), target);
  });
});

