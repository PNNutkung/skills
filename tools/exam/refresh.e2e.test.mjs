// Tests of `exam.mjs refresh` (ADR 0048) with the temp repos of the testkit. The command calls no model.
// Run: node --test tools/exam/refresh.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { main } from './exam.mjs';
import { ENV, SECRET, commitAll, fixture, git, json, put, putCase, tempDir } from './fixtures/testkit.mjs';

const TODAY = () => new Date().toISOString().slice(0, 10);
const page = over => `---\n${Object.entries({ type: 'experiment', skill: 'alpha', case: 'one', verdict: 'pass', ...over }).map(([k, v]) => `${k}: ${v}`).join('\n')}\n---\nText.\n`;

/** A fixture with a new case "marmot" outside both repos. */
function world() {
  const fx = fixture(), box = tempDir(), days = join(fx.repo, 'tools', 'exam', 'refresh.json');
  putCase(box, 'new', 'marmot', 'alpha-two', 'FERRET question. ');
  const source = join(box, 'new', 'marmot'), names = (base, skill) => readdirSync(join(base, skill)).sort();
  return {
    ...fx, days, source,
    practice: (skill = 'alpha') => names(join(fx.repo, 'evals'), skill), secret: (skill = 'alpha') => names(join(fx.hidden, 'cases'), skill),
    refresh: (over = {}) => main(['refresh', ...Object.entries({ hidden: fx.hidden, skill: 'alpha', new: source, ...over }).flatMap(([k, v]) => [`--${k}`, v])], { cwd: fx.repo, env: fx.env }),
    /** Adds a case with a commit of that day. */
    add(side, name, day, { skill = 'alpha', extra = '' } = {}) {
      const [root, folder] = side === 'practice' ? [fx.repo, 'evals'] : [fx.hidden, 'cases'];
      putCase(join(root, folder), skill, name, `t-${name}`, extra);
      git(root, 'add', '-A');
      execFileSync('git', ['commit', '-qm', name], { cwd: root, env: { ...ENV, GIT_COMMITTER_DATE: day.includes('T') ? day : `${day}T12:00:00Z` } });
    },
    status: () => [git(fx.repo, 'status', '--porcelain'), git(fx.hidden, 'status', '--porcelain')],
  };
}
/** The reason of a refusal that changed nothing. */
async function refusal(fx, over) {
  const before = fx.status(), { code, out } = await fx.refresh(over);
  assert.deepEqual([code, out.ok, fx.status()], [1, false, before]);
  assert.doesNotMatch(out.reason, SECRET);
  assert.doesNotMatch(out.reason, /marmot|FERRET/);
  return out.reason;
}

