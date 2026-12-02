// Shared fixtures for mutate.test.mjs and mutate.flags.test.mjs (ADR 0017 split them so each file stays under the 20 s warn level on CI). Kept under
// fixtures/, so the mutation gate treats them as test support: fixture git repos, the sh stub runner and the in-process main() call.
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from '../mutate.mjs';


const HERE = join(dirname(fileURLToPath(import.meta.url)), '..'); // the skill folder, not fixtures/
const MUTATE = join(HERE, 'mutate.mjs');
const hasPython = spawnSync('python3', ['--version']).status === 0;
// the test command: -S skips site.py (no site-packages import: the fixture imports only src/ and the stdlib), about 4 ms CPU less per python start.
// The golden checks below keep the command they were captured with (GOLDEN_CMD).
const PY = 'python3 -S {file}', GOLDEN_CMD = 'python3 {file}';

// Honors the runner flags, logs its argv, runs the command after `--` in --cwd, then prints the ledger line a real runner prints (ZT-RUN <id> exit=<n>).
// config.sh FAKE_EXIT fakes 86/124 for every call, FAKE_MUTANT_EXIT for every mutant run. A sh script, run directly (probelib RunnerExec): no node start per call.
// calls.log: one record per call, the args each ended by \037 (unit separator), the record by \036 and a newline, written in one append.
const STUB = `#!/bin/sh
d=\${0%/*}
[ "$1" = --check ] && { echo stub; exit 0; }
rec=$(printf '%s\\037' "$@")
printf '%s\\036\\n' "$rec" >> "$d/calls.log"
. "$d/config.sh"
[ -n "$FAKE_EXIT" ] && exit "$FAKE_EXIT"
if [ -n "$FAKE_MUTANT_EXIT" ]; then case "$*" in *ZT-MUTANT*) exit "$FAKE_MUTANT_EXIT";; esac; fi
cwd=
while [ "$#" -gt 0 ] && [ "$1" != -- ]; do
  case "$1" in --cwd) cwd=$2;; --env) export "$2";; esac
  shift 2
done
shift
cd "$cwd" || exit 1
"$@"; code=$?
printf 'ZT-RUN stub-%s exit=%s\\n' "$$" "$code" >&2
exit "$code"
`;
const writeExec = (f, text) => { writeFileSync(f, text); chmodSync(f, 0o755); };
const stubConfig = (fake = {}) => `FAKE_EXIT=${fake.exit ?? ''}\nFAKE_MUTANT_EXIT=${fake.fakeMutantExit ?? ''}\n`;
const readCalls = f => (existsSync(f) ? readFileSync(f, 'utf8').split('\x1e\n').filter(Boolean).map(rec => rec.split('\x1f').slice(0, -1)) : []);

// maintenance.auto=false: a commit starts no `git maintenance run --auto` process
const git = (repo, ...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', '-c', 'maintenance.auto=false', ...a], { encoding: 'utf8' }).trim();
const put = (repo, files) => {
  for (const [p, c] of Object.entries(files)) {
    const f = join(repo, p);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, c);
  }
};

const CALC = `def classify(n):
    if n >= 10:
        return "big"
    return "small"


def half(n):
    return n / 2
`;
// pins classify (both sides of the boundary) and says nothing about half
const TEST_CALC = `from src.calc import classify
assert classify(10) == "big"
assert classify(9) == "small"
`;

// Each fixture repo is built once a process by `build(repo)` -> its revisions, and copied into each test's own dir (ADR 0008): git init and commits cost
// tens of ms CPU a repo, a copy a few.
const templates = new Map();
let templateRoot;
function copyOf(dir, key, build) {
  if (!templates.has(key)) {
    if (!templateRoot) {
      templateRoot = mkdtempSync(join(tmpdir(), 'mut-tpl-'));
      process.on('exit', () => rmSync(templateRoot, { recursive: true, force: true }));
    }
    const repo = join(templateRoot, String(templates.size));
    mkdirSync(repo);
    templates.set(key, { repo, revs: build(repo) });
  }
  const { repo, revs } = templates.get(key);
  cpSync(repo, join(dir, 'repo'), { recursive: true });
  return revs;
}

function fixture(t, { source = CALC, testText = TEST_CALC, extra = {} } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'mut-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const repo = join(dir, 'repo');
  const { base, head } = copyOf(dir, JSON.stringify(['diff', source, testText, extra]), r => {
    git(r, 'init', '-q');
    put(r, { 'README.md': 'x\n' });
    git(r, 'add', '-A'); git(r, 'commit', '-qm', 'base');
    const b = git(r, 'rev-parse', 'HEAD');
    put(r, { 'src/calc.py': source, 'tests/test_calc.py': testText, ...extra });
    git(r, 'add', '-A'); git(r, 'commit', '-qm', 'head');
    return { base: b, head: git(r, 'rev-parse', 'HEAD') };
  });
  return { dir, repo, base, head, scratch: join(dir, 'scratch') };
}

// main() in-process, shaped like a spawnSync result
const inProc = async (argv, opts) => { const r = await main(argv, opts); return { status: r.code, stdout: r.stdout, stderr: r.stderr }; };
const parsed = stdout => { try { return JSON.parse(stdout); } catch { return null; /* usage error */ } };

function stubDir(fx, fake) {
  const sd = join(fx.dir, 'stub');
  mkdirSync(sd, { recursive: true });
  writeExec(join(sd, 'stub-runner'), STUB);
  writeFileSync(join(sd, 'config.sh'), stubConfig(fake));
  return sd;
}
const mutateArgs = (fx, sd, cmd, runner, args) => ['--repo', fx.repo, '--base', fx.base, '--head', fx.head, '--scratch', fx.scratch, '--cmd', cmd,
  '--runner', runner ?? join(sd, 'stub-runner'), '--jobs', '2', ...args];

async function mutate(fx, args = [], fake = {}, { cmd = PY, runner } = {}) {
  const sd = stubDir(fx, fake);
  const r = await inProc(mutateArgs(fx, sd, cmd, runner, args));
  return { ...r, out: parsed(r.stdout), calls: readCalls(join(sd, 'calls.log')) };
}

const skip = !hasPython && 'python3 not available';

// ---- ZT_MUTATION_BASELINE_REUSE_ENABLED, ZT_MUTATION_BUDGET_STRICT_ENABLED, ZT_TEST_PROCESS_MAX
const FLAGS = { reuse: 'ZT_MUTATION_BASELINE_REUSE_ENABLED', strict: 'ZT_MUTATION_BUDGET_STRICT_ENABLED', max: 'ZT_TEST_PROCESS_MAX' };
const ALL_OFF = { [FLAGS.reuse]: 'false', [FLAGS.strict]: 'false' };
const flagEnv = flags => {
  const env = { ...process.env };
  for (const k of Object.values(FLAGS)) delete env[k];
  return { ...env, ...flags };
};

export { copyOf, HERE, MUTATE, hasPython, PY, GOLDEN_CMD, STUB, writeExec, stubConfig, readCalls, git, put, CALC, TEST_CALC, fixture, inProc, parsed, stubDir, mutateArgs, mutate, skip, FLAGS, ALL_OFF, flagEnv };
