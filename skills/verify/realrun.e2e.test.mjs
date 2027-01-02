// E2E (ADR 0052): the CLI as a child process with the four flags unset, a fake gh on PATH, from open to close.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SLUG, ghBin, goodTries, greet, job, makeRepo } from './fixtures/realrun.mjs';

const CLI = fileURLToPath(new URL('./verify.mjs', import.meta.url));
const FLAGS = ['VERIFY_REAL_RUN_ENABLED', 'VERIFY_PROFILE_ENABLED', 'VERIFY_CASES_CHECK_ENABLED', 'VERIFY_BUG_TESTS_ENABLED'];

/** One CLI call -> { code, out }: the env of the fixture plus the fake gh; node's own test variables are never in it. */
const cliOf = (fx, env) => (...argv) => new Promise(done => {
  execFile(process.execPath, [CLI, ...argv], { cwd: fx.repo, env }, (error, stdout, stderr) => {
    const code = error ? error.code : 0;
    let out;
    try { out = JSON.parse(stdout.trim().split('\n').at(-1)); } catch { out = { raw: stdout, stderr }; }
    done({ code, out });
  });
});

describe('the CLI with default flags', { concurrency: true }, () => {
  // Old / happy
  test(`should close with exit 0 when each item, try, case and CI job is fine (flags: defaults)`, async t => {
    const fx = makeRepo(t, {
      items: ['AC1', 'AC2'],
      files: { 'src/a.mjs': "export const sign = () => 'plus';\n", 'pick.mjs': "import { sign } from './src/a.mjs';\nconsole.log(sign(Number(process.argv[2])));\n" },
      branch: { 'src/a.mjs': "export const sign = n => (n > 0 ? 'plus' : 'minus');\n" },
    });
    const bin = ghBin(fx.base, [job('node 24')]);
    const env = { ...fx.env, PATH: `${bin.dir}${delimiter}${fx.env.PATH}` };
    for (const flag of FLAGS) assert.equal(env[flag], undefined);
    const cli = cliOf(fx, env);
    const opened = await cli('open', '--slug', SLUG);
    assert.equal(opened.code, 0, JSON.stringify(opened.out));
    const tries = goodTries();
    tries[0] = { ...tries[0], run: 'node pick.mjs -1' };
    writeFileSync(join(opened.out.run, 'plan.json'), JSON.stringify({
      items: [
        greet('AC1', { run: 'node pick.mjs 1', expect: 'plus' }),
        { id: 'AC2', env: 'cloud', ci: 'node 24', inside: 'random input into a parser; no user types it' },
      ], tries,
    }));
    assert.equal((await cli('plan')).code, 0);
    const ran = await cli('run');
    assert.deepEqual([...ran.out.passed].sort(), ['AC1', 'AC2'], JSON.stringify(ran.out));
    assert.equal(ran.code, 1);
    assert.deepEqual(ran.out.open, ['T1', 'T2', 'T3'].map(id => `${id}: no verdict yet: verify.mjs find --id ${id} --none, --bug or --use-case`));
    for (const id of ['T1', 'T2', 'T3']) assert.equal((await cli('find', '--id', id, '--none')).code, 0, id);
    const status = await cli('status');
    assert.equal(status.code, 0, JSON.stringify(status.out));
    const closed = await cli('close');
    assert.equal(closed.code, 0, JSON.stringify(closed.out));
    const md = fx.md();
    assert.match(md, /^profile: time \d+ ms -> \d+ ms \(.*; \d+ \+ \d+ runs$/m);
    assert.equal(readFileSync(join(opened.out.run, 'cases.txt'), 'utf8'), 'src/a.mjs:1 "n > 0" true: AC1\nsrc/a.mjs:1 "n > 0" false: T1\n');
    assert.match(fx.section('Cases:'), /^every case had a real run$/m);
    assert.match(fx.section('Tests:'), /^node 24: success$/m);
    assert.match(readFileSync(bin.log, 'utf8'), new RegExp(`"api","repos/\\{owner\\}/\\{repo\\}/commits/${fx.git('rev-parse', 'HEAD')}/check-runs\\?per_page=100&page=1"`));
  });

  // Off / fail
  // allow: Blank Off
  test('should exit 2 and name the flag when one of the four has the value maybe', async t => {
    const fx = makeRepo(t);
    const results = await Promise.all(FLAGS.map(flag => cliOf(fx, { ...fx.env, [flag]: 'maybe' })('open', '--slug', SLUG)));
    assert.deepEqual(results.map(r => [r.code, r.out.errors]), FLAGS.map(flag => [2, [`${flag}=maybe is not valid: use true or false`]]));
  });
});
