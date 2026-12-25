// Tests of the merge part of the workflow-guard hook (ADR 0044): which commands merge, and when a merge may run. mergeCommand and verdict in-process; the
// flag cases start the hook, because a bad flag value becomes a deny only there.
// flags: defaults (WORKFLOW_GUARD_ENABLED and WORKFLOW_EARLY_MERGE_ENABLED are unset but in the flag tests)
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeCommand, verdict } from './workflow-guard.mjs';
import { runDir, writeState } from '../skills/dev-workflow/io.mjs';

const HOOK = join(dirname(fileURLToPath(import.meta.url)), 'workflow-guard.mjs');
const PULL = 'repos/o/r/pulls/5/merge', MR = 'projects/g%2Fp/merge_requests/3/merge';
const mutation = (name, input = 'pullRequestId: "PR_1"') => `mutation { ${name}(input: {${input}}) { clientMutationId } }`;

describe('commands that merge', () => {
  // MergeGuard / happy
  for (const [command, name] of [
    ['gh pr merge 5 --squash', 'gh pr merge'],
    ['glab mr merge 3', 'glab mr merge'],
    [`gh api -X PUT ${PULL}`, 'gh api merge'],
    [`gh api ${PULL} -X PUT`, 'gh api merge'],
    [`gh api -XPUT ${PULL}`, 'gh api merge'],
    [`gh api --method PUT ${PULL}`, 'gh api merge'],
    [`gh api --method=PUT ${PULL}`, 'gh api merge'],
    [`gh api -X PUT /${PULL}`, 'gh api merge'],
    [`gh api -X PUT https://api.github.com/${PULL}`, 'gh api merge'],
    [`gh api -X "PUT" "${PULL}"`, 'gh api merge'],
    [`gh api --method='PUT' '/${PULL}'`, 'gh api merge'],
    ["gh api -X PUT 'repos/{owner}/{repo}/pulls/5/merge'", 'gh api merge'],
    [`gh api -H 'Accept: application/vnd.github+json' -X PUT ${PULL} -f merge_method=squash -f sha=abc`, 'gh api merge'],
    [`gh api --hostname git.example.com --method PUT ${PULL} --input body.json`, 'gh api merge'],
    [`cd x && gh api -X PUT ${PULL}`, 'gh api merge'],
    [`GH_TOKEN=x gh api -X PUT ${PULL} | jq .merged`, 'gh api merge'],
    [`bash -c 'gh api -X PUT ${PULL}'`, 'gh api merge'],
    [`gh api repos/o/r/pulls/5; gh api \\\n  -X PUT ${PULL}`, 'gh api merge'],
    [`glab api -X PUT ${MR}`, 'glab api merge'],
    [`glab api --method=PUT /${MR}`, 'glab api merge'],
    [`glab api --method PUT https://gitlab.example.com/api/v4/projects/7/merge_requests/3/merge`, 'glab api merge'],
    [`gh api graphql -f query='${mutation('mergePullRequest')}'`, 'gh api merge'],
    [`gh api graphql -f query='${mutation('enablePullRequestAutoMerge')}'`, 'gh api merge'],
    [`gh api graphql -F id=PR_1 -f query='mutation($id: ID!) { enqueuePullRequest(input: {pullRequestId: $id}) { clientMutationId } }'`, 'gh api merge'],
    [`glab api graphql -f query='${mutation('mergeRequestAccept', 'projectPath: "g/p", iid: "3", sha: "abc"')}'`, 'glab api merge'],
  ]) test(`should give "${name}" when the command is ${JSON.stringify(command)}`, () => assert.equal(mergeCommand(command), name));

  // MergeGuard / edge
  for (const [what, command] of [
    ['a GET that asks if a pull request is merged', `gh api ${PULL}`],
    ['the same GET with its method', `gh api -X GET ${PULL}`],
    ['a GET with --method', `gh api --method=GET /${PULL}`],
    ['a GET of the merge request path', `glab api ${MR}`],
    ['a PUT that updates the branch', 'gh api -X PUT repos/o/r/pulls/5/update-branch'],
    ['a PATCH of the pull request', 'gh api -X PATCH repos/o/r/pulls/5 -f state=closed'],
    ['a PUT on an issue', 'gh api -X PUT repos/o/r/issues/5/lock'],
    ['a PUT on a repo with the name merge', 'gh api -X PUT repos/o/merge/issues/5/lock'],
    ['a PUT that approves a merge request', 'glab api -X PUT projects/7/merge_requests/3'],
    ['a GraphQL query', "gh api graphql -f query='query { repository(owner: \"o\", name: \"r\") { pullRequest(number: 5) { mergeable mergeStateStatus } } }'"],
    ['a GraphQL mutation that only comments', `gh api graphql -f query='${mutation('addComment', 'subjectId: "PR_1", body: "x"')}'`],
    ['a GraphQL mutation that turns auto-merge off', `gh api graphql -f query='${mutation('disablePullRequestAutoMerge')}'`],
    ['an issue about a merge', "gh api repos/o/r/issues -f title='mergePullRequest does not work'"],
    ['a merge call that is only printed', `echo "gh api -X PUT ${PULL}"`],
    ['a merge call in a commit message', `git commit -m 'gh api -X PUT ${PULL}'`],
    ['another program with the same words', `curl -X PUT ${PULL}`],
  ]) test(`should give null when the command is ${what}`, () => assert.equal(mergeCommand(command), null));
});

