// The proposer skill, the weekly text and the signals of this repo, and that users get none of it (ADR 0040).
// These tests read files of the repo; most call no code that can be mutated, so the Blank and Kill checks do not fit them.
// Run: node --test tools/improve/files.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isInternal } from '../exam/places.mjs';
import { parseLog, parseSignals, rowKey } from './format.mjs';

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
  it('should be off and have no trigger in the repo when the workflows are read', () => {
    assert.match(WEEKLY, /It is \*\*off\*\*/);
    for (const name of readdirSync(join(ROOT, '.github', 'workflows'))) assert.doesNotMatch(read('.github', 'workflows', name), /improve\.mjs|weekly\.md/, name);
  });

  // allow: Blank Timer
  // Timer / edge
  it('should say when it goes on and that it stays silent when nothing counts', () => {
    assert.match(WEEKLY, /only after 2 rounds .* and when Nut says so/);
    assert.match(WEEKLY, /gives no `pick`, end with no message\. Never merge/);
  });
});

describe('the signals of the old retros', () => {
  const { signals, errors } = parseSignals(read('docs', 'retro', 'signals.jsonl')), old = signals.filter(s => s.date < '2026-12-25' && !s.asked);

  // allow: Kill SigOld
  // SigOld / happy
  it('should be 99 good lines with a proof when the file is read', () => {
    assert.deepEqual(errors, []);
    assert.equal(old.length, 99);
  });

  // allow: Kill SigOld
  // SigOld / fail
  it('should hold no private text when the file is read', () => {
    assert.deepEqual(errors.filter(e => e.why.startsWith('private')), []);
    for (const s of signals) assert.doesNotMatch(s.text, /\bNut\b|transcript:/, s.proof);
  });

  // allow: Kill SigOld
  // SigOld / edge
  it('should belong to a row of the log when the date and the work are compared', () => {
    const rows = new Set(parseLog(read('docs', 'retro', 'log.md')).map(rowKey));
    assert.deepEqual(old.filter(s => !rows.has(rowKey(s))), []);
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
