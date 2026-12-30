// e2e: verify.mjs run writes the review page of docs/verify/<slug>.md into the verify run folder, never into the repo (ADR 0025).
// VERIFY_REVIEW_HTML_ENABLED=false writes no page and adds no field; a bad value stops every command with exit 2.
// flags: defaults (no VERIFY_ flag is set except the one under test)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OLD_RULES, SLUG, goodPlan, makeRepo } from './fixture.mjs';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'verify.mjs');
const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('VERIFY_') && k !== 'NODE_TEST_CONTEXT'));

function fixture(cliPath = CLI, extra = {}) {
  const fx = makeRepo({});
  // English pages unless a test drops REVIEW_PAGE_LANGUAGE (undefined: the default th) or sets it
  const env = { ...clean, VERIFY_FACTS_CHECK_ENABLED: 'false', ...OLD_RULES, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: `html-${Math.random().toString(16).slice(2)}`, REVIEW_PAGE_LANGUAGE: 'en', ...extra };
  const cli = (args, extra = {}) => {
    const all = Object.fromEntries(Object.entries({ ...env, ...extra }).filter(([, v]) => v !== undefined));
    const r = spawnSync(process.execPath, [cliPath, ...args], { cwd: fx.repo, env: all, encoding: 'utf8' });
    return { code: r.status, out: JSON.parse(r.stdout.trim().split('\n').pop() || '{}'), stderr: r.stderr };
  };
  const o = cli(['open', '--slug', SLUG]);
  assert.equal(o.code, 0, JSON.stringify(o));
  writeFileSync(join(o.out.run, 'plan.json'), JSON.stringify(goodPlan()));
  return { ...fx, cli, run: o.out.run };
}

describe('verify review page', () => {
  // Pages / happy
  it('should write the verify page into the run folder when run writes docs/verify', () => {
    const fx = fixture();
    const r = fx.cli(['run']);
    assert.equal(r.out.page, join(fx.run, `${SLUG}.html`), JSON.stringify(r.out));
    assert.ok(readFileSync(r.out.page, 'utf8').includes('<h2 id="ac1">AC1'));
    // no page in the repo (NoGit)
    assert.ok(!readdirSync(join(fx.repo, 'docs', 'verify')).some(f => f.endsWith('.html')));
  });

  // Flags / fail
  it('should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false', () => {
    const fx = fixture();
    const r = fx.cli(['run'], { VERIFY_REVIEW_HTML_ENABLED: 'false' });
    assert.equal(r.out.page, undefined);
    assert.ok(!readdirSync(fx.run).some(f => f.endsWith('.html')));
  });

  // Alone / fail
  it('should warn and write no page when the skill is installed without the review-page skill', () => {
    const alone = mkdtempSync(join(tmpdir(), 'verify-alone-'));
    cpSync(join(dirname(CLI), '..'), join(alone, 'skills'), { recursive: true });
    rmSync(join(alone, 'skills', 'review-page'), { recursive: true, force: true }); // the skills CLI copies only the named skill folders
    // lib/outcome is a hard import of verify (ADR 0029 A13); the review-page skill stays out
    cpSync(join(dirname(CLI), '..', '..', 'lib', 'outcome'), join(alone, 'lib', 'outcome'), { recursive: true });
    // a temp copy writes no coverage: its records would count as this repo's verify files (same path suffix), with other block numbers;
    // an empty value, as node's spawn puts back a missing NODE_V8_COVERAGE
    const fx = fixture(join(alone, 'skills', 'verify', 'verify.mjs'), { NODE_V8_COVERAGE: '' });
    const r = fx.cli(['run']);
    assert.equal(r.out.pageWarning, 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page', JSON.stringify(r.out));
    assert.ok(!readdirSync(fx.run).some(f => f.endsWith('.html')));
  });

  // Flags / edge
  it('should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value', () => {
    const fx = fixture();
    const r = fx.cli(['run'], { VERIFY_REVIEW_HTML_ENABLED: 'True1' });
    assert.equal(r.code, 2);
    assert.match(JSON.stringify(r.out) + r.stderr, /VERIFY_REVIEW_HTML_ENABLED=True1 is not valid/);
  });

  // AllSkills / happy
  it('should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset', () => {
    const fx = fixture();
    const th = { REVIEW_PAGE_LANGUAGE: undefined };
    const first = fx.cli(['run'], th);
    assert.equal(first.code, 3, JSON.stringify(first.out));
    assert.deepEqual([first.out.ok, first.out.page, first.out.translate], [true, undefined, join(fx.run, `${SLUG}.th.md`)]);
    writeFileSync(join(fx.run, `${SLUG}.th.md`), '# ผล verify\n\nผ่าน\n');
    const r = fx.cli(['run'], th);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(r.out.pageWarning, undefined, JSON.stringify(r.out));
    assert.match(readFileSync(r.out.page, 'utf8'), /<html lang="th"[\s\S]*ผล verify/);
  });

  // BadValue / fail
  it('should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code', () => {
    const fx = fixture();
    const r = fx.cli(['run'], { REVIEW_PAGE_LANGUAGE: 'th-TH' });
    assert.equal(r.code, 2);
    assert.match(JSON.stringify(r.out) + r.stderr, /REVIEW_PAGE_LANGUAGE=\\"th-TH\\" is not valid/);
    assert.ok(!readdirSync(fx.run).some(f => f.endsWith('.html')));
  });
});
