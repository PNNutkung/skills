// Plays one scene of a real session with the verify skill on a sample repo in a temp folder, with a fake gh that holds the CI jobs and the issues:
//   node docs/verify/verify-real-run/scene.mjs <name>   (an unknown name lists them)
// Each line "$ ..." is a command that really ran in a shell, with its exit code and its output below it. No check is in here: verify.mjs of this repo judges the output.
import { execFile, execFileSync, spawn } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SLUG, TOOL, goodTries, greet, job, makeRepo } from '../../../skills/verify/fixtures/realrun.mjs';
import { PR, TEST_CMD, mrepo, reviewHead, toReview } from '../../../skills/dev-workflow/fixtures/mutation.mjs';
import { ON, greenReady, head } from '../../../skills/paired-agent-tdd/fixtures/test-tdd-quality.mjs';
import { program } from '../../../skills/test-quality/fixtures/programs.mjs';
import { markedSections } from '../../../skills/verify/marker.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const tool = f => join(ROOT, 'skills', f);
const BEFORE = '2c2cfb4'; // main when the branch started
const CROWD = '/tmp/verify-crowd';
const cleanups = [];

/** The sample repo plus a gh that answers from <base>/gh.json: { jobs, issues }. */
function session(opts = {}) {
  const fx = makeRepo({ after: f => cleanups.push(f) }, opts);
  const bin = join(fx.base, 'bin'), db = join(fx.base, 'gh.json');
  mkdirSync(bin);
  writeFileSync(join(bin, 'gh'), `#!/usr/bin/env node
const db = JSON.parse(require('node:fs').readFileSync(${JSON.stringify(db)}, 'utf8')), path = process.argv.at(-1), issue = path.match(/issues\\/(\\d+)$/);
console.log(JSON.stringify(issue ? { body: db.issues[issue[1]] } : /statuses/.test(path) ? [] : { total_count: db.jobs.length, check_runs: db.jobs }));
`);
  chmodSync(join(bin, 'gh'), 0o755);
  const gh = { jobs: [job('node 24')], issues: {} };
  const s = { fx, github: more => writeFileSync(db, JSON.stringify(Object.assign(gh, more))) };
  s.github({});
  const base = { ...fx.env, PATH: `${bin}${delimiter}${fx.env.PATH}`, VERIFY_PERF_P_MAX: '0.05', ...(process.env.NODE_V8_COVERAGE && { NODE_V8_COVERAGE: process.env.NODE_V8_COVERAGE }) };
  s.env = base;
  /** Runs a shell line in the sample repo and prints it. only: the lines of the output to show. */
  s.sh = (cmd, { only, env = {}, quiet, as = cmd } = {}) => new Promise(done => {
    const child = spawn('bash', ['-c', cmd], { cwd: fx.repo, env: { ...base, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    for (const st of [child.stdout, child.stderr]) st.on('data', d => { out += d; });
    child.on('close', code => {
      const flags = Object.entries(env).map(([k, v]) => `${k}=${v} `).join('');
      if (!quiet) say(`$ ${flags}${as}\nexit ${code}\n${pretty(out, only)}\n`);
      done({ code, out });
    });
  });
  const pretty = (out, only) => {
    let text = out.trim();
    try {
      const o = JSON.parse(text.split('\n').findLast(l => l.startsWith('{'))), list = ['findings', 'errors', 'failed', 'open', 'notes', 'warnings'].filter(k => o[k]?.length);
      text = [`ok: ${o.ok}`, ...list.flatMap(k => [`${k}:`, ...o[k].map(x => `  ${typeof x === 'string' ? x : JSON.stringify(x)}`)]), ...(o.why ? [`why: ${o.why}`] : [])].join('\n');
    } catch { /* not JSON: shown as it is */ }
    text = text.replaceAll(fx.base, '<tmp>');
    return only ? text.split('\n').filter(l => only.test(l)).join('\n') : text;
  };
  s.verify = (args, o = {}) => s.sh(`node ${tool('verify/verify.mjs')} ${args}`, { as: `verify.mjs ${args}`, ...o });
  s.open = async o => { fx.run_dir = JSON.parse((await s.verify(`open --slug ${SLUG}`, { quiet: true, ...o })).out).run; };
  s.plan = (items, more = {}) => fx.putPlan({ items, tries: goodTries(), ...more });
  /** Prints sections of the written verify file. */
  s.show = (...ids) => {
    const all = markedSections(existsSync(join(fx.repo, 'docs', 'verify', `${SLUG}.md`)) ? fx.md() : '');
    for (const id of ids) say(`docs/verify/${SLUG}.md, section ${id}\n${all.has(id) ? all.get(id).body.trim().replaceAll(fx.base, '<tmp>') : '(no such section)'}\n`);
  };
  return s;
}
const say = text => console.log(text);
const title = text => say(`== ${text}`);

// A server that keeps one row for each save in a shared file. bad: it has 8 slots and dies when more people save at once.
const SERVER = bad => `import { appendFileSync } from 'node:fs';
import { createServer } from 'node:http';
let open = 0;
createServer((q, a) => {
  if (q.url === '/health') return a.end('up');
  open += 1;
  ${bad ? "if (open > 8) { console.error('out of slots'); process.exit(1); }" : ''}
  setTimeout(() => { open -= 1; appendFileSync('/tmp/rows-' + process.env.PORT, 'row\\n'); a.end('saved'); }, 300);
}).listen(Number(process.env.PORT));
`;
const port = () => 20000 + (process.pid % 20000);
const save = (p, more = {}) => ({
  id: 'AC1', env: 'cloud', run: `curl -fsS localhost:${p}/save`, expect: 'saved', profile: { once: 'it adds a row to the shared file' },
  service: { run: `PORT=${p} node server.mjs`, ready: `curl -fsS localhost:${p}/health` },
  users: { reset: `rm -f /tmp/rows-${p}`, check: `test "$(wc -l < /tmp/rows-${p})" -eq "$VERIFY_USERS"`, alive: `curl -fsS localhost:${p}/health` }, ...more,
});
// one small use of each kind of statement; the calls below decide which sides run
const ODD = `const seen = [];
class Box { static size = seen.length || 3; static { if (seen.length) seen.push(0); } k = 1; open(x) { return x ? 1 : 2; } }
const add = (x, y = x || 'none') => { x ??= 1; y ||= 2; x &&= 3; return y; };
function pick({ a = add() || 5 } = {}) { return a && !(a > 3 || a < 0) ? a : null; }
export function run(n, cb) {
  o: for (let i = 0; i < n; i++) { for (;;) { if (i > 1) break o; if (i === 5 && n) continue o; break; } seen.push(() => i); }
  let k = 0;
  while (k < n && k !== 7) k++;
  while (k > 100) { k--; if (k === 50) break; else continue; }
  do { k--; if (k === 3) continue; } while (k > 0 || k === -5);
  do k++; while (k < 2);
  switch (n) { case 0: case 1: k = 1; break; case k || 9: return k; case 3: { k = 3; } default: k += 1; }
  switch (true) { case n > 5 && n < 9: return 'mid'; case n === 2: k = 2; }
  try { if (n === 4) throw new Error('four'); cb?.(n || k); } catch { return pick({ a: 1 }); } finally { k = 0; }
  if (n) if (k) return 1; else k = 2;
  if (n > 2) /big/.test(String(n)) && seen.push(n)
  for (const x of [1, 2]) { if (x > n) continue; seen.push(x ?? n) }
  if (n > 40) { with_: { if (cb) break with_; } }
  for (let j = 0; j < 2; j++) [1].map(function () { return j; });
  for (let j = 0; j < 2; j++) seen.length;
  while (k < 3 || n > 100) { k++; if (k > 5) { switch (n) { case 9: break; } break; } for (const q of []) { if (q) continue; } }
  o2: while ((k > 2 && k < 9) ?? n) { k++; do { if (k > 6) break o2; if (k === 4) continue o2; } while (n > k && k < 5); }
  for (;;) { try { if (n > 1 || k) break; } finally { k += 1; } }
  if (n) { } else if (typeof n === 'string' && n) { throw new Error('no'); }
  if (n > 90) { (() => { if (k) return; })(); [1].map(q => { while (q) return; }); } k++
  const big = 1 || 2, far = n > 1000000 && n < 2000000 && seen.length > 1000000 && seen.length < 2000000 ? 'a' : (k, n) || 'b', neg = !(n && k), text = \`\${n}\${k || n}\`;
  const get = { deep: [{ x: q => q || n }] }, z = get?.deep[0]?.x(n)?.y?.z?.[k || 1], and = get && n && 3, wrap = (n || k) && [k ? 1 : { a: n ? 1 : 2 }];
  if (big === 5) void [far, neg, text, z, and, wrap]; else n
  ++k
  if (n === 1) return new Box().open(n) ?? 0
  else if (n === 2 || n === 3) return add(n)
  return \`\${n && k ? add(n, 1) : pick()}\`;
}
for (const n of [0, 1, 2, 3, 4, 7]) run(n, n > 2 ? x => x : undefined);
async function rare(list, n) {
  for await (const x of list) { if (x > n) n = x }
  n++
  if (n > 8) n--
  n--
  'x' in seen
  ;(n || 1) && [1].map(q => q)
  let i = n
  ++i
  {
    i--
  }
  switch (n) { case n > 3 ? 1 : 2: n = 1; }
  a: for (const x of [1, 2]) { while (i < 9) { i++; if (i === 7) continue a; if (i === 8) break a; } }
  b: for (const x of [1]) { do { i++; if (i > 90) continue b; } while (i < 12) }
  do { } while (n > 50)
  while (false) { n++; }
  do i++; while (i < 14)
  const later = async () => { await n; return n >= 3 || n <= 1 }, neg = +(n || 2) > -(n && 2), str = 'a' && n, name = n ?? 'none' ?? 1;
  outer: { if (n) break outer; }
  return [await later(), neg, str, name, 'k' || n, ${Array.from({ length: 70 }, (_, i) => `n === ${i + 200}`).join(' || ')}];
}
await rare([1, 2, 3], 2);
`;
// the typed forms of the same: V8 counts them at the offsets of the source, because Node only takes the types away
const TYPED = `const no = (): number => { throw new Error('not needed'); };
class Shelf { k = 1; static h: { [k: string]: any } = no.name ? { a: 1 } : { b: 2 }; static one
  j = no.name ? 1 : 2
  static m<T>(x: T): T { return x || (1 as T); } static readonly z?: number; static { if (Shelf.one) Shelf.one = 1; } }
function pay(x: any = no() || 1, { y = 2 && no() }: any = {}): { a: any } { return { a: x ?? y }; }
const near = (x: any = no() || 1): any | null => x!;
const call = (m: any, a: any) => m?.foo<string>(a || 1) ?? m?.<Map<string, Set<number>>>(a || 1) ?? (m?.n < 3 && a);
const { q = no() || 1 }: any = { q: 1 }, [w = no() || 2]: any[] = [1];
try { throw { code: 1 }; } catch ({ code = no() || 1 }) { void code; }
const late = (a: number): string | null => { let b = a!, c = (a! || 1)!; type T = { f?(x: number): void; g?: () => void }; const o = { f: a\n ? 1 : 2 }; return b + c + String(o.f); };\nlate(1);\nfunction two(x: any = no() || 1)\n: any\n{ return x; }\ntwo(1);\ninterface Shop { open?(day: number): boolean; name?: string }
new Shelf(); Shelf.m(0); pay(1, { y: 1 }); near(1); call(undefined, 1); call({ n: 1 }, 0); void q, w; void (null as unknown as Shop);
`;
/** The same random numbers on each run. */
const random = seed => { let a = seed; const next = () => { a = (a * 48271) % 2147483647; return a / 2147483647; }; return { int: n => Math.floor(next() * n), pick: list => list[Math.floor(next() * list.length)] }; };
const answers = '\nA7: yes, that is fine for now\ntime: 2026-12-30T08:00:00Z\n';

const SCENES = {
  async rules() {
    const s = session({ items: ['AC1', 'AC2', 'AC3', 'AC4', 'AC5'], booked: '[cloud] this container; [ci] the CI; [production] the live system' });
    await s.open();
    title('a plan that breaks the rules');
    s.plan([
      { id: 'AC1', env: 'cloud', run: 'node --test tool.test.mjs', alone: 'each person runs their own' },
      { id: 'AC2', env: 'ci', ci: 'node 24' },
      { id: 'AC3', env: 'cloud', run: 'node tool.mjs greet', expect: 'hello world' },
      { id: 'AC4', env: 'production', run: 'node tool.mjs greet', expect: 'hello world', users: { check: 'true' } },
      { id: 'AC5', env: 'cloud', run: 'node tool.mjs save', exit: 1, expect: 'cannot write', alone: 'each person runs their own' },
    ], { tries: goodTries().slice(0, 1) });
    await s.verify('plan');
    title('the plan after the fix, and errors that a user reads');
    s.plan([
      greet('AC1'), { id: 'AC2', env: 'ci', ci: 'node 24', inside: 'random input into a parser; no user types it' },
      greet('AC3', { run: 'node tool.mjs mute', exit: 1, expect: 'cannot write', next: 'choose a folder that exists' }),
      greet('AC4', { env: 'production', run: 'node tool.mjs crash', exit: 1, expect: 'cannot write', next: 'choose a folder that exists' }),
      greet('AC5', { run: 'node tool.mjs save', exit: 1, expect: 'cannot write', next: 'choose a folder that exists' }),
    ]);
    await s.verify('plan');
    await s.verify('run');
    s.show('AC2', 'AC3', 'AC4', 'AC5');
  },

  async service() {
    const s = session({ branch: { 'server.mjs': SERVER(false) } }), p = port();
    await s.open();
    title('a server that 1, 5 and 20 users share');
    s.plan([save(p)]);
    await s.verify('run', { only: /^ok|failed|  AC/ });
    s.show('AC1');
    await s.sh(`curl -sS localhost:${p}/health`);
    title('a server that is never ready');
    s.plan([save(p, { service: { run: 'echo "no config file: run init first"; exit 1', ready: `curl -fsS localhost:${p}/health` } })]);
    await s.verify('run', { only: /^ok|AC1/ });
    s.show('AC1');
  },

  async users() {
    const s = session({ branch: { 'server.mjs': SERVER(true) } }), p = port();
    await s.open();
    title('a server that goes down with 20 users');
    s.plan([save(p)]);
    await s.verify('run', { only: /^ok|failed|  \{"id":"AC/ });
    s.show('AC1');
    title('the user accepts it');
    s.fx.answers(answers);
    s.plan([save(p, { accept: { users: 'A7' } })]);
    await s.verify('run', { only: /^ok|failed|  \{"id":"AC/ });
    s.show('AC1');
    title('two levels that the plan gives');
    s.plan([save(p, { users: { ...save(p).users, levels: [2, 4] } })]);
    await s.verify('run', { only: /^ok|failed|  \{"id":"AC/ });
    s.show('AC1');
  },

  async slower() {
    const work = ms => `const end = Date.now() + ${ms};\nfunction parseRows() { let n = 0; while (Date.now() < end) n += Math.sqrt(n + 1); return n; }\nparseRows();\nconsole.log('wrote 12 rows');\n`;
    const s = session({ items: ['AC1', 'AC2', 'AC3', 'AC4'], files: { 'export.mjs': work(5), 'same.mjs': work(5), 'late.sh': 'echo "wrote 12 rows"\n' }, branch: { 'export.mjs': work(250), 'late.sh': 'timeout 0.25 tail -f /dev/null\necho "wrote 12 rows"\n', 'new.mjs': work(5) } });
    const item = (id, run, more) => greet(id, { run, expect: 'wrote 12 rows', ...more });
    const items = more => [item('AC1', 'node export.mjs', more), item('AC2', 'node same.mjs'), item('AC3', 'bash late.sh', more), item('AC4', 'node new.mjs')];
    await s.open();
    title('one export got slower, one shell script too, one is as fast as before, one is new');
    s.plan(items());
    await s.verify('run', { only: /^ok|failed|  \{"id":"AC/ });
    s.show('AC1', 'AC2', 'AC3', 'AC4');
    title('the user accepts the time; one command cannot run again');
    s.fx.answers(answers);
    s.plan(items({ accept: { slower: 'A7' } }).map(e => (e.id === 'AC2' ? { ...e, profile: { once: 'it sends an email each time' } } : e)));
    await s.verify('run', { only: /^ok|failed|  \{"id":"AC/ });
    s.show('AC1', 'AC2');
  },

  async ci() {
    const s = session();
    await s.open();
    s.plan([greet('AC1', { profile: { once: 'only the CI jobs are of interest here' } })]);
    const none = () => s.sh(`for t in T1 T2 T3; do node ${tool('verify/verify.mjs')} find --id $t --none; done`, { quiet: true });
    title('one job is red, one still runs');
    s.github({ jobs: [job('node 24'), job('node 26', 'failure'), job('wsl', 'in_progress'), job('exam-gate', 'queued')] });
    await s.verify('run', { quiet: true });
    await none();
    s.show('Tests:');
    await s.verify('status');
    await s.verify('close');
    title('all green, and a job that waits for a person is not counted');
    await s.open();
    s.plan([greet('AC1', { profile: { once: 'only the CI jobs are of interest here' } })], { ci: { notCounted: { 'exam-gate': 'it waits for a person on each pull request' } } });
    s.github({ jobs: [job('node 24'), job('node 26'), job('wsl', 'skipped'), job('exam-gate', 'queued')] });
    await s.verify('status');
    s.show('Tests:');
    await s.verify('close');
  },

  async tries() {
    const s = session();
    const ISSUE = n => `https://github.com/o/r/issues/${n}`;
    s.github({ issues: { 7: 'It breaks.', 8: 'It breaks.\n\n## Test cases\n- unit: should refuse an unknown name\n- integration: should keep the file when the name is unknown\n- e2e: should show the help when a user types a wrong name\n', 9: 'A help command.' } });
    await s.open();
    s.plan([greet('AC1', { profile: { once: 'only the tries are of interest here' } })]);
    title('three tries with no verdict yet');
    await s.verify('run');
    s.show('Try:T1', 'Try:T3');
    title('a bug with no issue, an issue with no test cases, then a good one');
    await s.verify('find --id T1 --bug "the message does not name the commands that exist"');
    await s.verify(`find --id T1 --bug "the message does not name the commands that exist" --issue ${ISSUE(7)}`);
    await s.verify(`find --id T1 --bug "the message does not name the commands that exist" --issue ${ISSUE(8)}`);
    await s.verify(`find --id T2 --use-case "a help command" --issue ${ISSUE(9)}`);
    await s.verify('status');
    await s.verify('find --id T3 --none');
    await s.verify('status');
    s.show('Try:T1', 'Try:T2');
    title('a verdict for a try that is not there');
    await s.verify('find --id T9 --none');
  },

  async bug() {
    const s = session({ items: ['AC1'], files: { 'total.mjs': 'export const total = rows => rows.length;\n', 'sum.mjs': "import { total } from './total.mjs';\nconsole.log(`total ${total([2, 3])}`);\n" } });
    const item = greet('AC1', { run: 'node sum.mjs', expect: 'total 5' }), names = { unit: 'should add the rows', integration: 'should print the sum', e2e: 'should show the sum when a user runs it' };
    const file = l => `total.${l}.test.mjs`, good = l => `import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { total } from './total.mjs';\ntest('${names[l]}', () => assert.equal(total([2, 3]), 5));\n`;
    const bugs = (more = {}, levels = ['unit', 'integration', 'e2e']) => ({ testCmd: 'node --test {file}', bugs: [{ id: 'AC1', where: 'backend', tests: Object.fromEntries(levels.map(l => [l, { file: file(l), name: names[l] }])), ...more }] });
    const find = 'find --id AC1 --bug "the total counted the rows and did not add them"';
    await s.open();
    title('the real run finds a bug');
    s.plan([item]);
    await s.verify('run', { only: /^ok|failed|  \{"id":"AC/ });
    await s.verify('close', { quiet: true });
    s.fx.commit({ 'total.mjs': 'export const total = rows => rows.reduce((a, b) => a + b, 0);\n', [file('unit')]: good('unit'), [file('integration')]: "import { test } from 'node:test';\ntest('should print the sum', () => {});\n" }, 'fix');
    await s.open();
    title('fixed, with no list of tests, then with one level missing, then with a test that passes on both sides');
    s.plan([item]);
    await s.verify('run', { only: /^ok|open|  AC1/ });
    await s.verify(find);
    s.plan([item], bugs({}, ['unit', 'integration']));
    await s.verify(find);
    s.plan([item], bugs({ without: { e2e: 'A7' } }, ['unit', 'integration']));
    s.fx.answers(answers);
    await s.verify(find);
    await s.verify('close', { quiet: true });
    s.fx.commit({ [file('integration')]: good('integration'), [file('e2e')]: good('e2e') }, 'tests');
    await s.open();
    title('a UI bug whose e2e test drives no UI');
    s.plan([item], bugs({ where: 'ui' }));
    await s.verify('run', { quiet: true });
    await s.verify(find);
    title('a level that the user agreed to leave out needs the answer');
    s.plan([item], bugs({ without: { unit: 'A8' } }, ['integration', 'e2e']));
    await s.verify(find);
    s.plan([item], bugs({ without: { unit: 'A7' } }, ['integration', 'e2e']));
    await s.verify(find);
    s.show('AC1');
    title('three tests that fail on the old code and pass now');
    s.plan([item], bugs());
    await s.verify(find);
    s.show('AC1');
    title('the check turned off');
    await s.verify('run', { quiet: true, env: { VERIFY_BUG_TESTS_ENABLED: 'false' } });
    await s.verify('status', { env: { VERIFY_BUG_TESTS_ENABLED: 'false' }, only: /^ok|AC1/ });
  },

  async flags() {
    const s = session();
    title('a value that is not true or false');
    for (const f of ['VERIFY_REAL_RUN_ENABLED', 'VERIFY_PROFILE_ENABLED', 'VERIFY_CASES_CHECK_ENABLED', 'VERIFY_BUG_TESTS_ENABLED']) await s.verify('status', { env: { [f]: 'maybe' } });
    const old = { VERIFY_REAL_RUN_ENABLED: 'false', VERIFY_PROFILE_ENABLED: 'false', VERIFY_CASES_CHECK_ENABLED: 'false', VERIFY_BUG_TESTS_ENABLED: 'false' };
    s.fx.commit({ 'tool.test.mjs': "import { test } from 'node:test';\n// AC1 / happy\ntest('should greet', () => {});\n" }, 'a test');
    title('all four off: a test run is a proof, as before');
    await s.open({ env: old });
    s.fx.putPlan({ items: [{ id: 'AC1', env: 'cloud', run: 'node --test tool.test.mjs' }] });
    await s.verify('plan', { env: old });
    await s.verify('run', { env: old });
    s.show('AC1', 'Tests:', 'Cases:');
  },

  async old() {
    const s = session(), before = join(s.fx.base, 'before');
    mkdirSync(before);
    // the plugin as it was before this branch; a shallow clone has no such commit
    execFileSync('bash', ['-c', `git archive ${BEFORE} skills lib hooks rules | tar -x -C "$1"`, 'bash', before], { cwd: ROOT });
    s.fx.commit({ 'tool.test.mjs': "import { test } from 'node:test';\n// AC1 / happy\ntest('should greet', () => {});\n" }, 'a test');
    title('the version before this branch opens a run, this version goes on with it by the old rules');
    s.fx.run_dir = JSON.parse((await s.sh(`node ${before}/skills/verify/verify.mjs open --slug ${SLUG}`, { as: '(old version) verify.mjs open', only: /^ok/ })).out).run;
    s.fx.putPlan({ items: [{ id: 'AC1', env: 'cloud', run: 'node --test tool.test.mjs' }] });
    await s.verify('plan');
    await s.verify('run');
    s.show('AC1', 'Tests:');
    await s.verify('close');
    title('dev-workflow reads each verify file of this repo: the answer of the old version and of this one');
    const slugs = readdirSync(join(ROOT, 'docs', 'verify')).filter(f => f.endsWith('.md') && f !== 'verify-real-run.md').map(f => f.slice(0, -3)), tally = {};
    const read = (at, slug) => new Promise(done => execFile('node', [join(at, 'skills', 'dev-workflow', 'workflow.mjs'), 'status', '--slug', slug], { cwd: ROOT, env: { ...process.env, XDG_CACHE_HOME: join(s.fx.base, at === ROOT ? 'new' : 'old') } }, (e, out) => done(String(JSON.parse(out).evidence?.verify))));
    await Promise.all(Array.from({ length: 4 }, async () => {
      for (let slug = slugs.pop(); slug; slug = slugs.pop()) (tally[`accepted before: ${await read(before, slug)}, now: ${await read(ROOT, slug)}`] ??= []).push(slug);
    }));
    for (const [k, v] of Object.entries(tally)) say(`${k}: ${v.length} files`);
    say(`files that changed their answer: ${Object.keys(tally).filter(k => !/: (\w+), now: \1$/.test(k)).flatMap(k => tally[k]).join(', ') || 'none'}`);
  },

  async crowd() {
    const at = CROWD, n = process.env.VERIFY_USER ?? '1', env = { ...JSON.parse(readFileSync(join(at, 'env.json'), 'utf8')), CLAUDE_CODE_SESSION_ID: `person-${n}`, ...(process.env.NODE_V8_COVERAGE && { NODE_V8_COVERAGE: process.env.NODE_V8_COVERAGE }) };
    const verify = (...a) => new Promise(done => execFile('node', [tool('verify/verify.mjs'), ...a], { cwd: env.REPO, env }, (e, out, err) => done({ code: e ? e.code : 0, out: out.trim() || err, o: (() => { try { return JSON.parse(out.trim().split('\n').at(-1)); } catch { return {}; } })() })));
    const opened = await verify('open', '--slug', `demo-${n}`);
    const show = (what, r) => say(`person ${n}: ${what}: exit ${r.code}${r.code ? ` ${r.out.slice(0, 600)}` : ''}`);
    show('open', opened);
    if (opened.code) process.exit(1);
    writeFileSync(join(opened.o.run, 'plan.json'), JSON.stringify({ items: [greet('AC1')], tries: goodTries() }));
    const ran = await verify('run');
    if (ran.o.failed?.length || !ran.o.passed?.length) { show('run', ran); process.exit(1); }
    for (const t of ['T1', 'T2', 'T3']) { const r = await verify('find', '--id', t, '--none'); if (r.code) { show(`find ${t}`, r); process.exit(1); } }
    const closed = await verify('close');
    show('verified and closed', closed);
    if (closed.code) process.exit(1);
  },

  /** The repo that the people of `crowd` share: 20 pieces of work, each with its own ADR. */
  async 'crowd-repo'() {
    rmSync(CROWD, { recursive: true, force: true });
    const s = session(), { base, repo } = s.fx;
    s.fx.commit(Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`docs/adr/${String(i + 2).padStart(4, '0')}-demo.md`, readFileSync(join(repo, 'docs/adr/0001-demo.md'), 'utf8').replace('dod: demo', `dod: demo-${i + 1}`)])), 'work');
    cpSync(base, CROWD, { recursive: true });
    const move = v => String(v).replaceAll(base, CROWD);
    for (const f of ['bin/gh']) writeFileSync(join(CROWD, f), move(readFileSync(join(CROWD, f), 'utf8')));
    writeFileSync(join(CROWD, 'env.json'), JSON.stringify({ ...Object.fromEntries(Object.entries({ ...s.env, VERIFY_PERF_P_MAX: '0.001' }).filter(([k]) => k !== 'NODE_V8_COVERAGE').map(([k, v]) => [k, move(v)])), REPO: join(CROWD, 'repo') }));
  },

  /** Is the work of n people complete: n files, each whole, each with a pass. */
  async 'crowd-check'() {
    const n = Number(process.argv[3]), dir = join(CROWD, 'repo', 'docs', 'verify'), files = readdirSync(dir).filter(f => f.endsWith('.md'));
    const bad = files.filter(f => { const all = markedSections(readFileSync(join(dir, f), 'utf8')); return !['AC1', 'Try:T1', 'Try:T2', 'Try:T3', 'Tests:', 'Cases:'].every(id => all.get(id)?.intact) || !/^result: pass$/m.test(all.get('AC1').body); });
    say(`${files.length} files of ${n} people, ${bad.length} not complete`);
    if (files.length !== n || bad.length) process.exitCode = 1;
  },

  async sloppy() {
    const s = session({ items: ['AC1'] }), ok = greet('AC1'), users = { check: 'true' }, srv = { run: 'true', ready: 'true' };
    await s.open();
    title('plans with a mistake in one field: what a person reads');
    const ITEMS = [
      { alone: 'me' }, { users }, { alone: undefined, users: { check: '' } }, { alone: undefined, users: { ...users, levels: 5 } }, { alone: undefined, users: { ...users, levels: [] } },
      { alone: undefined, users: { ...users, levels: [1.5] } }, { alone: undefined, users: { ...users, levels: [0] } }, { alone: undefined, users: { ...users, levels: [500] } }, { alone: undefined, users: { ...users, levels: [5, 1] } },
      { alone: undefined, users, service: srv }, { alone: undefined, users, flag: { name: 'X_ENABLED', default: 'true' } }, { alone: undefined, users, perf: { target: 3, limiter: 'one read of a file', matters: 'people wait for it' } },
      { service: 'node server.mjs' }, { service: { run: '', ready: 'true' } }, { service: { run: 'true' } }, { profile: 'once' }, { profile: { twice: 'x' } }, { profile: { before: '' } }, { profile: { once: 'no' } }, { accept: { users: 'yes' } }, { accept: { slower: 'A99' } }, { exit: 3, next: '' },
    ];
    for (const more of ITEMS) { s.plan([{ ...ok, ...more }]); say(`AC1 with ${JSON.stringify(more)}`); await s.verify('plan', { only: /AC1/ }); }
    const T = goodTries(), PLANS = [
      { tries: 'none' }, { tries: [null, ...T] }, { tries: [{ ...T[0], id: '' }, ...T.slice(1)] }, { tries: [{ ...T[0], id: 5 }, ...T.slice(1)] }, { tries: [{ ...T[0], id: 'first' }, ...T.slice(1)] }, { tries: [...T, T[0]] }, { tries: [{ ...T[0], kind: 'odd' }, ...T.slice(1)] },
      { tries: [{ ...T[0], run: '' }, ...T.slice(1)] }, { tries: [{ ...T[0], run: 'npm test' }, ...T.slice(1)] }, { tries: [{ ...T[0], want: '' }, ...T.slice(1)] }, { tries: T.map(t => ({ ...t, kind: 'wrong' })) }, { tries: [{ ...T[0], service: { run: 'x' } }, ...T.slice(1)] }, { bugs: 'none' }, { bugs: [3] }, { items: [ok, { ...ok, id: 'T1' }] },
    ];
    for (const more of PLANS) { s.plan([ok], more); say(`the plan with ${JSON.stringify(more).slice(0, 160)}`); await s.verify('plan', { only: /^  |^ok/ }); }
  },

  async again() {
    const s = session({ items: ['AC1', 'AC2', 'AC3'], booked: '[cloud] this container; [box] the machine of the user' }), none = id => s.verify(`find --id ${id} --none`, { quiet: true });
    const items = [greet('AC1'), greet('AC2'), { id: 'AC3', env: 'box', run: 'app save', exit: 1, expect: 'cannot write', next: 'choose a folder', remote: true, approved: 'A7' }];
    const at = join(s.fx.repo, 'docs', 'verify', `${SLUG}.md`), edit = (a, b) => writeFileSync(at, s.fx.md().replace(a, b));
    await s.open();
    s.fx.answers(answers);
    title('status and find before any run');
    await s.verify('status');
    await s.verify('find --id T1 --none');
    await s.verify('find --none');
    s.plan(items);
    await s.verify('find --id T1 --none');
    title('a run of one item, then of one try, then of all; two items share one command');
    await s.verify('run --only AC1', { only: /^ok|T\d|AC/ });
    await s.verify('run --only T1', { only: /^ok|T\d|AC/ });
    await s.verify('run --only T7');
    await s.verify('run', { only: /^ok|failed|open|AC/ });
    title('the output of another machine: a message that does not help, then a good one');
    writeFileSync(join(s.fx.base, 'bad.txt'), 'cannot write /nope\n');
    writeFileSync(join(s.fx.base, 'good.txt'), 'cannot write /nope: choose a folder\n');
    await s.verify(`record --id AC3 --from "a shell on box" --exit 1 --file ${s.fx.base}/bad.txt`);
    await s.verify(`record --id AC3 --from "a shell on box" --exit 1 --file ${s.fx.base}/good.txt`);
    await s.verify('find --id AC3 --plan-mistake ""');
    await s.verify('find --id AC1 --plan-mistake "nothing was wrong here"');
    await s.verify('find --id AC3 --plan-mistake "the wrong file was recorded"');
    title('a verdict stays when the try gives the same result again, and not when the result is another one');
    for (const id of ['T1', 'T2', 'T3']) await none(id);
    await s.verify('run', { only: /^ok|open|T\d/ });
    await s.verify('status');
    s.fx.commit({ 'tool.mjs': TOOL.replace('unknown command', 'there is no command') }, 'another message');
    title('after a new commit');
    await s.verify('status');
    await s.verify('close', { quiet: true });
    await s.open();
    s.fx.answers(answers);
    s.plan(items);
    await s.verify('run', { only: /^ok|open|T\d/ });
    title('a try that left the plan, a section edited by hand, a try that runs too long');
    s.plan(items, { tries: [...goodTries().slice(1), { id: 'T4', kind: 'wrong', run: 'node tool.mjs what', want: 'a message' }] });
    await s.verify('status', { only: /^ok|T\d/ });
    edit('want: the second run', 'want: the 2nd run');
    edit('node 24: success', 'node 24:  success');
    edit('## Cases:', '## Cases:\n');
    await s.verify('status', { only: /^ok|T\d|Tests|Cases/ });
    await s.verify('find --id T2 --none');
    rmSync(at);
    await s.verify('status', { only: /^ok|T\d|Tests|Cases/ });
    s.plan(items, { tries: [{ id: 'T1', kind: 'other', run: 'tail -f /dev/null', want: 'it ends' }, ...goodTries().slice(1)] });
    await s.verify('run --only T1', { env: { VERIFY_RUN_TIMEOUT_MAX: '1' }, only: /^ok|T1/ });
    s.show('Try:T1');
  },

  async gitlab() {
    const s = session({ ci: 'gitlab' });
    s.fx.git('remote', 'add', 'origin', 'https://gitlab.com/o/r.git');
    title('a repo on GitLab, with glab in the place of gh; then with no answer from the server');
    const bin = join(s.fx.base, 'bin', 'glab');
    writeFileSync(bin, `#!/usr/bin/env node\nconst path = process.argv.at(-1);\nconsole.log(JSON.stringify(/issues/.test(path) ? { description: '## Test cases\\n- unit: a b\\n- integration: a b\\n- e2e: a b' } : [{ name: 'build', status: 'success', web_url: 'x' }, { name: 'deploy', status: 'running', web_url: 'x' }]));\n`);
    chmodSync(bin, 0o755);
    await s.open();
    s.plan([greet('AC1', { profile: { once: 'only the CI jobs are of interest here' } })]);
    await s.verify('run', { quiet: true });
    s.show('Tests:');
    await s.verify('find --id T1 --bug "the message is not clear" --issue https://gitlab.com/o/r/-/issues/4');
    await s.verify('find --id T1 --bug "the message is not clear" --issue https://example.com/4');
    writeFileSync(join(s.fx.base, 'issue.md'), '## Test cases\n- unit: <should ... when ...>\n- integration: should a when b\n- e2e: should a when b\n\n## Notes\n');
    await s.verify(`find --id T2 --bug "it is not clear" --issue https://example.com/4 --issue-body ${s.fx.base}/issue.md`);
    writeFileSync(bin, '#!/bin/sh\necho "glab: not signed in" >&2\nexit 1\n');
    s.fx.commit({ 'x.txt': 'x' }, 'x');
    await s.verify('status', { only: /^ok|Tests/ });
    await s.verify('find --id T2 --bug "the message is not clear" --issue https://gitlab.com/o/r/-/issues/4');
    title('a repo with no CI');
    const n = session({ ci: 'none' });
    n.github({ jobs: [] });
    await n.open();
    n.plan([greet('AC1', { profile: { once: 'only the CI jobs are of interest here' } })]);
    await n.verify('run', { quiet: true });
    n.show('Tests:');
    title('a repo with a CI that has no job yet');
    const w = session();
    w.github({ jobs: [] });
    await w.open();
    w.plan([greet('AC1', { profile: { once: 'only the CI jobs are of interest here' } })]);
    await w.verify('run', { quiet: true });
    w.show('Tests:');
  },

  async hardbugs() {
    const s = session({ files: { 'total.mjs': 'export const total = rows => rows.length;\n', 'sum.mjs': "import { total } from './total.mjs';\nconsole.log(`total ${total([2, 3])}`);\n", 'old.test.mjs': '// should add\n' } });
    mkdirSync(join(s.fx.repo, 'node_modules', 'playwright'), { recursive: true });
    writeFileSync(join(s.fx.repo, '.git', 'info', 'exclude'), 'node_modules\n');
    const item = greet('AC1', { run: 'node sum.mjs', expect: 'total 5' }), t = (file, name, cmd) => ({ file, name, ...(cmd && { cmd }) });
    const good = (name, first = '') => `${first}import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { total } from './total.mjs';\ntest('${name}', () => assert.equal(total([2, 3]), 5));\n`;
    await s.open();
    s.plan([item]);
    await s.verify('run', { quiet: true });
    await s.verify('close', { quiet: true });
    s.fx.commit({
      'total.mjs': 'export const total = rows => rows.reduce((a, b) => a + b, 0);\n', 'unit.test.mjs': good('should add the rows'), 'int.test.mjs': good('should print the sum'), 'e2e.test.mjs': good('should show the sum on the page', '// drives the page with playwright\n'),
      'red.test.mjs': good('should stay red').replace('5));', '6));'), 'quiet.sh': 'node total.check.mjs || { echo broken; exit 1; }\n', 'total.check.mjs': "import { total } from './total.mjs';\n// should be quiet\nprocess.exitCode = total([2, 3]) === 5 ? 0 : 1;\n",
    }, 'fix');
    await s.open();
    title('lists of tests with a mistake: what a person reads');
    const all = { unit: t('unit.test.mjs', 'should add the rows'), integration: t('int.test.mjs', 'should print the sum'), e2e: t('e2e.test.mjs', 'should show the sum on the page') };
    const bug = more => ({ testCmd: 'node --test {file}', bugs: [{ id: 'AC1', where: 'backend', tests: all, ...more }] });
    s.plan([item], bug());
    await s.verify('run', { quiet: true });
    const TRIES = [
      bug({ where: 'phone' }), bug({ tests: { ...all, unit: t('unit.test.mjs', '') } }), bug({ tests: { ...all, unit: t('none.test.mjs', 'should add') } }), bug({ tests: { ...all, unit: t('old.test.mjs', 'should add') } }),
      bug({ tests: { ...all, unit: t('unit.test.mjs', 'should fly') } }), { ...bug(), testCmd: 'node --test' }, { ...bug(), testCmd: undefined }, bug({ tests: { ...all, unit: t('red.test.mjs', 'should stay red') } }),
      bug({ tests: { ...all, unit: t('total.check.mjs', 'should be quiet', 'bash quiet.sh {file}') } }), bug({ where: 'ui', uiTool: 'my-robot', tests: { ...all, e2e: all.unit } }), bug({ where: 'ui' }),
    ];
    for (const b of TRIES) {
      s.plan([item], b);
      say(`testCmd ${b.testCmd}, where ${b.bugs[0].where}, unit ${JSON.stringify(b.bugs[0].tests.unit)}`);
      await s.verify('find --id AC1 --bug "the total counted the rows"', { only: /^ok|AC1/ });
    }
    s.show('AC1');
    await s.verify('find --id T1 --use-case "a help command" --issue https://example.com/nothing');
    await s.verify('find --id T1 --none', { env: { VERIFY_REAL_RUN_ENABLED: 'false', VERIFY_BUG_TESTS_ENABLED: 'false' } });
  },

  async rare() {
    const port1 = port() + 1, flaky = "import { existsSync, writeFileSync } from 'node:fs';\nconst f = process.env.HOME + '/ran-' + process.argv[2];\nif (existsSync(f)) { console.log('it is there already'); process.exitCode = 1; } else { writeFileSync(f, ''); console.log('hello world'); }\n";
    const ids = ['Before', 'Prepare', 'NoPrepare', 'Again', 'Quiet', 'Count', 'Busy', 'Left', 'Reset', 'Wrong', 'Refuse', 'Flag', 'Speed', 'Shot'];
    const s = session({ items: ids, files: { 'flaky.mjs': flaky, 'needs.mjs': "import { readFileSync } from 'node:fs';\nconsole.log(readFileSync('seed.txt', 'utf8').trim());\n" }, branch: { 'seed.txt': 'hello world\n', 'server.mjs': SERVER(false), 'src/a.mjs': 'export const a = x => (x ? 1 : 2);\n' } });
    const one = (id, run, more) => greet(id, { run, ...more }), url = `curl -fsS localhost:${port1}/health`;
    await s.open();
    title('settings that few items need, and services that go wrong');
    const other = spawn('node', ['server.mjs'], { cwd: s.fx.repo, env: { PATH: process.env.PATH, PORT: String(port1) }, stdio: 'ignore' });
    cleanups.unshift(() => other.kill());
    await s.sh(`until ${url}; do :; done 2>/dev/null`, { quiet: true });
    s.plan([
      one('Before', 'node tool.mjs greet', { profile: { before: 'node tool.mjs' } }),
      one('Prepare', 'node needs.mjs', { profile: { prepare: 'echo hello world > seed.txt' } }),
      one('NoPrepare', 'node needs.mjs', { profile: { prepare: 'echo "npm: no network"; exit 1' } }),
      one('Again', 'node flaky.mjs a'),
      one('Quiet', 'false', { expect: undefined }),
      one('Count', 'echo "rows: 101"', { expect: 'rows', number: { from: '/rows: (\\d+)/', baseline: { run: 'echo "rows: 100"' }, riseMaxPercent: 10, why: 'one new row after each save' } }),
      one('Busy', url, { expect: 'up', service: { run: `PORT=${port1} node server.mjs`, ready: url } }),
      one('Left', 'echo hello world', { service: { run: 'touch "$HOME/up"', ready: 'test -e "$HOME/up"' } }),
      one('Reset', 'node tool.mjs greet', { alone: undefined, users: { reset: 'echo "no rights"; exit 1', check: 'true' } }),
      one('Wrong', 'node tool.mjs greet', { alone: undefined, users: { levels: [2], check: 'exit 1' } }),
      one('Refuse', 'node tool.mjs save', { exit: 1, expect: 'cannot write', next: 'choose a folder' }),
      one('Flag', 'test "$DEMO_ENABLED" != maybe && echo hello world || { echo "DEMO_ENABLED=maybe is not valid"; exit 1; }', { flag: { name: 'DEMO_ENABLED', default: 'true' } }),
      one('Speed', 'node tool.mjs greet', { perf: { target: 0.001, limiter: 'the start of Node itself', matters: 'a person waits for each start' } }),
      one('Shot', 'mkdir -p docs/verify; echo hello world | tee docs/verify/shot.png', { image: 'docs/verify/shot.png', want: 'the words hello world' }),
    ]);
    await s.verify('plan', { only: /^ok|^  / });
    await s.verify('run', { only: /^ok|failed|open|"id"|^  [A-Z]/, env: { VERIFY_PERF_RUNS_MIN: '5' } });
    s.show('Before', 'Prepare', 'NoPrepare', 'Count', 'Reset', 'Refuse');
    title('a server that Node starts with options of its own, with the check of cases off');
    const p = port1 + 1, up = `curl -fsS localhost:${p}/health`;
    s.fx.putPlan({ items: ids.map(id => one(id, id === 'Busy' ? up : 'echo hello world', id === 'Busy' ? { expect: 'up', service: { run: `PORT=${p} node server.mjs`, ready: up } } : {})), tries: goodTries() });
    await s.verify('run --only Busy,Quiet', { env: { VERIFY_CASES_CHECK_ENABLED: 'false' }, only: /^ok|"id"/ });
    await s.verify('run --only Busy', { env: { NODE_OPTIONS: '--no-warnings' }, only: /^ok|"id"/ });
    title('verify without the skill that counts the cases, and a folder with no main branch');
    const alone = join(s.fx.base, 'alone');
    mkdirSync(alone);
    for (const f of ['skills/verify', 'skills/gather-facts', 'skills/wiki', 'lib', 'hooks', 'rules']) cpSync(join(ROOT, f), join(alone, f), { recursive: true });
    await s.sh(`node ${alone}/skills/verify/verify.mjs run --only Quiet; node ${alone}/skills/verify/verify.mjs run`, { quiet: true });
    s.show('Cases:');
    s.fx.git('branch', '-D', 'main');
    await s.verify('run', { quiet: true });
    s.show('Cases:', 'Quiet');
  },

  async styles() {
    title('a branch that adds the source files of 4 skills of this repo at once: the check of cases reads each way of writing code');
    const list = execFileSync('git', ['ls-files', 'skills/verify/*.mjs', 'skills/test-quality/*.mjs', 'skills/gather-facts/*.mjs', 'skills/wiki/*.mjs', 'lib/*.mjs'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(f => f && !/\.test\.|fixture|flush/.test(f));
    const s = session({ branch: { ...Object.fromEntries(list.map(f => [f, readFileSync(join(ROOT, f), 'utf8')])), 'load.mjs': `await Promise.allSettled(${JSON.stringify(list.map(f => `./${f}`))}.map(f => import(f)));\n`, 'odd.mjs': ODD, 'odd-typed.mts': TYPED, 'random.mjs': program(random(7), { throws: true, functions: 200 }), 'odd.ts': 'const pick = (a?: number): number => (a! > 1 ? 1 : 2);\ninterface A { m?(x: number): (string) }\ntype U<T> = T extends string ? 1 : 2;\nconst g = (a: number) => (a as number) > 1 && a!;\nlet v = 1;\nv\n?(1):(2);\nconsole.log(pick(3), g(3) as unknown as U<string>);\n' } });
    const tq = "tq.mjs check --base main --stage condition --cover-cmd 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} load.mjs odd.mjs odd.ts odd-typed.mts random.mjs'";
    await s.sh(tq.replace('tq.mjs', `node ${tool('test-quality/cli.mjs')}`), { as: tq, only: /^ok|odd/ });
    title('the same command on a branch with a broken file, then with wrong options');
    s.fx.commit({ 'odd.mjs': 'if (a) { ]; } y(); try { x(); } catch\n', 'odd.ts': 'const f = z => z?(1):(2);\n' }, 'broken');
    await s.sh(tq.replace('tq.mjs', `node ${tool('test-quality/cli.mjs')}`), { as: tq, only: /^ok|odd|error/ });
    for (const o of ['--stage condition', '--stage branch --cover-cmd "node x"', '--stage blank', '--stage static,nothing', '--base nope --stage static', '--stage static']) await s.sh(`node ${tool('test-quality/cli.mjs')} check --base main ${o}`, { as: `tq.mjs check --base main ${o}`, only: /ok|usage/ });
  },

  async caseflags() {
    title('dev-workflow out of the review: tests that never ran one side of a condition, with each value of the flag');
    const SRC = 'export const sign = n => {\n  if (n === 0) return 0;\n  return n > 0 ? 1 : -1;\n};\n', TEST = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { sign } from '../src/sign.mjs';\ntest('should give the sign when a number is given', () => {\n  assert.equal(sign(5), 1);\n  assert.equal(sign(-5), -1);\n});\n";
    const fx = mrepo({ branch: { 'src/sign.mjs': SRC, 'test/sign.test.mjs': TEST } }), env = { ...process.env, ...fx.env, WORKFLOW_MUTATION_CHECK_ENABLED: 'false', WORKFLOW_BRANCH_COVERAGE_MIN: '0' };
    cleanups.push(fx.done);
    const step = (args, more = {}) => new Promise(done => execFile('node', [tool('dev-workflow/workflow.mjs'), ...args], { cwd: fx.repo, env: { ...env, ...more } }, (e, out, err) => done({ code: e ? e.code : 0, out: out.trim() || err.trim() })));
    fx.run = JSON.parse((await step(['open', '--slug', 'demo'])).out).run;
    toReview(fx);
    reviewHead(fx);
    for (const value of ['maybe', 'true', 'false']) {
      const r = await step(['next', '--pr', PR, '--pr-body', fx.body, '--test-cmd', TEST_CMD], { WORKFLOW_CONDITION_CHECK_ENABLED: value });
      const o = r.out.startsWith('{') ? JSON.parse(r.out) : { errors: [r.out] };
      say(`$ WORKFLOW_CONDITION_CHECK_ENABLED=${value} workflow.mjs next\nexit ${r.code}\n${(o.errors ?? []).concat(o.step ? `step: ${o.step}` : []).join('\n')}\n`);
    }
    title('paired-agent-tdd with a wrong value');
    writeFileSync(join(fx.repo, 'plan.json'), JSON.stringify({ goal: 'x', repo: fx.repo, base: 'main', testCmd: TEST_CMD, dod: [{ id: 'A', text: 'the sign of a number', kinds: ['happy'] }], groups: [{ id: 'G', src: ['src/sign.mjs'], tests: ['test/sign.test.mjs'], dod: ['A'] }] }));
    const t = await new Promise(done => execFile('node', [tool('paired-agent-tdd/tdd.mjs'), 'plan', '--plan', 'plan.json', '--skip-preflight'], { cwd: fx.repo, env: { ...env, PTDD_CONDITION_CHECK_ENABLED: 'maybe' } }, (e, out, err) => done(`exit ${e ? e.code : 0}\n${(out + err).trim().split('\n')[0]}`)));
    say(`$ PTDD_CONDITION_CHECK_ENABLED=maybe tdd.mjs plan\n${t}`);
  },

  /** The GREEN gate of paired-agent-tdd, with the value of its flag that this shell has. */
  async pair() {
    title('paired-agent-tdd: tests that never ran one side of a condition');
    const value = process.env.PTDD_CONDITION_CHECK_ENABLED;
    delete process.env.PTDD_CONDITION_CHECK_ENABLED; // the steps before the gate run without it
    const fx = await greenReady({ after: f => cleanups.push(f) }, `${head}// AC1 / happy\ntest('should give 1 when n is above 0', () => { assert.equal(sign(5), 1); });\n`);
    const r = await fx.tdd('green', ['--group', 'a'], { ...ON, PTDD_BRANCH_COVERAGE_MIN: '0', ...(value && { PTDD_CONDITION_CHECK_ENABLED: value }) });
    say(`$ tdd.mjs green --group a\nexit ${r.status}\n${`${r.out}${r.err}`.split('\n').filter(l => /test-quality|TQ |PTDD_/.test(l)).join('\n')}`);
    process.exitCode = r.status;
  },

  /** The steps that each piece of work goes through, on the version before this branch and on this one, by turns. */
  async flow() {
    title('is the flow slower: the version before this branch and this one, 5 runs of each by turns');
    const at = mkdtempSync(join(tmpdir(), 'verify-flow-'));
    cleanups.push(() => rmSync(at, { recursive: true, force: true }));
    execFileSync('bash', ['-c', `git archive ${BEFORE} skills lib hooks rules | tar -x -C "$1"`, 'bash', at], { cwd: ROOT });
    const SRC = 'export const sign = n => {\n  if (n === null) return 0;\n  return n > 0 ? 1 : -1;\n};\n', TEST = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { sign } from '../src/sign.mjs';\ntest('should give the sign when a number is given', () => {\n  assert.equal(sign(1), 1);\n  assert.equal(sign(0), -1);\n  assert.equal(sign(null), 0);\n});\n";
    const run = (root, cwd, env, file, ...args) => new Promise(done => { const from = performance.now(); execFile('node', [join(root, 'skills', file), ...args], { cwd, env }, (e, out, err) => done({ ms: performance.now() - from, code: e ? e.code : 0, out: out.trim() || err.trim() })); });
    const FLOWS = {
      'dev-workflow: next, with the quick checks and the mutation gate': async root => {
        const fx = mrepo({ branch: { 'src/sign.mjs': SRC, 'test/sign.test.mjs': TEST } }), env = { ...process.env, ...fx.env };
        fx.run = JSON.parse((await run(root, fx.repo, env, 'dev-workflow/workflow.mjs', 'open', '--slug', 'demo')).out).run;
        toReview(fx);
        reviewHead(fx);
        const r = await run(root, fx.repo, env, 'dev-workflow/workflow.mjs', 'next', '--pr', PR, '--pr-body', fx.body, '--test-cmd', TEST_CMD);
        fx.done();
        return r;
      },
      'verify: plan and run of one item, as each version asks for it': async root => {
        const s = session();
        const open = await run(root, s.fx.repo, s.env, 'verify/verify.mjs', 'open', '--slug', SLUG);
        s.fx.run_dir = JSON.parse(open.out).run;
        s.plan([greet('AC1')]);
        const r = await run(root, s.fx.repo, s.env, 'verify/verify.mjs', 'run');
        return { ...r, code: JSON.parse(r.out).failed?.length ? 1 : 0 };
      },
    };
    const mid = list => Math.round([...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]);
    for (const [name, play] of Object.entries(FLOWS)) {
      const ms = { [at]: [], [ROOT]: [] };
      for (let i = 0; i < 5; i += 1) for (const root of i % 2 ? [ROOT, at] : [at, ROOT]) {
        const r = await play(root);
        if (r.code) { say(`${name}: exit ${r.code}: ${r.out.slice(0, 600)}`); process.exit(1); }
        ms[root].push(r.ms);
      }
      say(`${name}: ${mid(ms[at])} ms before, ${mid(ms[ROOT])} ms now`);
    }
  },

  /** Where a reader finds each new part, and what the size check says about each skill. */
  async docs() {
    const PLACES = {
      'skills/verify/SKILL.md': ['"inside"', '"next"', '"alone"', '"users"', '"tries"', '"cases"', '`bugs`', 'find --id', '## Cases:', '## Tests:'],
      'skills/verify/reference.md': ["**`service`**", "**`profile`**", '"once"', "**`accept`**", 'notCounted', 'uiTool', '"without"', '"cover"', 'cannot be told'],
      'skills/test-quality/SKILL.md': ['condition'],
      'skills/dev-workflow/gates.md': ['WORKFLOW_CONDITION_CHECK_ENABLED'],
      'skills/paired-agent-tdd/SKILL.md': ['PTDD_CONDITION_CHECK_ENABLED'],
      'README.md': ['VERIFY_REAL_RUN_ENABLED', 'VERIFY_PROFILE_ENABLED', 'VERIFY_CASES_CHECK_ENABLED', 'VERIFY_BUG_TESTS_ENABLED', 'WORKFLOW_CONDITION_CHECK_ENABLED', 'PTDD_CONDITION_CHECK_ENABLED'],
      'docs/wiki/verify.md': ['verify-real-runs.md'],
      'docs/wiki/verify-real-runs.md': ['`tries`', '`profile`', '`users`', '## Cases:', '3 levels', 'stage `condition`'],
    };
    let missing = 0;
    for (const [file, words] of Object.entries(PLACES)) {
      const lines = readFileSync(join(ROOT, file), 'utf8').split('\n');
      say(`== ${file}`);
      for (const w of words) { const n = lines.findIndex(l => l.includes(w)); if (n < 0) missing += 1; say(n < 0 ? `${w}: MISSING` : `${w}: line ${n + 1}: ${lines[n].trim().slice(0, 140)}`); }
    }
    say(`words that no document has: ${missing}`);
    if (missing) process.exitCode = 1;
  },

  async cases() {
    const files = { 'src/ship.mjs': 'export const ship = n => n;\n', 'cli.mjs': "import { ship } from './src/ship.mjs';\nconsole.log(ship(Number(process.argv[2]), process.argv[3]));\n" };
    const after = "export function ship(n, country) {\n  if (n > 100) return 'free';\n  if (country === 'TH' || country === 'LA') return 'near';\n  if (n === -7) return 'never';\n  return 'far';\n}\n";
    const testOf = body => `import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { ship } from './src/ship.mjs';\ntest('should name the zone', () => {\n${body}\n});\n`;
    const s = session({ files, branch: { 'src/ship.mjs': after, 'ship.test.mjs': testOf("  assert.equal(ship(200, 'TH'), 'free');\n  assert.equal(ship(1, 'TH'), 'near');") } });
    const tq = "tq.mjs check --base main --stage branch,condition --cover-cmd 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} ship.test.mjs'";
    title('TDD: conditions that the tests ran only one way; the branch coverage alone is not enough to see it');
    await s.sh(tq.replace('tq.mjs', `node ${tool('test-quality/cli.mjs')}`), { as: tq });
    s.fx.commit({ 'ship.test.mjs': testOf("  assert.equal(ship(200, 'TH'), 'free');\n  assert.equal(ship(1, 'TH'), 'near');\n  assert.equal(ship(1, 'LA'), 'near');\n  assert.equal(ship(1, 'DE'), 'far');\n  assert.equal(ship(-7, 'DE'), 'never');") }, 'more tests');
    await s.sh(tq.replace('tq.mjs', `node ${tool('test-quality/cli.mjs')}`), { as: tq });
    title('verify: the cases that the real runs reached');
    await s.open();
    const item = greet('AC1', { run: "node cli.mjs 200 TH", expect: 'free' }), tries = goodTries();
    tries[0].run = 'node cli.mjs 1 LA';
    s.plan([item], { tries });
    await s.verify('run', { only: /ship/ });
    s.show('Cases:');
    title('two more tries, and a reason for the case that no real run reaches; then a reason for a case that did run');
    tries[1].run = 'node cli.mjs 1 TH && node cli.mjs 1 TH';
    tries[2].run = 'node cli.mjs 1 DE';
    s.plan([item], { tries, cases: [{ at: 'src/ship.mjs:4', case: 'true', why: 'the shop never sends the number -7' }] });
    await s.verify('run', { only: /ship|^ok/ });
    s.show('Cases:');
    s.plan([item], { tries, cases: [{ at: 'src/ship.mjs:2', case: 'true', why: 'nobody buys that much' }] });
    await s.verify('run', { only: /ship|^ok/ });
  },

  /** Try: verify is killed while its server runs, then the person runs it again. */
  async stop() {
    const s = session({ branch: { 'server.mjs': SERVER(false) } }), p = port();
    await s.open();
    s.plan([save(p)]);
    title('verify is stopped with Ctrl-C while the server of the item runs, then started again');
    const child = spawn('node', [tool('verify/verify.mjs'), 'run'], { cwd: s.fx.repo, env: s.env, stdio: 'ignore', detached: true });
    await s.sh(`until curl -fsS localhost:${p}/health; do :; done 2>/dev/null`, { quiet: true });
    process.kill(-child.pid, 'SIGINT');
    say(`stopped: ${await new Promise(done => { child.on('close', (code, sig) => done(sig ?? `exit ${code}`)); })}`);
    await s.sh(`curl -sS localhost:${p}/health`);
    s.show('AC1');
    await s.verify('run', { only: /^ok|failed|open|  / });
    s.show('AC1');
  },

  /** Try: 20 sessions save their answers to one file at the same time. */
  async answers() {
    const dir = mkdtempSync(join(tmpdir(), 'answers-')), Q = i => `Q${i}: Which colour is number ${i}?\n\n(A) Blue\n+ it is calm\n- it is cold\n\n(B) Red\n+ it is warm\n- it is loud\n\nRecommended: A, it is calm\n\n`;
    cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
    writeFileSync(join(dir, 'q.md'), Array.from({ length: 20 }, (_, i) => Q(i + 1)).join(''));
    title('20 people answer one question each, at the same time');
    const all = await Promise.all(Array.from({ length: 20 }, (_, i) => new Promise(done => execFile('node', [tool('review-page/review-page.mjs'), 'answers', join(dir, 'q.md'), '--line', `Q${i + 1} A`], { cwd: dir, env: { ...process.env, REVIEW_PAGE_LANGUAGE: 'en' } }, (e, out, err) => done({ code: e ? e.code : 0, out: (out + err).trim() })))));
    const kinds = {};
    for (const r of all) { const why = r.code ? (JSON.parse(r.out).errors ?? [r.out]).join('; ').replaceAll(dir, '<tmp>') : 'saved'; kinds[why] = (kinds[why] ?? 0) + 1; }
    for (const [k, n] of Object.entries(kinds)) say(`${n} of 20: ${k}`);
    const file = readdirSync(dir).find(f => /answers/.test(f) && f.endsWith('.md'));
    say(`answers in the file: ${file ? readFileSync(join(dir, file), 'utf8').match(/^A\d+:/gm)?.length : 0}`);
  },

  async langs() {
    const s = session({ files: { 'ship.py': 'print("far")\n' }, branch: { 'ship.py': 'import sys\nif len(sys.argv) > 1:\n    print("near")\nelse:\n    print("far")\n' } });
    await s.open();
    title('a Python file, with no coverage file and then with one');
    const item = greet('AC1', { run: 'python3 ship.py', expect: 'far' });
    s.plan([item]);
    await s.verify('run', { only: /ship|^ok/ });
    s.show('Cases:');
    writeFileSync(join(s.fx.repo, 'docs', 'verify', 'out.lcov'), 'SF:ship.py\nBRDA:2,0,0,0\nBRDA:2,0,1,1\nend_of_record\n');
    s.plan([item], { cover: 'docs/verify/out.lcov' });
    await s.verify('run', { only: /ship|^ok/ });
    s.show('Cases:');
  },
};

const name = process.argv[2];
if (!SCENES[name]) { console.error(`unknown scene ${name}: choose one of ${Object.keys(SCENES).join(', ')}`); process.exit(2); }
try { await SCENES[name](); } finally { for (const f of cleanups) f(); }
