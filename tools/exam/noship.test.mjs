// The exam is a tool of this repo only: the plugin does not ship it and no CI job calls a model (ADR 0035).
// These tests read files of the repo and call no code, so the Blank check does not fit them.
// Run: node --test tools/exam/noship.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isInternal } from './places.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (...parts) => readFileSync(join(ROOT, ...parts), 'utf8');
const FLOWS = join(ROOT, '.github', 'workflows');
/** A workflow without its comments. */
const flow = name => readFileSync(join(FLOWS, name), 'utf8').split('\n').map(l => l.replace(/(^|\s)#.*$/, '')).join('\n');

describe('what the plugin ships', () => {
  // allow: Blank NoShip
  // NoShip / happy
  it('should not name the exam when the plugin manifest and its hooks are read', () => {
    const manifest = read('.claude-plugin', 'plugin.json'), hooks = read('hooks', 'hooks.json');
    assert.ok(JSON.parse(manifest).name);
    assert.ok(JSON.parse(hooks).hooks);
    assert.doesNotMatch(manifest, /\bexam/i);
    assert.doesNotMatch(hooks, /\bexam/i);
  });

  // allow: Blank NoShip
  // NoShip / fail
  it('should have no exam skill and no exam hook when the shipped folders are listed', () => {
    for (const folder of ['skills', 'hooks']) assert.deepEqual(readdirSync(join(ROOT, folder)).filter(n => /^exam/i.test(n)), [], folder);
  });

  // allow: Blank NoShip
  // NoShip / fail
  it('should have no exam flag when the README is read', () => {
    assert.doesNotMatch(read('README.md'), /\bEXAM_[A-Z]/);
  });

  // allow: Blank PropShip
  // allow: Kill PropShip
  // PropShip / happy
  it('should ship no proposer when the folders of the plugin are listed', () => {
    assert.ok(!readdirSync(join(ROOT, 'skills')).includes('improve'));
    assert.doesNotMatch(read('.claude-plugin', 'plugin.json'), /\.claude\/skills/);
  });

  // allow: Blank PropShip
  // allow: Kill PropShip
  // PropShip / fail
  it('should hide each skill of .claude/skills/ from npx when it has a SKILL.md', () => {
    const folder = join(ROOT, '.claude', 'skills'), names = existsSync(folder) ? readdirSync(folder) : [];
    for (const name of names.filter(n => existsSync(join(folder, n, 'SKILL.md')))) assert.ok(isInternal(readFileSync(join(folder, name, 'SKILL.md'), 'utf8')), `${name}: its front matter needs metadata: internal: true`);
  });

  // allow: Blank NoShip
  // NoShip / edge
  it('should still hold the 57 old cases when the evals.json files are counted', () => {
    const files = readdirSync(join(ROOT, 'skills')).map(s => join(ROOT, 'skills', s, 'evals.json')).filter(f => existsSync(f));
    const count = files.reduce((n, f) => { const j = JSON.parse(readFileSync(f, 'utf8')); return n + (j.evals ?? j).length; }, 0);
    assert.ok(count >= 57, `${count} old cases`);
  });
});

describe('what CI runs', () => {
  // allow: Blank CiFree
  // CiFree / happy
  it('should never start a real eval or hold a model key when any workflow is read', () => {
    const names = readdirSync(FLOWS).filter(n => /\.ya?ml$/.test(n));
    assert.ok(names.includes('test.yml'));
    for (const name of names) {
      assert.doesNotMatch(flow(name), /claude\s+plugin\s+eval/, name);
      assert.doesNotMatch(flow(name), /exam\.mjs\s+run\b/, name);
      assert.doesNotMatch(flow(name), /ANTHROPIC_API_KEY|CLAUDE_CODE_OAUTH_TOKEN/, name);
    }
  });

  // allow: Blank CiFree
  // allow: Kill CiFree
  // CiFree / fail
  it('should use the fake claude and the fake gh when an end-to-end test of the exam starts a program', () => {
    const kit = read('tools', 'exam', 'fixtures', 'testkit.mjs'), gateKit = read('tools', 'exam', 'fixtures', 'gate-testkit.mjs');
    assert.match(kit, /EXAM_CLAUDE_BIN: bin/);
    assert.match(gateKit, /EXAM_GH_BIN: join\(fake, 'gh'\)/);
    const tests = readdirSync(join(ROOT, 'tools', 'exam')).filter(n => n.endsWith('.e2e.test.mjs') && n !== 'workflow.e2e.test.mjs');
    assert.ok(tests.length >= 10, `${tests.length} files`);
    for (const name of tests) assert.match(read('tools', 'exam', name), /from '\.\/fixtures\/testkit\.mjs'/, name);
  });

  // allow: Blank CiFree
  // allow: Kill CiFree
  // CiFree / edge
  it('should stop with an error when the exam gives the fake claude a flag that the tests do not know', () => {
    assert.match(read('tools', 'exam', 'fixtures', 'testkit.mjs'), /else die\('unknown flag ' \+ argv\[i\]\)/);
  });
});

const TRUSTED = ['exam-gate.yml', 'exam-lock.yml']; // these set a check of a pull request, so they run with the code of main

describe('the workflows that judge a pull request', () => {
  // allow: Blank LockCi
  // LockCi / happy
  it('should start from main and set their own check when the test workflow of a pull request starts', () => {
    for (const name of TRUSTED) {
      const text = flow(name);
      assert.match(text, /^  workflow_run:\s*\n\s+workflows: \[test\]\s*\n\s+types: \[requested\]/m, name);
      assert.doesNotMatch(text, /^\s*pull_request(_target)?:/m, `${name}: GitHub blocks pull_request_target in public repos`);
      assert.match(text, /ref: \$\{\{ github\.event\.repository\.default_branch \}\}/, name);
    }
    assert.match(flow('test.yml'), /^name: test$/m);
    assert.match(flow('exam-lock.yml'), /tools\/exam\/lock\.mjs --expect\b/);
    assert.match(flow('exam-lock.yml'), /context=exam-lock/);
  });

  // allow: Blank Status
  // Status / happy
  it('should judge again when a comment changes or main moves', () => {
    const text = flow('exam-gate.yml');
    assert.match(text, /^  issue_comment:\s*\n\s+types: \[created, edited, deleted\]/m);
    assert.match(text, /^  push:\s*\n\s+branches: \[main\]/m);
    assert.match(text, /gate\.mjs ci --all/);
    assert.match(text, /gate\.mjs ci --pr/);
    assert.match(text, /fetch-depth: 0/);
  });

  // allow: Blank LockCi
  // LockCi / fail
  it('should be able to write only commit statuses when their permissions are read', () => {
    for (const name of TRUSTED) {
      const text = flow(name);
      assert.match(text, /^permissions:/m, name);
      assert.deepEqual(text.match(/[\w-]+:\s*write(-all)?\b/g), ['statuses: write'], name);
      assert.match(text, /persist-credentials: false/, name);
      assert.doesNotMatch(text, /secrets\./, name);
    }
  });

  // allow: Blank LockCi
  // LockCi / edge
  it('should never check out the pull request or put its text into a script when their steps are read', () => {
    for (const name of TRUSTED) {
      const text = flow(name), script = text.slice(text.indexOf('run: |'));
      assert.doesNotMatch(text, /pull_request\.head\b|github\.head_ref|head_branch|gh\s+pr\s+checkout|git\s+checkout|merge_commit_sha/, name);
      assert.ok(script.length > 100, name);
      assert.doesNotMatch(script, /\$\{\{/, `${name}: values reach the script only as variables`);
    }
  });
});
