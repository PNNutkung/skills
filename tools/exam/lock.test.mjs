// Tests for lock.mjs: matches and verdict (unit and fuzz) and the CLI that exam-lock.yml runs (ADR 0035).
// Run: node --test tools/exam/lock.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matches, verdict } from './lock.mjs';

const LOCK = join(dirname(fileURLToPath(import.meta.url)), 'lock.mjs');
const GLOBS = Object.freeze({
  judged: ['skills/**', 'rules/*.md'],
  locked: ['evals/**', 'tools/exam/**', '.claude/hooks/exam-guard*.mjs', '.claude/settings.json', '.github/workflows/exam-lock.yml'],
});
const cli = (paths, args = ['--expect', String(paths.length)]) => {
  const r = spawnSync(process.execPath, [LOCK, ...args], { input: paths.map(p => `${p}\n`).join(''), encoding: 'utf8' });
  return { code: r.status, stdout: r.stdout, err: r.stderr };
};

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shuffle = (list, rand) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

describe('path globs', () => {
  // LockCi / happy
  it('should match any depth for ** and one segment for * when a path is under the glob', () => {
    assert.equal(matches('skills/a/SKILL.md', GLOBS.judged), true);
    assert.equal(matches('skills/a/b/c/d.mjs', GLOBS.judged), true);
    assert.equal(matches('rules/paths.md', GLOBS.judged), true);
    assert.equal(matches('.claude/hooks/exam-guard.mjs', GLOBS.locked), true);
    assert.equal(matches('.claude/hooks/exam-guard.test.mjs', GLOBS.locked), true);
  });

  // LockCi / edge
  it('should not match when only a part of the path fits the glob', () => {
    assert.equal(matches('rules/checks/note.md', GLOBS.judged), false);
    assert.equal(matches('docs/rules/paths.md', GLOBS.judged), false);
    assert.equal(matches('rules/paths.md.bak', GLOBS.judged), false);
    assert.equal(matches('skills-old/a.md', GLOBS.judged), false);
    assert.equal(matches('x/evals/a', GLOBS.locked), false);
    assert.equal(matches('.claude/hooks/exam-guard/x.mjs', GLOBS.locked), false);
  });

  // LockCi / edge
  it('should read regex characters as plain text when a glob holds them', () => {
    assert.equal(matches('.claude/settingsXjson', GLOBS.locked), false);
    assert.equal(matches('a+(b)[c]?.md', ['a+(b)[c]?.md']), true);
    assert.equal(matches('aa(b)[c].md', ['a+(b)[c]?.md']), false);
    assert.equal(matches('skills/line\nbreak/é x.md', GLOBS.judged), true);
  });
});

describe('lock verdict', () => {
  // LockCi / happy
  it('should be ok and list the files sorted when only one side changed', () => {
    assert.deepEqual(verdict(['skills/b/x', 'README.md', 'rules/a.md'], GLOBS), { ok: true, judged: ['rules/a.md', 'skills/b/x'], locked: [] });
    assert.deepEqual(verdict(['tools/exam/x.mjs', 'evals/a/b/prompt.md', 'docs/a.md'], GLOBS), { ok: true, judged: [], locked: ['evals/a/b/prompt.md', 'tools/exam/x.mjs'] });
    assert.deepEqual(verdict([], GLOBS), { ok: true, judged: [], locked: [] });
  });

  // LockCi / fail
  it('should not be ok when both sides have a file', () => {
    assert.deepEqual(verdict(['skills/a/SKILL.md', 'evals/a/x/prompt.md'], GLOBS), { ok: false, judged: ['skills/a/SKILL.md'], locked: ['evals/a/x/prompt.md'] });
  });

  // LockCi / edge
  it('should count a file as locked only when it matches both globs', () => {
    const both = { judged: ['skills/**'], locked: ['skills/exam/**'] };
    assert.deepEqual(verdict(['skills/exam/a'], both), { ok: true, judged: [], locked: ['skills/exam/a'] });
    assert.equal(verdict(['skills/exam/a', 'skills/b'], both).ok, false);
  });

  // LockCi / edge
  it('should give the same answer for any order and swap the sides with the globs when the files are random', () => {
    const rand = mulberry32(35);
    const pool = ['skills/a/SKILL.md', 'skills/b/c/d.mjs', 'rules/x.md', 'rules/checks/x.md', 'evals/a/b/prompt.md', 'tools/exam/z.mjs', 'tools/other.mjs', '.claude/settings.json', 'README.md', 'docs/é.md'];
    for (let i = 0; i < 300; i++) {
      const files = pool.filter(() => rand() < 0.3);
      const v = verdict(files, GLOBS);
      const label = JSON.stringify(files);
      assert.deepEqual(verdict(shuffle(files, rand), GLOBS), v, label);
      const swapped = verdict(files, { judged: GLOBS.locked, locked: GLOBS.judged });
      assert.deepEqual(swapped, { ok: v.ok, judged: v.locked, locked: v.judged }, label);
      assert.equal(v.ok, v.judged.length === 0 || v.locked.length === 0, label);
      for (const f of files) assert.equal(v.judged.includes(f) || v.locked.includes(f), matches(f, [...GLOBS.judged, ...GLOBS.locked]), f);
    }
  });
});

