// Keeps SKILL.md, the CLI, the hook and the repo docs in step.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const read = f => readFileSync(join(HERE, f), 'utf8');
const skill = read('SKILL.md');

test('should keep the name and a quoted description when SKILL.md changes', () => {
  assert.match(skill, /^---\nname: definition-of-done\ndescription: "[^"]+"\n---/);
});

test('should name only dod.mjs subcommands that exist when SKILL.md shows a command', () => {
  const header = read('dod.mjs');
  const named = new Set([...skill.matchAll(/dod\.mjs"? ([a-z-]+)/g)].map(m => m[1]));
  for (const cmd of named) assert.match(header, new RegExp(`'${cmd}'`), cmd);
  for (const cmd of ['open', 'check', 'render', 'ticket-check', 'tools', 'export', 'adr', 'adr-check', 'adrs', 'approve', 'close']) assert.ok(skill.includes(cmd), cmd);
});

test('should link files that exist when SKILL.md links a relative path', () => {
  for (const [, link] of skill.matchAll(/\]\((\.\.?\/[^)#]+)\)/g)) assert.ok(existsSync(join(HERE, link)), link);
});

test('should list the skill and its guardrail when the repo docs describe them', () => {
  assert.match(readFileSync(join(ROOT, 'README.md'), 'utf8'), /\[`definition-of-done`\]\(skills\/definition-of-done\)/);
  const rules = readFileSync(join(ROOT, 'rules', 'README.md'), 'utf8');
  assert.match(rules, /hooks\/dod-guard\.mjs[^\n]*DOD_GUARD_ENABLED=true/);
  assert.match(rules, /hooks\/dod-adr-sync\.mjs[^\n]*DOD_ADR_TOUCHES_SYNC_ENABLED=false/);
  assert.match(rules, /pre-commit[^\n]*DOD_ADR_PRECOMMIT_HOOK_ENABLED=false/);
  assert.match(rules, /ask-dont-assume\.md[^\n]*definition-of-done/);
  assert.match(readFileSync(join(ROOT, '.claude-plugin', 'plugin.json'), 'utf8'), /definition-of-done/);
});

test('should have an eval for each behavior the user cares most about when the evals change', () => {
  const evals = JSON.parse(read('evals.json')).flatMap(e => e.expected_behavior).join('\n');
  for (const re of [/unconfirmed/, /never runs approve/, /never creates a ticket/, /A, B, C/, /required sections|five required/, /questions\.md/, /adr-check/, /only the ADR/]) assert.match(evals, re);
});

test('should explain the ADR path when SKILL.md describes the grill and the hand-off', () => {
  for (const re of [/questions\.md/, /one pro and one con/, /touches/, /<run>\/dod\.json/, /DOD_ADR_PRECOMMIT_HOOK_ENABLED=false/, /dodFile/, /do not edit/i]) assert.match(skill, re, String(re));
});

// SkillDoc / happy
test('should tell the agent to use open --resume after an expiry when SKILL.md describes the session', () => {
  assert.match(skill, /dod\.mjs"? open[^\n]*--resume/);
  assert.match(skill, /expir[^\n]*\n?[^\n]*--resume|--resume[^\n]*expir/i);
});

// SkillDoc / fail
test('should forbid copying the old run by hand when SKILL.md explains open --resume', () => {
  const para = skill.split(/\n\s*\n/).find(p => p.includes('--resume'));
  assert.ok(para, 'a paragraph names --resume');
  assert.match(para, /by hand/i);
});

// SkillDoc / edge
test('should list DOD_RESUME_ENABLED with its default when the README flags table and the dod.mjs header describe the flags', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /^\| `DOD_RESUME_ENABLED` \| `true` \\\| `false` \| `true` \|[^\n]*--resume/m);
  assert.match(read('dod.mjs').split('\nimport ')[0], /open [^\n]*--resume/);
});

// Grill / happy
// allow: Blank Grill
test('should tell the agent what to ask and what to decide itself when SKILL.md describes the grill', () => {
  const grill = skill.split(/^## /m).find(part => part.startsWith('3. '));
  for (const re of [/Ask only[^\n]*looks[^\n]*design[^\n]*scope[^\n]*money[^\n]*cannot be undone/, /`matters:`/, /decide yourself[^\n]*`D<n>`/, /never hide a decision/i, /`D3 B`/, /DOD_DECIDED_LIST_ENABLED=false/]) assert.match(grill, re, String(re));
  const block = /```\n {2}Q4: [\s\S]*?```/.exec(grill)?.[0] ?? '';
  assert.match(block, /\n {2}matters: scope\n/);
  assert.match(block, /\n {2}D1: [^\n]+\n[\s\S]*\n {2}decided: [A-Z], \S/);
  assert.match(skill, /"kind": "decided", "ref": "D1"/);
});

// Grill / happy
// allow: Blank Grill
test('should give DOD_DECIDED_LIST_ENABLED its default when the README flags table lists it', () => {
  assert.match(readFileSync(join(ROOT, 'README.md'), 'utf8'), /^\| `DOD_DECIDED_LIST_ENABLED` \| `true` \\\| `false` \| `true` \|/m);
  assert.match(read('dod.mjs').split('\nimport ')[0], /DOD_DECIDED_LIST_ENABLED/);
});

// Grill / happy
// allow: Blank Grill
test('should point the rule at the list when ask-dont-assume says what to ask', () => {
  const rule = readFileSync(join(ROOT, 'rules', 'ask-dont-assume.md'), 'utf8').split('\n').find(l => l.includes('ask-dont-assume/judgment-only'));
  assert.match(rule, /looks[^\n]*design[^\n]*scope[^\n]*money[^\n]*undone/);
  assert.match(rule, /D1/);
});
