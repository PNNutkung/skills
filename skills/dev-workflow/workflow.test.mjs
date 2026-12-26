// Integration: workflow.mjs main() in-process (awaited: it may return a promise) on a temp git repo, with the real definition-of-done dod.mjs for the DoD gate.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from './workflow.mjs';
import { SIBLING_DOD, cacheBase, loadOptional, openRuns, readState, runDir, writeState } from './io.mjs';

const { adrHashes } = await loadOptional('../definition-of-done/plan.mjs');
const HERE = dirname(fileURLToPath(import.meta.url));
const FACTS = join(HERE, '..', 'gather-facts', 'facts.mjs');
const git = (cwd, ...a) => execFileSync('git', a, { cwd, stdio: 'ignore' });

export function fixture() {
  const base = mkdtempSync(join(tmpdir(), 'dw-'));
  const repo = join(base, 'repo');
  mkdirSync(repo);
  git(repo, 'init', '-q', '-b', 'feat/x');
  git(repo, 'config', 'user.email', 't@example.com'); git(repo, 'config', 'user.name', 't');
  writeFileSync(join(repo, 'a.js'), 'export const a = 1;\n');
  git(repo, 'add', '.'); git(repo, 'commit', '-qm', 'init'); git(repo, 'branch', 'main');
  const env = { PATH: process.env.PATH, HOME: base, REVIEW_PAGE_LANGUAGE: 'en', XDG_CACHE_HOME: join(base, 'cache'), DOD_MARKER_DIR: join(base, 'dodm'), DOD_RUN_BASE: join(base, 'dodr'), CLAUDE_CODE_SESSION_ID: 'sess-1', WORKFLOW_MUTATION_CHECK_ENABLED: 'false',
    // ADR 0028: these tests walk the steps of a repo with no test file at all, so the test-quality check out of tdd has nothing to read; it is off here
    WORKFLOW_TEST_QUALITY_CHECK_ENABLED: 'false' };
  // the real facts of the branch, saved by the CLI of gather-facts (ADR 0041)
  const facts = () => {
    const ref = { at: 'a.js:1', quote: 'export const a', why: 'the value' }, body = join(base, 'facts.json');
    writeFileSync(body, JSON.stringify({ kind: 'feature', goal: 'demo', code: [ref], reuse: [ref], decisions: { none: true, searched: ['adr', 'decision'] }, unknowns: [] }));
    const r = spawnSync(process.execPath, [FACTS, 'save', '--part', 'common', '--body', body, '--rev', '0'], { cwd: repo, env, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stdout + r.stderr);
  };
  return { base, repo, env, facts, done: () => rmSync(base, { recursive: true, force: true }) };
}

export const ADR = slug => `---\ntouches:\n  - "a.js"\ndod: ${slug}\n---\n# 1. Demo\n\n## Definition of done\n\n- [ ] Skill (happy): a skill\n- [ ] Gate (happy): a gate\n`;
export const BOARD = { slug: 'demo', question: 'Q2', concept: 'demo concept', variants: [{ id: 'A', title: 'a', pros: ['p'], cons: ['c'] }, { id: 'B', title: 'b', pros: ['p'], cons: ['c'] }], recommended: 'A' };
export const VERIFY = '## Skill\nenv: local\nrun: node --test\nresult: pass\n```\n# pass 3\n```\n\n## Gate\nenv: local\nresult: accepted A3\n';

const noGh = () => { throw new Error('no gh'); };
export const PR_BODY = '## Why\n\nx\n\n## Expected outcome\n\nnot measurable: demo\n\n## If we do nothing\n\ny\n\n## How we know\n\nz\n';

test('should walk every step to done when each gate gets its evidence (Order, Gate, Board, Verify, RetroFirst)', async () => {
  const f = fixture();
  try {
    const call = argv => main(argv, { env: f.env, cwd: f.repo, gh: noGh, dodMjs: '/nonexistent/dod.mjs' });
    const opened = await call(['open', '--slug', 'demo']);
    assert.equal(opened.code, 0, JSON.stringify(opened.out));
    const run = opened.out.run;
    assert.ok(run.startsWith(cacheBase(f.env)), 'run folder under the cache, not the repo (RunDir, RunCache)');

    const step = async () => (await call(['status'])).out.step;
    assert.equal((await call(['next'])).code, 1);
    f.facts();
    assert.equal((await call(['next'])).out.step, 'dod');

    const dodFile = join(f.base, 'dod.json');
    writeFileSync(dodFile, JSON.stringify({ slug: 'demo', items: [{ id: 'Skill' }], unconfirmed: [] }));
    assert.equal((await call(['next', '--dod', dodFile])).out.step, 'board');

    writeFileSync(join(run, 'board.json'), JSON.stringify(BOARD));
    // the board question is a question of the DoD, and the plan is approved on one page (ADR 0044)
    writeFileSync(join(f.base, 'questions.md'), 'Q2: Which one?\n(A) a\n(B) b\nrecommended: A, small\n');
    assert.match((await call(['next'])).out.errors.join(), /user's choice/);
    writeFileSync(join(f.base, 'answers.md'), 'A2: A\ntime: t\n\nA3: accept Gate, needs prod\ntime: t\n');
    assert.equal((await call(['next'])).out.step, 'lock', 'the choice is read from the answers.md next to the DoD JSON');

    mkdirSync(join(f.repo, 'docs', 'adr'), { recursive: true });
    writeFileSync(join(f.repo, 'docs', 'adr', '0001-demo.md'), ADR('demo'));
    assert.match((await call(['next'])).out.errors.join(), /^no approved plan: run dod\.mjs plan/);
    writeFileSync(join(f.base, 'plan.json'), JSON.stringify({ ...adrHashes(ADR('demo')), merge: 'C' }));
    assert.equal((await call(['next'])).out.step, 'tdd');
    assert.match((await call(['next'])).out.errors.join(), /pull request/);
    assert.match((await call(['next', '--pr', 'https://github.com/o/r/pull/9'])).out.errors.join(), /cannot read the body/, 'gh is down and no --pr-body (WorkflowPr)');
    writeFileSync(join(f.base, 'pr.md'), PR_BODY);
    assert.equal((await call(['next', '--pr', 'https://github.com/o/r/pull/9', '--pr-body', join(f.base, 'pr.md')])).out.step, 'review');
    const reviewed = await call(['next']); // this branch adds no commit of product code, so it needs no record (ADR 0034 A4)
    assert.equal(reviewed.out.step, 'verify', JSON.stringify(reviewed.out));
    assert.ok(reviewed.out.notes.includes('review: not needed (this branch has no commit that is not on the default branch)'), JSON.stringify(reviewed.out));

    mkdirSync(join(f.repo, 'docs', 'verify'), { recursive: true });
    writeFileSync(join(f.repo, 'docs', 'verify', 'demo.md'), VERIFY);
    assert.deepEqual((await call(['tick'])).out.tick, ['Skill']);
    assert.equal((await call(['next'])).out.step, 'retro');

    assert.equal((await call(['next'])).code, 1);
    mkdirSync(join(f.repo, 'docs', 'retro'), { recursive: true });
    writeFileSync(join(f.repo, 'docs', 'retro', 'log.md'), '| date | work | sessions |\n|---|---|---|\n| 2026-11-23 | feat/x | 1 |\n');
    assert.match((await call(['next'])).out.errors.join(), /this repo has no wiki: ask the user once/); // ADR 0038 A17
    git(f.repo, 'config', '--local', 'skills.wiki', 'declined');
    assert.equal((await call(['next'])).out.step, 'done');
    assert.equal(await step(), 'done');
    assert.equal(openRuns(f.env, f.repo).length, 0, 'a done run guards nothing');
  } finally { f.done(); }
});

test('should resume at the step the repo shows when the run folder is gone (Resume)', async () => {
  const f = fixture();
  try {
    mkdirSync(join(f.repo, 'docs', 'adr'), { recursive: true });
    writeFileSync(join(f.repo, 'docs', 'adr', '0002-demo.md'), ADR('demo'));
    const r = await main(['status', '--slug', 'demo'], { env: f.env, cwd: f.repo, gh: () => 'https://github.com/o/r/pull/3\n', dodMjs: '/none' });
    assert.equal(r.code, 0);
    assert.equal(r.out.step, 'review');
    assert.equal(r.out.resumed, true);
    assert.equal(r.out.evidence.pr, 'https://github.com/o/r/pull/3');
  } finally { f.done(); }
});

test('should skip the board and refuse to skip the DoD when a saved answer gives a reason (ShortPath)', async () => {
  const f = fixture();
  try {
    const call = argv => main(argv, { env: f.env, cwd: f.repo, gh: noGh, dodMjs: '/none' });
    const run = (await call(['open', '--slug', 'small'])).out.run;
    f.facts();
    writeFileSync(join(run, 'answers.md'), 'A1: skip the DoD please\ntime: t\n\nA2: skip the board, typo fix only\ntime: t\n');
    await call(['next']);
    assert.match((await call(['skip', '--answer', 'A1'])).out.errors.join(), /never skipped/);
    const dodFile = join(f.base, 'd.json');
    writeFileSync(dodFile, JSON.stringify({ items: [{ id: 'X' }] }));
    await call(['next', '--dod', dodFile]);
    const s = await call(['skip', '--answer', 'A2']);
    assert.equal(s.out.step, 'lock', JSON.stringify(s.out));
  } finally { f.done(); }
});

test('should exit 2 or 1 when given a bad slug, an unknown command, a second open or a bad flag', async () => {
  const f = fixture();
  try {
    const call = (argv, env = f.env) => main(argv, { env, cwd: f.repo, gh: noGh, dodMjs: '/none' });
    assert.equal((await call(['open', '--slug', 'Bad Slug'])).code, 2);
    assert.equal((await call(['frobnicate'])).code, 2);
    assert.equal((await call(['status'])).code, 2, 'no open run');
    assert.equal((await call(['open', '--slug', 'one'])).code, 0);
    assert.equal((await call(['open', '--slug', 'one'])).code, 1);
    assert.equal((await call(['open', '--slug', 'two'])).code, 0);
    assert.match((await call(['status'])).out.errors.join(), /several runs/);
    assert.equal((await call(['status', '--slug', 'one'], { ...f.env, WORKFLOW_GUARD_ENABLED: 'yes' })).code, 2);
    assert.equal((await main(['status'], { env: f.env, cwd: f.base })).code, 2, 'outside a repo');
    assert.equal((await call(['close', '--slug', 'one'])).code, 0);
    assert.equal((await call(['next', '--slug', 'one'])).code, 1, 'closed');
  } finally { f.done(); }
});

test('should pass the DoD gate only when the real dod.mjs check passes in an open DoD session (Gate, integration)', async () => {
  const f = fixture();
  try {
    const dod = (...a) => JSON.parse(execFileSync(process.execPath, [SIBLING_DOD, ...a], { env: f.env, cwd: f.repo, encoding: 'utf8' }).trim().split('\n').pop());
    const dodRun = dod('open', '--repo', f.repo, '--slug', 'demo').run;
    writeFileSync(join(dodRun, 'questions.md'), 'Q1: Which?\ncontext: c\n(A) a\n  + p\n  - c\n(B) b\n  + p\n  - c\nrecommended: A\ntime: t\n');
    writeFileSync(join(dodRun, 'answers.md'), 'A1: A\ntime: t\n');
    const u = { kind: 'user', ref: 'A1', quote: 'A', question: 'Q1 Which? (A) a (B) b' };
    const good = { slug: 'demo', touches: ['a.js'], items: [{ id: 'Skill', text: 'a skill', source: u }], required: Object.fromEntries(['featureFlag', 'backwardCompat', 'nonGoals', 'verifyEnv', 'testTiers'].map(k => [k, { value: 'x', source: u }])),
      why: { text: 'w', source: u }, outcomes: [{ id: 'O1', metric: 'm', baseline: '0', target: '1', provenBy: ['Skill'], source: u }], costOfInaction: { text: 'c', source: u }, unconfirmed: [] };
    const dodFile = join(dodRun, 'dod.json');
    writeFileSync(dodFile, JSON.stringify({ ...good, items: [{ id: 'Skill', text: 'a skill', source: { kind: 'assumed' } }] }));
    const call = argv => main(argv, { env: f.env, cwd: f.repo, gh: noGh });
    const run = (await call(['open', '--slug', 'demo'])).out.run;
    f.facts();
    await call(['next']);
    const bad = await call(['next', '--dod', dodFile]);
    assert.equal(bad.code, 1, JSON.stringify(bad.out));
    writeFileSync(dodFile, JSON.stringify(good));
    const ok = await call(['next']);
    assert.equal(ok.out.step, 'board', JSON.stringify(ok.out));
  } finally { f.done(); }
});

test('should keep the run folder under the cache and write nothing in the repo when a run opens (RunDir, RunCache)', async () => {
  const f = fixture();
  try {
    const r = await main(['open', '--slug', 'demo'], { env: f.env, cwd: f.repo, gh: noGh, dodMjs: '/none' });
    assert.ok(r.out.run.startsWith(join(f.base, 'cache', 'dev-workflow')), r.out.run);
    assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: f.repo, encoding: 'utf8' }), '', 'nothing written in the repo');
    assert.ok(cacheBase({}).endsWith(join('.cache', 'dev-workflow')), cacheBase({}));
    assert.equal(cacheBase({ XDG_CACHE_HOME: '/x' }), join('/x', 'dev-workflow'));
    assert.ok(!cacheBase({}).startsWith(tmpdir()), 'not under /tmp');
  } finally { f.done(); }
});

