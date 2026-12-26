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

// After the guard, which loads the same module: in Node 26 an import() of a module that is still loading beside it gives it half made, and the guard then turns itself off.
const { runDir, writeState } = await import('../skills/dev-workflow/io.mjs');

const HOOK = join(dirname(fileURLToPath(import.meta.url)), 'workflow-guard.mjs');
const PULL = 'repos/o/r/pulls/5/merge', MR = 'projects/g%2Fp/merge_requests/3/merge';
const PR = n => `https://github.com/o/r/pull/${n}`, MR_URL = 'https://gitlab.example.com/g/p/-/merge_requests/3';
const mutation = (name, input = 'pullRequestId: "PR_1"') => `mutation { ${name}(input: {${input}}) { clientMutationId } }`;

describe('commands that merge', () => {
  // MergeGuard / happy
  for (const [command, name] of [
    ['gh pr merge 5 --squash', 'gh pr merge'],
    ['glab mr merge 3', 'glab mr merge'],
    ['glab mr accept 3', 'glab mr accept'],
    [`gh api -iX PUT ${PULL}`, 'gh api merge'],
    [`gh api -iXPUT ${PULL}`, 'gh api merge'],
    [`gh api ${PULL} -X=PUT`, 'gh api merge'],
    [`q='${mutation('mergePullRequest')}'; gh api graphql -f query="$q"`, 'gh api merge'],
    [`gh api graphql -F query=@- <<'EOF'\n${mutation('mergePullRequest')}\nEOF`, 'gh api merge'],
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
    ['a call with no path', 'gh api -X PUT'],
    ['a call that stops at its method', `gh api ${PULL} --method`],
    ['a GET with its headers', `gh api -i ${PULL}`],
    ['a GraphQL call with a file that is not there', 'gh api graphql -F query=@none.graphql --input'],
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
    writeFileSync(join(dir, 'plan.json'), JSON.stringify({ merge: 'A', time: '2026-01-01T00:00:00.000Z' }));
    if (merge !== undefined) writeFileSync(join(dir, 'merge.json'), typeof merge === 'string' ? merge : JSON.stringify(merge));
  };
  const file = (slug, name, text) => { const dir = runDir(env, repo, slug); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, name), text); return dir; };
  const bash = (command, more = {}) => verdict({ tool_name: 'Bash', tool_input: { command }, cwd: repo }, { ...env, ...more });
  const tool = (tool_name, tool_input) => verdict({ tool_name, tool_input, cwd: repo }, env);
  const hook = (command, more = {}) => {
    const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: repo }), env: { PATH: process.env.PATH, ...env, ...more }, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null;
  };
  const pass = commit_ => ({ ok: true, commit: commit_, choice: 'A', at: '2026-01-01T00:00:00.000Z', reasons: [], answers: {} });
  return { repo, git, commit, run, file, bash, tool, hook, pass, done: () => rmSync(base, { recursive: true, force: true }) };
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
  test('should refuse the merge when the only run has its pull request and merge-check did not run', withFixture(fx => {
    fx.run('demo', { pr: PR(1) });
    assert.match(fx.bash(MERGES[0]), /merge-check --slug demo/);
  }));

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
  for (const [state, first, second] of [['the same pull request', { pr: PR(1) }, { pr: PR(1) }], ['the same one in another spelling', { pr: `${PR(1).replace('o/r', 'O/r')}/files` }, { pr: PR(1) }], ['a merge request with the same address', { pr: MR_URL }, { pr: `${MR_URL}#note_1` }], ['a pull request that is not known', {}, { pr: PR(1) }], ['a pull request with an address that says nothing', { pr: 'x' }, { pr: PR(1) }], ['a known one, and the run that passed has none', { pr: PR(1) }, {}]]) {
    test(`should refuse the merge and name the run that did not pass when another run passed and it is of ${state}`, withFixture((fx, head) => {
      fx.run('demo', first);
      fx.run('second', second, fx.pass(head));
      assert.match(fx.bash(MERGES[0]), /merge-check --slug demo/);
      fx.run('demo', first, fx.pass(head));
      assert.equal(fx.bash(MERGES[0]), null);
    }));
  }

  // MergeGuard / edge
  test('should allow the merge when the run that did not pass is of an earlier pull request', withFixture((fx, head) => {
    fx.run('demo', { pr: PR(1) });
    fx.run('second', { pr: PR(12) }, fx.pass(head));
    assert.equal(fx.bash(MERGES[0]), null);
    fx.run('demo', { pr: PR(12).replace('o/r', 'o/other') }); // the same number in another repo
    assert.equal(fx.bash(MERGES[0]), null);
  }));

  // MergeGuard / edge
  test('should refuse the merge when the branch has no commit yet', () => {
    const fx = fixture();
    try {
      fx.run('demo', {}, fx.pass(null));
      assert.match(fx.bash(MERGES[0]), /merge-check --slug demo/);
    } finally { fx.done(); }
  });

  // MergeGuard / edge
  test('should allow a file edit and a call with no command when merge-check did not run', withFixture(fx => {
    fx.run();
    assert.equal(fx.tool('Edit', { file_path: join(fx.repo, 'src/a.js') }), null);
    assert.equal(fx.tool('Bash', undefined), null);
  }));

  // MergeGuard / fail
  test('should refuse the merge when the user took the plan back after merge-check passed', withFixture((fx, head) => {
    fx.run('demo', {}, fx.pass(head));
    fx.file('demo', 'plan.json', '{"takenBack": true}');
    assert.match(fx.bash(MERGES[0]), /merge-check/);
  }));

  // MergeGuard / fail
  test('should refuse the merge when the user approved the plan again with another merge choice', withFixture((fx, head) => {
    fx.run('demo', {}, fx.pass(head));
    for (const [merge, allowed] of [['C', false], ['B', false], ['A', true]]) {
      fx.file('demo', 'plan.json', JSON.stringify({ merge }));
      assert.equal(fx.bash(MERGES[0]) === null, allowed, merge);
    }
  }));

  // MergeGuard / edge
  test('should refuse the merge when the plan was taken back after the later yes and allow it when it was before', withFixture((fx, head) => {
    fx.run('demo', {}, { ...fx.pass(head), choice: 'A5', at: '2026-01-02T00:00:00.000Z' });
    for (const [time, allowed] of [['2026-01-03T00:00:00.000Z', false], ['2026-01-02T00:00:00.000Z', true], ['2026-01-01T00:00:00.000Z', true]]) {
      fx.file('demo', 'plan.json', JSON.stringify({ takenBack: true, time }));
      assert.equal(fx.bash(MERGES[0]) === null, allowed, time);
    }
  }));

  // LostRun / fail
  test('should refuse the merge and name the folder when the state of a run cannot be read', withFixture((fx, head) => {
    fx.run('demo', {}, fx.pass(head));
    const folder = fx.file('torn', 'state.json', '{"slug":');
    const reason = fx.bash(MERGES[0]);
    assert.ok(reason.includes(folder), reason);
    assert.equal(fx.bash('gh pr view 5'), null, 'another command runs');
    assert.equal(fx.bash(MERGES[0], { WORKFLOW_EARLY_MERGE_ENABLED: 'false' }), null, 'as before when the flag is false');
  }));

  // MergeGuard / fail
  test('should refuse a GraphQL merge when its file is in the folder that the command goes to', withFixture(fx => {
    fx.run();
    mkdirSync(join(fx.repo, 'sub'));
    writeFileSync(join(fx.repo, 'sub', 's.graphql'), mutation('mergePullRequest'));
    assert.match(fx.bash('cd sub && gh api graphql -F query=@s.graphql'), /merge-check/);
    assert.equal(fx.bash('gh api graphql -F query=@s.graphql'), null, 'no such file here');
  }));

  // LostRun / edge
  test('should allow the merge when a folder beside the run has no state', withFixture((fx, head) => {
    fx.run('demo', {}, fx.pass(head));
    fx.file('empty', 'facts.md', 'x');
    assert.equal(fx.bash(MERGES[0]), null);
  }));

  // MergeGuard / fail
  for (const [what, args, body] of [['-F query=@FILE', '-F query=@m.graphql', mutation('mergePullRequest')], ['--input FILE', '--input m.graphql', JSON.stringify({ query: mutation('enablePullRequestAutoMerge') })], ['--input=FILE', '--input=m.graphql', JSON.stringify({ query: mutation('mergePullRequest') })], ['a redirect', '--input - < m.graphql', mutation('mergePullRequest')], ['a command in quotes', '-f query="$(cat m.graphql)"', mutation('mergePullRequest')]]) {
    test(`should refuse a GraphQL merge when its text comes from ${what}`, withFixture(fx => {
      fx.run();
      writeFileSync(join(fx.repo, 'm.graphql'), body);
      assert.match(fx.bash(`gh api graphql ${args}`), /merge-check/);
      writeFileSync(join(fx.repo, 'm.graphql'), 'query { viewer { login } }');
      assert.equal(fx.bash(`gh api graphql ${args}`), null);
    }));
  }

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
