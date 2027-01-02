// Plays one scene of ADR 0054 with the real commands on sample repos in a temp folder:
//   node docs/verify/verify-issues/scene.mjs <name>   (an unknown name lists them)
// Each line "$ ..." is a command that really ran, with its exit code and what a person reads below it. No check is in here: verify.mjs of this repo judges the output.
import { execFile, execFileSync, spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SETUP, plan as signPlan, putCases, sign } from '../../../skills/verify/fixtures/cases.mjs';
import { MINE, oldMain } from '../../../skills/verify/fixtures/old-main.mjs';
import { SLUG, ghBin, goodPlan, greet, makeRepo } from '../../../skills/verify/fixtures/realrun.mjs';
import { markerLine, splitSections } from '../../../skills/verify/marker.mjs';
import { casesSection } from '../../../skills/verify/cases.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const cleanups = [], t = { after: f => cleanups.push(f) };
const say = text => console.log(text);
const folder = () => { const dir = mkdtempSync(join(tmpdir(), 'scene-')); t.after(() => rmSync(dir, { recursive: true, force: true })); return dir; };
const child = (argv, o) => new Promise(done => { execFile(process.execPath, argv, { maxBuffer: 1e8, ...o }, (e, out, err) => done({ code: e ? e.code : 0, out: (out + err).trim() })); });
/** What a person reads of the JSON line: ok and the lists that are not empty. */
const readable = text => {
  let o;
  try { o = JSON.parse(text.split('\n').findLast(l => l.startsWith('{'))); } catch { return text; }
  const lists = ['errors', 'failed', 'open', 'diffs'].filter(k => o[k]?.length);
  return [`ok: ${o.ok}`, ...lists.flatMap(k => [`${k}:`, ...o[k].map(x => `  ${typeof x === 'string' ? x : (x.why ?? JSON.stringify(x))}`)])].join('\n');
};

/** verify.mjs in a sample repo, as a person types it. */
function session(fx, repo = fx.repo) {
  const env = { ...fx.env, PATH: `${ghBin(fx.base).dir}${delimiter}${fx.env.PATH}` }, md = () => readFileSync(join(repo, 'docs', 'verify', `${SLUG}.md`), 'utf8');
  const s = {
    cmd: async (args, { quiet } = {}) => {
      const r = await child([join(ROOT, 'skills/verify/verify.mjs'), ...args], { cwd: repo, env });
      if (!quiet) say(`$ verify.mjs ${args.join(' ')}\nexit ${r.code}\n${readable(r.out).replaceAll(fx.base, '<tmp>')}\n`);
      return { ...r, json: JSON.parse(r.out.split('\n').at(-1)) };
    },
    open: async () => { s.dir = (await s.cmd(['open', '--slug', SLUG], { quiet: true })).json.run; },
    put: plan => writeFileSync(join(s.dir, 'plan.json'), JSON.stringify(plan)),
    settle: async () => { for (const id of ['T1', 'T2', 'T3']) await s.cmd(['find', '--id', id, '--none'], { quiet: true }); },
    show: id => say(`section ${id}\n${splitSections(md()).find(p => p.id === id)?.text.trim() ?? '(no such section)'}\n`),
  };
  return s;
}
const signs = (opts = {}) => makeRepo(t, { ...SETUP, ...opts });
const WHY = 'the shop never sends these numbers';
/** open, plan, run and the verdicts of the tries on the sample with three conditions. */
async function signRun(cases, { quiet = true, first = '-1' } = {}) {
  const fx = signs(), s = session(fx);
  await s.open();
  s.put(signPlan(cases, first));
  await s.cmd(['run'], { quiet });
  await s.settle();
  return { fx, s };
}

