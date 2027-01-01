// A user's session with the commands that ADR 0053 changed, in a temp folder:
//   node docs/verify/skill-cost/scene.mjs flag | copy | schema | twice | stop
// Each line "$ ..." is a command that really ran, with its exit code and what it printed. No check of the DoD is in here: verify judges the output.
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILLS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'skills');
const base = realpathSync(mkdtempSync(join(tmpdir(), 'cost-scene-'))), repo = join(base, 'repo');
process.on('exit', () => rmSync(base, { recursive: true, force: true }));
const QUESTIONS = 'brief: export reports\n\nQ1: Which pages get the button?\nmatters: scope\nsource: the ticket\n(A) both\n  + one place less to look\n  - more work\n(B) sales\n  + small\n  - stock waits\ndoing: d\nwhy: w\ngain: g\nrecommended: B, sales asked for it\ntime: 1 minute\n';
const source = { kind: 'user', ref: 'A1', quote: 'B', question: 'Q1 Which pages? (B) sales' };
const DOD = {
  slug: 'csv', ticket: { system: 'github', ref: 'acme/web#1' }, touches: ['a.js'],
  items: [{ id: 'AC1', text: 'the sales page has an export button', source }], why: { text: 'sales staff retype reports', source },
  outcomes: [{ id: 'O1', metric: 'reports retyped', baseline: '20', target: '0', provenBy: ['AC1'], source }], costOfInaction: { text: 'two hours a week', source },
  required: Object.fromEntries(['featureFlag', 'backwardCompat', 'nonGoals', 'verifyEnv', 'testTiers'].map(k => [k, { value: k === 'nonGoals' || k === 'testTiers' ? ['x'] : 'x', source }])), unconfirmed: [],
};
const env = { ...process.env, HOME: base, CLAUDE_CODE_SESSION_ID: 'cost-scene', DOD_MARKER_DIR: join(base, 'm'), DOD_RUN_BASE: join(base, 'r'), DOD_CONFIG_DIR: join(base, 'c'), DOD_ADR_PRECOMMIT_HOOK_ENABLED: 'false', DOD_FREE_NUMBERS_ENABLED: 'false' };
const clean = text => text.replaceAll(base, '<tmp>').trim();
/** Runs `node skills/<args>` in the sample repo and prints it. */
function sh(args, shown = args.join(' ')) {
  const r = spawnSync(process.execPath, [join(SKILLS, args[0]), ...args.slice(1)], { cwd: repo, env, encoding: 'utf8' });
  console.log(`$ node skills/${clean(shown)}\nexit ${r.status}\n${clean(r.stdout + r.stderr)}\n`);
  let out = null;
  try { out = JSON.parse(r.stdout); } catch { /* an error is text */ }
  return { code: r.status, out };
}
function session() {
  mkdirSync(repo);
  writeFileSync(join(repo, 'a.js'), 'export const a = 1;\n');
  for (const a of [['init', '-q'], ['add', '.'], ['commit', '-qm', 'base']]) execFileSync('git', ['-C', repo, '-c', 'user.name=Dev', '-c', 'user.email=dev@example.com', '-c', 'commit.gpgSign=false', ...a]);
}
/** An open DoD session with an ADR, ready for its plan page -> the run folder. */
function ready() {
  session();
  const { run } = sh(['definition-of-done/dod.mjs', 'open', '--repo', repo, '--slug', 'csv']).out, dod = join(run, 'dod.json');
  for (const [name, text] of [['questions.md', QUESTIONS], ['answers.md', 'A1: B\ntime: t\n'], ['ticket.md', 'Export the sales report.\n'], ['dod.json', JSON.stringify(DOD)]]) writeFileSync(join(run, name), text);
  const { adr } = sh(['definition-of-done/dod.mjs', 'adr', '--dod', dod]).out;
  writeFileSync(adr, readFileSync(adr, 'utf8').replace('## Interface\n', '## Interface\n\nCommand `export`.\n'));
  return { run, plan: () => sh(['definition-of-done/dod.mjs', 'plan', '--dod', dod]) };
}
const report = (name = 'report.md') => { const f = join(base, name); writeFileSync(f, QUESTIONS); return f; };