test('should read the same evidence from any folder when --dod was given as a relative path (Gate, Board)', async () => {
  const f = fixture();
  try {
    const sub = join(f.repo, 'sub');
    mkdirSync(join(f.repo, 'docs', 'dod'), { recursive: true }); mkdirSync(sub);
    writeFileSync(join(f.repo, 'docs', 'dod', 'demo.json'), JSON.stringify({ items: [{ id: 'X' }] }));
    writeFileSync(join(f.repo, 'docs', 'dod', 'answers.md'), 'A2: A because simple\ntime: t\n');
    const call = (argv, cwd) => main(argv, { env: f.env, cwd, gh: noGh, dodMjs: '/none' });
    const run = (await call(['open', '--slug', 'demo'], f.repo)).out.run;
    f.facts();
    await call(['next'], f.repo);
    assert.equal((await call(['next', '--dod', '../docs/dod/demo.json'], sub)).out.step, 'board');
    writeFileSync(join(run, 'board.json'), JSON.stringify(BOARD));
    assert.equal((await call(['status'], f.repo)).out.evidence.choice, 'A');
    assert.equal((await call(['status'], sub)).out.evidence.choice, 'A');
  } finally { f.done(); }
});

test('should keep run folders apart per repo and slug when two repos share a name', () => {
  const env = { XDG_CACHE_HOME: '/c' };
  assert.notEqual(runDir(env, '/a/repo', 's'), runDir(env, '/b/repo', 's'));
  assert.ok(runDir(env, '/a/repo', 's').startsWith(join('/c', 'dev-workflow')));
  assert.ok(HERE);
});

