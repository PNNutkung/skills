// ADR 0046: the folder for the coverage of one test run: empty, beside the tree, given to the runner as --rw, read once with no link followed, then deleted.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, rmdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ADD, CALC3, SRC, WEAK_BODY, covOpts, covRepo, importing, runDirect } from './fixtures/coverage.mjs';
import { runMutation } from './engine.mjs';

delete process.env.MUTATION_COVER_DIR; // the gate of this repo sets it for this file; the fixtures below ask for the one of their own run
const A = 'test/a.test.mjs', B = 'test/b.test.mjs';
const weakRepo = t => covRepo(t, { [A]: importing('a', WEAK_BODY), [B]: importing('b', WEAK_BODY) });
const coverOf = env => env.findLast(e => e.startsWith('MUTATION_COVER_DIR='))?.slice('MUTATION_COVER_DIR='.length);

// BoxRecord / happy
test('should give each first run one empty writable folder beside its tree and delete it when the runner is a process', async t => {
  const fx = weakRepo(t), runner = join(fx.dir, 'runner'), log = join(fx.dir, 'calls.log');
  // one line for a call: the folder of the tree, each --rw, then the number of entries in the last one before the command starts
  writeFileSync(runner, `#!/bin/sh
rec=
while [ "$1" != -- ]; do case "$1" in --cwd) cwd=$2; rec="$2";; --rw) rec="$rec|$2"; last=$2;; --env) export "$2";; esac; shift 2; done
echo "$rec|$(ls -A "$last" | wc -l | tr -d ' ')" >> ${JSON.stringify(log)}
shift
cd "$cwd" && exec "$@"
`);
  chmodSync(runner, 0o755);
  const r = await runMutation(covOpts(fx, ADD, [A, B], { runner, inproc: undefined, jobs: 1 }));
  assert.equal(r.coverage.line, 2);
  const calls = readFileSync(log, 'utf8').trim().split('\n').map(l => l.split('|')), first = calls.filter(c => c.length === 4);
  assert.equal(first.length, 2, 'only the two first runs get a second folder');
  for (const [cwd, tree, cover, entries] of first) {
    assert.deepEqual([tree, dirname(cover), entries], [cwd, dirname(cwd), '0']);
    assert.equal(existsSync(cover), false, 'deleted after the run');
  }
  assert.notEqual(first[0][2], first[1][2], 'one folder for each run');
  assert.ok(calls.filter(c => c.length !== 4).every(c => c.length === 3 && c[1] === c[0]), 'a mutant run may write only its tree');
});

// a V8 document that says every line of the source ran
const claim = tree => JSON.stringify({ result: [{ url: pathToFileURL(join(tree, SRC)).href, functions: [{ ranges: [{ startOffset: 0, endOffset: CALC3.length, count: 1 }] }] }] });
/** the first run of A writes its coverage through `plant(cover, outside)`; the outside folder holds a document that says A ran each line */
async function planted(t, plant) {
  const fx = weakRepo(t), outside = join(fx.dir, 'outside');
  mkdirSync(outside);
  const inproc = async o => {
    const cover = coverOf(o.env);
    if (!cover || !o.cmd[2].includes(A)) return runDirect(o);
    writeFileSync(join(outside, 'coverage-1-1-0.json'), claim(o.cwd));
    plant(cover, outside);
    return { exit: 0 };
  };
  const r = await runMutation(covOpts(fx, ADD, [A, B], { inproc, jobs: 1 }));
  return { r, kept: readdirSync(outside), left: readdirSync(fx.scratch) };
}

// BoxRecord / fail
test('should read no document through a link when tested code plants one in the folder', async t => {
  const { r, kept } = await planted(t, (cover, outside) => symlinkSync(join(outside, 'coverage-1-1-0.json'), join(cover, 'coverage-1-1-0.json')));
  assert.deepEqual([r.coverage.line, r.coverage.none, r.noCoverage], [1, 1, [A]]);
  assert.deepEqual(kept, ['coverage-1-1-0.json'], 'the target of the link stays');
});

// BoxRecord / fail
test('should read nothing and delete nothing outside when tested code swaps the folder for a link', async t => {
  const { r, kept, left } = await planted(t, (cover, outside) => { rmdirSync(cover); symlinkSync(outside, cover); });
  assert.deepEqual([r.coverage.line, r.coverage.none, r.noCoverage], [1, 1, [A]]);
  assert.deepEqual(kept, ['coverage-1-1-0.json']);
  assert.deepEqual(left.filter(n => n.startsWith('cov-')), [], 'the link itself is gone');
});

// BoxRecord / edge
test('should pick a test by its imports when it wrote no coverage', async t => {
  const { r } = await planted(t, () => {});
  assert.deepEqual(r.noCoverage, [A]);
  assert.deepEqual(r.mutants.map(m => m.tried), [[A, B]]);
});
