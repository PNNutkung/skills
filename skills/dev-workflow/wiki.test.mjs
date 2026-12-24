// The wiki gate out of retro (ADR 0038 A6): wikiEvidence with the real wiki skill on temp git repos, and next, which prints its errors and notes.
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { SIBLING_WIKI, wikiEvidence, writeState, runDir } from './io.mjs';
import { gate } from './steps.mjs';
import { main } from './workflow.mjs';

const BODY = '## Goal\n\n- g\n\n## Done\n\n- d\n\n## Tried, and it failed\n\n- none\n\n## Left, and the next step\n\n1. n\n\n## Skills to use\n\n- wiki\n';
const PAGE = '---\ntitle: A\nsummary: how a works.\ncovers: ["a.js"]\n---\n\n## How it works now\n\n- [a](../../a.js) is one.\n\n## Tried, and it failed\n\nNone.\n\n## Traps\n\nNone.\n\n## Open work\n\nNone.\n';
const bases = [];
after(() => { for (const b of bases) rmSync(b, { recursive: true, force: true }); });

function repo() {
  const base = mkdtempSync(join(tmpdir(), 'dw-wiki-')), root = join(base, 'repo');
  bases.push(base);
  mkdirSync(root);
  const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const write = (f, text) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); };
  const env = { PATH: process.env.PATH, HOME: base, XDG_CACHE_HOME: join(base, 'cache') };
  const wiki = (...a) => JSON.parse(execFileSync(process.execPath, [SIBLING_WIKI, ...a], { cwd: root, env, encoding: 'utf8' }));
  git('init', '-q', '-b', 'main');
  for (const [k, v] of [['user.name', 't'], ['user.email', 't@example.com'], ['commit.gpgsign', 'false']]) git('config', k, v);
  write('a.js', '1\n'); write('b.js', '1\n');
  write('../note.md', BODY); write('../page.md', PAGE);
  return { base, root, env, git, write, wiki, check: opts => wikiEvidence(root, { env, ...opts }) };
}
/** main has the wiki with one page; feat/x is checked out with no change */
function withWiki() {
  const r = repo();
  r.wiki('init'); r.wiki('page', '--name', 'a', '--body', '../page.md');
  r.git('add', '-A'); r.git('commit', '-qm', 'one'); r.git('checkout', '-qb', 'feat/x');
  return r;
}

describe('the wiki gate', () => {
  // Ask / happy
  it('should ask for one question to the user when the repo has no wiki, and open after init or decline', () => {
    const r = repo();
    r.git('add', '-A'); r.git('commit', '-qm', 'one');
    const { errors, notes } = r.check();
    assert.deepEqual(notes, []);
    assert.equal(errors.length, 1);
    assert.equal(errors[0], `wiki: this repo has no wiki: ask the user once if agents may keep one in docs/wiki/ (yes: node ${SIBLING_WIKI} init, then write the note; no: node ${SIBLING_WIKI} decline)`);
    r.wiki('decline');
    assert.deepEqual(r.check(), { errors: [], notes: [] });
  });

  // Gate / happy
  it('should name the next command when the note is missing, open or old, and open when it is closed', () => {
    const r = withWiki(), only = () => { const { errors } = r.check(); assert.equal(errors.length, 1, errors.join('\n')); return errors[0]; };
    assert.equal(only(), `wiki: this branch has no work note: put the lessons in the topic pages, then run node ${SIBLING_WIKI} note --body <file> --close --lessons <page.md,...> (or --nothing "<reason>")`);
    r.wiki('note', '--body', '../note.md');
    assert.equal(only(), `wiki: the work note of this branch is open: put the lessons in the topic pages, then run node ${SIBLING_WIKI} note --close --lessons <page.md,...> (or --nothing "<reason>")`);
    r.wiki('note', '--close', '--nothing', 'only a test');
    assert.match(only(), /^wiki: not in a commit yet: docs\/wiki\/log\/\S+-feat--x\.md: commit docs\/wiki\/, so the merge has it$/);
    r.git('add', '-A'); r.git('commit', '-qm', 'note');
    assert.deepEqual(r.check(), { errors: [], notes: [] });
    r.write('b.js', '2\n'); r.git('commit', '-qam', 'two');
    assert.match(only(), /^wiki: the code is newer than the work note: /);
  });

  // Gate / fail
  it('should list each finding with its place when the check fails, and an old page of this branch keeps the gate shut', () => {
    const r = withWiki();
    r.write('a.js', '2\n');
    r.wiki('note', '--body', '../note.md', '--close', '--lessons', 'a.md');
    r.git('add', '-A'); r.git('commit', '-qm', 'note');
    const { errors } = r.check();
    assert.equal(errors.length, 1);
    assert.match(errors[0], /^wiki: docs\/wiki\/a\.md:1: this branch changed a\.js: /);
    r.wiki('confirm', 'a');
    r.git('add', '-A'); r.git('commit', '-qm', 'done');
    assert.deepEqual(r.check().errors, []);
  });

  // Gate / edge
  it('should give a warning as a note when a page is old for a reason outside this branch', () => {
    const r = withWiki();
    r.git('checkout', '-q', 'main'); r.write('a.js', '3\n'); r.git('commit', '-qam', 'three');
    r.git('checkout', '-qb', 'feat/y');
    r.wiki('note', '--body', '../note.md', '--close', '--nothing', 'no lesson');
    r.git('add', '-A'); r.git('commit', '-qm', 'note');
    const { errors, notes } = r.check();
    assert.deepEqual(errors, []);
    assert.equal(notes.length, 1);
    assert.match(notes[0], /^wiki: docs\/wiki\/a\.md:1: a file that it covers changed: /);
  });

  // Flags / fail
  it('should give the error of the tool when a wiki flag is not valid', () => {
    const r = withWiki();
    assert.deepEqual(r.check({ env: { ...r.env, WIKI_PUSH_GUARD_ENABLED: 'x' } }), { errors: ['wiki: WIKI_PUSH_GUARD_ENABLED=x is not valid: use true or false'], notes: [] });
  });

  // Gate / edge
  it('should go on with a note when the wiki skill is not installed, and stop with the message when it crashes', () => {
    const r = repo();
    assert.deepEqual(r.check({ wikiMjs: join(r.base, 'none.mjs') }), { errors: [], notes: ['wiki: not checked: the wiki skill is not installed (npx skills add PNNutkung/skills --skill wiki)'] });
    r.write('../crash.mjs', "process.stderr.write('boom\\n'); process.exit(3);\n");
    assert.deepEqual(r.check({ wikiMjs: join(r.base, 'crash.mjs') }), { errors: ['wiki: boom'], notes: [] });
    r.write('../half.mjs', "console.log(process.argv[2] === 'status' ? '{\"ok\":true,\"wiki\":true,\"note\":{\"state\":\"closed\",\"fresh\":true},\"uncommitted\":[]}' : '{\"ok\":false,\"errors\":[\"no index\"]}');\n");
    assert.deepEqual(r.check({ wikiMjs: join(r.base, 'half.mjs') }), { errors: ['wiki: no index'], notes: [] });
    r.write('../silent.mjs', 'process.exit(3);\n');
    assert.match(r.check({ wikiMjs: join(r.base, 'silent.mjs') }).errors[0], /^wiki: Command failed/);
  });

  // Gate / fail
  it('should add the wiki errors to the retro errors when the step is retro', () => {
    assert.deepEqual(gate('retro', { retro: true, wiki: { errors: ['w'] } }), ['w']);
    assert.deepEqual(gate('retro', { retro: true }), []);
    const both = gate('retro', { retro: false, wiki: { errors: ['w'] } });
    assert.match(both[0], /retro/);
    assert.deepEqual(both.slice(1), ['w']);
  });
});

