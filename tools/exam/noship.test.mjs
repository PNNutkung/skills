// The exam is a tool of this repo only: the plugin does not ship it and no CI job calls a model (ADR 0035).
// These tests read files of the repo and call no code, so the Blank check does not fit them.
// Run: node --test tools/exam/noship.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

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
});

describe('the lock workflow', () => {
  // allow: Blank LockCi
  // LockCi / happy
  it('should run lock.mjs from main when a pull request changes', () => {
    const text = flow('exam-lock.yml');
    assert.match(text, /^\s*pull_request_target:/m);
    assert.doesNotMatch(text, /^\s*pull_request:/m);
    assert.match(text, /tools\/exam\/lock\.mjs/);
    assert.match(text, /--expect\b/);
  });

  // allow: Blank LockCi
  // LockCi / fail
  it('should have read permission only when its permissions are read', () => {
    const text = flow('exam-lock.yml');
    assert.match(text, /^permissions:/m);
    assert.doesNotMatch(text, /:\s*(write|write-all)\b/);
  });

  // allow: Blank LockCi
  // LockCi / edge
  it('should never fetch the code of the pull request when its steps are read', () => {
    const text = flow('exam-lock.yml');
    assert.match(text, /steps:/);
    assert.doesNotMatch(text, /pull_request\.head\b|github\.head_ref|refs\/pull\/|gh\s+pr\s+checkout|pull_request\.merge_commit_sha/);
  });
});
