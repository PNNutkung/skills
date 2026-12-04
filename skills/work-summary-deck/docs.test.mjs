// Keeps SKILL.md, the example, the evals and the repo docs in step.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KINDS } from './spec.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const read = p => readFileSync(join(ROOT, p), 'utf8');
const SKILL = readFileSync(join(HERE, 'SKILL.md'), 'utf8');

test('should name every slide kind and both commands and stay under 16,000 bytes when SKILL.md is read (SkillDocs)', () => {
  for (const k of KINDS) assert.ok(SKILL.includes(`\`${k}\``), k);
  assert.match(SKILL, /spec\.mjs" check --spec/);
  assert.match(SKILL, /build_deck\.py" --spec/);
  assert.match(SKILL, /^description: "Use when /m);
  assert.ok(Buffer.byteLength(SKILL) <= 16000, `SKILL.md is ${Buffer.byteLength(SKILL)} bytes`);
});

test('should use every slide kind in the example when example-spec.json is read', () => {
  const kinds = new Set(JSON.parse(readFileSync(join(HERE, 'example-spec.json'), 'utf8')).slides.map(s => s.kind));
  assert.deepEqual([...kinds].sort(), [...KINDS].sort());
});

test('should keep evals for the skill when evals.json is read', () => {
  const evals = JSON.parse(readFileSync(join(HERE, 'evals.json'), 'utf8'));
  assert.ok(evals.length >= 3 && evals.every(e => e.skills.includes('work-summary-deck')));
});

test('should list the skill when README.md and the plugin manifests are read (Docs)', () => {
  assert.match(read('README.md'), /\| \[`work-summary-deck`\]\(skills\/work-summary-deck\) \|/);
  assert.match(JSON.parse(read('.claude-plugin/plugin.json')).description, /work-summary-deck/);
  assert.match(JSON.parse(read('.claude-plugin/marketplace.json')).plugins[0].description, /work-summary-deck/);
});