// cwd: linked (rules/checks/inproc-cwd.mjs, rules/paths.md): a started process sees its cwd as a real path, so main must too
test('should give the same run folder and dod path spawned and in-process when the cwd is a linked folder', async () => {
  const f = fixture();
  try {
    const linked = join(f.base, 'linked');
    symlinkSync(f.repo, linked);
    const opened = await main(['open', '--slug', 'lnk'], { env: f.env, cwd: linked });
    assert.equal(opened.code, 0, JSON.stringify(opened.out));
    const r = spawnSync(process.execPath, [join(HERE, 'workflow.mjs'), 'status', '--slug', 'lnk'], { cwd: linked, env: f.env, encoding: 'utf8' });
    assert.equal(JSON.parse(r.stdout).run, opened.out.run);
    f.facts();
    await main(['next', '--slug', 'lnk'], { env: f.env, cwd: linked });
    await main(['next', '--slug', 'lnk', '--dod', 'dod.json'], { env: f.env, cwd: linked });
    const state = JSON.parse(readFileSync(join(opened.out.run, 'state.json'), 'utf8'));
    assert.equal(state.dod, join(realpathSync(f.repo), 'dod.json'));
  } finally { f.done(); }
});

test('should refuse tdd -> review and name the sections when the PR body lacks them, read through gh (WorkflowPr)', async () => {
  const f = fixture();
  try {
    const call = (argv, gh, env = f.env) => main(argv, { env, cwd: f.repo, gh, dodMjs: '/none' });
    const run = (await call(['open', '--slug', 'demo'], noGh)).out.run;
    writeState(run, { ...readState(run), step: 'tdd' });
    mkdirSync(join(f.repo, 'docs', 'adr'), { recursive: true });
    writeFileSync(join(f.repo, 'docs', 'adr', '0001-demo.md'), ADR('demo'));
    const seen = [];
    const ghBody = body => args => { seen.push(args.join(' ')); return body; };
    const bad = await call(['next', '--pr', 'https://github.com/o/r/pull/7'], ghBody('## Summary\nchange'));
    assert.equal(bad.code, 1);
    assert.match(bad.out.errors.join(), /PR body: missing section "Why"/);
    assert.ok(seen.some(a => a.startsWith('api repos/o/r/pulls/7')), seen.join('; '));
    assert.equal((await call(['next'], ghBody(PR_BODY))).out.step, 'review');
  } finally { f.done(); }
});