const SCENES = {
  // the question page with the flag as the caller sets it
  flag() {
    session();
    const file = report('questions.md'), first = sh(['review-page/review-page.mjs', 'page', file]);
    if (first.code !== 3) { process.exitCode = 1; return; }
    console.log(`REVIEW_PAGE_TRANSLATOR_ENABLED ${process.env.REVIEW_PAGE_TRANSLATOR_ENABLED ?? '(not set)'}: the command ${first.out.translator ? 'names the agent and its task' : 'asks for the copy as before, with no agent'}`);
    writeFileSync(first.out.translate, QUESTIONS.replace('Which pages get the button?', 'หน้าไหนได้ปุ่ม?'));
    const second = sh(['review-page/review-page.mjs', 'page', file]);
    console.log(second.code === 0 ? 'the page is written after the copy' : 'NO PAGE');
  },
  // a plan whose copy lost an id, then the repaired copy
  copy() {
    const s = ready(), asked = s.plan().out, target = asked.translate, english = readFileSync(join(s.run, 'plan.md'), 'utf8');
    writeFileSync(target, english.replaceAll('AC1', 'ข้อแรก'));
    console.log('(the copy is written, and AC1 is lost in it)\n');
    s.plan();
    console.log(`plan page: ${existsSync(join(s.run, 'plan.html')) ? 'written' : 'none'}\n`);
    writeFileSync(target, english);
    console.log('(AC1 is back in the copy)\n');
    s.plan();
    console.log(`plan page: ${existsSync(join(s.run, 'plan.html')) ? 'written' : 'none'}`);
  },
  // dod.json with each field wrong or missing, then the right one
  schema() {
    session();
    const { run } = sh(['definition-of-done/dod.mjs', 'open', '--repo', repo, '--slug', 'csv']).out, dod = join(run, 'dod.json');
    writeFileSync(join(run, 'answers.md'), 'A1: B\ntime: t\n'); writeFileSync(join(run, 'ticket.md'), 'Export the sales report.\n');
    for (const [say, body] of [['(the wrong shape for ticket, touches, items and required)', { ...DOD, ticket: 'acme/web#1', touches: 'a.js', items: {}, required: [] }], ['(the format of the example)', DOD]]) {
      console.log(`${say}\n`);
      writeFileSync(dod, JSON.stringify(body));
      sh(['definition-of-done/dod.mjs', 'check', '--dod', dod]);
    }
  },
  // the same page command two times
  twice() {
    const s = ready(), target = s.plan().out.translate;
    writeFileSync(target, readFileSync(join(s.run, 'plan.md'), 'utf8'));
    const page = () => { s.plan(); return readFileSync(join(s.run, 'plan.html'), 'utf8'); };
    console.log(page() === page() ? 'the second run wrote the same page' : 'THE PAGE CHANGED');
  },
  // a page command that is killed early, then run again
  async stop() {
    session();
    const file = report('questions.md');
    for (const ms of [20, 40, 60, 80]) {
      const child = spawn(process.execPath, [join(SKILLS, 'review-page/review-page.mjs'), 'page', file], { cwd: repo, env, stdio: 'ignore' });
      const how = await new Promise(done => { setTimeout(() => child.kill('SIGKILL'), ms); child.on('exit', (code, signal) => done(signal ?? `exit ${code}`)); });
      console.log(`stopped after ${ms} ms: ${how}`);
    }
    sh(['review-page/review-page.mjs', 'page', file]);
  },
};
const scene = SCENES[process.argv[2]];
if (!scene) { console.error(`usage: scene.mjs ${Object.keys(SCENES).join(' | ')}`); process.exit(2); }
await scene();
