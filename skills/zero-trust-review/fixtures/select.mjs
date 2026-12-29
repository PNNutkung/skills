// Shared fixtures for the tests of the coverage choice in mutate.mjs and of a stopped test run (ADR 0046). Not a test file itself.
// The repo and its tests are the ones of the mutation skill's fixtures (JavaScript: no python needed); main() of mutate.mjs runs in this process.
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { ADD, SRC, SUB, WEAK_BODY, covRepo, importing, logged, mutantRuns, unrelated } from '../../mutation/fixtures/coverage.mjs';
import { DIRECT_RUNNER, NODE_CMD } from '../../mutation/fixtures/repo.mjs';
export { realTemp } from '../../mutation/fixtures/coverage.mjs';
export { commit, git } from '../../mutation/fixtures/repo.mjs';
import { main } from '../mutate.mjs';

export { ADD, DIRECT_RUNNER, NODE_CMD, SRC, SUB, WEAK_BODY, covRepo, importing, logged, mutantRuns, unrelated };
export const MODE = 'ZT_MUTATION_SELECT_MODE', ROUNDS = 'ZT_MUTATION_ROUNDS_MAX';
export const PIN = 'test/pin.test.mjs', WEAK = 'test/weak.test.mjs', IDLE = 'test/idle.test.mjs', LOOSE = 'test/loose.test.mjs';
export const pin = importing('pin', 'assert.equal(add(2, 1), 3);');
export const weak = importing('weak', WEAK_BODY);
/** names the mutated file nowhere and starts src/cli.mjs with an empty environment: neither coverage nor an import leads to it */
export const loose = body => logged('loose', `const cli = (...args) => Number(execFileSync('env', ['-i', process.execPath, fileURLToPath(new URL('../src/cli.mjs', import.meta.url)), ...args.map(String)], { encoding: 'utf8' }));
${body}`);

/** this process's environment with no ZT_ flag, no coverage folder of a gate that runs this file, and `flags` */
export const envWith = (flags = {}) => ({ ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(ZT_|MUTATION_COVER_)/.test(k))), ...flags });
export const DIRECT = ['--runner', DIRECT_RUNNER, '--runner-inprocess'];
/** the argv of mutate.mjs for the mutants of `lines` */
export const argvOf = (fx, lines, tests, more = [], runner = DIRECT) => ['--repo', fx.repo, '--head', 'HEAD', '--scratch', fx.scratch, '--cmd', NODE_CMD, '--jobs', '2', '--env', `RUN_LOG=${fx.log}`,
  '--files', [lines].flat().map(n => `${SRC}:${n}-${n}`).join(','), '--tests', tests.join(','), ...runner, ...more];
const parsed = stdout => { try { return JSON.parse(stdout); } catch { return null; } };
/** main() of mutate.mjs in this process: { code, stdout, stderr, out } */
export async function mutate(fx, lines, tests, { args = [], flags = {}, runner } = {}) {
  const r = await main(argvOf(fx, lines, tests, args, runner), { env: envWith(flags) });
  return { ...r, out: parsed(r.stdout) };
}
export const runsOf = (fx, name) => mutantRuns(fx.log).filter(r => r.test === name).length;
export const verdictsOf = r => r.out.mutants.map(m => [m.line, m.result, m.by]);

/** a sh runner that logs its argv and closes with a fixed ledger line. -> { runner: argv, calls() } */
export function stubRunner(fx) {
  const file = join(fx.dir, 'stub-runner'), log = join(fx.dir, 'stub-calls.log');
  writeFileSync(file, `#!/bin/sh
[ "$1" = --check ] && { echo stub; exit 0; }
printf '%s\\036\\n' "$(printf '%s\\037' "$@")" >> ${JSON.stringify(log)}
while [ "$1" != -- ]; do case "$1" in --cwd) cd "$2";; --env) export "$2";; esac; shift 2; done
shift
"$@"; code=$?
printf 'ZT-RUN stub exit=%s\\n' "$code" >&2
exit "$code"
`);
  chmodSync(file, 0o755);
  return { runner: ['--runner', file], calls: () => (existsSync(log) ? readFileSync(log, 'utf8').split('\x1e\n').filter(Boolean).map(rec => rec.split('\x1f').slice(0, -1)) : []) };
}

const WAIT_MS = 15_000;
/** waits until `ready()` gives a value, and returns it */
export async function waitFor(ready, what) {
  const until = Date.now() + WAIT_MS;
  let got = ready();
  while (!got && Date.now() < until) { await delay(20); got = ready(); }
  if (!got) throw new Error(`waited too long for ${what}`);
  return got;
}
