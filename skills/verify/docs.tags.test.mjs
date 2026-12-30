// Keeps the verify and test-naming docs on tags and scenario groups, not ids in test names (ADR 0024 A18).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const skill = readFileSync(join(HERE, 'SKILL.md'), 'utf8');
const reference = readFileSync(join(HERE, 'reference.md'), 'utf8');
const naming = readFileSync(join(ROOT, 'rules/test-naming.md'), 'utf8');
const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');

describe('docs for tagged tests in scenario groups', () => {
  // Docs / happy
  // allow: Blank Docs
  it('should show a describe group with a tagged should/when test when reference.md explains the presets', () => {
    assert.match(reference, /describe\('[^']+', \(\) => \{\n\s+\/\/ AC1 \/ happy\n\s+it\('should [^']+ when [^']+'/);
    assert.match(naming, /describe\('<scenario or flow>'/);
  });

  // Docs / fail
  // allow: Blank Docs
  it('should not tell agents to put the id in the test name when the verify docs or the naming rule change', () => {
    assert.doesNotMatch(skill + reference, /Name tests with the id/);
    assert.doesNotMatch(skill + reference, /should export rows when asked \(AC1\)/);
  });

  // Docs / edge
  it('should list the flag in SKILL.md and the README flags table when the preset tag flag exists', () => {
    assert.match(skill, /VERIFY_PRESET_TAG_ENABLED/);
    assert.match(readme, /^\| `VERIFY_PRESET_TAG_ENABLED` \| `true` \\\| `false` \| `true` \|/m);
  });
});