describe('exam.mjs refresh', () => {
  // RefreshMove / happy
  it('should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case', async () => {
    const fx = world(), text = readFileSync(join(fx.hidden, 'cases', 'alpha', 'velvet-alpha', 'prompt.md'), 'utf8');
    put(fx.days, { version: 1, skills: { beta: '2026-01-01', alpha: '2026-01-02' } });
    const { code, out } = await fx.refresh();
    assert.deepEqual([code, out], [0, { ok: true, skill: 'alpha', moved: 'velvet-alpha', removed: [], practice: 3, hidden: 1 }]);
    assert.deepEqual([fx.practice(), fx.secret()], [['one', 'two', 'velvet-alpha'], ['marmot']]);
    assert.equal(readFileSync(join(fx.repo, 'evals', 'alpha', 'velvet-alpha', 'prompt.md'), 'utf8'), text);
    assert.deepEqual(readdirSync(join(fx.hidden, 'cases', 'alpha', 'marmot')).sort(), ['graders', 'prompt.md']);
    assert.deepEqual(Object.entries(json(fx.days).skills), [['alpha', TODAY()], ['beta', '2026-01-01']]);
    assert.ok(existsSync(fx.source));
  });

  // RefreshMove / fail
  it('should refuse when the oldest hidden case has the name of a practice case or git does not know its age', async () => {
    const fx = world();
    fx.add('practice', 'velvet-alpha', '2026-01-01');
    assert.match(await refusal(fx), /the oldest hidden case of alpha has the name of a practice case/);
    const flat = world(), clone = join(tempDir(), 'clone');
    flat.add('hidden', 'velvet-b', '2026-01-01');
    git(flat.hidden, 'clone', '-q', '--depth', '1', `file://${flat.hidden}`, clone);
    assert.match(await refusal(flat, { hidden: clone }), /the hidden folder of alpha is in a shallow clone.*--unshallow/);
  });

  // RefreshMove / edge
  it('should move the case of the oldest commit when there are more, and move none when there is none', async () => {
    const fx = world();
    fx.add('hidden', 'velvet-z', '2020-01-02T00:00:01Z');
    fx.add('hidden', 'velvet-y', '2020-01-02T23:59:59Z'); // the same day in UTC, so the name decides
    fx.add('hidden', 'velvet-a', '2020-01-03');
    put(join(fx.hidden, 'cases', 'alpha', 'velvet-y', 'prompt.md'), 'a newer text\n');
    commitAll(fx.hidden, 'an edit does not make a case younger');
    assert.deepEqual(await fx.refresh().then(r => [r.out.moved, r.out.hidden]), ['velvet-y', 4]);
    const empty = world();
    git(empty.hidden, 'rm', '-rq', 'cases/alpha');
    commitAll(empty.hidden, 'none');
    assert.deepEqual(await empty.refresh().then(r => r.out), { ok: true, skill: 'alpha', moved: null, removed: [], practice: 2, hidden: 1 });
    assert.deepEqual(empty.secret(), ['marmot']);
  });

  // PracticeMax / happy
  // Broken / happy
  it('should remove the oldest practice case when the skill gets a 6th one, and touch no other skill', async () => {
    const fx = world(), beta = [fx.practice('beta'), fx.secret('beta')];
    fx.add('practice', 'old', '2020-01-01');
    fx.add('practice', 'older', '2019-01-01');
    fx.add('practice', 'new', '2021-01-01');
    assert.deepEqual(await fx.refresh().then(r => [r.out.removed, r.out.practice]), [['older'], 5]);
    assert.deepEqual(fx.practice(), ['new', 'old', 'one', 'two', 'velvet-alpha']);
    assert.deepEqual([fx.practice('beta'), fx.secret('beta')], beta);
  });

  // PracticeMax / fail
  it('should keep only the solved case when a passed page of this skill names it', async () => {
    const fx = world();
    for (const [name, day] of [['a', '2019-01-01'], ['b', '2019-01-02'], ['c', '2019-01-03']]) fx.add('practice', name, day);
    put(join(fx.repo, 'docs/wiki/experiments/a-1.md'), page({ case: 'a' }));
    put(join(fx.repo, 'docs/wiki/experiments/b-1.md'), page({ case: 'b', verdict: 'refused' }));
    put(join(fx.repo, 'docs/wiki/experiments/b-2.md'), page({ case: 'b', skill: 'beta' }));
    assert.deepEqual((await fx.refresh()).out.removed, ['b']);
  });

  // PracticeMax / edge
  it('should have more than 5 cases when each older one was solved', async () => {
    const fx = world(), names = ['a', 'b', 'c', 'one', 'two'];
    for (const name of names.slice(0, 3)) fx.add('practice', name, '2019-01-01');
    for (const name of names) put(join(fx.repo, `docs/wiki/experiments/${name}-1.md`), page({ case: name }));
    assert.deepEqual(await fx.refresh().then(r => [r.out.removed, r.out.practice]), [[], 6]);
  });

  // Broken / fail
  it('should change nothing when the skill, the name, the prompt or the format of the new case is wrong', async () => {
    const fx = world(), box = tempDir(), put2 = (name, token, extra) => { putCase(box, 'new', name, token, extra); return join(box, 'new', name); };
    assert.match(await refusal(fx, { skill: 'gamma' }), /no such skill/);
    assert.match(await refusal(fx, { new: join(box, 'none') }), /not a case/);
    assert.match(await refusal(fx, { new: put2('one', 'x') }), /already has a case with the name/);
    assert.match(await refusal(fx, { new: put2('velvet-alpha', 'x') }), /already has a case with the name/);
    writeFileSync(join(put2('same', 'x'), 'prompt.md'), readFileSync(join(fx.hidden, 'cases/beta/velvet-beta/prompt.md')));
    assert.match(await refusal(fx, { new: join(box, 'new', 'same') }), /another case already has the prompt/);
    rmSync(join(put2('bare', 'x'), 'graders'), { recursive: true });
    assert.match(await refusal(fx, { new: join(box, 'new', 'bare') }), /hidden case of alpha: no grader/);
    symlinkSync('/etc/hostname', join(put2('link', 'x'), 'graders', 'l.md'));
    assert.match(await refusal(fx, { new: join(box, 'new', 'link') }), /has a symlink/);
    assert.match(await refusal(fx, { hidden: box }), /no cases\/ folder/);
    symlinkSync(fx.source, join(box, 'new', 'whole'));
    assert.match(await refusal(fx, { new: join(box, 'new', 'whole') }), /needs a real folder/);
  });

  // Broken / edge
  it('should change nothing when a folder has other changes, a text is private or the file of the days is broken', async () => {
    const fx = world(), loose = join(fx.repo, 'evals', 'alpha', 'loose.txt'), secret = join(fx.hidden, 'cases', 'alpha', 'velvet-new.txt');
    put(loose, 'x');
    assert.match(await refusal(fx), /evals\/alpha\/ has other changes/);
    rmSync(loose);
    put(secret, 'x');
    assert.match(await refusal(fx), /the hidden folder of alpha has other changes/);
    rmSync(secret);
    fx.add('hidden', 'velvet-mail', '2019-01-01', { extra: 'ask someone@company.com ' });
    assert.match(await refusal(fx), /the oldest hidden case of alpha holds private text/);
    put(fx.days, '{');
    assert.match(await refusal(fx), /refresh\.json is broken/);
  });

  // Broken / fail
  it('should refuse when a folder is no git repo or git never saw the prompt of a case', async () => {
    const fx = world(), loose = tempDir();
    putCase(join(loose, 'cases'), 'alpha', 'velvet-loose', 'x');
    assert.match(await refusal(fx, { hidden: loose }), /the hidden folder of alpha is not in a git repo/);
    put(join(fx.repo, 'evals', 'alpha', 'half', 'graders', 'g.md'), 'ok');
    commitAll(fx.repo, 'a case with no prompt');
    assert.match(await refusal(fx), /git does not know when a case of alpha was added/);
  });

  // Broken / edge
  it('should refuse when git ignores a case at its new place or a file is there already', async () => {
    const fx = world(), other = world(), third = world();
    put(join(fx.repo, '.gitignore'), 'velvet-*\n');
    assert.match(await refusal(fx), /cannot go to evals\/alpha\/: a file has its name, or git ignores it there/);
    put(join(other.repo, 'evals', 'alpha', 'velvet-alpha'), 'a file');
    commitAll(other.repo, 'file');
    assert.match(await refusal(other), /cannot go to evals\/alpha\//);
    put(join(third.hidden, '.gitignore'), 'marmot\n*.tmp\n');
    assert.match(await refusal(third), /git ignores the new case in the hidden folder/);
    put(join(third.hidden, 'cases', 'alpha', 'velvet-alpha', 'x.tmp'), 'ignored by git, so it would be lost');
    assert.match(await refusal(third), /the hidden folder of alpha has other changes/);
    rmSync(join(third.hidden, '.gitignore'));
    rmSync(join(third.hidden, 'cases', 'alpha', 'velvet-alpha', 'x.tmp'));
    put(join(third.hidden, 'cases', 'alpha', 'marmot'), 'a file');
    commitAll(third.hidden, 'file');
    assert.match(await refusal(third), /a file in the hidden folder has the name of the new case/);
  });

  // Broken / edge
  it('should take the copies back when a copy fails', async () => {
    const fx = world(), folder = join(fx.repo, 'evals', 'alpha');
    rmSync(folder, { recursive: true });
    put(folder, 'a file in place of the folder');
    commitAll(fx.repo, 'file');
    const { code, out } = await fx.refresh();
    assert.deepEqual([code, out.ok], [3, false]);
    assert.match(out.reason, /^unexpected error \w+$/);
    assert.deepEqual([fx.secret(), fx.status()], [['velvet-alpha'], ['', '']]);
  });

  // Secret / happy
  // CiFree / edge
  it('should name no case that is still hidden when it prints the result and changes this repo', async () => {
    const fx = world(), { stdout, stderr } = await fx.exam('refresh', '--hidden', fx.hidden, '--skill', 'alpha', '--new', fx.source);
    assert.match(stdout, /"moved":"velvet-alpha"/);
    git(fx.repo, 'add', '-A');
    const seen = stdout + stderr + git(fx.repo, 'diff', '--cached');
    assert.doesNotMatch(seen, /marmot|FERRET|velvet-beta/);
    assert.deepEqual(fx.calls(), []);
  });

  // Secret / fail
  it('should say only the kind of the error when a file of a hidden case cannot be read', async () => {
    const fx = world(), folder = join(fx.hidden, 'cases', 'beta', 'velvet-beta', 'prompt.md');
    rmSync(folder);
    put(join(folder, 'x'), 'a folder in place of the prompt');
    const { code, out } = await fx.refresh();
    assert.deepEqual([code, out], [3, { ok: false, reason: 'unexpected error EISDIR' }]);
    assert.deepEqual([fx.practice(), fx.secret()], [['one', 'two'], ['velvet-alpha']]);
  });

  // Secret / edge
  it('should do 2 skills one after the other when only the days file has changes', async () => {
    const fx = world(), box = tempDir();
    assert.equal((await fx.refresh()).code, 0);
    putCase(box, 'new', 'otter', 'beta-two', 'OTTER question. ');
    assert.equal((await fx.refresh({ skill: 'beta', new: join(box, 'new', 'otter') })).code, 0);
    assert.deepEqual(json(fx.days), { version: 1, skills: { alpha: TODAY(), beta: TODAY() } });
    assert.match(await refusal(fx), /other changes/); // the same skill again needs a commit first
  });
});
