// Real runs of the mutation engine on PR #122 (commit c016007), with the test set and the options of dev-workflow's gate (DoD items Speed and Same of ADR 0042).
//   node trial.mjs speed <out dir>     the coverage choice from nothing: pass when it ends in 30 minutes or less -> speed.json
//   node trial.mjs same <out dir>      the mutants of speed.json that can differ, alone against every linked test, by the rule of before: pass when the coverage choice misses
//                                      nothing that the rule of before catches. A mutant that only the coverage choice catches is printed, and does not fail.
//                                      These are the survivors, and each caught mutant whose test the rule of before does not link to that source file.
//                                      Every other caught mutant was caught by a test that the rule of before runs too.
//                                      A stopped run goes on: each verdict is a line of same.jsonl.
//   node trial.mjs report <out dir> speed|same    prints the saved result again, for the verify file (same can take hours)
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { availableParallelism, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HEAD = 'c016007', MAX_MINUTES = 30;
const root = resolve(fileURLToPath(new URL('../../..', import.meta.url))), skill = f => import(join(root, 'skills', f));
const [mode, dir, which] = process.argv.slice(2);
const file = name => join(resolve(dir), name), read = name => JSON.parse(readFileSync(file(name), 'utf8'));
const git = (...a) => execFileSync('git', ['-C', root, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const count = list => { const n = {}; for (const m of list) n[m.result] = (n[m.result] ?? 0) + 1; return JSON.stringify(n); };

function report(name) {
  const r = read(`${name}.json`);
  for (const l of r.lines) console.log(l);
  console.log(`verdict: ${r.pass ? 'pass' : 'fail'}`);
  process.exitCode = r.pass ? 0 : 1;
}
const save = (name, doc) => { writeFileSync(file(`${name}.json`), JSON.stringify(doc)); report(name); };

if (mode === 'report') report(which);
else {
  const [{ runMutation }, { testsFor }, proc, { runDirect }, { closestTests }] = await Promise.all(['mutation/engine.mjs', 'mutation/select.mjs', 'mutation/proc.mjs', 'paired-agent-tdd/direct-run.mjs', 'dev-workflow/workflow.mjs'].map(skill));
  const NOT_A_TEST = /(^|\/)(__init__|conftest|setup|helpers?|fixtures?|mocks?|utils?|common)(\.[^/]*)?$|\/(fixtures?|mocks?|__snapshots__)\//i; // as in workflow.mjs
  const isTest = f => proc.TEST.test(f) && !proc.DOC.test(f) && !NOT_A_TEST.test(f);
  const base = git('merge-base', 'origin/main', HEAD).trim(), changed = proc.changes(root, base, HEAD);
  const sources = changed.filter(c => proc.isSource(c.path) && 'AM'.includes(c.status)).map(c => c.path), mine = changed.filter(c => c.status !== 'D' && isTest(c.path)).map(c => c.path);
  const all = git('ls-tree', '-r', '--name-only', HEAD).split('\n').filter(f => f && isTest(f) && /js$/.test(f)), cache = new Map();
  const tree = mkdtempSync(join(tmpdir(), 'trial-')); // the imports are read from the commit itself, as the engine does
  process.on('exit', () => rmSync(tree, { recursive: true, force: true }));
  execFileSync('sh', ['-c', 'git -C "$1" archive "$2" | tar -x -C "$3"', 'sh', root, HEAD, tree]);
  const tests = mode === 'same' ? Object.values(read('speed.json').result.tests).flat().sort() : [...new Set([...mine, ...all.filter(t => sources.some(s => testsFor(s, [t], tree, cache).length))])].sort();
  const cores = availableParallelism(), common = { repo: root, base, head: HEAD, tests, first: closestTests(sources, tests, mine), cmd: 'node --test {file}',
    runner: join(root, 'skills/paired-agent-tdd/direct-run.mjs'), inproc: runDirect, jobs: Math.ceil(1.5 * cores), max: 'unlimited', budget: 'none' };
  const t0 = performance.now(), minutes = () => Math.round((performance.now() - t0) / 6000) / 10;
  const engine = git('log', '-1', '--format=%h').trim();

  if (mode === 'speed') {
    const r = await runMutation({ ...common, select: 'coverage', hangLimit: 'baseline', onStart: () => {} }), wall = minutes();
    save('speed', { pass: wall <= MAX_MINUTES && !r.interrupted && r.mutants.length > 0 && r.mutants.every(m => ['killed', 'survived', 'timeout'].includes(m.result)), result: r, lines: [`engine of commit ${engine}, mutants of ${HEAD}, ${cores} cores, ${common.jobs} test runs at once`,
      `${r.mutants.length} mutants, ${r.tests.run.length} linked test files: ${count(r.mutants)}`, `wall time: ${wall} minutes (at most ${MAX_MINUTES})`] });
  } else if (mode === 'same') {
    const first = read('speed.json').result, done = existsSync(file('same.jsonl')) ? readFileSync(file('same.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
    const seen = new Set(done.map(m => m.id)), linked = new Map();
    const links = f => { if (!linked.has(f)) linked.set(f, testsFor(f, tests, tree, cache)); return linked.get(f); };
    const other = new Set(first.mutants.filter(m => m.result !== 'survived' && !links(m.file).includes(m.by)).map(m => m.id));
    const check = m => m.result === 'survived' || other.has(m.id), alive = first.mutants.filter(check), was = new Map(alive.map(m => [m.id, m.result]));
    // what is known goes in as killed, so that the engine runs only the survivors that are left
    const known = { ...first, mutants: [...first.mutants.map(m => (seen.has(m.id) ? { ...m, result: 'killed', by: tests[0] } : m)).filter(m => seen.has(m.id) || !check(m))], stopped: true };
    const left = new Set(alive.filter(m => !seen.has(m.id)).map(m => m.id));
    const onProgress = p => { if (left.has(p.mutant.id) && p.mutant.result !== 'skipped') { const { id, file: f, line, op, result, by } = p.mutant; done.push({ id, file: f, line, op, result, by }); appendFileSync(file('same.jsonl'), `${JSON.stringify(done.at(-1))}\n`); console.error(`${done.length} of ${alive.length}: ${id} ${result} (${minutes()} min)`); } };
    const r = await runMutation({ ...common, select: 'imports', hangLimit: 'baseline', reuse: [known], onStart: () => {}, onProgress });
    const missed = done.filter(m => was.get(m.id) === 'survived' && m.result !== 'survived'), more = done.filter(m => was.get(m.id) !== 'survived' && m.result === 'survived'), survivors = alive.length - other.size;
    save('same', { pass: !r.interrupted && done.length === alive.length && !missed.length && survivors > 0, lines: [`engine of commit ${engine}, mutants of ${HEAD}`, `survivors by the coverage choice: ${survivors}; caught by a test that the rule of before does not link: ${other.size}`,
      `each one alone against every linked test file (${r.tests.run.length} files) by the rule of before: ${count(done)}`, `caught by the rule of before and missed by the coverage choice: ${missed.length}`, ...missed.map(m => `  missed: ${m.id} ${m.file}:${m.line} ${m.op}`),
      `caught only by the coverage choice: ${more.length}`, ...more.map(m => `  more: ${m.id} ${m.file}:${m.line} ${m.op}, by ${first.mutants.find(x => x.id === m.id).by}`)] });
  } else throw new Error('usage: trial.mjs speed|same|report <out dir> [speed|same]');
}