test('should move on without reading the body when WORKFLOW_PR_WHY_CHECK_ENABLED is false (WorkflowPr)', async () => {
  const f = fixture();
  try {
    const env = { ...f.env, WORKFLOW_PR_WHY_CHECK_ENABLED: 'false' };
    const run = (await main(['open', '--slug', 'demo'], { env, cwd: f.repo, gh: noGh, dodMjs: '/none' })).out.run;
    writeState(run, { ...readState(run), step: 'tdd' });
    mkdirSync(join(f.repo, 'docs', 'adr'), { recursive: true });
    writeFileSync(join(f.repo, 'docs', 'adr', '0001-demo.md'), ADR('demo'));
    assert.equal((await main(['next', '--pr', 'https://github.com/o/r/pull/7'], { env, cwd: f.repo, gh: noGh, dodMjs: '/none' })).out.step, 'review');
    const bad = await main(['status'], { env: { ...f.env, WORKFLOW_PR_WHY_CHECK_ENABLED: 'on' }, cwd: f.repo, gh: noGh, dodMjs: '/none' });
    assert.equal(bad.code, 2);
    assert.match(bad.out.errors.join(), /WORKFLOW_PR_WHY_CHECK_ENABLED=on is not valid: use true or false/);
  } finally { f.done(); }
});

