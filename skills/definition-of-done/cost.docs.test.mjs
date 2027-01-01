// ADR 0053 (skill cost): the plugin manifest and the skill texts, what `check` says about a wrong DoD field, and the defaults that do not change.
// Run: node --test cost.docs.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkDod, checkWhy } from './dodcheck.mjs';
import { dodTag, inprocessRunner, mutationFlags, positiveInt, testQualityFlags } from '../paired-agent-tdd/flags.mjs';
import { readSpeed } from '../paired-agent-tdd/speed.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const read = p => readFileSync(join(ROOT, p), 'utf8');
const skill = name => read(`skills/${name}/SKILL.md`);
const paragraphs = text => text.split(/\n\s*\n|\n(?=#)/);
const plugin = () => JSON.parse(read('.claude-plugin/plugin.json'));
const byName = name => new RegExp(`Workflow\\(\\{\\s*name:\\s*"pnnutkung-skills:${name}"`);

// Name / happy
test('should give each workflow under the name its skill text starts it by when the plugin is installed', () => {
  const { name, workflows } = plugin();
  assert.deepEqual(workflows, ['./skills/paired-agent-tdd/workflow.js', './skills/zero-trust-review/workflow.js']);
  for (const file of workflows) {
    const meta = /export const meta = \{\s*name: '([a-z-]+)'/.exec(read(file.slice(2)))?.[1];
    assert.match(skill(file.split('/')[2]), byName(meta), `${file}: its SKILL.md starts it by name`);
  }
  assert.equal(name, 'pnnutkung-skills');
});

// Name / fail
test('should start by name and keep scriptPath for an install without the plugin when a skill text starts its workflow', () => {
  for (const s of ['paired-agent-tdd', 'zero-trust-review']) {
    const text = skill(s);
    assert.match(text, byName(s), s);
    assert.ok(paragraphs(text).some(p => /scriptPath/.test(p) && /(without|no) (the )?plugin|not know (the|that) name|unknown name/i.test(p)), `${s}: no fallback to scriptPath for an install without the plugin`);
  }
});

// Name / edge
test('should raise the plugin version when the manifest lists its workflows', () => {
  const { version, workflows = [] } = plugin();
  const [major, minor] = version.split('.').map(Number);
  assert.ok(major > 2 || (major === 2 && minor >= 48), version);
  assert.deepEqual(workflows.map(f => f.split('/')[2]), ['paired-agent-tdd', 'zero-trust-review']);
  for (const file of workflows) assert.ok(existsSync(join(ROOT, file)), file);
});

// Schema / happy
test('should say that the example is the full format and not to open the code when the skill shows the DoD file', () => {
  const text = skill('definition-of-done');
  assert.match(text, /example[^.\n]*\b(full|whole|complete)\b[^.\n]*format|(full|whole|complete) format[^.\n]*example/i);
  const rule = paragraphs(text).find(p => /\b(do not|never|no need to) (open|read)\b[^\n]*dodcheck\.mjs/i.test(p));
  assert.ok(rule, 'no line says not to open dodcheck.mjs');
  for (const f of [/\bdod\.mjs/, /\bplan\.mjs/]) assert.match(rule, f);
});

const ANSWERS = 'A1: B\ntime: t\n';
const u = { kind: 'user', ref: 'A1', quote: 'B', question: 'Q1 Which pages? (B) sales' };
const goodDod = () => ({
  slug: 'csv', ticket: { system: 'github', ref: 'acme/web#1' }, touches: ['a.js'],
  items: [{ id: 'AC1', text: 'the sales page has an export button', source: u }],
  why: { text: 'sales staff retype reports', source: u },
  outcomes: [{ id: 'O1', metric: 'reports retyped', baseline: '20', target: '0', provenBy: ['AC1'], source: u }],
  costOfInaction: { text: 'two hours a week', source: u },
  required: Object.fromEntries(['featureFlag', 'backwardCompat', 'nonGoals', 'verifyEnv', 'testTiers'].map(k => [k, { value: 'x', source: u }])),
  unconfirmed: [],
});
const ctx = { answers: ANSWERS, ticket: '', show: () => null };
const names = (errors, field) => errors.some(e => (field === 'required' ? /^required\b|["'`]required["'`]|\brequired\.\w/ : new RegExp(`\\b${field}\\b`)).test(e));

// Schema / fail
test('should name the top field when a field of the example is missing or has a wrong type', () => {
  const cases = {
    slug: [undefined, 5], ticket: ['acme/web#1', 5, []], touches: ['src/**', 5, {}, [5]], items: [undefined, 'AC1', {}, []],
    why: [undefined, 'text'], outcomes: [undefined, {}], costOfInaction: [undefined, 5], required: [undefined, 'x', []], unconfirmed: [{}, 'none'],
  };
  // the check command runs checkDod and checkWhy side by side
  const unnamed = [];
  for (const [field, values] of Object.entries(cases)) {
    for (const value of values) {
      const d = goodDod();
      if (value === undefined) delete d[field]; else d[field] = value;
      const errors = [...checkDod(d, ctx), ...checkWhy(d, ctx)];
      if (!names(errors, field)) unnamed.push(`${field}=${JSON.stringify(value)}`);
    }
  }
  assert.deepEqual(unnamed, []);
});

function session(t) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'dod-cost-')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const repo = join(base, 'repo');
  mkdirSync(repo);
  const git = (...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', '-c', 'gc.auto=0', ...a]);
  writeFileSync(join(repo, 'a.js'), 'export const a = 1;\n');
  git('init', '-q'); git('add', '.'); git('commit', '-qm', 'base');
  const env = { PATH: process.env.PATH, HOME: base, CLAUDE_CODE_SESSION_ID: 'cost', DOD_MARKER_DIR: join(base, 'm'), DOD_RUN_BASE: join(base, 'r'), DOD_CONFIG_DIR: join(base, 'c'), REVIEW_PAGE_LANGUAGE: 'en', DOD_QUESTIONS_CHECK_ENABLED: 'false' };
  const cli = (...args) => spawnSync(process.execPath, [join(HERE, 'dod.mjs'), ...args], { cwd: repo, env, encoding: 'utf8' });
  const run = JSON.parse(cli('open', '--repo', repo, '--slug', 'csv').stdout).run;
  writeFileSync(join(run, 'answers.md'), ANSWERS, { mode: 0o600 });
  return value => {
    const file = join(run, 'dod.json');
    writeFileSync(file, JSON.stringify(value), { mode: 0o600 });
    return cli('check', '--dod', file);
  };
}

// Schema / edge
test('should fail the check with an error that names the field and no stack when the CLI reads a wrong type', t => {
  const check = session(t);
  for (const [field, value] of [['ticket', 5], ['touches', 'src/**'], ['items', 7], ['required', 'x']]) {
    const r = check({ ...goodDod(), [field]: value });
    assert.equal(r.status, 1, `${field}: ${r.stdout}${r.stderr}`);
    const { ok, errors } = JSON.parse(r.stdout);
    assert.equal(ok, false);
    assert.ok(names(errors, field), `${field}: ${errors.join(' | ')}`);
    assert.doesNotMatch(r.stdout + r.stderr, /check crashed|TypeError|\n\s+at /);
  }
});

// NewSession / happy
test('should advise a new session for paired-agent-tdd when definition-of-done hands off', () => {
  assert.ok(skill('definition-of-done').split('\n').some(l => /paired-agent-tdd/.test(l) && /\bnew session\b/i.test(l)), 'no line advises a new session for paired-agent-tdd');
});

// NewSession / fail
test('should name the ADR as the input of that new session when definition-of-done advises it', () => {
  const line = skill('definition-of-done').split('\n').find(l => /paired-agent-tdd/.test(l) && /\bnew session\b/i.test(l));
  assert.ok(line, 'no line advises a new session for paired-agent-tdd');
  assert.match(line, /\bADR\b/);
});

// NewSession / edge
test('should advise the new session with the ADR in the TDD step when dev-workflow reaches it', () => {
  const step = /\n## 4\. TDD\n([\s\S]*?)\n## 5\./.exec(skill('dev-workflow'))?.[1] ?? '';
  assert.ok(step.split('\n').some(l => /paired-agent-tdd/.test(l) && /\bnew session\b/i.test(l) && /\bADR\b/.test(l)), step.slice(0, 600));
});

const LEADING = ['paired-agent-tdd', 'definition-of-done', 'dev-workflow'];
const MODEL = /\b(opus|sonnet|haiku|fable)\b/i;

// Lead / happy
test('should tell no one to switch the model of the session when a skill text leads a paired-agent-tdd run', () => {
  for (const s of LEADING) assert.doesNotMatch(skill(s), /(^|\s|`)\/model\b|\b(switch|change|set)\b[^.\n]*\b(the |your |session'?s? )model\b/im, s);
});

// Lead / fail
test('should carry no model in the front matter when the skill runs in the lead session', () => {
  for (const s of LEADING) {
    const front = /^---\n([\s\S]*?)\n---/.exec(skill(s))?.[1] ?? '';
    assert.match(front, /^name: /m, s);
    assert.doesNotMatch(front, /^model\s*:/m, s);
  }
});

// Lead / edge
test('should advise no named model for the lead when a line speaks of the lead or the main session', () => {
  for (const s of LEADING) {
    const bad = skill(s).split('\n').filter(l => /\b(the lead|lead session|main session|main model|this session|your session)\b/i.test(l) && MODEL.test(l) && /\b(use|run|switch|choose|pick|prefer)\b/i.test(l) && !/subagent|low-tier/i.test(l));
    assert.deepEqual(bad, [], s);
  }
});

// Gates / fail
test('should keep every paired-agent-tdd default when no flag is set', () => {
  assert.deepEqual(mutationFlags({}), { scoreMin: 100, max: null, select: 'coverage', roundsMax: 4, testWriter: true });
  assert.deepEqual(testQualityFlags({}), { enabled: true, branchMin: 100, condition: true });
  assert.deepEqual([dodTag({}), inprocessRunner({}), positiveInt({}, 'PTDD_AGENT_MAX')], [true, true, null]);
  assert.deepEqual(readSpeed({}), { pipeline: 'fast', quickDriverGate: true, gateReuse: true, courierSkip: true, parallelReview: true });
});

const README_DEFAULTS = {
  PTDD_GUARD_ENABLED: 'false', PTDD_ADR_AUTO_FIND_ENABLED: 'true', PTDD_AGENT_MAX: 'unlimited', PTDD_PIPELINE_MODE: 'fast', PTDD_QUICK_DRIVER_GATE_ENABLED: 'true',
  PTDD_GATE_REUSE_ENABLED: 'true', PTDD_COURIER_SKIP_ENABLED: 'true', PTDD_PARALLEL_REVIEW_ENABLED: 'true', PTDD_INPROCESS_RUNNER_ENABLED: 'true', PTDD_DOD_TAG_ENABLED: 'true',
  PTDD_MUTATION_SCORE_MIN: '100', PTDD_MUTATION_MAX: 'unlimited', PTDD_MUTATION_SELECT_MODE: 'coverage', PTDD_MUTATION_ROUNDS_MAX: '4', PTDD_TEST_WRITER_ENABLED: 'true',
  PTDD_TEST_QUALITY_CHECK_ENABLED: 'true', PTDD_CONDITION_CHECK_ENABLED: 'true', PTDD_BRANCH_COVERAGE_MIN: '100',
};

// Gates / edge
test('should show the same default of each PTDD flag when the README lists the flags', () => {
  // the cells of a row are split at a bare |: a value list writes \|
  const rows = read('README.md').split('\n').filter(l => l.startsWith('| `PTDD_')).map(l => l.split(/(?<!\\)\|/).map(c => c.trim().replace(/`/g, '')));
  assert.deepEqual(Object.fromEntries(rows.map(c => [c[1], c[3]])), README_DEFAULTS);
});

// Gates / happy
test('should keep the gate steps in the paired-agent-tdd skill text when its start changes', () => {
  const text = skill('paired-agent-tdd');
  for (const cmd of [/tdd\.mjs plan --plan/, /tdd\.mjs verify --run \$RUN/, /\*\*Mutation gate\*\*/, /\*\*Test-quality gate\*\*/, /\| reviewer \| T3 \| opus \| high \|/]) assert.match(text, cmd);
});

// Docs / happy
test('should say how to keep the cache for 1 hour with an API key, Bedrock or Vertex when the README is read', () => {
  const part = read('README.md').split(/\n(?=#{1,4} )/).find(s => s.includes('CLAUDE_CODE_PROMPT_CACHE_TTL=1h'));
  assert.ok(part, 'README does not name CLAUDE_CODE_PROMPT_CACHE_TTL=1h');
  for (const re of [/\b2\.1\.242\b/, /API key/i, /Bedrock/, /Vertex/]) assert.match(part, re);
});

// Docs / fail
test('should not claim that fewer agents help most when the wiki tells what a run costs', () => {
  const wiki = read('docs/wiki/paired-agent-tdd.md');
  assert.doesNotMatch(wiki, /so fewer agents help|agents (are|is|make up) (the )?(largest|biggest|most)|(largest|biggest) (part|share|cost) (is|are) (the )?agents/i);
});

// Docs / edge
test('should say that the script typed by the main model is the largest cost when the wiki tells what a run costs', () => {
  const line = read('docs/wiki/paired-agent-tdd.md').split('\n').find(l => /\b(largest|biggest)\b/i.test(l) && /\bscript\b/i.test(l));
  assert.ok(line, 'the wiki names no largest cost');
  assert.match(line, /main (model|session)|\blead\b/i);
});
