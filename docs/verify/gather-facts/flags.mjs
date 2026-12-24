// FACTS_GUARD_ENABLED as the user sets it: the 2 hooks as processes, on a new repo with a branch that has no facts (ADR 0041).
//   node docs/verify/gather-facts/flags.mjs
// Prints what each hook did, and exits 1 when that does not fit the value of the flag, or when the value is not valid.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOKS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'hooks'), root = mkdtempSync(join(tmpdir(), 'facts-flag-'));
const git = (...a) => execFileSync('git', ['-c', 'user.name=Dev', '-c', 'user.email=dev@example.com', '-c', 'commit.gpgsign=false', ...a], { cwd: root });
git('init', '-q', '-b', 'main'); writeFileSync(join(root, 'a.js'), 'a\n'); git('add', '-A'); git('commit', '-qm', 'a'); git('checkout', '-qb', 'feat/x');
const hook = (name, input) => spawnSync('node', [join(HOOKS, name)], { input: JSON.stringify({ cwd: root, ...input }), env: { ...process.env, XDG_CACHE_HOME: join(root, '.cache') }, encoding: 'utf8' });
const remind = hook('facts-remind.mjs', { hook_event_name: 'SessionStart' }), guard = hook('facts-guard.mjs', { hook_event_name: 'PreToolUse', tool_name: 'Edit', tool_input: { file_path: join(root, 'a.js') } });
const value = process.env.FACTS_GUARD_ENABLED ?? '(not set)', on = value !== 'false', denied = /"permissionDecision":"deny"/.test(guard.stdout), reminded = /has no facts yet/.test(remind.stdout);
if (remind.status !== 0) { console.log(remind.stderr.trim()); console.log(guard.stdout.trim()); process.exit(1); }
console.log(`FACTS_GUARD_ENABLED ${value}: the edit is ${denied ? 'denied' : 'allowed'}, the reminder is ${reminded ? 'shown' : 'not shown'}`);
const right = denied === on && reminded === on;
console.log(right ? 'the 2 hooks follow the flag' : 'WRONG for this value');
process.exitCode = right ? 0 : 1;
