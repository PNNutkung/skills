// Test helper, not part of the skill: a throwaway git repo for perf entries (ADR 0014). main holds the slow tool (commit A);
// the checked-out feature branch holds the fast one (commit B), so the merge base with main is A.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const PERF_SLUG = 'perf-demo';
export const SLOW_SEC = 0.3;
export const FAST_SEC = 0.05;
export const TOOL_LINE = 'tool ran';
export const TOOL_RUN = 'bash tool.sh';
const FEATURE = 'feature';

export const toolScript = sec => `sleep ${sec}\necho '${TOOL_LINE}'\n`;

/** items: [{ id, text }] -> the ADR with those DoD items, booked on [cloud]. */
export const perfAdr = items => `---
dod: ${PERF_SLUG}
---
# 1. Perf demo

## Definition of done

${items.map(i => `- [ ] ${i.id} (happy): ${i.text} (A1)`).join('\n')}

- verify env: [cloud] this container
`;

/** -> { base, repo, cache, baseSha, headSha }. after: seconds the HEAD tool sleeps. */
export function makePerfRepo(items, { before = SLOW_SEC, after = FAST_SEC } = {}) {
  const base = mkdtempSync(join(tmpdir(), 'verify-perf-'));
  const repo = join(base, 'repo');
  mkdirSync(join(repo, 'docs', 'adr'), { recursive: true });
  const git = (...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { cwd: repo, encoding: 'utf8' }).trim();
  writeFileSync(join(repo, 'docs', 'adr', '0001-perf-demo.md'), perfAdr(items));
  writeFileSync(join(repo, 'tool.sh'), toolScript(before));
  git('init', '-q', '-b', 'main');
  git('add', '.');
  git('commit', '-qm', 'A: slow tool');
  const baseSha = git('rev-parse', 'HEAD');
  git('checkout', '-qb', FEATURE);
  // the marker line keeps commit B a real change when both sides sleep the same
  writeFileSync(join(repo, 'tool.sh'), `${toolScript(after)}# B\n`);
  git('commit', '-qam', 'B: fast tool');
  return { base, repo, cache: join(base, 'cache'), baseSha, headSha: git('rev-parse', 'HEAD'), git };
}

/** A perf run entry for item id on the fixture tool. */
export const perfEntry = (id, perf, extra = {}) => ({
  id, env: 'cloud', run: TOOL_RUN, expect: TOOL_LINE,
  perf: { limiter: 'the sleep in tool.sh', matters: 'every caller waits for the tool', ...perf }, ...extra,
});
