// Tests for rounds.mjs and the git helpers: the round files in the hidden folder and its remote (integration with small git repos, in this process; ADR 0036).
// Run: node --test tools/exam/rounds.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { UsageError, currentBranch, git, gitTry, gitWith, lines } from './git.mjs';
import { Refused, STATES, newRound, openLedger, parseRound, readRounds, saveRound } from './rounds.mjs';

const TEMP = [];
after(() => { for (const d of TEMP) rmSync(d, { recursive: true, force: true }); });
const SHA = 'a'.repeat(40);

/** A hidden folder with its bare remote; other(): a second clone that saves a round and pushes. */
function ledger() {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'exam-rounds-'))), dir = join(base, 'hidden'), far = join(base, 'far.git');
  TEMP.push(base);
  git(base, 'init', '-q', '--bare', '-b', 'main', far);
  const clone = name => {
    git(base, 'clone', '-q', far, name);
    for (const [key, value] of [['user.name', 't'], ['user.email', 't@example.invalid'], ['commit.gpgsign', 'false']]) git(join(base, name), 'config', key, value);
    return join(base, name);
  };
  clone('hidden');
  git(dir, 'checkout', '-q', '-B', 'main');
  mkdirSync(join(dir, 'cases'));
  writeFileSync(join(dir, 'cases', 'x.md'), 'x\n');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'cases');
  git(dir, 'push', '-q', '-u', 'origin', 'main');
  return { dir, far, other: () => { const d = clone('other'); saveRound(openLedger(d), newRound(1, { pr: 9, result: null }), 'open'); return d; } };
}
const refused = (run, reason) => assert.throws(run, e => e instanceof Refused && reason.test(e.message) && e.reasons.length > 0);

