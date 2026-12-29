// Real runs for the DoD items Speed and SameFinds of ADR 0046. Everything happens in a clone below <work dir>; this repo is only read.
//   node trial.mjs speed <out dir>    `tdd.mjs final` with the default flags on PR #122 (commit c016007): pass when it ends in 30 minutes or less and each mutant is decided
//   node trial.mjs same <out dir>     commit 22e22cd (PR #169) by both rules: `tdd.mjs final` (imports, coverage), and mutate.mjs with and without the sandbox (all, coverage).
//                                     Pass when the coverage rule misses no mutant that the old rule catches
//   node trial.mjs report <out dir> speed|same    prints the saved result again, for the verify file
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../../..', import.meta.url))), [mode, dir, which] = process.argv.slice(2), MAX_MINUTES = 30;
const out = name => join(resolve(dir), name), git = (cwd, ...a) => execFileSync('git', ['-C', cwd, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
const TDD = join(root, 'skills/paired-agent-tdd/tdd.mjs'), ZT = join(root, 'skills/zero-trust-review'), DIRECT = join(root, 'skills/paired-agent-tdd/direct-run.mjs');
const proc = await import(join(root, 'skills/mutation/proc.mjs')), CAUGHT = ['killed', 'timeout'];
const count = list => { const n = {}; for (const m of list) n[m.result] = (n[m.result] ?? 0) + 1; return JSON.stringify(n); };
// the sandbox refuses the first ones; a review or a gate that runs on this machine must not reach the trial
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(NODE_OPTIONS|NODE_PATH|NODE_EXTRA_CA_CERTS|MUTATION_COVER_.*|ZT_.*|PTDD_.*)$/.test(k)));
const missedOf = (old, now) => { const was = new Map(old.map(m => [m.id, m])), is = new Map(now.map(m => [m.id, m])); return [...was.values()].filter(m => CAUGHT.includes(m.result) && !CAUGHT.includes(is.get(m.id)?.result)); };

function report(name) {
  const r = JSON.parse(readFileSync(out(`${name}.json`), 'utf8'));
  for (const l of r.lines) console.log(l);
  console.log(`verdict: ${r.pass ? 'pass' : 'fail'}`);
  process.exitCode = r.pass ? 0 : 1;
}
const save = (name, doc) => { writeFileSync(out(`${name}.json`), JSON.stringify(doc)); report(name); };

