// The two flags of ADR 0044 as they are set now, on a sample repo. verify.mjs runs each mode 3 times: unset, false and an invalid value.
//   node docs/verify/fewer-waits/flags.mjs rounds   WORKFLOW_ONE_PAGE_ROUNDS_ENABLED: what the step lock asks for
//   node docs/verify/fewer-waits/flags.mjs merge    WORKFLOW_EARLY_MERGE_ENABLED: the real hook and merge-check at the step done (the GitHub answers are made up)
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { main } from '../../../skills/dev-workflow/workflow.mjs';
import { readState, writeState } from '../../../skills/dev-workflow/io.mjs';
import { ADR, ADR_FILE, PR, SLUG, historyRepo, mergeRepo } from '../../../skills/dev-workflow/fixtures/merge.mjs';

const HOOK = resolve(import.meta.dirname, '../../../hooks/workflow-guard.mjs');
const isOn = name => !/^false$/i.test(process.env[name] ?? '');
/** the flag of this mode, when the caller set it */
const given = name => (process.env[name] === undefined ? {} : { [name]: process.env[name] });
const checks = [];
const check = (what, got, want) => { checks.push(got === want); console.log(`${what}: ${got}${got === want ? '' : ` (expected ${want})`}`); };
/** Stops with the message of the tool when the flag value is not valid. */
const stopOn = r => { if (r.code === 2) { console.log(JSON.stringify(r.out)); process.exitCode = 2; } return r.code === 2; };

async function rounds() {
  const name = 'WORKFLOW_ONE_PAGE_ROUNDS_ENABLED', fx = historyRepo({ 'README.md': 'demo\n' });
  try {
    const env = { PATH: process.env.PATH, HOME: fx.dir, XDG_CACHE_HOME: join(fx.dir, 'cache'), REVIEW_PAGE_LANGUAGE: 'en', ...given(name) };
    const call = argv => main(argv, { env, cwd: fx.repo, gh: () => { throw new Error('no gh'); }, dodMjs: '/none' });
    const opened = await call(['open', '--slug', SLUG]);
    if (stopOn(opened)) return;
    const { run } = opened.out, dod = join(fx.dir, 'dod.json');
    writeFileSync(dod, JSON.stringify({ slug: SLUG, items: [{ id: 'Calc' }] }));
    writeState(run, { ...readState(run), step: 'lock', dod });
    mkdirSync(dirname(join(fx.repo, ADR_FILE)), { recursive: true });
    writeFileSync(join(fx.repo, ADR_FILE), ADR);
    const next = await call(['next']), asksPlan = /dod\.mjs"? plan\b/.test((next.out.errors ?? []).join('\n'));
    check('the lock asks for one approved plan page', asksPlan, isOn(name));
    check('step after next', readState(run).step, isOn(name) ? 'lock' : 'tdd');
  } finally { fx.done(); }
}

async function merge() {
  const name = 'WORKFLOW_EARLY_MERGE_ENABLED', fx = mergeRepo();
  try {
    const env = { ...fx.env, ...given(name) };
    const hook = command => {
      const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: fx.repo }), env, encoding: 'utf8' });
      return r.stdout ? 'refused' : 'allowed';
    };
    const commands = ['gh pr merge 11 --squash', 'gh api -X PUT repos/o/r/pulls/11/merge'];
    const before = commands.map(hook), r = await fx.check([], { env: given(name) });
    if (stopOn(r)) return;
    commands.forEach((c, i) => check(`before merge-check: ${c}`, before[i], isOn(name) ? 'refused' : 'allowed'));
    check(`merge-check of ${PR}`, r.out.ok ? 'may merge' : r.out.reasons.join('; ').replace(/ \(.*/, ''), isOn(name) ? 'may merge' : 'merge-check is off');
    for (const c of commands) check(`after merge-check: ${c}`, hook(c), 'allowed');
  } finally { fx.done(); }
}

await { rounds, merge }[process.argv[2]]();
if (!process.exitCode) {
  const ok = checks.every(Boolean);
  console.log(`verdict: ${ok ? 'pass' : 'fail'}`);
  process.exitCode = ok ? 0 : 1;
}
