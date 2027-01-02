// E2E (ADR 0054): verify.mjs as a process in a clone with no origin/HEAD and an old local main.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { cliIn } from './fixtures/cli.mjs';
import { MINE, MY_CASES, casesIn, oldMain } from './fixtures/old-main.mjs';
import { SLUG, ghBin, goodPlan, greet, makeRepo } from './fixtures/realrun.mjs';
import { markedSections } from './marker.mjs';

/** open, plan and run in `repo` -> { ran, section(id) }. */
function verify(fx, repo, plan) {
  const cli = cliIn(repo, { ...fx.env, PATH: `${ghBin(fx.base).dir}${delimiter}${fx.env.PATH}` }), opened = cli('open', '--slug', SLUG);
  assert.equal(opened.code, 0, JSON.stringify(opened.out));
  writeFileSync(join(opened.out.run, 'plan.json'), JSON.stringify(plan));
  const ran = cli('run'), md = readFileSync(join(repo, 'docs', 'verify', `${SLUG}.md`), 'utf8');
  return { ran, section: id => markedSections(md).get(id).body };
}

describe('the command in a clone', { concurrency: true }, () => {
  // OldMain / happy
  test('should list only the cases of the branch when verify runs in a clone with an old local main', t => {
    const fx = oldMain(t), clone = join(fx.base, 'clone'), log = join(fx.base, 'which.log');
    fx.git('clone', '-q', fx.bare, clone);
    const git = (...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', '-c', 'commit.gpgsign=false', ...a], { cwd: clone, stdio: 'pipe' });
    git('checkout', '-q', '-b', 'feat');
    git('branch', '-f', 'main', fx.oldSha);
    git('remote', 'set-head', 'origin', '-d');
    for (const [f, text] of Object.entries(MINE)) { mkdirSync(join(clone, f, '..'), { recursive: true }); writeFileSync(join(clone, f), text); }
    git('add', '-A');
    git('commit', '-qm', 'the work of the branch');
    const { ran, section } = verify(fx, clone, goodPlan([greet('AC1', { run: `node which.mjs '${log}'` })]));
    assert.deepEqual(ran.out.passed, ['AC1'], JSON.stringify(ran.out));
    assert.deepEqual(casesIn(section('Cases:')), MY_CASES);
    assert.deepEqual([...new Set(readFileSync(log, 'utf8').trim().split('\n'))].sort(), ['mine', 'others']);
  });

  // OldMain / edge
  test('should list the cases of the branch when the repo has no remote', t => {
    const fx = makeRepo(t, { branch: { 'src/c.mjs': MINE['src/c.mjs'] } });
    assert.deepEqual(casesIn(verify(fx, fx.repo, goodPlan()).section('Cases:')), MY_CASES);
  });
});
