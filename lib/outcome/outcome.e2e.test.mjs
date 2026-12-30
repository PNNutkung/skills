// e2e (ADR 0029 E2e): on a throwaway git repo with an ADR of 2 outcomes, the real verify CLI plans and runs a passing item and an accepted
// item per outcome (one accepted as missed, one not), then the real dod.mjs render --pr reads the verify file. Both tables must agree.
// flags: defaults (no VERIFY_ or DOD_ flag but the guard off for dod, as its other e2e tests run it)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERIFY = join(ROOT, 'skills', 'verify', 'verify.mjs');
const DOD = join(ROOT, 'skills', 'definition-of-done', 'dod.mjs');
const FACTS = join(ROOT, 'skills', 'gather-facts', 'facts.mjs');
const SLUG = 'missed-demo';

const ADR = `---
dod: ${SLUG}
---
# 1. Missed demo

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| p95 export time | 3 s | 2 s | Run1, Acc1 |
| exports with a header row | 0 | all | Run2, Acc2 |

## Definition of done

- [ ] Run1 (happy): the export writes rows (A1)
- [ ] Acc1 (happy): the p95 is under 2 s (A1)
- [ ] Run2 (happy): the export writes a header (A1)
- [ ] Acc2 (happy): the header reads well (A1)

- verify env: [cloud] this container
`;
const TOOL = "console.log('rows written: 3');\nconsole.log('header written');\n";

function fixture() {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'outcome-e2e-')));
  const repo = join(base, 'repo');
  mkdirSync(join(repo, 'docs', 'adr'), { recursive: true });
  writeFileSync(join(repo, 'docs', 'adr', '0001-missed-demo.md'), ADR);
  writeFileSync(join(repo, 'tool.mjs'), TOOL);
  const git = (...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', '-c', 'commit.gpgSign=false', ...a], { cwd: repo, stdio: 'ignore' });
  git('init', '-q', '-b', 'main'); git('add', '.'); git('commit', '-qm', 'init');
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VERIFY_|DOD_)/.test(k) && k !== 'NODE_TEST_CONTEXT'));
  Object.assign(env, {
    REVIEW_PAGE_LANGUAGE: 'en', CLAUDE_CODE_SESSION_ID: `outcome-e2e-${Math.random().toString(16).slice(2)}`, VERIFY_CACHE_DIR: join(base, 'vcache'), XDG_CACHE_HOME: join(base, 'xdg'),
    DOD_MARKER_DIR: join(base, 'm'), DOD_RUN_BASE: join(base, 'r'), DOD_CONFIG_DIR: join(base, 'c'), DOD_GUARD_ENABLED: 'false',
  });
  const cli = (script, ...args) => {
    const r = spawnSync(process.execPath, [script, ...args], { cwd: repo, env, encoding: 'utf8' });
    let json = null;
    try { json = JSON.parse(r.stdout.trim().split('\n').pop()); } catch { json = null; }
    return { code: r.status, json, err: r.stderr };
  };
  // verify runs only on the verify facts of the branch (ADR 0041)
  writeFileSync(join(base, 'facts.json'), JSON.stringify({ envs: [{ name: 'cloud', probe: 'node --version' }], flags: [], commands: ['node tool.mjs'] }));
  const saved = cli(FACTS, 'save', '--part', 'verify', '--body', join(base, 'facts.json'), '--rev', '0');
  assert.equal(saved.code, 0, JSON.stringify(saved.json) + saved.err);
  return { repo, cli };
}

// each user has their own copy of the tool, and one run is enough here (ADR 0052)
const ALONE = { alone: 'each user has their own copy', profile: { once: 'the time is not the point here' } };
const TRIES = ['wrong', 'twice', 'stop'].map((kind, i) => ({ id: `T${i + 1}`, kind, run: 'node tool.mjs', want: 'the same rows' }));
const plan = (accepted = [true, false]) => ({ items: [
  { id: 'Run1', env: 'cloud', run: 'node tool.mjs', expect: 'rows written: 3', ...ALONE },
  { id: 'Acc1', env: 'cloud', accepted: 'A1', ...(accepted[0] === undefined ? {} : { missed: accepted[0] }) },
  { id: 'Run2', env: 'cloud', run: 'node tool.mjs', expect: 'header written', ...ALONE },
  { id: 'Acc2', env: 'cloud', accepted: 'A2', ...(accepted[1] === undefined ? {} : { missed: accepted[1] }) },
], tries: TRIES });

function verifyRun(fx, p) {
  const o = fx.cli(VERIFY, 'open', '--slug', SLUG);
  assert.equal(o.code, 0, JSON.stringify(o.json) + o.err);
  writeFileSync(join(o.json.run, 'answers.md'), 'A1: the p95 stays at 3 s, over the 2 s target; ship it anyway\nA2: I read the header myself; it reads well\n');
  writeFileSync(join(o.json.run, 'plan.json'), JSON.stringify(p));
  return { open: o.json, plan: fx.cli(VERIFY, 'plan') };
}

