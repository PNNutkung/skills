// The proposer skill and the weekly text of this repo, and that users get none of it (ADR 0040).
// These tests read files of the repo and call no code of tools/improve, so the Blank check does not fit them.
// Run: node --test tools/improve/files.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isInternal } from '../exam/places.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (...parts) => readFileSync(join(ROOT, ...parts), 'utf8');
const SKILL = read('.claude', 'skills', 'improve', 'SKILL.md'), WEEKLY = read('tools', 'improve', 'weekly.md');
const HERE = readdirSync(join(ROOT, 'tools', 'improve'));
const code = HERE.filter(n => n.endsWith('.mjs') && !n.endsWith('.test.mjs')).map(n => read('tools', 'improve', n)).join('\n');

describe('the proposer', () => {
  // allow: Blank Prop
  // allow: Kill Prop
  // Prop / happy
  it('should be internal and under 4,000 bytes when its file is read', () => {
    assert.ok(isInternal(SKILL));
    assert.ok(Buffer.byteLength(SKILL) < 4000, `${Buffer.byteLength(SKILL)} bytes`);
    for (const word of ['**Cut**', '**Add**', '**Nothing**', 'at most one `SKILL.md`']) assert.ok(SKILL.includes(word), word);
  });

  // allow: Blank Prop
  // allow: Kill Prop
  // Prop / fail
  it('should forbid the exam, the hidden cases and the merge when its text is read', () => {
    for (const rule of [/Never touch `evals\/`, `tools\/`/, /Never open, ask for or guess the hidden cases/, /You never merge/]) assert.match(SKILL, rule);
    assert.doesNotMatch(SKILL, /skills-exam/);
  });

  // allow: Blank Prop
  // allow: Kill Prop
  // Prop / edge
  it('should name only commands that exist when it tells what to run', () => {
    const commands = [...SKILL.matchAll(/improve\.mjs (\w+)/g)].map(m => m[1]);
    assert.ok(commands.length >= 3);
    for (const name of commands) assert.match(read('tools', 'improve', 'improve.mjs'), new RegExp(`^  ${name}: \\{ run`, 'm'), name);
  });
});

describe('the weekly task', () => {
  // allow: Blank Timer
  // Timer / happy
  it('should give the time in Thailand and in UTC when its text is read', () => {
    assert.match(WEEKLY, /Monday 08:49, Thai time \(`49 1 \* \* 1` in UTC\)/);
    assert.match(WEEKLY, /\.claude\/skills\/improve\/SKILL\.md/);
  });

  // allow: Blank Timer
  // Timer / fail
  it('should be on and have no trigger in the repo when the workflows are read', () => {
    assert.match(WEEKLY, /It is \*\*on\*\*/);
    for (const name of readdirSync(join(ROOT, '.github', 'workflows'))) assert.doesNotMatch(read('.github', 'workflows', name), /improve\.mjs|weekly\.md/, name);
  });

  // allow: Blank Timer
  // Timer / edge
  it('should stay silent when nothing counts and ask before it pays for an exam', () => {
    assert.match(WEEKLY, /Before any paid exam, ask Nut with one decision card, in Thai: .* budget in USD .* wait\./m);
    assert.match(WEEKLY, /`turn` is `null`: end with no message\./);
  });

  // allow: Blank Docs
  // Docs / happy
  it('should have a step for each kind of turn when the weekly text is read', () => {
    for (const kind of ['refresh', 'cut', 'problem']) assert.ok(WEEKLY.includes(`\`${kind}\`: `), kind);
    assert.match(WEEKLY, /`next --skip refresh`/);
  });

  // allow: Blank Docs
  // Docs / fail
  it('should put the question about money before the exam work when the steps are read in order', () => {
    const asks = WEEKLY.indexOf('Before any paid exam, ask Nut'), works = WEEKLY.indexOf('Only after Nut approves, ask the exam session');
    assert.ok(asks > 0 && works > asks, `${asks}, ${works}`);
    assert.match(WEEKLY, /never read hidden cases/);
  });

  // allow: Blank Docs
  // Docs / edge
  it('should name only flags and commands that exist when the exam README tells how to refresh', () => {
    const text = read('tools', 'exam', 'README.md').split('## Refresh the cases')[1].split('\n## ')[0], exam = read('tools', 'exam', 'exam.mjs');
    const commands = [...text.matchAll(/exam\.mjs ([\w-]+)/g)].map(m => m[1]);
    assert.ok(commands.includes('refresh') && commands.includes('bare'), commands.join());
    for (const name of commands) assert.match(exam, new RegExp(`^  '?${name}'?: \\{ run`, 'm'), name);
    for (const flag of ['--hidden', '--skill', '--new']) assert.ok(text.includes(flag), flag);
  });
});

