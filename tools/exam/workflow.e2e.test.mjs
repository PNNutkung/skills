// Tests for the shell script of exam-lock.yml (e2e: the real script and the real lock.mjs, a fake gh; ADR 0036).
// Run: node --test tools/exam/workflow.e2e.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TEMP = [];
after(() => { for (const d of TEMP) rmSync(d, { recursive: true, force: true }); });

/** The text of the last `run: |` block of a workflow file. */
function scriptOf(name) {
  const text = readFileSync(join(ROOT, '.github', 'workflows', name), 'utf8');
  return text.slice(text.lastIndexOf('run: |\n') + 'run: |\n'.length).replace(/^ {10}/gm, '');
}

/** Runs the lock script. pulls: { <number>: { files: [paths], changed?, base? } } -> { code, state, description } of the status it set. */
function lock(pulls) {
  const dir = mkdtempSync(join(tmpdir(), 'exam-workflow-')), put = (name, text) => writeFileSync(join(dir, name), text);
  TEMP.push(dir);
  put('list', Object.keys(pulls).map(n => `${n}\n`).join(''));
  for (const [n, { files, changed = files.length, base = 'main' }] of Object.entries(pulls)) {
    put(`pull-${n}`, `${changed} ${base}\n`);
    put(`files-${n}`, files.map(f => `${f}\n`).join(''));
  }
  put('gh', `#!/bin/bash
case "$*" in
  *"-X POST repos/o/n/statuses/abc"*) for a in "$@"; do echo "$a"; done > "$FAKE/status" ;;
  *"pulls?state=open"*) cat "$FAKE/list" ;;
  *"/files?per_page"*) n="\${3#repos/o/n/pulls/}"; cat "$FAKE/files-\${n%%/*}" ;;
  *) cat "$FAKE/pull-\${2##*/}" ;;
esac
`);
  chmodSync(join(dir, 'gh'), 0o755);
  const r = spawnSync('bash', ['-c', scriptOf('exam-lock.yml')], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, FAKE: dir, RUNNER_TEMP: dir, REPO: 'o/n', SHA: 'abc' } });
  const file = join(dir, 'status'), text = existsSync(file) ? readFileSync(file, 'utf8') : '';
  return { code: r.status, state: /^state=(.*)$/m.exec(text)?.[1], description: /^description=(.*)$/m.exec(text)?.[1] };
}

const SKILL = 'skills/verify/SKILL.md', CASE = 'evals/verify/one/prompt.md';

describe('script of the exam lock', () => {
  // LockCi / happy
  it('should answer success when no pull request changes a skill and its exam together', () => {
    assert.deepEqual(lock({ 7: { files: [SKILL, 'README.md'] }, 8: { files: [CASE] } }), { code: 0, state: 'success', description: 'skills and their exam are not changed together' });
  });

  // LockCi / fail
  it('should answer failure with the number when one pull request changes a skill and its exam', () => {
    const r = lock({ 7: { files: [SKILL] }, 8: { files: [SKILL, CASE] } });
    assert.deepEqual([r.code, r.state], [0, 'failure']);
    assert.match(r.description, /^#8 changes skills or rules and also their exam/);
  });

  // LockCi / fail
  it('should never answer success when the list of files is not complete or the base is not main', () => {
    assert.deepEqual(lock({ 7: { files: [SKILL], changed: 2 } }), { code: 0, state: 'failure', description: 'the list of changed files of #7 cannot be checked' });
    assert.deepEqual(lock({ 7: { files: [SKILL], changed: 3001 } }), { code: 0, state: 'failure', description: 'too many changed files to check: 3001' });
    assert.equal(lock({ 7: { files: [SKILL], base: 'topic' } }).state, 'pending');
  });

  // LockCi / edge
  it('should set no status when no open pull request has the commit', () => {
    assert.deepEqual(lock({}), { code: 0, state: undefined, description: undefined });
  });
});
