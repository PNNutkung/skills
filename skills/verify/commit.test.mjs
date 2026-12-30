// The `commit:` line of a verify section (ADR 0044): which commit the run proved, and whether files were not committed then.
// renderSection, then the CLI in-process on a fixture repo: clean, dirty and with no commit.
// flags: defaults (the facts check is off: the fixture has no facts)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OLD_RULES, IMAGE, SHOT, SLUG, goodPlan, imagePlan, makeRepo, writeFiles } from './fixture.mjs';
import { markedSections } from './marker.mjs';
import { appendRead, sha256File } from './readlog.mjs';
import { renderSection } from './section.mjs';
import { main } from './verify.mjs';

const SHA = '0123456789abcdef0123456789abcdef01234567';
const DIRTY = ' with uncommitted changes';
const SESSION = 'commit-1';
const base = { id: 'AC1', env: 'cloud (local shell)', run: 'node x.mjs', result: 'pass', output: 'ok' };

/** The field lines of a section, above its output block. */
const head = text => { const lines = text.split('\n'); return lines.slice(2, lines.indexOf('```')); };

describe('commit line of a section', () => {
  // MergeStrict / happy
  it('should write the commit right after the result and inside the hashed body when it is given', () => {
    const s = renderSection({ ...base, expect: 'exit 0', image: 'a.png', commit: SHA });
    assert.deepEqual(head(s), ['env: cloud (local shell)', 'run: node x.mjs', 'result: pass', `commit: ${SHA}`, 'expect: exit 0', 'image: a.png']);
    assert.equal(markedSections(s).get('AC1').intact, true);
    assert.equal(markedSections(s.replace(SHA, SHA.replace('0', '1'))).get('AC1').intact, false, 'a hand edit of the commit shows');
  });

  // MergeStrict / fail
  it('should keep the words about uncommitted changes when a failed item has them', () => {
    const s = renderSection({ ...base, result: 'fail', why: 'exit 1, expected 0', commit: `${SHA}${DIRTY}` });
    assert.deepEqual(head(s).slice(2), ['result: fail', `commit: ${SHA}${DIRTY}`, 'why: exit 1, expected 0']);
  });

  // MergeStrict / edge
  it('should write the section as before when no commit is given', () => {
    assert.deepEqual(head(renderSection(base)), ['env: cloud (local shell)', 'run: node x.mjs', 'result: pass']);
    assert.equal(renderSection({ ...base, commit: undefined }), renderSection(base));
  });
});

// AC1 as a shell command: no node start, so the file stays fast; Flag1 stays in the plan because the ADR has it
const quickPlan = () => ({ items: [{ id: 'AC1', env: 'cloud', run: 'echo x is on', expect: 'x is on' }, goodPlan().items[1]] });
/** A fixture repo; files: written and committed first; dirty(repo, git): what happens after the commit and before open. */
async function opened(t, { files = {}, booked, dirty = () => {}, plan = quickPlan(), answers = '', cacheIn } = {}) {
  const fx = makeRepo({ files, ...(booked ? { booked } : {}) }), repo = realpathSync(fx.repo);
  t.after(() => rmSync(fx.base, { recursive: true, force: true }));
  const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', ...a], { cwd: repo, encoding: 'utf8' }).trim();
  git('config', 'gc.auto', '0');
  git('config', 'maintenance.auto', 'false');
  dirty(repo, git);
  const env = { PATH: process.env.PATH, HOME: fx.base, REVIEW_PAGE_LANGUAGE: 'en', VERIFY_FACTS_CHECK_ENABLED: 'false', ...OLD_RULES, VERIFY_CACHE_DIR: cacheIn ? join(repo, cacheIn) : fx.cache, CLAUDE_CODE_SESSION_ID: SESSION };
  const cli = (args, deps = {}) => main(args, { env, cwd: repo, ...deps });
  const open = async () => {
    const r = await cli(['open', '--slug', SLUG]);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    writeFileSync(join(r.out.run, 'plan.json'), JSON.stringify(plan));
    writeFileSync(join(r.out.run, 'answers.md'), answers);
    return r.out.run;
  };
  const section = id => {
    const m = markedSections(readFileSync(join(repo, 'docs', 'verify', `${SLUG}.md`), 'utf8')).get(id);
    assert.equal(m.intact, true);
    return m.body;
  };
  /** The value of the commit line, which must stand right after the result; null when there is none. */
  const commitOf = id => {
    const lines = section(id).split('\n'), above = lines.slice(0, lines.indexOf('```')), at = above.findIndex(l => l.startsWith('commit: '));
    if (at < 0) return null;
    assert.match(above[at - 1], /^result: /);
    assert.equal(above.filter(l => l.startsWith('commit: ')).length, 1);
    return above[at].slice('commit: '.length);
  };
  return { repo, git, cli, open, commitOf, section, run: await open(), headSha: () => git('rev-parse', 'HEAD') };
}
const ran = async (s, code = 0, args = []) => {
  const r = await s.cli(['run', ...args]);
  assert.equal(r.code, code, JSON.stringify(r.out));
  return r.out;
};
const ONE = ['--only', 'AC1'];