/** a clone with the change of `head` (its base checked out, the changed files on top) and a run folder of tdd.mjs: one group with every changed file */
function prepared(work, head) {
  const repo = join(work, 'repo'), base = git(root, 'merge-base', 'origin/main', `${head}~0`) === git(root, 'rev-parse', head) ? git(root, 'rev-parse', `${head}~1`) : git(root, 'merge-base', 'origin/main', head);
  execFileSync('git', ['clone', '-q', '--no-checkout', root, repo]);
  git(repo, 'fetch', '-q', '--depth=1', '--upload-pack=git -c uploadpack.allowAnySHA1InWant=true upload-pack', root, git(root, 'rev-parse', head)); // the head of a pull request can be on no branch, and a clone leaves it out
  git(repo, 'checkout', '-q', '--detach', base);
  const changed = proc.changes(root, base, head).filter(c => c.status !== 'D').map(c => c.path), isTest = f => /\.test\.mjs$/.test(f);
  const tests = changed.filter(isTest), src = changed.filter(f => !isTest(f) && !proc.TEST.test(f)), rest = changed.filter(f => !isTest(f) && proc.TEST.test(f));
  const plan = { repo, base, cmd: 'node --test {file}', dod: [{ id: 'AC1', text: 'the change of the commit', source: 'assumed', kinds: ['happy'] }], groups: [{ id: 'a', tests: [...tests, ...rest], src, dod: ['AC1'], after: [] }] };
  writeFileSync(join(work, 'plan.json'), JSON.stringify(plan));
  mkdirSync(join(work, 'tmp'));
  return { repo, base, head, changed, tests, work, env: { ...env, TMPDIR: join(work, 'tmp'), PTDD_TEST_WRITER_ENABLED: 'false', PTDD_TEST_QUALITY_CHECK_ENABLED: 'false', CHECKS_TEST_FILE_SECONDS_MAX: 'unlimited', CHECKS_TEST_FILE_WARN_SECONDS_MAX: 'unlimited' } };
}
function tdd(fx, args, more = {}) {
  const r = spawnSync(process.execPath, [TDD, ...args], { env: { ...fx.env, ...more }, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`tdd.mjs ${args[0]} exited ${r.status}: ${r.stderr}${r.stdout}`);
  return r.stdout;
}
/** one `tdd.mjs final` from nothing. -> { minutes, mutants, gate, text } */
function finalRun(fx, select) {
  git(fx.repo, 'checkout', '-q', fx.base, '--', '.');
  const run = JSON.parse(tdd(fx, ['plan', '--plan', join(fx.work, 'plan.json'), '--skip-preflight']).trim().split('\n').pop()).runDir;
  git(fx.repo, 'checkout', git(root, 'rev-parse', fx.head), '--', ...fx.changed);
  git(fx.repo, 'reset', '-q');
  const t0 = performance.now(), text = tdd(fx, ['final', '--run', run], { PTDD_MUTATION_SELECT_MODE: select }), minutes = Math.round((performance.now() - t0) / 6000) / 10;
  const gate = JSON.parse(readFileSync(join(run, 'gates/final.json'), 'utf8')), saved = join(run, 'gates/final.mutation.json');
  if (gate.mutation?.error) throw new Error(gate.mutation.error);
  cpSync(saved, out(`final-${fx.head}-${select}.json`));
  return { minutes, mutants: JSON.parse(readFileSync(saved, 'utf8')).mutants, gate, text };
}
function mutate(fx, select, box) {
  const scratch = mkdtempSync(join(fx.work, 'tmp', 'm-')), nodeRoot = dirname(dirname(realpathSync(process.execPath))), t0 = performance.now();
  const r = spawnSync(process.execPath, [join(ZT, 'mutate.mjs'), '--repo', root, '--base', fx.base, '--head', git(root, 'rev-parse', fx.head), '--scratch', scratch, '--cmd', 'node --test {file}', '--tests', fx.tests.join(','),
    '--max', '1000', '--budget', '1200', '--select', select, '--jobs', String(availableParallelism()), ...(box ? ['--ro', nodeRoot] : ['--runner', DIRECT, '--runner-inprocess'])], { env: fx.env, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`mutate.mjs exited ${r.status}: ${r.stderr}`);
  return { ...JSON.parse(r.stdout), seconds: Math.round((performance.now() - t0) / 1000) };
}

if (mode === 'report') report(which);
else if (mode === 'speed' || mode === 'same') {
  mkdirSync(resolve(dir), { recursive: true });
  const work = realpathSync(mkdtempSync(join(tmpdir(), 'select-trial-'))), engine = git(root, 'log', '-1', '--format=%h');
  try {
    if (mode === 'speed') {
      const fx = prepared(work, 'c016007'), r = finalRun(fx, 'coverage'), g = r.gate.mutation;
      save('speed', { pass: r.minutes <= MAX_MINUTES && r.mutants.length > 0 && r.mutants.every(m => [...CAUGHT, 'survived'].includes(m.result)), lines: [`tdd.mjs final of commit ${engine}, the change of c016007 (PR #122), ${availableParallelism()} cores, default flags`,
        `${r.mutants.length} mutants: ${count(r.mutants)}; ${g.hung.length} hung, ${g.noCoverage.length} test files with no coverage, last check ${JSON.stringify(g.sweep ?? null)}`, `wall time of the last gate: ${r.minutes} minutes (at most ${MAX_MINUTES})`] });
    } else {
      const fx = prepared(work, '22e22cd'), lines = [`skills of commit ${engine}, the change of 22e22cd (PR #169)`], bad = [];
      const compare = (name, old, now, time) => {
        const missed = missedOf(old, now), more = missedOf(now, old);
        if (!old.length || !old.some(m => CAUGHT.includes(m.result)) || old.length !== now.length) bad.push(`${name}: nothing to compare`);
        bad.push(...missed.map(m => `${name}: ${m.id} ${m.file}:${m.line} ${m.op}`));
        lines.push(`${name}: ${old.length} mutants; old rule ${count(old)}, coverage ${count(now)}; missed ${missed.length}, more ${more.length}; ${time}`);
      };
      const f0 = finalRun(fx, 'imports'), f1 = finalRun(fx, 'coverage');
      compare('last gate of paired-agent-tdd', f0.mutants, f1.mutants, `${f0.minutes} min and ${f1.minutes} min`);
      for (const box of [false, true]) {
        const a = mutate(fx, 'all', box), b = mutate(fx, 'coverage', box);
        compare(`mutate.mjs, ${box ? `sandbox (${b.backend})` : 'no sandbox'}`, a.mutants, b.mutants, `${a.seconds} s and ${b.seconds} s; coverage ${JSON.stringify(b.coverage)}`);
        if (box && (b.backend === 'direct' || !b.coverage?.line)) bad.push('the sandbox gave no coverage');
      }
      save('same', { pass: !bad.length, lines: [...lines, ...bad.map(b => `missed or wrong: ${b}`)] });
    }
  } finally { rmSync(work, { recursive: true, force: true }); }
} else throw new Error('usage: trial.mjs speed|same|report <out dir> [speed|same]');
