// The docs of the question loop say what the commands do, and the reply rule names them (ADR 0033, Docs and Rule).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

describe('docs of the question loop', () => {
  const root = fileURLToPath(new URL('../../', import.meta.url)), at = name => readFileSync(join(root, name), 'utf8');

  // Docs / fail
  // allow: Blank Docs
  it('should send the agent to the new commands when the other skills describe their pages', () => {
    const dod = at('skills/definition-of-done/SKILL.md'), flow = at('skills/dev-workflow/SKILL.md');
    assert.match(dod, /review-page\.mjs" answers <run>\/questions\.md --line/);
    assert.match(dod, /approval --line 'Ticket A #<code>'/);
    assert.match(flow, /board\.<lang>\.json/);
    assert.match(flow, /`dod\.mjs plan --dod <dod\.json> --merge`/);
    assert.match(flow, /interface\.html/);
  });

  // Docs / edge
  // allow: Blank Docs
  it('should say that the skill works alone when README lists it', () => {
    assert.match(at('README.md'), /^\| \[`review-page`\][^\n]*saves the answers, alone, with no DoD session/m);
  });

  // Rule / happy
  // allow: Blank Rule
  it('should ask for a page when the reply rule speaks of a question round', () => {
    const lines = at('rules/reply-style.md').split('\n').filter(l => l.includes('rule: reply-style/question-page'));
    assert.equal(lines.length, 1, 'one line');
    assert.match(lines[0], /questions with options goes to the user as a page that `skills\/review-page\/review-page\.mjs page` writes/);
  });

  // Rule / fail
  // allow: Blank Rule
  it('should name what checks the rule when the enforcer list covers it', () => {
    assert.deepEqual(JSON.parse(at('rules/enforcers.json'))['reply-style/question-page'].status, 'partial');
  });

  // Rule / edge
  // allow: Blank Rule
  it('should point to a file that is there when the rule names the command', () => {
    assert.ok(existsSync(join(root, 'skills/review-page/review-page.mjs')));
  });
});