describe('commit line of verify run', () => {
  // MergeStrict / happy
  it('should name HEAD in each section when the work tree is clean', async t => {
    const s = await opened(t);
    await ran(s);
    assert.deepEqual([s.commitOf('AC1'), s.commitOf('Flag1')], [s.headSha(), s.headSha()]);
  });

  // MergeStrict / fail
  it('should say uncommitted changes when a source file is changed, staged, deleted or new', async t => {
    for (const [name, dirty] of [
      ['changed', repo => writeFiles(repo, { 'lib.mjs': 'export const a = 2;\n' })],
      ['staged', (repo, git) => { writeFiles(repo, { 'lib.mjs': 'export const a = 3;\n' }); git('add', 'lib.mjs'); }],
      ['deleted', repo => rmSync(join(repo, 'lib.mjs'))],
      ['untracked', repo => writeFiles(repo, { 'src/new.mjs': 'export const b = 1;\n' })],
    ]) {
      const s = await opened(t, { files: { 'lib.mjs': 'export const a = 1;\n' }, dirty });
      await ran(s, 0, ONE);
      assert.equal(s.commitOf('AC1'), `${s.headSha()}${DIRTY}`, name);
    }
  });

  // MergeStrict / edge
  it('should name HEAD alone when only files under docs/verify are changed or new', async t => {
    const s = await opened(t, {
      files: { 'docs/verify/old.md': 'old\n' },
      dirty: repo => writeFiles(repo, { 'docs/verify/old.md': 'edited\n', 'docs/verify/more.md': 'new\n' }),
    });
    await ran(s, 0, ONE);
    await ran(s, 0, ONE);
    assert.equal(s.commitOf('AC1'), s.headSha());
  });

  // MergeStrict / edge
  it('should name HEAD alone when the run folder is in the repo', async t => {
    const s = await opened(t, { files: { '.gitignore': 'cache/sessions/\n' }, cacheIn: 'cache' });
    assert.ok(s.run.startsWith(`${s.repo}/`) && s.git('ls-files', '-o', '--exclude-standard').includes('plan.json'), 'git sees the run folder');
    await ran(s, 0, ONE);
    assert.equal(s.commitOf('AC1'), s.headSha());
  });

  // MergeStrict / fail
  it('should give a failed item its commit line too when its command fails', async t => {
    const items = [{ id: 'AC1', env: 'cloud', run: 'echo boom; exit 4', expect: 'never' }, goodPlan().items[1]];
    const s = await opened(t, { plan: { items } });
    await ran(s, 1, ONE);
    assert.match(s.section('AC1'), /^result: fail$/m);
    assert.equal(s.commitOf('AC1'), s.headSha());
  });

  // MergeStrict / edge
  it('should give accepted and ci items a commit line too when run writes them', async t => {
    const ci = await opened(t, { booked: '[cloud] here; [ci] actions', plan: { items: [{ id: 'AC1', env: 'ci', ci: 'test' }, goodPlan().items[1]] } });
    const gh = () => JSON.stringify({ check_runs: [{ name: 'test', status: 'completed', conclusion: 'success', html_url: 'https://gh/run/1' }] });
    const r = await ci.cli(['run', '--only', 'AC1'], { gh });
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(ci.commitOf('AC1'), ci.headSha());
    const accept = await opened(t, { answers: 'A3: I checked it myself\ntime: t\n', plan: { items: [{ id: 'AC1', env: 'cloud', accepted: 'A3', missed: false }, goodPlan().items[1]] } });
    await ran(accept, 0, ONE);
    assert.equal(accept.commitOf('AC1'), accept.headSha());
  });

  // MergeStrict / edge
  it('should write no commit line when HEAD has no commit yet', async t => {
    const s = await opened(t, { dirty: (repo, git) => { git('checkout', '-q', '--orphan', 'empty'); } });
    assert.throws(() => execFileSync('git', ['rev-parse', '--verify', '-q', 'HEAD'], { cwd: s.repo, stdio: 'ignore' }), 'no commit on this branch');
    await ran(s, 0, ONE);
    assert.match(s.section('AC1'), /^result: pass$/m);
    assert.equal(s.commitOf('AC1'), null);
  });

  // MergeStrict / edge
  it('should keep the older commit of an item when only another item runs on a newer commit', async t => {
    const s = await opened(t), first = s.headSha();
    await ran(s);
    await s.cli(['close']);
    s.git('add', '.');
    s.git('commit', '-qm', 'verify');
    await s.open();
    await ran(s, 0, ['--only', 'Flag1']);
    assert.notEqual(s.headSha(), first);
    assert.deepEqual([s.commitOf('AC1'), s.commitOf('Flag1')], [first, s.headSha()]);
  });
});