describe('lock command line', () => {
  // LockCi / happy
  it('should exit 0 with one JSON line when the changed files are on one side', () => {
    const r = cli(['skills/verify/SKILL.md', 'README.md']);
    assert.equal(r.code, 0, r.err);
    assert.equal(r.stdout.trim().split('\n').length, 1);
    assert.deepEqual(JSON.parse(r.stdout), { ok: true, judged: ['skills/verify/SKILL.md'], locked: [] });
  });

  // LockCi / fail
  it('should exit 1 and name both files and the fix when a skill and an exam file change together', () => {
    const r = cli(['skills/verify/SKILL.md', 'tools/exam/settings.json']);
    assert.equal(r.code, 1);
    assert.equal(JSON.parse(r.stdout).ok, false);
    assert.match(r.err, /skills\/verify\/SKILL\.md/);
    assert.match(r.err, /tools\/exam\/settings\.json/);
    assert.match(r.err, /own pull request/);
  });

  // PropLock / happy
  it('should exit 0 when only the proposer changes', () => {
    assert.deepEqual(JSON.parse(cli(['.claude/skills/improve/SKILL.md']).stdout), { ok: true, judged: ['.claude/skills/improve/SKILL.md'], locked: [] });
  });

  // PropLock / fail
  it('should exit 1 when the proposer changes together with its cases or the gate', () => {
    for (const path of ['evals/improve/one/prompt.md', 'tools/exam/gate.mjs', '.github/workflows/exam-gate.yml']) {
      const r = cli(['.claude/skills/improve/SKILL.md', path]);
      assert.equal(r.code, 1, path);
      assert.deepEqual(JSON.parse(r.stdout).locked, [path]);
    }
  });

  // PropLock / edge
  it('should not take another skill of .claude/ as judged when it changes with the exam', () => {
    assert.equal(cli(['.claude/skills/other/SKILL.md', 'tools/exam/gate.mjs']).code, 0);
  });

  // LockCi / fail
  it('should exit 2 when fewer distinct files arrive than GitHub reports', () => {
    assert.equal(cli(['README.md'], ['--expect', '2']).code, 2);
    assert.equal(cli(['README.md', 'README.md'], ['--expect', '2']).code, 2, 'the same line twice is one file');
    assert.equal(cli([], ['--expect', '1']).code, 2);
  });

  // LockCi / edge
  it('should accept more lines than files when a rename gives both paths', () => {
    assert.equal(cli(['docs/a.md', 'docs/b.md'], ['--expect', '1']).code, 0);
    assert.equal(cli(['skills/a/x.md', 'evals/a/x.md'], ['--expect', '1']).code, 1, 'a move from one side to the other touches both');
  });

  // LockCi / edge
  it('should exit 0 when no file changed and none is expected', () => {
    const r = cli([], ['--expect', '0']);
    assert.equal(r.code, 0, r.err);
    assert.equal(JSON.parse(r.stdout).ok, true);
  });

  // LockCi / fail
  it('should exit 2 when --expect is missing or not a number', () => {
    for (const args of [[], ['--expect'], ['--expect', 'x'], ['--expect', '-1'], ['--expect', '1.5'], ['--expect', '']]) {
      assert.equal(cli(['README.md'], args).code, 2, JSON.stringify(args));
    }
  });
});