describe('the steps after a merge', () => {
  const README = read('tools', 'improve', 'README.md');

  // allow: Blank Docs
  // Docs / happy
  it('should tell how to name the 2 lines and what each state means when the README is read', () => {
    assert.match(README, /"lost": \["[^"]+\.jsonl:\d+", "[^"]+\.jsonl:\d+"\]/);
    for (const state of ['watching', 'solved', 'came back', 'came back 2 times']) assert.ok(README.includes(`- **${state}**: `), state);
  });

  // allow: Blank Docs
  // Docs / fail
  it('should tell Nut about a problem with 2 failed fixes when the run could end with no message', () => {
    const tells = WEEKLY.indexOf('has a `why`, 2 merged fixes came back: tell Nut'), ends = WEEKLY.indexOf('end with no message');
    assert.ok(tells > 0 && ends > tells, `${tells}, ${ends}`);
  });

  // allow: Blank Docs
  // Docs / edge
  it('should name the numbers of the code when the README explains the cost', () => {
    const cost = read('tools', 'improve', 'cost.mjs');
    assert.match(cost, /PAUSE_MAX = 30 \* MINUTE/);
    assert.match(cost, /WEIGHTS = \{ input: 1, output: 5, write5m: 1\.25, write1h: 2, read: 0\.05 \}/);
    assert.match(README, /more than 30 minutes counts as 0/);
    assert.match(README, /input 1, output 5, cache write 1\.25 or 2, cache read 0\.05/);
  });
});

describe('what users get', () => {
  // allow: Blank NoShip
  // NoShip / happy
  it('should not name the proposer when the plugin manifest and the hooks are read', () => {
    for (const file of [['.claude-plugin', 'plugin.json'], ['hooks', 'hooks.json']]) assert.doesNotMatch(read(...file), /improve|signals/, file.join('/'));
  });

  // allow: Blank NoShip
  // NoShip / fail
  it('should use no code of tools/improve when a file that is shipped or examines is read', () => {
    for (const folder of ['skills', 'hooks', 'tools/exam']) {
      const files = readdirSync(join(ROOT, folder), { recursive: true }).filter(n => n.endsWith('.mjs'));
      for (const name of files) assert.doesNotMatch(read(folder, name), /tools\/improve|\.\.\/improve\//, `${folder}/${name}`);
    }
  });

  // allow: Blank NoShip
  // NoShip / edge
  it('should have no flag when the README is read', () => assert.doesNotMatch(read('README.md'), /\bIMPROVE_[A-Z]/));
});

describe('what CI runs', () => {
  // allow: Blank CiFree
  // CiFree / happy
  it('should run the check of the signals against the base when a pull request is tested', () => {
    assert.match(read('.github', 'workflows', 'test.yml'), /run: node tools\/improve\/signals\.mjs check --base "origin\//);
  });

  // allow: Blank CiFree
  // CiFree / fail
  it('should start no model and call no GitHub when the code is read', () => {
    assert.doesNotMatch(code, /plugin eval|ANTHROPIC|child_process|\bfetch\(|github\.mjs/);
  });
});