/** A repo on feat/x with one commit; run(slug, state, merge) makes a run of this branch with its merge.json. */
function fixture() {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'wgm-'))), repo = join(base, 'repo');
  mkdirSync(repo);
  const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', ...a], { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  git('init', '-q', '-b', 'feat/x');
  const commit = () => { git('commit', '-q', '--allow-empty', '-m', 'c'); return git('rev-parse', 'HEAD'); };
  const env = { XDG_CACHE_HOME: join(base, 'cache') };
  const run = (slug = 'demo', state = {}, merge) => {
    const dir = runDir(env, repo, slug);
    writeState(dir, { slug, repo, branch: 'feat/x', step: 'done', skipped: {}, onePage: true, earlyMerge: true, ...state });
    if (merge !== undefined) writeFileSync(join(dir, 'merge.json'), typeof merge === 'string' ? merge : JSON.stringify(merge));
  };
  const bash = (command, more = {}) => verdict({ tool_name: 'Bash', tool_input: { command }, cwd: repo }, { ...env, ...more });
  const hook = (command, more = {}) => {
    const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: repo }), env: { PATH: process.env.PATH, ...env, ...more }, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null;
  };
  const pass = commit_ => ({ ok: true, commit: commit_, choice: 'A', at: '2026-01-01T00:00:00.000Z', reasons: [], answers: {} });
  return { git, commit, run, bash, hook, pass, done: () => rmSync(base, { recursive: true, force: true }) };
}
const withFixture = use => () => { const fx = fixture(); try { use(fx, fx.commit()); } finally { fx.done(); } };
const MERGES = ['gh pr merge 5 --squash', 'glab mr merge 3', `gh api -X PUT ${PULL}`, `glab api -X PUT ${MR}`, `gh api graphql -f query='${mutation('mergePullRequest')}'`];

describe('a merge before the step done', () => {
  // MergeGuard / fail
  for (const step of ['tdd', 'review', 'verify', 'retro']) {
    test(`should refuse each merge command when the run is at ${step}`, withFixture((fx, head) => {
      fx.run('demo', { step }, fx.pass(head)); // a merge.json there changes nothing
      for (const m of MERGES) assert.match(fx.bash(m), /merge waits for verify and retro/, m);
    }));
  }

  // OldRuns / happy
  test('should refuse a merge through gh api when an older run is not at done', withFixture(fx => {
    fx.run('demo', { step: 'verify', onePage: undefined, earlyMerge: undefined });
    assert.match(fx.bash(MERGES[2]), /merge waits for verify and retro/);
  }));

  // MergeGuard / edge
  test('should refuse the merge when one run may merge and another one is still open', withFixture((fx, head) => {
    fx.run('demo', {}, fx.pass(head));
    fx.run('second', { step: 'tdd' });
    assert.match(fx.bash(MERGES[0]), /second/);
  }));
});

