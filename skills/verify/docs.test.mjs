// Keeps SKILL.md, the CLI, evals and the repo docs in step with the verify skill.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OWNERS } from '../../rules/checks/flag-defaults-e2e.mjs';
import { FLAG } from './flags.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const read = f => readFileSync(join(HERE, f), 'utf8');
const root = f => readFileSync(join(ROOT, f), 'utf8');
const skill = read('SKILL.md');
const reference = read('reference.md');
const CLI_COMMANDS = ['open', 'claims', 'plan', 'run', 'record', 'seen', 'find', 'status', 'close'];
const STEP5_SENTENCE = 'Use the verify skill to run the items and write this file when it is installed; else write it by hand.';

test('should keep the verify name, a quoted description and the main headings when SKILL.md changes', () => {
  assert.match(skill, /^---\nname: verify\ndescription: "[^"]+"\n---/);
  for (const h of ['## Paths', '## Progress checklist', '## Flags', '## Guard']) assert.ok(skill.includes(h), h);
});

test('should document every CLI command and name only commands that exist when SKILL.md shows one (Docs)', () => {
  const src = read('verify.mjs');
  for (const [, cmd] of skill.matchAll(/verify\.mjs"? ([a-z-]+)/g)) assert.ok(CLI_COMMANDS.includes(cmd), cmd);
  for (const cmd of CLI_COMMANDS) {
    assert.ok(src.includes(`'${cmd}'`), `${cmd} in verify.mjs`);
    assert.match(skill, new RegExp(`verify\\.mjs"? ${cmd}`), `${cmd} documented`);
  }
});

test('should say verify never edits product code, adds no tests and asks before remote runs when SKILL.md sets the rules (Fail, Standalone, Ask)', () => {
  assert.match(skill, /never edit product code to make an item pass/i);
  assert.match(skill, /adds no tests/i);
  assert.match(skill, /ask the user before/i);
  for (const name of Object.values(FLAG)) assert.ok(skill.includes(name), name);
  assert.ok(!skill.includes('VERIFY_FLAG_RUNS_ENABLED=true'));
});

test('should link only files that exist when SKILL.md links a relative path (Docs edge)', () => {
  for (const [, link] of skill.matchAll(/\]\((\.\.?\/[^)#]+)\)/g)) assert.ok(existsSync(join(HERE, link)), link);
});

// the shared outcome rule is the one import outside the folder (ADR 0029 A13 C)
// it reads the source text, not what the code does, so stubbed modules cannot change it
// allow: Blank A13
test('should import nothing outside its own folder but lib/outcome when the skill code loads (Standalone)', () => {
  const outside = [];
  for (const f of readdirSync(HERE).filter(n => n.endsWith('.mjs') && !n.endsWith('.test.mjs'))) {
    for (const [, spec] of read(f).matchAll(/from '([^']+)'/g)) {
      if (spec === '../../lib/outcome/outcome.mjs') { outside.push(f); continue; }
      assert.ok(spec.startsWith('node:') || /^\.\/[\w-]+\.mjs$/.test(spec), `${f} imports ${spec}`);
    }
  }
  assert.ok(outside.length > 0, 'no file imports lib/outcome');
  assert.ok(existsSync(join(HERE, '..', '..', 'lib', 'outcome', 'outcome.mjs')));
});

test('should list verify in the README skills table, install line and flags table with their defaults when the plugin ships it (Docs)', () => {
  const readme = root('README.md');
  assert.match(readme, /\| \[`verify`\]\(skills\/verify\) \|/);
  assert.match(readme, /--skill verify\b/);
  assert.match(readme, /\| `VERIFY_GUARD_ENABLED` \| `true` \\\| `false` \| `true` \|/);
  assert.match(readme, /\| `VERIFY_RUN_TIMEOUT_MAX` \| a whole number above 0 \\\| `unlimited` \| `unlimited` \|/);
  assert.doesNotMatch(readme, /VERIFY_FLAG_RUNS_ENABLED/);
});

// the owner of a flag prefix is a contract
// allow: Pin Docs
test('should point dev-workflow step 6 at verify and own the VERIFY flag prefix when the repo docs are updated (Docs, Standalone)', () => {
  const dw = root('skills/dev-workflow/SKILL.md');
  const step6 = dw.slice(dw.indexOf('## 6. Verify'), dw.indexOf('## 7.'));
  assert.ok(step6.includes(STEP5_SENTENCE));
  assert.equal(OWNERS.VERIFY, 'verify');
});

test('should take a minor at or above the one verify shipped in and list verify in both plugin descriptions when the plugin is bumped (Docs)', () => {
  const plugin = JSON.parse(root('.claude-plugin/plugin.json'));
  const [major, minor] = plugin.version.split('.').map(Number);
  assert.ok(major > 2 || (major === 2 && minor >= 8), `verify shipped in 2.8.0; plugin is ${plugin.version}`);
  assert.match(plugin.description, /\bverify\b/);
  assert.match(JSON.parse(root('.claude-plugin/marketplace.json')).plugins[0].description, /\bverify\b/);
});

test('should keep evals for the main paths when evals.json lists them (Docs)', () => {
  const evals = JSON.parse(read('evals.json'));
  assert.ok(evals.length >= 3);
  for (const e of evals) { assert.deepEqual(e.skills, ['verify']); assert.ok(typeof e.query === 'string' && e.expected_behavior.length > 0); }
});

describe('Docs', () => {
  const PERF_ROWS = [
    /\| `VERIFY_PERF_CHECK_ENABLED` \| `true` \\\| `false` \| `true` \|/,
    /\| `VERIFY_PERF_RUNS_MIN` \| a whole number from 3 to 50 \| `5` \|/,
    /\| `VERIFY_PERF_P_MAX` \| a number above 0 and below 1 \| `0\.05` \|/,
  ];

  test('should list the three perf flags with their defaults when the README and SKILL.md flag tables are read', () => {
    const readme = root('README.md');
    for (const re of PERF_ROWS) assert.match(readme, re);
    for (const name of [FLAG.perfCheck, FLAG.runsMin, FLAG.pMax]) assert.match(skill, new RegExp(`^\\| \`${name}\` \\|`, 'm'), name);
  });

  // a docs check: it reads SKILL.md and reference.md, not code (ADR 0032 A1)
  // allow: Blank A1
  test('should document the perf entry fields, rules and section lines when SKILL.md describes the plan', () => {
    const plan = skill.slice(skill.indexOf('## 2. Plan'), skill.indexOf('## 3. Ask'));
    assert.match(plan, /\*\*Perf\.\*\*.*\(\.\/reference\.md#perf\)/);
    const perf = reference.slice(reference.indexOf('## Perf'));
    for (const word of ['target', 'claim', 'faster', 'notSlower', 'base', 'before', 'runs', 'limiter', 'matters', 'warm-up', 'Mann-Whitney', 'no measurable difference', 'worktree']) assert.ok(perf.includes(word), word);
  });

  test('should take version 2.13.0 or later when the plugin ships the perf entry', () => {
    const [major, minor] = JSON.parse(root('.claude-plugin/plugin.json')).version.split('.').map(Number);
    assert.ok(major > 2 || (major === 2 && minor >= 13));
  });
});

describe('slim SKILL.md', () => {
  const anchor = heading => heading.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');

  // a docs check: it reads SKILL.md and reference.md, not code
  // allow: Blank Slim
  // Slim / happy
  test('should leave 2,000 B of room and link each moved part to a reference.md heading when the image seen and perf text moves', () => {
    assert.ok(Buffer.byteLength(skill, 'utf8') <= 16000 - 2000, `SKILL.md is ${Buffer.byteLength(skill, 'utf8')} B`);
    const anchors = new Set([...reference.matchAll(/^## (.+)$/gm)].map(([, h]) => anchor(h)));
    const links = [...skill.matchAll(/\(\.\/reference\.md#([\w-]+)\)/g)].map(([, a]) => a);
    for (const a of ['image-seen', 'perf', 'presets']) assert.ok(links.includes(a), a);
    for (const a of links) assert.ok(anchors.has(a), a);
    for (const [, link] of reference.matchAll(/\]\((\.\.?\/[^)#]+)\)/g)) assert.ok(existsSync(join(HERE, link)), link);
    assert.match(reference, /needsSeen/);
    assert.match(reference, /--text/);
  });
});

// a docs check: it reads SKILL.md and reference.md, not code (ADR 0032 A15)
// allow: Blank A15
test('should describe the number field in SKILL.md and its detail in reference.md when the numeric expect ships', () => {
  const plan = skill.slice(skill.indexOf('## 2. Plan'), skill.indexOf('## 3. Ask'));
  assert.match(plan, /\*\*Number\.\*\*.*\(\.\/reference\.md#number/);
  const number = reference.slice(reference.indexOf('## Number'));
  for (const word of ['from', 'min', 'max', 'baseline', 'dropMaxPercent', 'riseMaxPercent', 'why', 'last match', '3 times', 'before side counts differ', 'not a number']) assert.ok(number.includes(word), word);
  const [major, minor] = JSON.parse(root('.claude-plugin/plugin.json')).version.split('.').map(Number);
  assert.ok(major > 2 || (major === 2 && minor >= 32), 'the numeric expect ships in 2.32.0');
});
