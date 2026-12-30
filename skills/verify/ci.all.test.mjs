// Every CI job of the commit (ADR 0052): what ciAll reads through gh, what is open, and the Tests section. gh is injected.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ciAll, testsSection } from './ci.mjs';
import { markedSections } from './marker.mjs';

const SHA = '1a2b3c4d5e6f70819203a4b5c6d7e8f901234567';
const job = (name, conclusion = 'success', status = 'completed') => ({ name, status, conclusion, html_url: `https://x/${name}` });
const fake = (list, seen = []) => (args, cwd) => {
  seen.push({ args, cwd });
  const page = Number(/[?&]page=(\d+)/.exec(args.join(' '))?.[1] ?? 1);
  return JSON.stringify({ total_count: list.length, check_runs: list.slice((page - 1) * 100, page * 100) });
};
const all = (list, more = {}) => ciAll({ sha: SHA, cwd: '/r', gh: fake(list), hasCi: true, ...more });

// Tests / happy
test('should list every job and leave nothing open when the jobs are success, neutral or skipped', () => {
  const seen = [];
  const r = ciAll({ sha: SHA, cwd: '/r', hasCi: true, gh: fake([job('a'), job('b', 'neutral'), job('c', 'skipped')], seen) });
  assert.deepEqual(r.jobs, [
    { name: 'a', state: 'success', url: 'https://x/a' },
    { name: 'b', state: 'neutral', url: 'https://x/b' },
    { name: 'c', state: 'skipped', url: 'https://x/c' },
  ]);
  assert.deepEqual(r.open, []);
  assert.equal(r.none, false);
  assert.ok(seen[0].args.includes(`repos/{owner}/{repo}/commits/${SHA}/check-runs?per_page=100&page=1`), seen[0].args.join(' '));
  assert.equal(seen[0].cwd, '/r');
});

// Tests / edge
test('should read the next page when there are more than 100 jobs', () => {
  const list = Array.from({ length: 101 }, (_, i) => job(`j${i}`, i === 100 ? 'failure' : 'success'));
  const r = all(list);
  assert.equal(r.jobs.length, 101);
  assert.deepEqual(r.open, ['j100: failure']);
});

// Tests / fail
test('should name each job when it failed or is not done', () => {
  const r = all([job('node 24', 'failure'), job('node 22', null, 'in_progress'), job('mac', null, 'queued'), job('lint', 'cancelled'), job('ok')]);
  assert.deepEqual(r.open, ['node 24: failure', 'node 22: in_progress', 'mac: queued', 'lint: cancelled']);
  assert.equal(r.jobs[1].state, 'in_progress');
});

// Tests / edge
test('should leave out a not counted job only when it waits, is neutral or needs a person', () => {
  const notCounted = { gate: 'it waits for a person' };
  for (const j of [job('gate', null, 'queued'), job('gate', 'action_required'), job('gate', 'neutral')]) {
    const r = all([j], { notCounted });
    assert.deepEqual(r.open, [], j.conclusion ?? j.status);
    assert.equal(r.jobs.length, 1);
  }
  assert.deepEqual(all([job('gate', 'failure')], { notCounted }).open, ['gate: failure']);
  assert.deepEqual(all([job('gate', 'action_required')]).open, ['gate: action_required']);
});

// Tests / fail
test('should say that no job started when a repository with CI has none on the commit', () => {
  const r = all([]);
  assert.deepEqual(r.jobs, []);
  assert.deepEqual(r.open, ['no CI job has started on 1a2b3c4: push the commit first']);
  assert.equal(r.none, false);
});

// Tests / edge
test('should say none and leave nothing open when the repository has no CI', () => {
  const r = all([], { hasCi: false });
  assert.equal(r.none, true);
  assert.deepEqual(r.open, []);
});

// Tests / fail
test('should keep CI open with the last error line and not throw when gh fails or prints no JSON', () => {
  const failing = err => () => { throw err; };
  assert.deepEqual(all([], { gh: failing(new Error('gh api\nHTTP 404: Not Found')) }).open, ['CI cannot be read: HTTP 404: Not Found']);
  const withStderr = Object.assign(new Error('Command failed'), { stderr: 'warning\ngh: not logged in\n' });
  assert.deepEqual(all([], { gh: failing(withStderr) }).open, ['CI cannot be read: gh: not logged in']);
  const bad = all([], { gh: () => '<html>' });
  assert.equal(bad.open.length, 1);
  assert.match(bad.open[0], /^CI cannot be read: /);
});

const lineWith = (s, ...words) => s.split('\n').some(l => words.every(w => l.includes(w)));

// Tests / happy
test('should write an intact passing section with one line per job when nothing is open', () => {
  const s = testsSection(all([job('node 24'), job('mac', 'skipped')]), { sha: SHA, notCounted: {} });
  assert.equal(s.split('\n')[0], '## Tests:');
  assert.ok(s.split('\n').includes('result: pass'), s);
  assert.ok(lineWith(s, 'node 24', 'success'), s);
  assert.ok(lineWith(s, 'mac', 'skipped'), s);
  assert.equal(markedSections(s).get('Tests:').intact, true);
});

// Tests / edge
test('should name glab and its address when the jobs come from GitLab', () => {
  const s = testsSection(all([job('build')]), { sha: SHA, gitlab: true });
  assert.ok(lineWith(s, 'env: ci (glab commit statuses)'), s);
  assert.ok(lineWith(s, `run: glab api projects/:id/repository/commits/${SHA}/statuses`), s);
});

// Tests / fail
test('should write a failing section when a job is open', () => {
  const s = testsSection(all([job('node 24', 'failure')]), { sha: SHA, notCounted: {} });
  assert.ok(s.split('\n').includes('result: fail'), s);
  assert.ok(lineWith(s, 'node 24', 'failure'), s);
});

// Tests / edge
test('should say to run the tests by hand and not block when the repository has no CI', () => {
  const s = testsSection({ jobs: [], open: [], none: true }, { sha: SHA, notCounted: {} });
  assert.ok(s.includes('no CI in this repository: run the tests by hand'), s);
  assert.ok(lineWith(s, 'env: ci (gh check runs)'), s);
  assert.ok(lineWith(s, `run: gh api repos/{owner}/{repo}/commits/${SHA}/check-runs`), s);
  assert.ok(s.split('\n').includes('result: pass'), s);
});