describe('a merge at the step done', () => {
  // MergeGuard / happy
  test('should allow each merge command when merge-check passed for HEAD', withFixture((fx, head) => {
    fx.run('demo', {}, fx.pass(head));
    for (const m of MERGES) assert.equal(fx.bash(m), null, m);
  }));

  // MergeGuard / fail
  for (const [state, merge] of [
    ['merge-check did not run', () => undefined],
    ['merge-check refused', (fx, head) => ({ ...fx.pass(head), ok: false, reasons: ['CI is red'] })],
    ['merge-check passed for another commit', fx => fx.pass('f'.repeat(40))],
    ['merge.json has no commit', fx => fx.pass(undefined)],
    ['merge.json is not JSON', () => '{"ok": true'],
  ]) {
    test(`should refuse each merge command and name merge-check when ${state}`, withFixture((fx, head) => {
      fx.run('demo', {}, merge(fx, head));
      for (const m of MERGES) assert.match(fx.bash(m), /workflow\.mjs"? merge-check/, m);
    }));
  }

  // MergeGuard / fail
  test('should refuse the merge when a new commit came after merge-check passed', withFixture((fx, head) => {
    fx.run('demo', {}, fx.pass(head));
    fx.commit();
    assert.match(fx.bash(MERGES[0]), /merge-check/);
  }));

  // MergeGuard / edge
  test('should allow other commands when merge-check did not run', withFixture(fx => {
    fx.run();
    for (const c of ['gh pr view 5', `gh api ${PULL}`, 'echo x > src/a.js', 'git push']) assert.equal(fx.bash(c), null, c);
  }));

  // MergeGuard / edge
  test('should allow the merge when one of two runs at done passed for HEAD', withFixture((fx, head) => {
    fx.run('demo');
    assert.match(fx.bash(MERGES[0]), /merge-check/);
    fx.run('second', {}, fx.pass(head));
    assert.equal(fx.bash(MERGES[0]), null);
  }));

  // MergeGuard / edge
  test('should find HEAD when the refs of the repo are packed', withFixture((fx, head) => {
    fx.git('pack-refs', '--all');
    fx.run('demo', {}, fx.pass(head));
    assert.equal(fx.bash(MERGES[0]), null);
    fx.run('demo', {}, fx.pass('f'.repeat(40)));
    assert.match(fx.bash(MERGES[0]), /merge-check/);
  }));

  // OldRuns / edge
  for (const [state, more] of [['an older version opened the run', { onePage: undefined, earlyMerge: undefined }], ['the run is closed', { closed: '2026-01-01T00:00:00.000Z' }], ['the run is of another branch', { branch: 'feat/y' }]]) {
    test(`should block nothing when ${state}`, withFixture(fx => {
      fx.run('demo', more);
      for (const m of MERGES) assert.equal(fx.bash(m), null, m);
      fx.run('new'); // the same call beside a run of this version
      assert.match(fx.bash(MERGES[0]), /merge-check/);
    }));
  }
});

describe('the flags of the merge guard', () => {
  // RoundsFlags / happy
  for (const [state, env] of [['is unset', {}], ['is true', { WORKFLOW_EARLY_MERGE_ENABLED: 'true' }]]) {
    test(`should ask for merge-check when WORKFLOW_EARLY_MERGE_ENABLED ${state}`, withFixture(fx => { fx.run(); assert.match(fx.bash(MERGES[0], env), /merge-check/); }));
  }

  // RoundsFlags / edge
  test('should open at done and still refuse before it when WORKFLOW_EARLY_MERGE_ENABLED is false', withFixture(fx => {
    const off = { WORKFLOW_EARLY_MERGE_ENABLED: 'false' };
    fx.run();
    assert.match(fx.bash(MERGES[2]), /merge-check/);
    for (const m of MERGES) assert.equal(fx.bash(m, off), null, m);
    fx.run('demo', { step: 'retro' });
    assert.match(fx.bash(MERGES[2], off), /merge waits/);
  }));

  // RoundsFlags / edge
  test('should guard no merge when WORKFLOW_GUARD_ENABLED is false', withFixture(fx => {
    fx.run();
    assert.match(fx.bash(MERGES[2]), /merge-check/);
    assert.equal(fx.bash(MERGES[2], { WORKFLOW_GUARD_ENABLED: 'false' }), null);
  }));

  // RoundsFlags / fail
  test('should deny only a merge command at done when WORKFLOW_EARLY_MERGE_ENABLED is not valid', withFixture((fx, head) => {
    const bad = { WORKFLOW_EARLY_MERGE_ENABLED: 'on' };
    fx.run('demo', {}, fx.pass(head));
    const out = fx.hook(MERGES[0], bad);
    assert.equal(out?.permissionDecision, 'deny');
    assert.match(out.permissionDecisionReason, /WORKFLOW_EARLY_MERGE_ENABLED=on is not valid: use true or false/);
    assert.equal(fx.hook('gh pr view 5', bad), null, 'another command runs');
  }));
});
