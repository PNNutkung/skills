// Tests that SKILL.md is true to the code (ADR 0038): its commands exist, and its templates pass the checks of wiki.mjs.
//   node --test skills/wiki/skill.test.mjs
import { it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BARE, copy, commit, feature, file, get, git, ok, put, refused, run } from './fixtures/repos.mjs';

const SKILL = readFileSync(new URL('./SKILL.md', import.meta.url), 'utf8');
const FENCES = SKILL.split(/^```.*\n/m).filter((_, i) => i % 2 === 1);
const NOTE = FENCES.find(t => t.startsWith('## Goal')), PAGE = FENCES.find(t => t.startsWith('---\n'));
const BOX_SIGNS = /[■□▶●]/; // the signs of the chat form of Kigou; in Markdown they are headings and lists

// Skill / fail
// allow: Kill Skill
it('should name each command that exists, and no other, when SKILL.md tells what to run', () => {
  const named = [...new Set([...SKILL.matchAll(/wiki\.mjs"? ([a-z]+)/g)].map(m => m[1]))].sort();
  const { out } = run(copy(BARE), ['no-such-command']);
  const real = out.errors[0].match(/wiki\.mjs (\S+)/)[1].split('|');
  assert.deepEqual(named, real.sort());
});

// Skill / edge
it('should give the headings of SKILL.md as the template when a branch has no note yet', () => {
  const { out } = run(feature(), ['note']);
  const heads = text => text.split('\n').filter(l => l.startsWith('## '));
  assert.deepEqual(heads(NOTE), heads(out.template));
});

// Style / happy
it('should take the note and the page of SKILL.md as they are when their files exist', () => {
  const root = feature();
  for (const f of ['.github/workflows/test.yml', 'rules/checks/run-tests.mjs', 'rules/checks/test-time.mjs']) put(root, f, 'x\n');
  commit(root, 'files');
  assert.deepEqual(ok(root, 'page', '--name', 'ci', '--body', file(PAGE)).warnings, []);
  assert.deepEqual(ok(root, 'note', '--body', file(NOTE)).warnings, []);
  assert.deepEqual(ok(root, 'check').errors, []);
});

// Style / fail
it('should refuse the note template when no line of it is filled in', () => {
  const root = feature();
  const { template } = run(root, ['note']).out;
  assert.match(refused(run(root, ['note', '--body', file(template)])), /has no text/);
});

// Style / edge
// allow: Kill Style
it('should make plain Markdown with no box signs when init and page write files', () => {
  const root = copy(BARE);
  const { created } = ok(root, 'init');
  for (const f of [...created, 'AGENTS.md']) assert.doesNotMatch(get(root, f), BOX_SIGNS, f);
  assert.match(get(root, 'docs/wiki/README.md'), /One fact on each line\. Use → for a result and ※ for a side note\./);
  assert.doesNotMatch(SKILL, BOX_SIGNS);
});

// Ask / fail
it('should tell to ask the user and make no file when a note is written before the user said yes', () => {
  const root = copy(BARE);
  for (const args of [['note', '--body', file(NOTE)], ['page', '--name', 'ci', '--body', file(PAGE)], ['index']]) assert.match(refused(run(root, args)), /ask the user/, args[0]);
  assert.equal(git(root, 'status', '--porcelain'), '');
});
