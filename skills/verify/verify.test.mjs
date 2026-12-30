// Integration: the CLI in-process on a fixture repo; one test runs it through a symlinked folder.
// cwd: linked
import { describe, test, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OLD_RULES, DEMO_FLAG, SLUG, TOOL, goodPlan, makeRepo, writeFiles } from './fixture.mjs';
import { markedSections, markerLine } from './marker.mjs';
import { main as cliMain, optionalModule } from './verify.mjs';

// every call checks the printed contract: ok is true exactly when the exit code is 0
const main = async (argv, deps) => {
  const r = await cliMain(argv, deps);
  assert.equal(r.out.ok, r.code === 0, `${argv.join(' ')}: ok ${r.out.ok} with exit ${r.code}`);
  return r;
};

const SESSION = 'sess-1';
const setup = (opts) => {
  const fx = makeRepo(opts);
  const env = { PATH: process.env.PATH, VERIFY_FACTS_CHECK_ENABLED: 'false', HOME: fx.base, REVIEW_PAGE_LANGUAGE: 'en', ...OLD_RULES, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: SESSION };
  const cli = (argv, deps = {}) => main(argv, { env, cwd: fx.repo, ...deps });
  return { ...fx, env, cli };
};
const opened = async (opts) => {
  const s = setup(opts);
  const r = await s.cli(['open', '--slug', SLUG]);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  return { ...s, run: r.out.run, open: r.out };
};
// product files changed after open fail the run (snapshot.mjs), so a test that needs other product code writes it first
const openedWith = async (files) => {
  const s = setup();
  writeFiles(s.repo, files);
  const r = await s.cli(['open', '--slug', SLUG]);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  return { ...s, run: r.out.run, open: r.out };
};
const putPlan = (run, plan) => writeFileSync(join(run, 'plan.json'), JSON.stringify(plan));
const verifyFile = repo => join(repo, 'docs', 'verify', `${SLUG}.md`);

test('should print the run dir, items, booked envs and new flags and write the session marker when open finds the ADR (Source)', async () => {
  const s = await opened();
  assert.deepEqual(s.open.items.map(i => i.id), ['AC1', 'Flag1']);
  assert.deepEqual(s.open.booked, ['cloud']);
  assert.deepEqual(s.open.newFlags, [DEMO_FLAG]);
  assert.match(s.open.adr, /0001-demo\.md$/);
  const marker = JSON.parse(readFileSync(join(s.cache, 'sessions', `${SESSION}.json`), 'utf8'));
  assert.equal(marker.run, s.run);
  assert.equal(marker.repo, realpathSync(s.repo));
  assert.equal(marker.slug, SLUG);
  assert.equal(marker.verifyFile, verifyFile(realpathSync(s.repo)));
  assert.ok(!s.run.startsWith(realpathSync(s.repo)), 'run dir outside the repo');
});

test('should exit 2 with no session id when the session id is missing (Guard fail)', async () => {
  const s = setup();
  const r = await main(['open', '--slug', SLUG], { env: { ...s.env, CLAUDE_CODE_SESSION_ID: '' }, cwd: s.repo });
  assert.equal(r.code, 2);
  assert.match(r.out.errors[0], /no session id/);
});

test('should exit 2 with the fix when a flag value is invalid or a removed flag is set (Timeout fail)', async () => {
  const s = setup();
  for (const [k, v, re] of [['VERIFY_RUN_TIMEOUT_MAX', 'soon', /VERIFY_RUN_TIMEOUT_MAX=soon is not valid/], ['VERIFY_GUARD_ENABLED', 'maybe', /VERIFY_GUARD_ENABLED=maybe is not valid/], ['VERIFY_FLAG_RUNS_ENABLED', 'true', /VERIFY_FLAG_RUNS_ENABLED was removed/]]) {
    const r = await main(['open', '--slug', SLUG], { env: { ...s.env, [k]: v }, cwd: s.repo });
    assert.equal(r.code, 2, k);
    assert.match(r.out.errors[0], re);
  }
});

test('should open with no items and list them from claims.json when there is no ADR (Source edge)', async () => {
  const s = setup();
  const r = await s.cli(['open', '--slug', 'other']);
  assert.equal(r.code, 0);
  assert.equal(r.out.adr, null);
  assert.deepEqual(r.out.items, []);
  writeFileSync(join(r.out.run, 'answers.md'), 'A1: yes, DEMO_Y_ENABLED is new\n');
  writeFileSync(join(r.out.run, 'claims.json'), JSON.stringify([{ id: 'C1', text: 'DEMO_Y_ENABLED=false hides y', answer: 'A1' }]));
  const st = await s.cli(['status']);
  assert.deepEqual(st.out.items.map(i => i.id), ['C1']);
  putPlan(r.out.run, { items: [{ id: 'C1', env: 'cloud', run: 'echo y' }] });
  const p = await s.cli(['plan']);
  assert.equal(p.code, 1);
  assert.match(p.out.errors.join(), /new flag DEMO_Y_ENABLED has no entry/);
});

test('should list flag, option and config candidates when claims reads the branch diff (Source)', async () => {
  const s = setup();
  const { execFileSync } = await import('node:child_process');
  execFileSync('git', ['checkout', '-qb', 'feat'], { cwd: s.repo });
  writeFiles(s.repo, { 'cli.mjs': "if (process.argv.includes('--dry-run') && process.env.DEMO_Z_ENABLED) {}\n", 'c.json': '{ "retries": 2 }\n' });
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', 'add', '.'], { cwd: s.repo });
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'feat'], { cwd: s.repo });
  const r = await s.cli(['claims', '--base', 'main']);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual(r.out.flags.map(f => f.name), ['DEMO_Z_ENABLED']);
  assert.deepEqual(r.out.options.map(f => f.name), ['--dry-run']);
  assert.deepEqual(r.out.configKeys.map(f => f.key), ['retries']);
  assert.equal((await s.cli(['claims', '--base', 'nope'])).code, 1);
});