describe('next out of retro', () => {
  const atRetro = (r, step = 'retro') => {
    const branch = r.git('symbolic-ref', '--short', 'HEAD').trim(), run = runDir(r.env, r.root, 'demo');
    writeState(run, { slug: 'demo', step, branch });
    r.write('docs/retro/log.md', `| date | work | sessions |\n|---|---|---|\n| d | ${branch} | 1 |\n`);
    return (args, opts = {}) => main(args, { env: { ...r.env, ...opts.env }, cwd: r.root, gh: () => { throw new Error('no gh'); }, dodMjs: '/none', ...opts.deps });
  };

  // Gate / happy
  it('should refuse until the note is closed and then reach done when the check is clean', async () => {
    const r = withWiki(), call = atRetro(r);
    const shut = await call(['next']);
    assert.equal(shut.code, 1);
    assert.match(shut.out.errors.join('\n'), /this branch has no work note/);
    assert.match((await call(['status'])).out.needs.join('\n'), /this branch has no work note/);
    r.wiki('note', '--body', '../note.md', '--close', '--nothing', 'only a test');
    r.git('add', '-A'); r.git('commit', '-qm', 'note');
    assert.equal((await call(['next'])).out.step, 'done');
  });

  // Flags / edge
  // allow: Copy Flags
  it('should not read the wiki when the flag is false, and stop when it is not valid', async () => {
    const r = withWiki(), call = atRetro(r);
    const bad = await call(['next'], { env: { WORKFLOW_WIKI_CHECK_ENABLED: 'yes' } });
    assert.equal(bad.code, 2);
    assert.match(bad.out.errors[0], /WORKFLOW_WIKI_CHECK_ENABLED=yes is not valid: use true or false/);
    assert.equal((await call(['next'], { env: { WORKFLOW_WIKI_CHECK_ENABLED: 'false' } })).out.step, 'done');
  });

  // Gate / edge
  it('should print the note when the wiki skill is not installed, and only when the run leaves retro', async () => {
    const r = withWiki(), deps = { wikiMjs: '/none/wiki.mjs' };
    const early = await atRetro(r, 'intake')(['next'], { deps });
    assert.ok(!JSON.stringify(early.out).includes('wiki:'));
    const done = await atRetro(r)(['next'], { deps });
    assert.equal(done.out.step, 'done');
    assert.deepEqual(done.out.notes, ['wiki: not checked: the wiki skill is not installed (npx skills add PNNutkung/skills --skill wiki)']);
  });
});

describe('the docs of the wiki', () => {
  const root = join(dirname(SIBLING_WIKI), '..', '..'), at = f => readFileSync(join(root, f), 'utf8');

  // Find / happy
  // allow: Blank Find
  it('should send the agent to the index at intake and to the note at retro when it follows dev-workflow', () => {
    const [, intake] = at('skills/dev-workflow/SKILL.md').split('## 0. Intake'), retro = intake.split('## 7. Retro')[1];
    assert.match(intake.split('## 1.')[0], /docs\/wiki\/index\.md.*wiki\.mjs find/);
    assert.match(retro, /wiki\.mjs note --close --lessons/);
    assert.match(retro, /wiki\.mjs decline/);
  });
});
