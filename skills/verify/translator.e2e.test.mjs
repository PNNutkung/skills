// E2E, ADR 0053: exit 3 of this CLI names the translator agent and its task.
// flags: defaults (REVIEW_PAGE_TRANSLATOR_ENABLED is unset); REVIEW_PAGE_LANGUAGE is ja.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OLD_RULES, SLUG, goodPlan, makeRepo } from './fixture.mjs';

const CLI = join(import.meta.dirname, 'verify.mjs');
const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('VERIFY_') && !k.startsWith('REVIEW_PAGE_') && k !== 'NODE_TEST_CONTEXT'));

describe('verify page translator', () => {
  // Translator / happy
  it('should name the translator and its task when the verify page waits for the copy', () => {
    const fx = makeRepo({});
    const env = { ...clean, VERIFY_FACTS_CHECK_ENABLED: 'false', ...OLD_RULES, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: `tr-${process.pid}`, REVIEW_PAGE_LANGUAGE: 'ja' };
    const cli = args => {
      const r = spawnSync(process.execPath, [CLI, ...args], { cwd: fx.repo, env, encoding: 'utf8' });
      return { code: r.status, out: JSON.parse(r.stdout.trim().split('\n').pop() || '{}') };
    };
    const { run } = cli(['open', '--slug', SLUG]).out;
    writeFileSync(join(run, 'plan.json'), JSON.stringify(goodPlan()));
    const r = cli(['run']);
    assert.equal(r.code, 3, JSON.stringify(r.out));
    assert.equal(r.out.translator?.agent, 'pnnutkung-skills:page-translator');
    assert.ok(r.out.translator.prompt.includes(join('docs', 'verify', `${SLUG}.md`)), r.out.translator.prompt);
    assert.ok(r.out.translator.prompt.includes(join(run, `${SLUG}.ja.md`)), r.out.translator.prompt);
  });
});