const u = (ref, quote) => ({ kind: 'user', ref, quote, question: `Q${ref.slice(1)} ...` });
function renderPr(fx) {
  const o = fx.cli(DOD, 'open', '--repo', fx.repo, '--slug', SLUG);
  assert.equal(o.code, 0, o.err);
  const run = o.json.run;
  writeFileSync(join(run, 'ticket.md'), 'title: export\nUsers need a fast export.\n');
  writeFileSync(join(run, 'answers.md'), 'A1: A\ntime: t\nA2: users wait\ntime: t\n');
  const dod = {
    slug: SLUG,
    items: ['Run1', 'Acc1', 'Run2', 'Acc2'].map(id => ({ id, text: `${id} works`, source: u('A1', 'A') })),
    required: Object.fromEntries(['featureFlag', 'backwardCompat', 'nonGoals', 'verifyEnv', 'testTiers'].map(k => [k, { value: 'not relevant', source: u('A1', 'A') }])),
    unconfirmed: [],
    why: { text: 'the export is slow', source: { kind: 'ticket', ref: '#1', quote: 'Users need a fast export.' } },
    outcomes: [
      { id: 'O1', metric: 'p95 export time', baseline: '3 s', target: '2 s', provenBy: ['Run1', 'Acc1'], source: u('A1', 'A') },
      { id: 'O2', metric: 'exports with a header row', baseline: '0', target: 'all', provenBy: ['Run2', 'Acc2'], source: u('A1', 'A') },
    ],
    costOfInaction: { text: 'users wait', source: u('A2', 'users wait') },
  };
  const f = join(run, 'dod.json');
  writeFileSync(f, JSON.stringify(dod));
  const r = fx.cli(DOD, 'render', '--pr', '--dod', f);
  assert.equal(r.code, 0, JSON.stringify(r.json) + r.err);
  fx.cli(DOD, 'close');
  return readFileSync(r.json.prTop, 'utf8');
}

const cell = (text, metric) => new RegExp(`^\\| ${metric} \\|.*\\| ([^|]+) \\|$`, 'm').exec(text)?.[1];

describe('verify and render --pr on one repo', () => {
  // E2e / happy
  it('should write not met (accepted) and met in the verify file and the PR table when one outcome has an item accepted as missed', () => {
    const fx = fixture();
    const v = verifyRun(fx, plan());
    assert.equal(v.plan.code, 0, JSON.stringify(v.plan.json));
    const r = fx.cli(VERIFY, 'run');
    assert.deepEqual([r.json.failed, r.json.open.map(o => o.slice(0, 20))], [[], TRIES.map(t => `${t.id}: no verdict yet: v`.slice(0, 20))], JSON.stringify(r.json) + r.err);
    for (const { id } of TRIES) assert.equal(fx.cli(VERIFY, 'find', '--id', id, '--none').code, 0);
    const md = readFileSync(v.open.verifyFile, 'utf8');
    assert.match(md, /## Acc1\n[^\n]*\nenv: cloud \(accepted\)\nrun: \(none: accepted by the user\)\nresult: accepted A1 \(target missed\)\n/);
    assert.match(md, /## Acc2\n[^\n]*\nenv: cloud \(accepted\)\nrun: \(none: accepted by the user\)\nresult: accepted A2\n/);
    assert.equal(cell(md, 'p95 export time'), 'not met (accepted)');
    assert.equal(cell(md, 'exports with a header row'), 'met');
    assert.equal(fx.cli(VERIFY, 'close').code, 0);
    const top = renderPr(fx);
    assert.equal(cell(top, 'p95 export time'), 'not met (accepted)');
    assert.equal(cell(top, 'exports with a header row'), 'met');
  });

  // E2e / fail
  it('should refuse the plan with the fix and write no verify file when an accepted entry has no missed key', () => {
    const fx = fixture();
    const v = verifyRun(fx, plan([undefined, false]));
    assert.equal(v.plan.code, 1);
    assert.deepEqual(v.plan.json.errors, ['Acc1: an accepted entry needs missed: true (the target was missed) or missed: false (no command to run)']);
    const r = fx.cli(VERIFY, 'run');
    assert.equal(r.code, 1);
    assert.equal(existsSync(v.open.verifyFile), false);
    fx.cli(VERIFY, 'close');
  });

  // E2e / edge
  // the CLIs run in child processes, so a mutant this run reaches is first killed by a unit test
  // allow: Kill E2e
  it('should give not met in both tables when the passing item of the missed outcome fails too', () => {
    const fx = fixture();
    const p = plan();
    p.items[0].expect = 'rows written: 4';
    verifyRun(fx, p);
    const r = fx.cli(VERIFY, 'run');
    assert.equal(r.code, 1);
    const md = readFileSync(join(fx.repo, 'docs', 'verify', `${SLUG}.md`), 'utf8');
    assert.equal(cell(md, 'p95 export time'), 'not met');
    fx.cli(VERIFY, 'close');
    assert.equal(cell(renderPr(fx), 'p95 export time'), 'not met');
  });
});