describe('round files', () => {
  // Ledger / happy
  it('should read back each round in the order of its number when several were saved', () => {
    const { dir, far } = ledger(), opened = openLedger(dir), { spentUsd, reservedUsd, candidates, state } = newRound(1, null);
    assert.deepEqual([spentUsd, reservedUsd, candidates, state], [0, 0, [], 'open']);
    assert.deepEqual(opened, { dir, remote: 'origin', ref: 'refs/heads/main' });
    assert.deepEqual(readRounds(opened), []);
    const rounds = [2, 10, 1].map(id => newRound(id, id === 1 ? { pr: 4, result: null } : null));
    for (const round of rounds) saveRound(opened, round, 'open');
    writeFileSync(join(dir, 'rounds', 'notes.txt'), 'x');
    assert.deepEqual(readRounds(opened), [rounds[2], rounds[0], rounds[1]]);
    assert.equal(git(far, 'log', '--format=%s', '-3', 'main').trim(), 'Round 1: open\nRound 10: open\nRound 2: open');
  });

  // Ledger / edge
  it('should make no commit when the same step is saved again', () => {
    const { dir } = ledger(), opened = openLedger(dir), round = newRound(1, null);
    saveRound(opened, round, 'open');
    const head = git(dir, 'rev-parse', 'HEAD');
    saveRound(opened, round, 'open');
    assert.equal(git(dir, 'rev-parse', 'HEAD'), head);
    assert.equal(git(dir, 'status', '--porcelain'), '');
  });

  // Ledger / fail
  it('should take the step back when the remote refuses the push', () => {
    const fx = ledger(), opened = openLedger(fx.dir);
    fx.other();
    const head = git(fx.dir, 'rev-parse', 'HEAD');
    refused(() => saveRound(opened, newRound(1, null), 'open'), /^the remote refused round 1 \(open\)/);
    assert.equal(git(fx.dir, 'rev-parse', 'HEAD'), head);
    assert.equal(existsSync(join(fx.dir, 'rounds', '1.json')), false);
  });

  // Ledger / fail
  it('should refuse the hidden folder when it is behind, has other changes, has no cases or no remote branch', () => {
    const fx = ledger();
    fx.other();
    refused(() => openLedger(fx.dir), /behind its remote/);
    git(fx.dir, 'pull', '-q');
    writeFileSync(join(fx.dir, 'x.md'), 'x');
    refused(() => openLedger(fx.dir), /other changes/);
    git(fx.dir, 'checkout', '-q', '-b', 'mine');
    const noRemote = () => assert.throws(() => openLedger(fx.dir), e => e instanceof UsageError && /^branch mine .*push it with -u first$/.test(e.message));
    noRemote();
    git(fx.dir, 'config', 'branch.mine.remote', 'origin');
    noRemote();
    rmSync(join(fx.dir, 'cases'), { recursive: true });
    assert.throws(() => openLedger(fx.dir), e => e instanceof UsageError && /no cases\/ folder/.test(e.message));
  });

  // Ledger / happy
  it('should accept every state and every whole part when it reads a round', () => {
    for (const state of STATES) assert.equal(parseRound(JSON.stringify({ ...newRound(3, null), state }), 3).state, state);
    const full = { ...newRound(3, { pr: 7, result: 'same' }), spentUsd: 1.5, reservedUsd: 0.5, hiddenCommit: SHA, result: {}, verdict: {}, candidates: [{ commit: SHA, skill: 'a', table: null }, { commit: 'b'.repeat(64), skill: 'a', table: {} }] };
    assert.deepEqual(parseRound(JSON.stringify(full), 3), full);
  });

  // Ledger / fail
  it('should refuse a round when one part of it is missing or wrong', () => {
    const candidate = { commit: SHA, skill: 'a', table: null };
    const bad = {
      version: { version: 2 }, id: { id: 4 }, state: { state: 'other' }, 'negative cost': { spentUsd: -1 }, 'no cost': { spentUsd: null }, 'text cost': { spentUsd: '1' }, 'negative reserve': { reservedUsd: -1 }, 'no reserve': { reservedUsd: null },
      'no list': { candidates: {} }, 'empty candidate': { candidates: [null] }, 'list candidate': { candidates: [[]] }, 'short commit': { candidates: [{ ...candidate, commit: 'a'.repeat(39) }] }, 'long commit': { candidates: [{ ...candidate, commit: 'a'.repeat(65) }] },
      'no skill': { candidates: [{ ...candidate, skill: null }] }, 'text table': { candidates: [{ ...candidate, table: 'x' }] }, 'one bad candidate': { candidates: [candidate, {}] }, 'hidden commit': { hiddenCommit: 'HEAD' }, 'number commit': { hiddenCommit: 1 },
      recheck: { recheck: 'x' }, 'recheck without number': { recheck: { pr: '7' } }, before: { before: null }, 'list before': { before: [] }, result: { result: 'x' }, verdict: { verdict: true }, 'no verdict': { verdict: undefined },
    };
    for (const [what, over] of Object.entries(bad)) assert.throws(() => parseRound(JSON.stringify({ ...newRound(3, null), ...over }), 3), e => e instanceof Refused && /^rounds\/3\.json is broken/.test(e.message), what);
    for (const text of ['', '{', 'null', '[]', '3']) assert.throws(() => parseRound(text, 3), Refused, text);
  });

  // Ledger / fail
  it('should stop at the broken file when one of several rounds cannot be read', () => {
    const { dir } = ledger(), opened = openLedger(dir);
    saveRound(opened, newRound(1, null), 'open');
    writeFileSync(join(dir, 'rounds', '2.json'), '{');
    refused(() => readRounds(opened), /^rounds\/2\.json is broken/);
    assert.equal(JSON.parse(readFileSync(join(dir, 'rounds', '1.json'), 'utf8')).id, 1);
  });
});

describe('git helpers', () => {
  // Ledger / happy
  it('should give the output, the branch and raw bytes when git works', () => {
    const { dir } = ledger();
    assert.equal(currentBranch(dir), 'main');
    assert.deepEqual(lines('a\0b c\0'), ['a', 'b c']);
    assert.deepEqual(gitWith({ encoding: 'buffer', input: Buffer.from('x\n') }, dir, 'cat-file', '--batch-check'), Buffer.from('x missing\n'));
  });

  // Ledger / fail
  it('should name the command when git fails, and ask for a branch when HEAD has none', () => {
    const { dir } = ledger();
    const r = gitTry(dir, ['no-such-command']);
    assert.equal(r.ok, false);
    assert.match(r.err, /no-such-command/);
    assert.throws(() => git(dir, 'rev-parse', '--verify', 'none'), e => e instanceof UsageError && /^git rev-parse failed: /.test(e.message));
    git(dir, 'checkout', '-q', '--detach');
    assert.throws(() => currentBranch(dir), e => e instanceof UsageError && /^HEAD is detached/.test(e.message));
  });
});
