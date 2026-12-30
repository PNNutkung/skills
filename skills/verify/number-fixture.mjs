// Test helper, not part of the skill: a fixture run for the numeric expect (ADR 0032) e2e tests, in-process on a perf fixture repo.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PERF_SLUG, makePerfRepo } from './perf-fixture.mjs';
import { main } from './verify.mjs';
import { OLD_RULES } from './fixture.mjs';

const SESSION = 'number-sess';
export const KPI_WHY = 'three months at about 600k a day is about 55.8M';
export const NODE_WHY = 'the merge keeps every source node; the source has about 6,348';
export const KPI = { from: '/total: ([\\d,]+)/', min: 50000000, max: 60000000, why: KPI_WHY };
export const VERIFY_FILE = repo => join(repo, 'docs', 'verify', `${PERF_SLUG}.md`);

// ADR 0041: these tests have no facts to read, so the facts check is off here; no test of that branch imports this fixture
// allow: NoData A7
/** Opens a run on a fixture whose ADR lists ids; -> { cli, plan, md, sec, base, repo, run }. */
export async function opened(ids) {
  const fx = makePerfRepo(ids.map(id => ({ id, text: `${id} holds` })));
  const env = { PATH: process.env.PATH, VERIFY_FACTS_CHECK_ENABLED: 'false', HOME: fx.base, ...OLD_RULES, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: SESSION, VERIFY_REVIEW_HTML_ENABLED: 'false' };
  const cli = (argv, extra = {}) => main(argv, { env, cwd: fx.repo, ...extra });
  const o = await cli(['open', '--slug', PERF_SLUG]);
  assert.equal(o.code, 0, JSON.stringify(o.out));
  const md = () => readFileSync(VERIFY_FILE(fx.repo), 'utf8');
  return {
    ...fx, cli, md, run: o.out.run,
    plan: entries => writeFileSync(join(o.out.run, 'plan.json'), JSON.stringify({ items: entries })),
    sec: id => md().slice(md().indexOf(`## ${id}\n`)).split(/\n(?=## )/)[0],
  };
}
export const prints = text => `printf '%s\\n' '${text}'`;
export const kpi = (id, total, more = {}) => ({ id, env: 'cloud', run: prints(`total: ${total}`), expect: 'total:', number: KPI, ...more });
export const nodes = (id, count, number, more = {}) => ({ id, env: 'cloud', run: prints(`nodes: ${count}`), expect: 'nodes:', number: { from: '/nodes: ([\\d,]+)/', why: NODE_WHY, ...number }, ...more });
