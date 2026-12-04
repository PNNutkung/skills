// Keeps SKILL.md in step with the code it describes. Run: node --test docs.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const skill = readFileSync(join(HERE, 'SKILL.md'), 'utf8');
const planJson = readFileSync(join(HERE, 'plan-json.md'), 'utf8');
const MUTANTS = join(HERE, '..', 'mutation', 'mutants.mjs');

/** The extensions in mutants.mjs's LANG table (the file types that get mutants), sorted. */
export function mutatedExtensions(src) {
  const table = /const LANG = \{([^}]*)\}/.exec(src);
  if (!table) throw new Error('no `const LANG = { ... }` table in mutants.mjs');
  return [...table[1].matchAll(/([a-z]+)\s*:/g)].map(m => m[1]).sort();
}
/** The extensions the "Mutation covers only" sentence (plan-json.md) names before "Any other source", sorted. */
export function documentedExtensions(md) {
  const line = md.split('\n').find(l => l.startsWith('Mutation covers only'));
  if (!line) throw new Error('no "Mutation covers only ..." line');
  return [...line.split('Any other source')[0].matchAll(/`\.([a-z]+)`/g)].map(m => m[1]).sort();
}

test('should name exactly the file types mutants.mjs mutates when plan-json.md says which sources get mutants', () => {
  assert.deepEqual(documentedExtensions(planJson), mutatedExtensions(readFileSync(MUTANTS, 'utf8')));
});

test('should fail the comparison when SKILL.md misses a mutated type or names one mutants.mjs does not mutate', () => {
  const src = "const LANG = { py: 'p', js: 'j', go: 'c' };";
  assert.deepEqual(mutatedExtensions(src), ['go', 'js', 'py']);
  assert.notDeepEqual(documentedExtensions('Mutation covers only `.py`, `.js`. Any other source (`.sh`) gets 0 mutants.'), mutatedExtensions(src));
  assert.notDeepEqual(documentedExtensions('Mutation covers only `.py`, `.js`, `.go`, `.sh`. Any other source gets 0 mutants.'), mutatedExtensions(src));
  assert.deepEqual(documentedExtensions('Mutation covers only `.py`, `.js`, `.go`. Any other source (`.sh`, `.txt`) gets 0 mutants.'), ['go', 'js', 'py'], 'the examples after "Any other source" do not count');
});

test('should throw naming what is missing when the LANG table or the plan-json.md line is gone', () => {
  assert.throws(() => mutatedExtensions('const OTHER = {};'), /no `const LANG/);
  assert.throws(() => documentedExtensions('# no such line'), /no "Mutation covers only/);
});

// ADR 0022: Step 0 moved to plan-json.md; SKILL.md keeps the heading and a link, and probes.md links the new file
test('should keep the Step 0 heading and a link to plan-json.md when the plan.json fields live in plan-json.md', () => {
  assert.match(skill, /^## Step 0 — Write plan\.json \(the lead, no agent\)$/m);
  assert.match(skill, /\[`plan-json\.md`\]\(\.\/plan-json\.md\)/);
  assert.match(probes, /\[`plan-json\.md`\]\(\.\/plan-json\.md\)/);
  for (const field of ['`dod[]`', '`dodFile`', '`groups[]`', '`cmd`', 'Partition by file ownership']) assert.ok(planJson.includes(field), field);
  assert.doesNotMatch(skill, /^\| `groups\[\]` \|/m, 'the field table is not in SKILL.md twice');
});

// ADR 0019 A5: agents write the repo's name form plus a `<Id> / <kind>` tag from the first commit; nobody renames tests after verify
const TAG = /(\/\/|#)\s*(AC1|<Id>|<ID>) \/ (happy|<kind>)/;
const probes = readFileSync(join(HERE, 'probes.md'), 'utf8');
const workflow = readFileSync(join(HERE, 'workflow.js'), 'utf8');
const ruleLine = (md, id) => md.split('\n').find(l => l.includes(`<!-- rule: ${id} -->`)) ?? '';

// AgentsTag / happy
test('should describe the tag and no rename after verify when SKILL.md and probes.md tell the lead how to name tests', () => {
  for (const [name, md] of [['SKILL.md', skill], ['probes.md', probes]]) {
    assert.match(md, TAG, `${name} shows the tag format`);
    assert.match(md, /should <expected> when <state>|should <behavior> when <state>/, `${name} names the default test-name form`);
    assert.doesNotMatch(md, /[Rr]ename (each )?`?test_ac/, `${name} has no rename step`);
    assert.doesNotMatch(md, /[Tt]hen rename tests|rename tests to the naming rule/, `${name} has no rename after verify`);
  }
  assert.doesNotMatch(probes, /## Naming rule \(after `verify`/);
  assert.doesNotMatch(probes, /Do not re-run `verify`: it would report the renamed rows as missing/);
});

// AgentsTag / happy
test('should ask for the tag above each test when workflow.js prompts the agents that write tests', () => {
  assert.match(workflow, TAG, 'the prompts show the tag');
  assert.match(workflow, /should <expected> when <state>/, 'the prompts name the default test-name form');
  assert.match(workflow, /args\.dodTag/, 'the prompts follow the flag the plan wrote');
});

// AgentsTag / happy
test('should say paired-agent-tdd writes the final name and a tag when rules/test-naming.md states rule ptdd-rename', () => {
  const line = ruleLine(readFileSync(join(HERE, '..', '..', 'rules', 'test-naming.md'), 'utf8'), 'test-naming/ptdd-rename');
  assert.notEqual(line, '', 'the rule id stays');
  assert.doesNotMatch(line, /renames?\b.*after `?verify/);
  assert.match(line, /tag/);
  assert.match(line, /first commit/);
});