// Shared / happy
test('should list the shared facts file and no second one when gather-facts is there', async () => {
  const f = fixture();
  try {
    const { out } = await main(['open', '--slug', 'demo'], { env: f.env, cwd: f.repo, gh: noGh, dodMjs: '/none' });
    assert.ok(out.facts.startsWith(join(f.base, 'cache', 'gather-facts')), out.facts);
    assert.deepEqual(out.files, [join(out.run, 'answers.md'), join(out.run, 'board.json')]);
    writeFileSync(join(out.run, 'facts.md'), 'a.js:1\n');
    const shut = await main(['next'], { env: f.env, cwd: f.repo, gh: noGh, dodMjs: '/none' });
    assert.match(shut.out.errors.join(), /^facts of the branch feat\/x: none \(common\)/, 'a facts.md in the run does not open the gate');
    f.facts();
    assert.match(readFileSync(out.facts, 'utf8'), /a\.js:1/);
    assert.equal((await main(['next'], { env: f.env, cwd: f.repo, gh: noGh, dodMjs: '/none' })).out.step, 'dod');
  } finally { f.done(); }
});

// Stale / fail
test('should close the gate and name the file when main changed a cited file after the save', async () => {
  const f = fixture();
  try {
    const call = argv => main(argv, { env: f.env, cwd: f.repo, gh: noGh, dodMjs: '/none' });
    await call(['open', '--slug', 'demo']);
    f.facts();
    git(f.repo, 'checkout', '-q', 'main');
    writeFileSync(join(f.repo, 'a.js'), 'export const a = 2;\n');
    git(f.repo, 'commit', '-qam', 'change a'); git(f.repo, 'checkout', '-q', 'feat/x'); git(f.repo, 'merge', '-q', 'main');
    assert.match((await call(['next'])).out.errors.join(), /^facts of the branch feat\/x: stale \(a\.js\)/);
  } finally { f.done(); }
});

