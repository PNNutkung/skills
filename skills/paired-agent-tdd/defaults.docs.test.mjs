// ADR 0053: the defaults and the gate steps that a cheaper run keeps. Run: node --test defaults.docs.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dodTag, inprocessRunner, mutationFlags, positiveInt, testQualityFlags } from './flags.mjs';
import { readSpeed } from './speed.mjs';

const read = p => readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8');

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
// allow: Blank Gates
test('should show the same default of each PTDD flag when the README lists the flags', () => {
  // the cells of a row are split at a bare |: a value list writes \|
  const rows = read('../../README.md').split('\n').filter(l => l.startsWith('| `PTDD_')).map(l => l.split(/(?<!\\)\|/).map(c => c.trim().replace(/`/g, '')));
  assert.deepEqual(Object.fromEntries(rows.map(c => [c[1], c[3]])), README_DEFAULTS);
});

// Gates / happy
// allow: Blank Gates
test('should keep the gate steps in the paired-agent-tdd skill text when its start changes', () => {
  const text = read('./SKILL.md');
  for (const cmd of [/tdd\.mjs plan --plan/, /tdd\.mjs verify --run \$RUN/, /\*\*Mutation gate\*\*/, /\*\*Test-quality gate\*\*/, /\| reviewer \| T3 \| opus \| high \|/]) assert.match(text, cmd);
});
