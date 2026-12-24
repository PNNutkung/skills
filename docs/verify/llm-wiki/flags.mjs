// Verify helper of ADR 0038 (items Push, Private, Find, Gate): runs one hook, or the gate out of retro, as a process in a temp git repo with a wiki
// and code but no note, with the flags of this shell. Prints what it did; a flag value that is refused is printed and exits 1.
//   node docs/verify/llm-wiki/flags.mjs push|private|hint|gate
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../..'), what = process.argv[2];
const base = mkdtempSync(join(tmpdir(), 'wiki-flags-')), root = join(base, 'repo');
const env = { ...process.env, XDG_CACHE_HOME: join(base, 'cache') };
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8' });
const put = (f, t) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), t); };
const node = (args, input = '') => spawnSync(process.execPath, args, { cwd: root, env, input, encoding: 'utf8' });
const hook = (name, event) => node([join(REPO, 'hooks', `${name}.mjs`)], JSON.stringify({ cwd: root, ...event }));
const bash = command => ({ hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } });

const RUNS = {
  push: () => ['push refused for the missing note', /this branch has code and no work note/, hook('wiki-push-guard', bash('git push'))],
  private: () => {
    put('docs/wiki/a.md', `ask ${['someone', 'corp.io'].join('@')}\n`);
    return ['commit refused for private text', /a\.md:1 email address/, hook('wiki-private-guard', bash('git commit -am x'))];
  },
  hint: () => ['index named at session start', /read docs\/wiki\/index\.md before you start/, hook('wiki-hint', { hook_event_name: 'SessionStart' })],
  gate: () => {
    const flow = join(REPO, 'skills/dev-workflow/workflow.mjs');
    const { run } = JSON.parse(node([flow, 'open', '--slug', 'demo']).stdout || '{}');
    if (run) writeFileSync(join(run, 'state.json'), JSON.stringify({ slug: 'demo', step: 'retro', branch: 'feat/x' }));
    put('docs/retro/log.md', '| date | work | sessions |\n|---|---|---|\n| d | feat/x | 1 |\n');
    return ['end of the work refused for the missing note', /this branch has no work note/, node([flow, 'next'])];
  },
};
try {
  mkdirSync(root);
  git('init', '-q', '-b', 'main');
  for (const [k, v] of [['user.name', 'Dev'], ['user.email', 'dev@example.com'], ['commit.gpgsign', 'false']]) git('config', k, v);
  put('a.js', '1\n');
  const init = spawnSync(process.execPath, [join(REPO, 'skills/wiki/wiki.mjs'), 'init'], { cwd: root, encoding: 'utf8', env: { PATH: process.env.PATH, HOME: base } });
  if (init.status !== 0) throw new Error(init.stdout);
  git('add', '-A'); git('commit', '-qm', 'one'); git('checkout', '-qb', 'feat/x');
  put('a.js', '2\n'); git('commit', '-qam', 'two');
  const [name, sign, r] = RUNS[what]();
  const text = `${r.stdout}${r.stderr}`, bad = /\w+=\S* is not valid: use true or false/.exec(text);
  console.log(bad ? bad[0] : `${name}: ${sign.test(text)}`);
  if (process.env.SHOW) console.log(text);
  process.exitCode = bad ? 1 : 0;
} finally { rmSync(base, { recursive: true, force: true }); }