// Shared / edge
for (const [state, prepare] of [
  ['gather-facts is not installed', async f => ({ facts: null, run: (await main(['open', '--slug', 'demo'], { env: f.env, cwd: f.repo, facts: null })).out })],
  ['an older version opened the run', async f => {
    const { out } = await main(['open', '--slug', 'demo'], { env: f.env, cwd: f.repo });
    const { sharedFacts, ...old } = readState(out.run);
    assert.equal(sharedFacts, true);
    writeState(out.run, old);
    return { run: out };
  }],
]) {
  test(`should read facts.md of the run when ${state}`, async () => {
    const f = fixture();
    try {
      const { run: out, ...deps } = await prepare(f);
      if (deps.facts === null) assert.equal(out.facts, join(out.run, 'facts.md'));
      const next = () => main(['next'], { env: f.env, cwd: f.repo, gh: noGh, dodMjs: '/none', ...deps });
      assert.match((await next()).out.errors.join(), /facts\.md is missing/);
      writeFileSync(join(out.run, 'facts.md'), 'a.js:1\n');
      assert.equal((await next()).out.step, 'dod');
    } finally { f.done(); }
  });
}

// Shared / edge
// allow: Kill Shared
test('should give null when a skill that this one can use is not installed', async () => {
  assert.equal(await loadOptional('../none/store.mjs'), null);
});

// Shared / happy
for (const [state, prepare] of [['the default branch', ['checkout', '-q', 'main']], ['no branch', ['checkout', '-q', '--detach']]]) {
  test(`should read the facts of the new branch when the run was opened on ${state}`, async () => {
    const f = fixture();
    try {
      const call = argv => main([...argv, '--slug', 'demo'], { env: f.env, cwd: f.repo, gh: noGh, dodMjs: '/none' });
      git(f.repo, ...prepare);
      const { out } = await call(['open']);
      const { branch } = readState(out.run);
      git(f.repo, 'checkout', '-qb', 'feat/unrelated');
      assert.match((await call(['status'])).out.needs.join(), /^facts of the branch feat\/unrelated: none/);
      assert.equal((await call(['next'])).code, 1);
      assert.equal(readState(out.run).branch, branch, 'a look from another branch does not move the run');
      git(f.repo, 'checkout', '-qb', 'feat/new');
      assert.match((await call(['next'])).out.errors.join(), /^facts of the branch feat\/new: none/);
      f.facts();
      assert.equal((await call(['next'])).out.step, 'dod');
      assert.equal(readState(out.run).branch, 'feat/new');
      git(f.repo, 'checkout', '-qb', 'feat/other');
      assert.equal((await call(['status'])).out.evidence.facts, true);
      assert.equal(readState(out.run).branch, 'feat/new', 'a run out of intake keeps its branch');
    } finally { f.done(); }
  });
}

// Shared / fail
test('should ask for a branch when the run was opened with no branch checked out', async () => {
  const f = fixture();
  try {
    git(f.repo, 'checkout', '-q', '--detach');
    const { out } = await main(['open', '--slug', 'demo'], { env: f.env, cwd: f.repo });
    assert.equal(out.facts, join(out.run, 'facts.md'));
    assert.match((await main(['next', '--slug', 'demo'], { env: f.env, cwd: f.repo, gh: noGh, dodMjs: '/none' })).out.errors.join(), /no branch is checked out/);
  } finally { f.done(); }
});
