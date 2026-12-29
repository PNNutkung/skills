// The docs name the commands that pick free numbers, in place of the look by hand (ADR 0051).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = p => readFileSync(join(ROOT, p), 'utf8');
const DOD = 'skills/definition-of-done/SKILL.md', WORKFLOW = 'skills/dev-workflow/SKILL.md';

describe('an agent reads how to get a free number', () => {
  // Docs / happy
  // allow: Blank Docs
  it('should name the command when either skill says how a number is picked', () => {
    for (const file of [DOD, WORKFLOW]) assert.match(read(file), /dod\.mjs"? (numbers|renumber)\b/, file);
  });

  // Docs / happy
  // allow: Blank Docs
  it('should name renumber when dev-workflow says what to do after another pull request merged first', () => {
    const lines = read(WORKFLOW).split('\n').filter(l => /another (PR|pull request) merged first/.test(l));
    assert.equal(lines.length, 1);
    assert.match(lines[0], /dod\.mjs"? renumber\b/);
  });

  // Docs / fail
  // allow: Blank Docs
  it('should not tell the agent to read the open pull requests by hand when dev-workflow locks the plan', () => {
    const text = read(WORKFLOW);
    assert.match(text, /^## 3\. Lock$/m);
    assert.doesNotMatch(text, /gh pr list/);
    assert.doesNotMatch(text, /take the next free ones/);
  });

  // Docs / edge
  // allow: Blank Docs
  it('should stay under the size cap when both skill files name the commands', () => {
    for (const file of [DOD, WORKFLOW]) {
      const text = read(file);
      assert.ok(Buffer.byteLength(text, 'utf8') <= 16000, `${file} is ${Buffer.byteLength(text, 'utf8')} bytes`);
      assert.ok(text.split('\n').length <= 149, file);
    }
  });

  // Docs / edge
  // allow: Blank Docs
  it('should list DOD_FREE_NUMBERS_ENABLED with its default when the README describes the flags', () => {
    const flags = read('README.md').split(/^## /m).find(s => s.startsWith('Flags\n'));
    assert.match(flags, /^\| `DOD_FREE_NUMBERS_ENABLED` \| `true` \\\| `false` \| `true` \| \S/m);
  });

  // Docs / edge
  // allow: Blank Docs
  it('should describe both commands when the header of dod.mjs lists what it can do', () => {
    const header = read('skills/definition-of-done/dod.mjs').split('\nimport ')[0];
    assert.match(header, /^\/\/ {3}numbers /m);
    assert.match(header, /^\/\/ {3}renumber /m);
  });
});