describe('commit line of seen and record', () => {
  // MergeStrict / happy
  it('should not count the image of the plan and keep the line when seen passes the item', async t => {
    const s = await opened(t, { files: { 'shot.mjs': SHOT }, plan: imagePlan() });
    await ran(s, 1, ONE);
    assert.ok(existsSync(join(s.repo, IMAGE)));
    await ran(s, 1, ONE);
    assert.match(s.section('AC1'), /^result: waiting$/m);
    assert.equal(s.commitOf('AC1'), s.headSha(), 'the image of the first run is an untracked file now');
    appendRead(s.run, { session: SESSION, path: IMAGE, sha256: sha256File(join(s.repo, IMAGE)), time: '2026-01-05T10:00:00Z' });
    const seen = await s.cli(['seen', '--id', 'AC1', '--text', 'a solid blue tile, 64 by 32 pixels, with no text']);
    assert.equal(seen.code, 0, JSON.stringify(seen.out));
    assert.match(s.section('AC1'), /^result: pass$/m);
    assert.equal(s.commitOf('AC1'), s.headSha());
  });

  // MergeStrict / fail
  it('should write no commit line when record saves the output of another machine', async t => {
    const remote = { id: 'AC1', env: 'laptop', run: 'node --test tool.test.mjs', remote: true, approved: 'A1' };
    const s = await opened(t, { booked: '[cloud] here; [laptop] my machine', answers: 'A1: yes, run it on my machine\ntime: t\n', plan: { items: [remote, goodPlan().items[1]] } });
    await ran(s);
    const rec = await s.cli(['record', '--id', 'AC1', '--from', 'my laptop', '--exit', '0'], { stdin: '✔ should print x when the tool runs (AC1)\nℹ pass 1\nℹ fail 0\n' });
    assert.equal(rec.code, 0, JSON.stringify(rec.out));
    assert.deepEqual([s.commitOf('AC1'), s.commitOf('Flag1')], [null, s.headSha()]);
  });

  // allow: Kill MergeStrict
  // MergeStrict / edge
  it('should run nothing and write no section when only an item of another machine is picked', async t => {
    const remote = { id: 'AC1', env: 'laptop', run: 'node --test tool.test.mjs', remote: true, approved: 'A1' };
    const s = await opened(t, { booked: '[cloud] here; [laptop] my machine', answers: 'A1: yes, run it on my machine\ntime: t\n', plan: { items: [remote, goodPlan().items[1]] } });
    const r = await s.cli(['run', '--only', 'AC1']);
    assert.deepEqual([r.out.ran, r.out.waiting], [[], ['AC1']]);
    assert.ok(!existsSync(join(s.repo, 'docs', 'verify', `${SLUG}.md`)));
  });
});
