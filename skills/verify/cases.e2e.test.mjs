// E2E (ADR 0054): the CLI as a child process: what a person sees of the cases after run, status and close.
// The command runs as a process, so the check that replaces the imported modules (Blank) does not reach it: the tests with that tag have nothing else of ours.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SLUG, ghBin, goodTries, greet, makeRepo } from './fixtures/realrun.mjs';

const CLI = fileURLToPath(new URL('./verify.mjs', import.meta.url));
const WHY = 'the shop never sends these numbers';
const SIGN = "export function sign(n) {\n  if (n === 1) return 'one';\n  return n > 0 ? 'plus' : 'minus';\n}\n";
const MORE = SIGN.replace('  return n > 0', "  if (n === 2) return 'two';\n  return n > 0");
const PLACE = { at: 'src/a.mjs:2', case: 'true', why: WHY };
const OPEN = 'src/a.mjs:2 "n === 1" true: no real run and no reason';

/** A repo with an open run. go(cases, first): saves the plan and runs it; AC1 picks 5 and T1 picks `first`. */
async function start(t) {
  const fx = makeRepo(t, {
    files: { 'src/a.mjs': "export const sign = () => 'none';\n", 'pick.mjs': "import { sign } from './src/a.mjs';\nconsole.log(sign(Number(process.argv[2])));\n" },
    branch: { 'src/a.mjs': SIGN }, env: { VERIFY_PROFILE_ENABLED: 'false' },
  });
  const env = { ...fx.env, PATH: `${ghBin(fx.base).dir}${delimiter}${fx.env.PATH}` };
  const cli = (...argv) => new Promise(done => {
    execFile(process.execPath, [CLI, ...argv], { cwd: fx.repo, env }, (error, stdout, stderr) => {
      assert.match(stdout, /^\{.*\}\n$/, stderr);
      done({ code: error ? error.code : 0, out: JSON.parse(stdout) });
    });
  });
  const go = async (cases, first = '-1') => {
    const dir = (await cli('open', '--slug', SLUG)).out.run, tries = goodTries();
    tries[0].run = `node pick.mjs ${first}`;
    writeFileSync(join(dir, 'plan.json'), JSON.stringify({ items: [greet('AC1', { run: 'node pick.mjs 5', expect: 'plus' })], tries, cases }));
    const planned = await cli('plan');
    assert.equal(planned.code, 0, JSON.stringify(planned.out));
    const ran = await cli('run');
    assert.deepEqual(ran.out.passed, ['AC1'], JSON.stringify(ran.out));
    for (const id of ['T1', 'T2', 'T3']) assert.equal((await cli('find', '--id', id, '--none')).code, 0, id);
    return { dir, ran };
  };
  const ends = async () => {
    const list = [];
    for (const cmd of ['status', 'close']) { const r = await cli(cmd); list.push([cmd, r.code, r.out.errors ?? []]); }
    return list;
  };
  return { fx, cli, go, ends };
}
const both = (code, errors) => ['status', 'close'].map(cmd => [cmd, code, errors]);

describe('the cases on the command line', { concurrency: true }, () => {
  // ShortCases / happy
  test('should show the number of cases that ran and the path of the full list when verify has run', async t => {
    const { fx, go } = await start(t), { dir, ran } = await go([PLACE]);
    assert.match(fx.section('Cases:'), /^ran: 3 of 4 cases had a real run \(all cases: cases\.txt in the run folder\)$/m);
    assert.equal(ran.out.casesFile, join(dir, 'cases.txt'));
    assert.equal(readFileSync(ran.out.casesFile, 'utf8'), [
      `src/a.mjs:2 "n === 1" true: no real run (${WHY})`, 'src/a.mjs:2 "n === 1" false: AC1, T1', 'src/a.mjs:3 "n > 0" true: AC1', 'src/a.mjs:3 "n > 0" false: T1', '',
    ].join('\n'));
  });

  // OpenShut / fail
  // allow: Blank OpenShut
  test('should exit 1 and name the open case when a person runs status and close', async t => {
    const { go, ends } = await start(t), { ran } = await go(undefined);
    assert.equal(ran.code, 1);
    assert.ok(ran.out.open.includes(OPEN), JSON.stringify(ran.out.open));
    assert.deepEqual(await ends(), both(1, [OPEN]));
  });

  // OldFiles / happy
  test('should close with exit 0 when the plan has an entry of today with no count', async t => {
    const { fx, go, ends } = await start(t);
    await go([PLACE]);
    assert.match(fx.section('Cases:'), /^1 case, no real run: the shop never sends these numbers\n {2}src\/a\.mjs:2 "n === 1" true$/m);
    assert.deepEqual(await ends(), both(0, []));
  });

  // OneReason / happy
  test('should show the number of cases that one reason covers when the section is written', async t => {
    const { fx, go, ends } = await start(t);
    await go([{ at: 'src/a.mjs', count: 2, why: WHY }], '6');
    assert.match(fx.section('Cases:'), /^2 cases, no real run: the shop never sends these numbers\n {2}src\/a\.mjs:2 "n === 1" true\n {2}src\/a\.mjs:3 "n > 0" false\n```$/m);
    assert.deepEqual(await ends(), both(0, []));
  });

  // CaseCount / fail
  // allow: Blank CaseCount
  test('should exit 1 with the old and the new number when the code got one more case', async t => {
    const { fx, go, ends } = await start(t), cases = [{ at: 'src/a.mjs', count: 1, why: WHY }], error = 'cases: src/a.mjs says 1 case and covers 2 now: read the new ones, then write "count": 2';
    await go(cases);
    assert.deepEqual(await ends(), both(0, []));
    fx.commit({ 'src/a.mjs': MORE }, 'one more case');
    const { ran } = await go(cases);
    assert.equal(ran.code, 1);
    assert.deepEqual(await ends(), both(1, [error, OPEN, 'src/a.mjs:3 "n === 2" true: no real run and no reason']));
  });

  // NoCases / fail
  // allow: Blank NoCases
  test('should name the missing Cases section when a person runs status after a hand edit', async t => {
    const { fx, go, ends } = await start(t), file = join(fx.repo, 'docs', 'verify', `${SLUG}.md`);
    await go([PLACE]);
    writeFileSync(file, fx.md().replace('## Cases:\n', ''));
    assert.deepEqual(await ends(), both(1, ['Cases: the cases were not checked: verify.mjs run']));
  });
});