const SCENES = {
  async 'old-main'() {
    const fx = oldMain(t), clone = join(fx.base, 'clone'), git = (...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', '-c', 'commit.gpgsign=false', ...a], { cwd: clone, encoding: 'utf8', stdio: 'pipe' }).trim();
    fx.git('clone', '-q', fx.bare, clone);
    git('checkout', '-q', '-b', 'feat');
    git('branch', '-f', 'main', fx.oldSha);
    git('remote', 'set-head', 'origin', '-d');
    for (const [f, text] of Object.entries(MINE)) { mkdirSync(dirname(join(clone, f)), { recursive: true }); writeFileSync(join(clone, f), text); }
    git('add', '-A');
    git('commit', '-qm', 'the work of the branch');
    say(`local main is ${git('rev-list', '--count', 'main..origin/main')} commit behind origin/main; refs: ${git('for-each-ref', '--format=%(refname:short)').replaceAll('\n', ' ')}`);
    say(`other people changed ${git('diff', '--name-only', 'main', 'origin/main').replaceAll('\n', ' ')}; the branch changed ${git('diff', '--name-only', 'origin/main', 'feat').replaceAll('\n', ' ')}\n`);
    const s = session(fx, clone), log = join(fx.base, 'which.log');
    await s.open();
    s.put(goodPlan([greet('AC1', { run: `node which.mjs '${log}'` })]));
    await s.cmd(['run']);
    s.show('Cases:');
    say(`the time was compared with the code of: ${[...new Set(readFileSync(log, 'utf8').trim().split('\n'))].sort().join(' ')}`);
  },

  async lookup() {
    const copy = join(folder(), 'skills'), check = () => child([join(copy, 'rules/checks/copies.mjs')], { cwd: copy });
    execFileSync('git', ['clone', '-q', ROOT, copy]);
    const print = (title, r) => say(`== ${title}\n$ copies.mjs\nexit ${r.code}\n${readable(r.out)}\n`);
    print('the repo as it is', await check());
    const file = join(copy, 'skills/verify/default-branch.mjs');
    writeFileSync(file, readFileSync(file, 'utf8').replace("'master'", "'mister'"));
    print('someone changes one copy only', await check());
  },

  async short() {
    const { s } = await signRun([{ at: 'src/a.mjs:2-3', count: 2, why: WHY }]);
    s.show('Cases:');
    const { json } = await s.cmd(['run'], { quiet: true });
    say(`cases.txt\n${readFileSync(json.casesFile, 'utf8')}`);
    const text = readFileSync(join(ROOT, 'docs/verify/verify-real-run.md'), 'utf8'), old = splitSections(text).find(p => p.id === 'Cases:').text.split('\n');
    const rows = old.map(l => /^(\S+):(\d+) "(.*)" (true|false|null|not null|ran|some rounds|no round): (.*)$/.exec(l)).filter(Boolean)
      .map(([, file, line, text, side, state]) => ({ file, line: +line, text, case: side, runs: /^(?:no real run|cannot be told)/.test(state) ? [] : state.split(', '), told: !state.startsWith('cannot'), reason: /^no real run \((.*)\)$/.exec(state)?.[1] }));
    const now = casesSection(rows, { commit: 'x' }).split('\n').filter(l => /^\s+\S+:\d+ "/.test(l));
    say(`the file of #192: ${rows.length} lines of cases before, ${now.length} now: ${rows.filter(r => r.reason).length} with no real run, ${rows.filter(r => !r.told).length} that cannot be told`);
  },

  async shut() {
    const { s } = await signRun([{ at: 'src/a.mjs:2', case: 'true', why: WHY }], { quiet: false });
    await s.cmd(['status']);
    await s.cmd(['close']);
  },

  async 'old-file'() {
    const { fx, s } = await signRun([{ at: 'src/a.mjs:2', case: 'true', why: WHY }, { at: 'src/a.mjs:3', case: 'true', why: WHY }], { quiet: false });
    const lines = [`src/a.mjs:2 "n === 1" true: no real run (${WHY})`, 'src/a.mjs:2 "n === 1" false: AC1, T1', `src/a.mjs:3 "n === 2" true: no real run (${WHY})`, 'src/a.mjs:3 "n === 2" false: AC1, T1', 'src/a.mjs:4 "n > 0" true: AC1', 'src/a.mjs:4 "n > 0" false: T1'];
    const body = `result: pass\ncommit: ${fx.git('rev-parse', 'HEAD')}\n\`\`\`\n${lines.join('\n')}\n\`\`\`\n`;
    putCases(fx, `## Cases:\n${markerLine(body)}\n${body}\n`);
    say('the section as version 2.48.0 wrote it, with each case on a line');
    await s.cmd(['status']);
    await s.cmd(['close']);
  },

  async 'one-reason'() {
    const { s } = await signRun([{ at: 'src/a.mjs', count: 2, why: WHY }], { quiet: false });
    s.show('Cases:');
    await s.cmd(['close']);
    say('== an entry for lines where every case had a real run');
    await signRun([{ at: 'src/a.mjs', count: 2, why: WHY }, { at: 'src/a.mjs:4-5', count: 1, why: WHY }], { quiet: false });
  },

  async count() {
    const { fx, s } = await signRun([{ at: 'src/a.mjs', why: WHY }], { quiet: false });
    say('== the entry gets the number, and the run is green');
    s.put(signPlan([{ at: 'src/a.mjs', count: 2, why: WHY }]));
    await s.cmd(['run']);
    await s.cmd(['close'], { quiet: true });
    say('== a later commit adds a condition');
    fx.commit({ 'src/a.mjs': sign("  if (n === 3) return 'three';") }, 'three');
    await s.open();
    s.put(signPlan([{ at: 'src/a.mjs', count: 2, why: WHY }]));
    await s.cmd(['run']);
  },

  /** A person writes each kind of wrong entry, and opens the session a second time. */
  async mistakes() {
    const { s } = await signRun([{ count: 1, why: WHY }, { at: 'src/none.mjs', count: 1, why: WHY }, { at: 'src/a.mjs:4', case: 'true', why: WHY }, { at: 'src/a.mjs:9', case: 'true', why: WHY }, { at: 'src/a.mjs:2', case: 'true', why: 'rare' }, { at: 'src/a.mjs:3', count: 7, why: WHY }], { quiet: false });
    await s.cmd(['open', '--slug', SLUG]);
  },

  /** The three skills in a clone with only a local main, and in one with no default branch at all. */
  async places() {
    for (const branch of ['main', 'trunk']) {
      const dir = folder(), git = (...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, stdio: 'pipe' });
      git('init', '-q', '-b', branch); git('commit', '-q', '--allow-empty', '-m', 'one');
      say(`== no remote, the only branch is ${branch}`);
      for (const [file, ...args] of [['skills/definition-of-done/dod.mjs', 'numbers'], ['skills/wiki/wiki.mjs', 'init'], ['skills/wiki/wiki.mjs', 'check']]) {
        const r = await child([join(ROOT, file), ...args], { cwd: dir });
        say(`$ ${file.split('/').at(-1)} ${args.join(' ')}\nexit ${r.code}\n${r.out.replaceAll(dir, '<tmp>').slice(0, 400)}\n`);
      }
    }
  },

  async 'no-section'() {
    const { fx, s } = await signRun([{ at: 'src/a.mjs', count: 2, why: WHY }]);
    putCases(fx);
    say('the section is gone');
    await s.cmd(['status']);
    await s.cmd(['close']);
    say('== a run with VERIFY_CASES_CHECK_ENABLED=false');
    const off = session(signs({ env: { ...SETUP.env, VERIFY_CASES_CHECK_ENABLED: 'false' } }));
    await off.open();
    off.put(signPlan(undefined));
    await off.cmd(['run']);
    await off.settle();
    off.show('Cases:');
    await off.cmd(['status']);
    await off.cmd(['close']);
  },

  async red() {
    const code = body => ({ 'total.mjs': `export const total = rows => ${body};\n` }), run = (want, name) => `import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { total } from './total.mjs';\ntest('${name}', () => assert.equal(total([2, 3]), ${want}));\n`;
    const fx = makeRepo(t, { env: { VERIFY_PROFILE_ENABLED: 'false', VERIFY_CASES_CHECK_ENABLED: 'false' }, files: { ...code('0'), 'sum.mjs': "import { total } from './total.mjs';\nconsole.log('total ' + total([2, 3]));\n" } });
    const good = { file: 'good.test.mjs', name: 'should add the rows when there are two' }, bad = { file: 'red.test.mjs', name: 'should add all rows when there are two' };
    for (const reporter of ['tap', 'spec']) {
      const s = session(fx), plan = goodPlan([greet('AC1', { run: 'node sum.mjs', expect: 'total 5' })], { testCmd: `node --test --test-reporter=${reporter} {file}`, bugs: [{ id: 'AC1', where: 'backend', tests: { unit: bad, integration: good, e2e: good } }] });
      fx.commit({ ...code('0'), [good.file]: run(5, good.name), [bad.file]: run(6, bad.name) }, `bug ${reporter}`);
      await s.open(); s.put(plan);
      await s.cmd(['run'], { quiet: true });
      await s.cmd(['close'], { quiet: true });
      fx.commit(code('rows.reduce((a, b) => a + b, 0)'), `fix ${reporter}`);
      await s.open(); s.put(plan);
      await s.cmd(['run'], { quiet: true });
      say(`== the bug is fixed, one of its tests is red, reporter ${reporter}`);
      await s.cmd(['find', '--id', 'AC1', '--bug', 'it counted the rows']);
      await s.cmd(['close'], { quiet: true });
    }
  },

  async 'not-both'() {
    const s = session(makeRepo(t)), both = greet('AC1', { users: { check: 'true' } });
    await s.open();
    for (const [title, item] of [['users and alone', both], ['only alone', { ...both, users: undefined }], ['none of them', { ...both, users: undefined, alone: undefined }]]) {
      say(`== ${title}`);
      s.put(goodPlan([item]));
      await s.cmd(['plan']);
    }
  },

  /** A person uses test-quality on a file with the six shapes of #193: each condition really was true and false, so the check must say nothing. */
  async rare() { await shapes([
    'export function poll(a, b) { while (a-- > 0 || b-- > 0) { function unused() {} } }',
    'export function jump(a, b) { if (a) { return b ? 1 : 2; } return 3; }',
    "export function slash(a) { if (a) { a = 'x'; } /[a&&b||c?d:e]/.test(a); return a ? 1 : 2; }",
    'export function named(a, k) { return { [a && k]() { return 1; } }; }',
    'export function arrow(a, b) { if (b) q => 1, a && b; return b ? 1 : 2; }',
  ], ['poll(1, 1);', 'jump(1, 0); jump(1, 1); jump(0);', 'slash(0); slash(1);', "named(1, 'm'); named(0, 'm');", 'arrow(1, 1); arrow(0, 1); arrow(0, 0);']); },

  async 'not-told'() { await shapes(['export function fill(x, a, b) { x ??= a && b; return x; }', 'export function keep(x, a, b) { x ||= a && b; x &&= a || b; return x; }'], ['fill(null, 1, 1); fill(null, 0, 1); fill(1, 1, 1);', 'keep(0, 1, 1); keep(0, 0, 1); keep(1, 0, 1);']); },

  async answers() {
    const dir = folder(), file = join(dir, 'q.md'), cli = (...a) => child([join(ROOT, 'skills/review-page/review-page.mjs'), ...a], { env: { ...process.env, REVIEW_PAGE_LANGUAGE: 'en' } });
    const q = i => `Q${i}: Which colour is number ${i}?\n\n(A) Blue\n+ it is calm\n- it is cold\n\n(B) Red\n+ it is warm\n- it is loud\n\nRecommended: A, it is calm\n`;
    writeFileSync(file, Array.from({ length: 21 }, (_, i) => q(i + 1)).join('\n'));
    const all = await Promise.all(Array.from({ length: 20 }, (_, i) => cli('answers', file, '--line', `Q${i + 1} A: note ${i + 1} end`)));
    const text = readFileSync(join(dir, 'answers.md'), 'utf8'), page = readFileSync(JSON.parse(all[0].out).page, 'utf8'), count = (s, re) => new Set(s.match(re)).size;
    say(`20 commands at the same time: ${all.filter(r => r.code === 0).length} ended with exit 0`);
    say(`answers in the file: ${count(text, /^A\d+:/gm)}; notes on the page: ${count(page, /note \d+ end/g)}; lock left: ${existsSync(join(dir, 'answers.md.lock'))}`);
    const start = performance.now(), one = await cli('answers', file, '--line', 'Q21 B');
    say(`one person alone: exit ${one.code}, ${performance.now() - start < 1000 ? 'under 1 second' : 'SLOW'}`);
  },

  async 'dead-lock'() {
    const dir = folder(), file = join(dir, 'q.md'), lock = join(dir, 'answers.md.lock'), CLI = join(ROOT, 'skills/review-page/review-page.mjs'), env = { ...process.env, REVIEW_PAGE_LANGUAGE: 'en' };
    writeFileSync(file, 'Q1: Which colour?\n\n(A) Blue\n+ it is calm\n- it is cold\n\n(B) Red\n+ it is warm\n- it is loud\n\nRecommended: A, it is calm\n');
    // another session that stays alive and holds the lock: it makes the lock new again each second
    const other = spawn(process.execPath, ['-e', `const f=${JSON.stringify(lock)},fs=require('node:fs');fs.writeFileSync(f,'theirs');console.log('held');setInterval(()=>fs.utimesSync(f,new Date(),new Date()),1000)`]);
    try {
      await once(other.stdout, 'data');
      const start = performance.now(), r = await child([CLI, 'answers', file, '--line', 'Q1 A'], { env }), took = (performance.now() - start) / 1000;
      say(`another session holds the lock\nexit ${r.code}\n${readable(r.out).replaceAll(dir, '<tmp>')}\nwaited ${took > 4.9 && took < 7 ? 'about 5 seconds' : `${took.toFixed(1)} s`}\nthe lock of the other session is still there: ${existsSync(lock)}\n`);
    } finally { other.kill('SIGKILL'); }
    let again;
    for (const n of [1, 2, 3]) { // a lock counts as dead 10 seconds after its last sign of life, and one command waits 5
      again = await child([CLI, 'answers', file, '--line', 'Q1 A'], { env });
      if (again.code === 0) { say(`the other session died; the answer is saved when the lock is 10 seconds old (try ${n})`); break; }
    }
    say(`exit ${again.code}\nanswers.md: ${existsSync(join(dir, 'answers.md')) ? readFileSync(join(dir, 'answers.md'), 'utf8').split('\n')[0] : 'none'}`);
  },

  docs() {
    const has = [
      ['skills/verify/SKILL.md', 'one reason can cover a file'], ['skills/verify/reference.md', '"count": 97'], ['skills/verify/reference.md', '`cases.txt` in the run folder'],
      ['skills/verify/reference.md', '`origin/HEAD`, `origin/main`, `origin/master`, `main`, `master`'], ['docs/wiki/verify-real-runs.md', 'default-branch.mjs'], ['docs/retro/log.md', 'nut/project-thread-yj6y21 | 1 | 150369769 | 3 | 3 | 2 |'],
    ];
    for (const [f, words] of has) say(`${readFileSync(join(ROOT, f), 'utf8').includes(words) ? 'found' : 'MISSING'}: ${f} says ${words}`);
    for (const [f, words] of [['docs/wiki/verify-real-runs.md', 'git remote set-head origin main'], ['skills/verify/SKILL.md', 'with the run that reached it']]) say(`${readFileSync(join(ROOT, f), 'utf8').includes(words) ? 'STILL THERE' : 'gone'}: ${f} no longer says ${words}`);
  },
};

/** Runs the functions for real with Node's counts, then prints what the command of test-quality says about the file. */
async function shapes(source, calls) {
  const dir = folder(), cov = join(dir, 'cov'), file = join(dir, 'a.mjs');
  cpSync(join(ROOT, 'skills/test-quality'), join(dir, 'tq'), { recursive: true });
  writeFileSync(file, `${source.join('\n')}\n${calls.join('\n')}\n`);
  await child([file], { env: { ...process.env, NODE_V8_COVERAGE: cov } });
  const { caseCounts, conditionFindings, conditionsOf, readReports } = await import(join(dir, 'tq/conditions.mjs'));
  const text = readFileSync(file, 'utf8'), cases = conditionsOf(text, null), counts = caseCounts(cases, readReports(cov, [file]).get(file));
  cases.forEach((c, i) => say(`line ${c.line} "${c.text}" ${c.case}: ${counts[i] ?? 'cannot be told'}`));
  say(`findings: ${conditionFindings({ file: 'a.mjs', cases, counts, allow: [] }).findings.length}`);
}

const name = process.argv[2];
if (!SCENES[name]) { console.error(`unknown scene ${name}: choose one of ${Object.keys(SCENES).join(', ')}`); process.exit(2); }
try { await SCENES[name](); } finally { for (const f of cleanups) f(); }