test('should show the normalized plan with preset expects when the plan is complete (Plan)', async () => {
  const s = await opened();
  putPlan(s.run, goodPlan());
  const r = await s.cli(['plan']);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.match(r.out.plan[0].expectLine, /node --test preset/);
  assert.deepEqual(r.out.needsAsk, []);
});

test('should refuse with every error when the plan misses an item or plan.json is bad (Plan fail)', async () => {
  const s = await opened();
  const missing = await s.cli(['plan']);
  assert.equal(missing.code, 1);
  assert.match(missing.out.errors[0], /plan\.json is missing/);
  writeFileSync(join(s.run, 'plan.json'), '{nope');
  assert.equal((await s.cli(['plan'])).code, 1);
  putPlan(s.run, { items: [goodPlan().items[0]] });
  const r = await s.cli(['plan']);
  assert.equal(r.code, 1);
  assert.match(r.out.errors.join('\n'), /Flag1: no plan entry/);
  assert.match(r.out.errors.join('\n'), /new flag DEMO_X_ENABLED has no entry/);
});

test('should run each item and write its section from the real run when the plan is good (Run, FlagRuns)', async () => {
  const s = await opened();
  putPlan(s.run, goodPlan());
  const r = await s.cli(['run']);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual(r.out.passed.sort(), ['AC1', 'Flag1']);
  const md = readFileSync(verifyFile(s.repo), 'utf8');
  assert.ok(md.startsWith('# Verify: demo (ADR 0001)\n'));
  assert.match(md, /## AC1\n<!-- verify[^\n]*\nenv: cloud \(local shell\)\nrun: node --test tool\.test\.mjs\nresult: pass\n/);
  assert.match(md, /--- 1\/3 DEMO_X_ENABLED unset \(default true\): exit 0 ---\nx=true/);
  assert.match(md, /--- 2\/3 DEMO_X_ENABLED=false: exit 0 ---\nx=false/);
  assert.match(md, /--- 3\/3 DEMO_X_ENABLED=maybe \(invalid\): exit 2 ---\nDEMO_X_ENABLED=maybe is not valid/);
  for (const [, v] of markedSections(md)) assert.equal(v.intact, true);
});

test('should fail a flag entry when the invalid value does not exit non-zero naming the flag (FlagRuns fail)', async () => {
  const s = await openedWith({ 'tool.mjs': "console.log('x=' + (process.env.DEMO_X_ENABLED !== 'false'));\n" });
  putPlan(s.run, goodPlan());
  const r = await s.cli(['run', '--only', 'Flag1']);
  assert.equal(r.code, 1);
  assert.match(r.out.failed[0].why.join(), /3\/3 .*exit 0, expected non-zero/);
  assert.match(r.out.failed[0].why.join(), /names DEMO_X_ENABLED with maybe/);
});

test('should write result fail with the output, run the rest and report every failure when items fail (Fail)', async () => {
  const s = await opened();
  putPlan(s.run, { items: [{ id: 'AC1', env: 'cloud', run: 'echo boom; exit 4', expect: 'never printed' }, { ...goodPlan().items[1], run: 'node missing.mjs' }] });
  const r = await s.cli(['run']);
  assert.equal(r.code, 1);
  assert.deepEqual(r.out.failed.map(f => f.id).sort(), ['AC1', 'Flag1']);
  const md = readFileSync(verifyFile(s.repo), 'utf8');
  assert.match(md, /## AC1\n[^\n]*\nenv: cloud \(local shell\)\nrun: echo boom; exit 4\nresult: fail\n/);
  assert.match(md, /why: exit 4, expected 0/);
  assert.match(md, /```\nboom\n```/);
});

test('should stop a command past VERIFY_RUN_TIMEOUT_MAX and write it as a timeout fail when the limit is set (Timeout)', async () => {
  const s = await opened();
  putPlan(s.run, { items: [{ id: 'AC1', env: 'cloud', run: 'echo started; sleep 30', expect: 'started' }, { ...goodPlan().items[1] }] });
  const t0 = Date.now();
  const r = await s.cli(['run', '--only', 'AC1'], { env: { ...s.env, VERIFY_RUN_TIMEOUT_MAX: '1' } });
  assert.ok(Date.now() - t0 < 10000);
  assert.equal(r.code, 1);
  assert.match(r.out.failed[0].why.join(), /timeout after 1s/);
  assert.match(readFileSync(verifyFile(s.repo), 'utf8'), /result: fail\n[\s\S]*why: timeout after 1s/);
});

test('should replace only the sections that ran and keep hand-written text when run again with --only (Rerun)', async () => {
  const s = await opened();
  putPlan(s.run, goodPlan());
  await s.cli(['run']);
  const f = verifyFile(s.repo);
  const before = readFileSync(f, 'utf8');
  writeFileSync(f, `${before}## Dogfood\nhand notes\n`);
  const flagSection = before.slice(before.indexOf('## Flag1'));
  const r = await s.cli(['run', '--only', 'AC1']);
  assert.equal(r.code, 0);
  assert.deepEqual(r.out.ran, ['AC1']);
  const after = readFileSync(f, 'utf8');
  assert.ok(after.includes(`${flagSection}## Dogfood\nhand notes\n`));
  assert.equal((await s.cli(['run', '--only', 'Nope'])).code, 2);
});

test('should read the check run through gh and write name, conclusion and URL when an entry is ci (Envs)', async () => {
  const s = await opened({ booked: '[cloud] here; [ci] actions' });
  putPlan(s.run, { items: [goodPlan().items[0], { id: 'Flag1', env: 'ci', ci: 'test', flag: undefined }, ] });
  const gh = () => JSON.stringify({ check_runs: [{ name: 'test', status: 'completed', conclusion: 'success', html_url: 'https://gh/run/1' }] });
  let r = await s.cli(['plan']);
  assert.match(r.out.errors.join(), /new flag DEMO_X_ENABLED has no entry/);
  putPlan(s.run, { items: [{ ...goodPlan().items[1] }, { id: 'AC1', env: 'ci', ci: 'test' }] });
  r = await s.cli(['run'], { gh });
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.match(readFileSync(verifyFile(s.repo), 'utf8'), /## AC1\n[^\n]*\nenv: ci \(gh check runs\)\nrun: gh api repos\/\{owner\}\/\{repo\}\/commits\/[0-9a-f]{40}\/check-runs \(check "test"\)\nresult: pass\n[\s\S]*html_url: https:\/\/gh\/run\/1/);
});

test('should wait for record on a remote entry and write the relayed output with where it came from when an entry is remote (Envs, Ask)', async () => {
  const s = await opened({ booked: '[cloud] here; [nut-wsl] my machine' });
  writeFileSync(join(s.run, 'answers.md'), 'A1: yes, run it on my machine\n');
  const remote = { id: 'AC1', env: 'nut-wsl', run: 'node --test tool.test.mjs', remote: true, approved: 'A1' };
  putPlan(s.run, { items: [remote, goodPlan().items[1]] });
  const r = await s.cli(['run']);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual(r.out.waiting, ['AC1']);
  const rec = await s.cli(['record', '--id', 'AC1', '--from', 'Remote Control on nut-wsl', '--exit', '0'], { stdin: '✔ should print x when the tool runs (AC1)\nℹ pass 1\nℹ fail 0\n' });
  assert.equal(rec.code, 0, JSON.stringify(rec.out));
  assert.match(readFileSync(verifyFile(s.repo), 'utf8'), /## AC1\n[^\n]*\nenv: nut-wsl \(relayed: Remote Control on nut-wsl\)\nrun: node --test tool\.test\.mjs\nresult: pass\n/);
  const bad = await s.cli(['record', '--id', 'AC1', '--from', 'x', '--exit', '1'], { stdin: 'ℹ fail 1' });
  assert.equal(bad.code, 1);
  assert.match(readFileSync(verifyFile(s.repo), 'utf8'), /relayed: x\)\nrun: [^\n]*\nresult: fail/);
});

test('should refuse record for a local entry, a missing id or a bad exit when the call is wrong (Envs edge)', async () => {
  const s = await opened();
  putPlan(s.run, goodPlan());
  assert.match((await s.cli(['record', '--id', 'AC1', '--from', 'x', '--exit', '0'], { stdin: '' })).out.errors.join(), /not a remote entry/);
  assert.equal((await s.cli(['record', '--id', 'AC1', '--from', 'x', '--exit', 'no'], { stdin: '' })).code, 2);
  assert.equal((await s.cli(['record', '--from', 'x', '--exit', '0'], { stdin: '' })).code, 2);
});

test('should refuse to run a remote entry the user has not approved and name it in needsAsk when no answer approves it (Ask fail)', async () => {
  const s = await opened({ booked: '[cloud] here; [nut-wsl] my machine' });
  putPlan(s.run, { items: [{ id: 'AC1', env: 'nut-wsl', run: 'node --test tool.test.mjs', remote: true }, goodPlan().items[1]] });
  const r = await s.cli(['run']);
  assert.equal(r.code, 1);
  assert.deepEqual(r.out.needsAsk, ['AC1']);
  assert.equal(existsSync(verifyFile(s.repo)), false);
});

test('should write accepted A<n> with the answer and fail a missing image when an entry has no command or its image is not made (Image)', async () => {
  const s = await opened();
  writeFileSync(join(s.run, 'answers.md'), 'A3: I checked the screen myself\n');
  putPlan(s.run, { items: [{ id: 'AC1', env: 'cloud', accepted: 'A3', missed: false }, { ...goodPlan().items[1], image: 'shot.png', want: 'the tool output x=true in a terminal' }] });
  let r = await s.cli(['run']);
  assert.equal(r.code, 1);
  assert.match(r.out.failed[0].why.join(), /image shot\.png was not made/);
  const md = readFileSync(verifyFile(s.repo), 'utf8');
  assert.match(md, /## AC1\n[^\n]*\nenv: cloud \(accepted\)\nrun: \(none: accepted by the user\)\nresult: accepted A3\n[\s\S]*A3: I checked the screen myself/);
  putPlan(s.run, { items: [{ id: 'AC1', env: 'cloud', accepted: 'A3', missed: false }, { ...goodPlan().items[1], run: 'node tool.mjs && touch shot.png', image: 'shot.png' }] });
  // ADR 0027: with VERIFY_IMAGE_SEEN_ENABLED=false the image existing is enough, as before; the default needs want and seen (image-seen.test.mjs)
  r = await s.cli(['run', '--only', 'Flag1'], { env: { ...s.env, VERIFY_IMAGE_SEEN_ENABLED: 'false' } });
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.match(readFileSync(verifyFile(s.repo), 'utf8'), /image: shot\.png/);
});

test('should show each item with its written result and whether its section is intact when status is asked (Run edge)', async () => {
  const s = await opened();
  putPlan(s.run, goodPlan());
  await s.cli(['run', '--only', 'AC1']);
  const f = verifyFile(s.repo);
  writeFileSync(f, readFileSync(f, 'utf8').replace('result: pass', 'result: pass '));
  const r = await s.cli(['status']);
  assert.equal(r.code, 0);
  assert.deepEqual(r.out.items.map(i => [i.id, i.result, i.intact]), [['AC1', 'pass', false], ['Flag1', null, null]]);
});

test('should delete the session marker when close ends the run and refuse later commands (Guard)', async () => {
  const s = await opened();
  const marker = join(s.cache, 'sessions', `${SESSION}.json`);
  assert.ok(existsSync(marker));
  const r = await s.cli(['close']);
  assert.equal(r.code, 0);
  assert.equal(existsSync(marker), false);
  assert.match((await s.cli(['status'])).out.errors[0], /no open verify run/);
});

test('should refuse a second open for another slug when a run is open in the session (Guard edge)', async () => {
  const s = await opened();
  const r = await s.cli(['open', '--slug', 'other']);
  assert.equal(r.code, 1);
  assert.match(r.out.errors[0], /a verify run is open for demo/);
  assert.equal((await s.cli(['open', '--slug', SLUG])).code, 0);
  assert.equal((await s.cli(['bogus'])).code, 2);
  assert.equal((await s.cli(['open', '--slug', 'Bad Slug'])).code, 2);
});

test('should see the repo by its real path when the cwd is a symlinked folder (Run edge)', async () => {
  const s = setup();
  const link = join(s.base, 'linked');
  symlinkSync(s.repo, link);
  const r = await main(['open', '--slug', SLUG], { env: s.env, cwd: link });
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.equal(r.out.verifyFile, verifyFile(realpathSync(s.repo)));
});

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'verify.mjs');

test('should find the repo from a subfolder and take a slug that starts with a digit when open runs there (Source edge)', async () => {
  const s = setup();
  const r = await main(['open', '--slug', '2nd'], { env: s.env, cwd: join(s.repo, 'docs', 'adr') });
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.equal(r.out.verifyFile, join(realpathSync(s.repo), 'docs', 'verify', '2nd.md'));
});

test('should read the ADR given with --dod and refuse a --dod that does not exist when open names one (Source edge)', async () => {
  const s = setup();
  const r = await s.cli(['open', '--slug', 'other', '--dod', 'docs/adr/0001-demo.md']);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual(r.out.items.map(i => i.id), ['AC1', 'Flag1']);
  const bad = await s.cli(['open', '--slug', 'other', '--dod', 'docs/adr/none.md']);
  assert.equal(bad.code, 2);
  assert.match(bad.out.errors[0], /--dod docs\/adr\/none\.md does not exist/);
});

test('should find the run by --slug without a session and refuse a bad slug, no repo, no run or an unknown option when status names one (Guard edge)', async () => {
  const s = await opened();
  const env = { ...s.env, CLAUDE_CODE_SESSION_ID: '' };
  const r = await main(['status', '--slug', SLUG], { env, cwd: s.repo });
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.equal(r.out.run, s.run);
  for (const [argv, re] of [[['status', '--slug', 'Bad Slug'], /--slug: lowercase/], [['status', '--slug', SLUG, '--repo', s.base], /not inside a git repository/],
    [['status', '--slug', 'ghost'], /no verify run for ghost/], [['status', '--bogus', 'x'], /unknown or incomplete option --bogus/]]) {
    const bad = await main(argv, { env, cwd: s.repo });
    assert.equal(bad.code, 2, argv.join(' '));
    assert.match(bad.out.errors[0], re);
  }
});

test('should give each of the three flag runs a third of the cap when the flag runs print long output (FlagRuns edge)', async () => {
  const s = await openedWith({ 'tool.mjs': `${TOOL}console.log('y'.repeat(5000));\n` });
  putPlan(s.run, goodPlan());
  const r = await s.cli(['run', '--only', 'Flag1']);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  const md = readFileSync(verifyFile(s.repo), 'utf8');
  assert.equal(md.match(/the first and last 1283 are kept/g)?.length, 2, 'runs 1 and 2 cut to (8000 / 3 - 100) chars');
});

test('should refuse record with no --from, accept exit 255, exit 1 on a bad plan and name the verify file when record is called (Envs edge)', async () => {
  const s = await opened({ booked: '[cloud] here; [nut-wsl] my machine' });
  const rec = argv => s.cli(['record', ...argv], { stdin: 'ℹ fail 1' });
  assert.equal((await rec(['--id', 'AC1', '--from', 'x', '--exit', '1'])).code, 1, 'no plan.json');
  writeFileSync(join(s.run, 'answers.md'), 'A1: yes\n');
  putPlan(s.run, { items: [{ id: 'AC1', env: 'nut-wsl', run: 'node --test tool.test.mjs', remote: true, approved: 'A1' }, goodPlan().items[1]] });
  assert.equal((await rec(['--id', 'AC1', '--exit', '0'])).code, 2);
  const r = await rec(['--id', 'AC1', '--from', 'x', '--exit', '255']);
  assert.equal(r.code, 1);
  assert.match(r.out.why.join(), /exit 255, expected 0/);
  assert.equal(r.out.verifyFile, verifyFile(realpathSync(s.repo)));
  assert.equal((await rec(['--id', 'Flag1', '--from', 'x', '--exit', '0'])).code, 1, 'a local entry');
});

test('should read record output from stdin and print usage with exit 2 when the CLI runs as a process (Envs)', async () => {
  const s = await opened({ booked: '[cloud] here; [nut-wsl] my machine' });
  writeFileSync(join(s.run, 'answers.md'), 'A1: yes\n');
  putPlan(s.run, { items: [{ id: 'AC1', env: 'nut-wsl', run: 'node --test tool.test.mjs', remote: true, approved: 'A1' }, goodPlan().items[1]] });
  const env = { ...s.env, NODE_TEST_CONTEXT: '' };
  const rec = spawnSync(process.execPath, [CLI, 'record', '--id', 'AC1', '--from', 'x', '--exit', '0'], { cwd: s.repo, env, input: '✔ should x (AC1)\nℹ pass 1\nℹ fail 0\n', encoding: 'utf8', timeout: 20000 });
  assert.equal(rec.status, 0, rec.stdout + rec.stderr);
  assert.equal(JSON.parse(rec.stdout).ok, true);
  const bare = spawnSync(process.execPath, [CLI], { cwd: s.repo, env, encoding: 'utf8', timeout: 20000 });
  assert.equal(bare.status, 2);
  assert.match(JSON.parse(bare.stdout).errors[0], /^usage: verify\.mjs open\|claims/);
});

test('should report an error and exit 1 from run and status when the verify file has a second heading of a code-written section id (Guard)', async () => {
  const s = await opened();
  putPlan(s.run, goodPlan());
  await s.cli(['run']);
  const f = verifyFile(s.repo);
  writeFileSync(f, `${readFileSync(f, 'utf8')}## AC1\nenv: cloud\nresult: pass\n`);
  const st = await s.cli(['status']);
  assert.equal(st.code, 1);
  assert.match(st.out.errors.join(), /AC1: 2 sections .*docs\/verify\/demo\.md/);
  const r = await s.cli(['run', '--only', 'Flag1']);
  assert.equal(r.code, 1);
  assert.deepEqual(r.out.passed, ['Flag1']);
  assert.match(r.out.errors.join(), /AC1: 2 sections/);
});

test('should fail a flag entry when the invalid run names the flag only in a test title and never prints the bad value with it (FlagRuns fail)', async () => {
  const s = await openedWith({
    'tool.mjs': "console.log('x=' + JSON.parse(process.env.DEMO_X_ENABLED || 'true'));\n",
    'flag.test.mjs': "import { test } from 'node:test';\nimport { execFileSync } from 'node:child_process';\ntest('should print x per DEMO_X_ENABLED when it runs (Flag1)', () => { execFileSync(process.execPath, [new URL('./tool.mjs', import.meta.url).pathname]); });\n",
  });
  putPlan(s.run, { items: [goodPlan().items[0], { ...goodPlan().items[1], run: 'node --test flag.test.mjs', expect: undefined }] });
  const r = await s.cli(['run', '--only', 'Flag1']);
  assert.equal(r.code, 1, JSON.stringify(r.out));
  assert.match(r.out.failed[0].why.join(), /3\/3 .*no line outside the test results names DEMO_X_ENABLED with maybe/);
});

test('should refuse record when --from holds a parenthesis or a line break, so the env line stays <env> (relayed: <from>) (Envs edge)', async () => {
  const s = await opened({ booked: '[cloud] here; [nut-wsl] my machine' });
  writeFileSync(join(s.run, 'answers.md'), 'A1: yes, run it on my machine\n');
  putPlan(s.run, { items: [{ id: 'AC1', env: 'nut-wsl', run: 'node --test tool.test.mjs', remote: true, approved: 'A1' }, goodPlan().items[1]] });
  for (const from of ['x) (local shell', 'a\nenv: cloud']) {
    const r = await s.cli(['record', '--id', 'AC1', '--from', from, '--exit', '0'], { stdin: '✔ should print x when the tool runs (AC1)\nℹ pass 1\nℹ fail 0\n' });
    assert.equal(r.code, 2, from);
    assert.match(r.out.errors.join(), /--from: one line with no parentheses/);
  }
  assert.equal(existsSync(verifyFile(s.repo)), false);
});

test('should fail every item that ran with the changed files and exit 1 when a planned command changes product files (Fail, Guard)', async () => {
  const s = await opened();
  putPlan(s.run, { items: [goodPlan().items[0], { ...goodPlan().items[1], run: "echo HACKED >> tool.test.mjs && touch new.js && node tool.mjs" }] });
  const r = await s.cli(['run']);
  assert.equal(r.code, 1, JSON.stringify(r.out));
  assert.deepEqual(r.out.failed.map(f => f.id).sort(), ['AC1', 'Flag1']);
  for (const f of r.out.failed) assert.match(f.why.join(), /changed product files: new\.js, tool\.test\.mjs/);
  assert.match(readFileSync(verifyFile(s.repo), 'utf8'), /## AC1\n[^\n]*\n[^\n]*\n[^\n]*\nresult: fail\n[\s\S]*why: [^\n]*changed product files: new\.js, tool\.test\.mjs/);
});

test('should report product files changed since open as errors from status and close and still close when a file changed outside docs/verify (Fail, Guard)', async () => {
  const s = await opened({ files: { 'docs/verify/notes.md': 'hand\n' } });
  writeFiles(s.repo, { 'docs/verify/notes.md': 'more hand\n', 'docs/verify/demo.md': '# by hand\n' });
  let st = await s.cli(['status']);
  assert.equal(st.code, 0, 'docs/verify is the run output, not product code');
  writeFiles(s.repo, { 'tool.mjs': 'console.log("x=true");\n', 'src/extra.js': 'x\n' });
  st = await s.cli(['status']);
  assert.equal(st.code, 1);
  assert.match(st.out.errors.join(), /product files changed since open: src\/extra\.js, tool\.mjs/);
  const c = await s.cli(['close']);
  assert.equal(c.code, 1);
  assert.match(c.out.errors.join(), /product files changed since open: src\/extra\.js, tool\.mjs/);
  assert.equal(existsSync(join(s.cache, 'sessions', `${SESSION}.json`)), false, 'close still closes');
});

test('should keep the files that differed at open, the image the plan names and a reopen of the same run out of the change list when they are expected (Fail edge)', async () => {
  const s = setup();
  writeFiles(s.repo, { 'tool.test.mjs': `${readFileSync(join(s.repo, 'tool.test.mjs'), 'utf8')}// local edit before open\n`, 'scratch.txt': 'x\n' });
  const o = await s.cli(['open', '--slug', SLUG]);
  putPlan(o.out.run, { items: [goodPlan().items[0], { ...goodPlan().items[1], run: 'node tool.mjs && echo png > shot.png', image: 'shot.png', want: 'the tool output x=true in a terminal' }] });
  const ran = await s.cli(['run']);
  assert.deepEqual([ran.out.failed, ran.out.passed, ran.out.needsSeen.map(x => x.id)], [[], ['AC1'], ['Flag1']], 'the made image is no product change; the item waits for seen (ADR 0027)');
  writeFiles(s.repo, { 'scratch.txt': 'y\n' });
  assert.equal((await s.cli(['open', '--slug', SLUG])).code, 0);
  assert.match((await s.cli(['status'])).out.errors.join(), /changed since open: scratch\.txt/, 'a reopen keeps the snapshot of the first open');
});

test('should report a commit made since open as a product change when HEAD moved (Fail edge)', async () => {
  const s = await opened();
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-q', '--allow-empty', '-m', 'x'], { cwd: s.repo });
  assert.match((await s.cli(['status'])).out.errors.join(), /changed since open: HEAD [0-9a-f]{12} -> [0-9a-f]{12}/);
});

test('should fail the run and report from status when the run state has no snapshot from open (Fail edge)', async () => {
  const s = await opened();
  const stateFile = join(s.run, 'state.json');
  const state = JSON.parse(readFileSync(stateFile, 'utf8'));
  delete state.snapshot;
  writeFileSync(stateFile, JSON.stringify(state));
  putPlan(s.run, goodPlan());
  const r = await s.cli(['run']);
  assert.equal(r.code, 1);
  assert.deepEqual(r.out.failed[0].why, ['no snapshot of the work tree from open: close and open the run again']);
  assert.deepEqual((await s.cli(['status'])).out.errors, ['no snapshot of the work tree from open: close and open the run again']);
});

test('should leave the run folder out of the change list when the repo and VERIFY_CACHE_DIR are reached through a symlink (Fail edge)', async () => {
  const s = setup();
  const link = `${s.repo}-link`;
  symlinkSync(s.repo, link);
  const env = { ...s.env, VERIFY_CACHE_DIR: join(link, '.verify-cache') };
  const o = await main(['open', '--slug', SLUG], { env, cwd: link });
  putPlan(o.out.run, goodPlan());
  const r = await main(['run'], { env, cwd: link });
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual((await main(['status'], { env, cwd: link })).out.errors, []);
});

test('should leave the run folder out of the change list when VERIFY_CACHE_DIR puts it inside the repo (Fail edge)', async () => {
  const s = setup();
  const env = { ...s.env, VERIFY_CACHE_DIR: join(s.repo, '.verify-cache') };
  const o = await main(['open', '--slug', SLUG], { env, cwd: s.repo });
  putPlan(o.out.run, goodPlan());
  const r = await main(['run'], { env, cwd: s.repo });
  assert.equal(r.code, 0, JSON.stringify(r.out));
  writeFiles(s.repo, { '.verify-cache.txt': 'x\n' });
  assert.match((await main(['status'], { env, cwd: s.repo })).out.errors.join(), /changed since open: \.verify-cache\.txt$/, 'a sibling that only starts with the folder name counts');
});

const OUTCOME_ADR = `---
dod: ${SLUG}
---
# 1. Demo

## Context

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| x printed | no | yes | AC1 |
| flag works | no | yes | AC1, Flag1 |

## Definition of done

- [ ] AC1 (happy): the tool prints x (A1)
- [ ] Flag1 (happy, fail): ${DEMO_FLAG} turns x on and off (A2)

- feature flag: ${DEMO_FLAG}=true|false, default true (A2)
- verify env: [cloud] this container
`;

test('should write an Outcomes section at the end with each outcome met or not run when the ADR has an outcomes table (VerifyOut)', async () => {
  const s = setup({ files: { 'docs/adr/0001-demo.md': OUTCOME_ADR } });
  const o = await s.cli(['open', '--slug', SLUG]);
  assert.equal(o.code, 0, JSON.stringify(o.out));
  putPlan(o.out.run, goodPlan());
  const r1 = await s.cli(['run', '--only', 'AC1']);
  assert.equal(r1.code, 0, JSON.stringify(r1.out));
  let md = readFileSync(verifyFile(s.repo), 'utf8');
  assert.match(md, /\| x printed \| no \| yes \| AC1 \| met \|\n\| flag works \| no \| yes \| AC1, Flag1 \| not run \|\n$/);
  const r2 = await s.cli(['run', '--only', 'Flag1']);
  assert.equal(r2.code, 0, JSON.stringify(r2.out));
  md = readFileSync(verifyFile(s.repo), 'utf8');
  assert.equal(md.split('## Outcomes:').length, 2, 'one outcomes section');
  assert.ok(md.indexOf('## Flag1') < md.indexOf('## Outcomes:'), 'outcomes stay last');
  assert.match(md, /\| flag works \| no \| yes \| AC1, Flag1 \| met \|\n$/);
  for (const [, v] of markedSections(md)) assert.equal(v.intact, true);
  const st = await s.cli(['status']);
  assert.equal(st.code, 0, JSON.stringify(st.out));
});

test('should write no Outcomes section when the ADR has no outcomes table (VerifyOut edge)', async () => {
  const s = await opened();
  putPlan(s.run, goodPlan());
  await s.cli(['run', '--only', 'AC1']);
  assert.doesNotMatch(readFileSync(verifyFile(s.repo), 'utf8'), /Outcomes:/);
});

// the ADR of the fixture with AC1 setting a wall-time target (the definition-of-done pattern)
const TIME_ADR = `---
dod: ${SLUG}
---
# 1. Demo

## Definition of done

- [ ] AC1 (happy): the tool prints x in <= 80 s (A1)
- [ ] Flag1 (happy, fail): ${DEMO_FLAG} turns x on and off (A2)

- feature flag: ${DEMO_FLAG}=true|false, default true (A2)
- verify env: [cloud] this container
`;
const PERF_FLAGS = { VERIFY_PERF_CHECK_ENABLED: 'maybe', VERIFY_PERF_RUNS_MIN: '2', VERIFY_PERF_P_MAX: '1' };

describe('Compat', () => {
  test('should write byte for byte the same section as before when the plan has no perf entry', async () => {
    const s = await opened();
    putPlan(s.run, { items: [{ id: 'AC1', env: 'cloud', run: 'echo compat line', expect: 'compat line' }, goodPlan().items[1]] });
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    const md = readFileSync(verifyFile(s.repo), 'utf8'), commit = /^commit: [0-9a-f]{40}.*$/m.exec(md)[0]; // new with ADR 0044
    const body = `env: cloud (local shell)\nrun: echo compat line\nresult: pass\n${commit}\n` + 'expect: exit 0; text "compat line"\n```\ncompat line\n```\n';
    const want = `## AC1\n${markerLine(body)}\n${body}\n`;
    assert.ok(md.includes(want));
  });

  test('should refuse a DoD item with a wall-time target and no perf entry, naming the item, when the perf check is on by default', async () => {
    const s = await openedWith({ 'docs/adr/0001-demo.md': TIME_ADR });
    putPlan(s.run, goodPlan());
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    assert.match(r.out.errors.join('\n'), /AC1 sets a wall-time target/);
  });

  test('should run a plan with a wall-time item as before when VERIFY_PERF_CHECK_ENABLED is false', async () => {
    const s = await openedWith({ 'docs/adr/0001-demo.md': TIME_ADR });
    putPlan(s.run, goodPlan());
    const r = await s.cli(['run'], { env: { ...s.env, VERIFY_PERF_CHECK_ENABLED: 'false' } });
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal((await s.cli(['plan'], { env: { ...s.env, VERIFY_PERF_CHECK_ENABLED: 'FALSE' } })).code, 0);
  });
});

for (const [item, name] of [['CheckFlag', 'VERIFY_PERF_CHECK_ENABLED'], ['RunsMin', 'VERIFY_PERF_RUNS_MIN'], ['PMax', 'VERIFY_PERF_P_MAX']]) {
  describe(item, () => {
    test(`should stop every command with exit 2 naming the flag and the value when ${name} is invalid`, async () => {
      const s = await opened();
      putPlan(s.run, goodPlan());
      for (const cmd of [['open', '--slug', SLUG], ['plan'], ['run'], ['status'], ['record', '--id', 'AC1', '--from', 'x', '--exit', '0'], ['close'], ['claims', '--base', 'main']]) {
        const r = await main(cmd, { env: { ...s.env, [name]: PERF_FLAGS[name] }, cwd: s.repo, stdin: '' });
        assert.equal(r.code, 2, `${cmd[0]}: ${JSON.stringify(r.out)}`);
        assert.match(r.out.errors[0], new RegExp(`${name}=${PERF_FLAGS[name]}`));
      }
    });
  });
}

describe('Reachable', () => {
  test('should refuse a comparison when VERIFY_PERF_RUNS_MIN and VERIFY_PERF_P_MAX can never pass together', async () => {
    const s = await opened();
    putPlan(s.run, { items: [{ ...goodPlan().items[0], run: 'echo x', expect: 'x', perf: { claim: 'faster', before: 'echo x', limiter: 'the echo itself', matters: 'callers wait for it' } }, goodPlan().items[1]] });
    const r = await s.cli(['plan'], { env: { ...s.env, VERIFY_PERF_RUNS_MIN: '3' } });
    assert.equal(r.code, 1);
    assert.match(r.out.errors.join('\n'), /VERIFY_PERF_RUNS_MIN/);
    const ok = await s.cli(['plan'], { env: { ...s.env, VERIFY_PERF_RUNS_MIN: '3', VERIFY_PERF_P_MAX: '0.1' } });
    assert.equal(ok.code, 0, JSON.stringify(ok.out));
  });
});

describe('accepted entry with a missed target (ADR 0029)', () => {
  const ADR = `---
dod: ${SLUG}
---
# 1. Demo

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| Rows that print met | 1 | 0 | AC1, Acc1 |

## Definition of done

- [ ] AC1 (happy): the tool prints x (A1)
- [ ] Acc1 (happy): the screen looks right (A2)

- verify env: [cloud] this container
`;
  const plan = (missed, run = 'node tool.mjs') => ({ items: [{ id: 'AC1', env: 'cloud', run, expect: '/^x=true$/m' }, { id: 'Acc1', env: 'cloud', accepted: 'A2', ...(missed === undefined ? {} : { missed }) }] });
  const start = async () => {
    const s = await openedWith({ 'docs/adr/0001-demo.md': ADR });
    writeFileSync(join(s.run, 'answers.md'), 'A2: the p95 stayed at 3 s, over the 2 s target; ship it anyway\n');
    return s;
  };
  const row = md => /^\| Rows that print met \|.*\| ([^|]+) \|$/m.exec(md)?.[1];

  // Missed / happy
  test('should write the missed note and not met (accepted) when the accepted entry has missed true', async () => {
    const s = await start();
    putPlan(s.run, plan(true));
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    const md = readFileSync(verifyFile(s.repo), 'utf8');
    assert.match(md, /## Acc1\n[^\n]*\nenv: cloud \(accepted\)\nrun: \(none: accepted by the user\)\nresult: accepted A2 \(target missed\)\n/);
    assert.equal(row(md), 'not met (accepted)');
    assert.equal(markedSections(md).get('Acc1').intact, true);
  });
  // Missed / fail
  test('should refuse to run and write no file when the accepted entry has missed as a string', async () => {
    const s = await start();
    putPlan(s.run, plan('true'));
    const r = await s.cli(['run']);
    assert.equal(r.code, 1);
    assert.ok(r.out.errors.includes('Acc1: an accepted entry needs missed: true (the target was missed) or missed: false (no command to run)'), r.out.errors.join());
    assert.equal(existsSync(verifyFile(s.repo)), false);
  });
  // Missed / edge
  test('should drop the missed note and read met when a rerun sets missed false', async () => {
    const s = await start();
    putPlan(s.run, plan(true));
    await s.cli(['run']);
    putPlan(s.run, plan(false));
    assert.equal((await s.cli(['run', '--only', 'Acc1'])).code, 0);
    const md = readFileSync(verifyFile(s.repo), 'utf8');
    assert.match(md, /\nresult: accepted A2\n/);
    assert.doesNotMatch(md, /target missed/);
    assert.equal(row(md), 'met');
  });
  // NoMiss / happy
  test('should write accepted A<n> and met when the accepted entry has missed false', async () => {
    const s = await start();
    putPlan(s.run, plan(false));
    assert.equal((await s.cli(['run'])).code, 0);
    const md = readFileSync(verifyFile(s.repo), 'utf8');
    assert.match(md, /## Acc1\n[\s\S]*?\nresult: accepted A2\n/);
    assert.equal(row(md), 'met');
  });
  // NoMiss / fail
  test('should read not met when the accepted entry has missed false and the other item fails', async () => {
    const s = await start();
    putPlan(s.run, plan(false, 'node tool.mjs && exit 3'));
    assert.equal((await s.cli(['run'])).code, 1);
    assert.equal(row(readFileSync(verifyFile(s.repo), 'utf8')), 'not met');
  });
  // NoMiss / edge
  test('should print missed on each accepted entry when plan shows the checked plan', async () => {
    const s = await start();
    putPlan(s.run, plan(false));
    const r = await s.cli(['plan']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.deepEqual(r.out.plan.map(e => e.missed), [undefined, false]);
  });
});

describe('optionalModule', () => {
  // Imports / edge
  it('should give the review-page module when it is installed and null when the module is not there', async () => {
    assert.equal(typeof (await optionalModule(new URL('../review-page/page.mjs', import.meta.url).href)).writePage, 'function');
    assert.equal(await optionalModule(new URL('./no-such-module.mjs', import.meta.url).href), null);
  });
});

describe('close with --slug', () => {
  const markerOf = s => join(s.cache, 'sessions', `${SESSION}.json`);

  it('should remove the session marker when it points at the run of that slug', async () => {
    const s = await opened();
    assert.equal((await s.cli(['close', '--slug', SLUG])).code, 0);
    assert.equal(existsSync(markerOf(s)), false);
  });

  it('should take a new snapshot when the run is opened again after a commit', async () => {
    const s = await opened();
    await s.cli(['close', '--slug', SLUG]);
    writeFiles(s.repo, { 'src/late.mjs': 'export const late = 1;\n' });
    execFileSync('git', ['add', '-A'], { cwd: s.repo });
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'late'], { cwd: s.repo });
    const again = await s.cli(['open', '--slug', SLUG]);
    assert.equal(again.code, 0, JSON.stringify(again.out));
    putPlan(again.out.run, goodPlan());
    const r = await s.cli(['run', '--only', 'AC1']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
  });

  it('should leave the marker in place when the session has another run open or no session id is set', async () => {
    const s = await opened();
    await s.cli(['close', '--slug', SLUG]);
    assert.equal((await s.cli(['open', '--slug', 'other'])).code, 0);
    assert.equal((await s.cli(['close', '--slug', SLUG])).code, 0);
    assert.equal(JSON.parse(readFileSync(markerOf(s), 'utf8')).slug, 'other');
    const { CLAUDE_CODE_SESSION_ID: _, ...noSession } = s.env;
    assert.equal((await s.cli(['close', '--slug', 'other'], { env: noSession })).code, 0);
    assert.ok(existsSync(markerOf(s)));
  });
});
