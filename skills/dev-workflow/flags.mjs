// Flags mean what they say, or the run stops: a value that is not valid, or an old flag name still set, throws a FlagError naming the fix.
//   NAME_ENABLED=true|false (any case). Unset or empty keeps the default.
// This skill reads only its own flags; it shares no flag with another skill.
export class FlagError extends Error {}

const raw = (env, name) => String(env?.[name] ?? '').trim();
function oldName(env, renamedFrom, name, use) {
  if (renamedFrom && raw(env, renamedFrom)) throw new FlagError(`${renamedFrom} was renamed: use ${use}, and unset ${renamedFrom}`);
}

/** NAME_ENABLED: true or false; dflt when unset. */
export function enabled(env, name, dflt, { renamedFrom } = {}) {
  oldName(env, renamedFrom, name, `${name}=true or ${name}=false`);
  const v = raw(env, name).toLowerCase();
  if (!v) return dflt;
  if (v === 'true') return true;
  if (v === 'false') return false;
  throw new FlagError(`${name}=${env[name]} is not valid: use true or false`);
}

/** NAME: a whole number from 0 to 100; dflt when unset. */
export function percent(env, name, dflt) {
  const v = raw(env, name);
  if (!v) return dflt;
  if (!/^\d{1,3}$/.test(v) || Number(v) > 100) throw new FlagError(`${name}=${env[name]} is not valid: use a whole number from 0 to 100`);
  return Number(v);
}

/** NAME_MODE: one of `values` (any case); the first one when unset. */
export function mode(env, name, values) {
  const v = raw(env, name).toLowerCase();
  if (!v) return values[0];
  if (!values.includes(v)) throw new FlagError(`${name}=${env[name]} is not valid: use ${values.join(' or ')}`);
  return v;
}

export const FLAG = {
  guard: 'WORKFLOW_GUARD_ENABLED', verifyEnv: 'WORKFLOW_VERIFY_ENV_CHECK_ENABLED', prWhy: 'WORKFLOW_PR_WHY_CHECK_ENABLED',
  mutationCheck: 'WORKFLOW_MUTATION_CHECK_ENABLED', mutationScoreMin: 'WORKFLOW_MUTATION_SCORE_MIN', mutationSelect: 'WORKFLOW_MUTATION_SELECT_MODE',
  boardHtml: 'WORKFLOW_BOARD_HTML_ENABLED',
  testQuality: 'WORKFLOW_TEST_QUALITY_CHECK_ENABLED', branchMin: 'WORKFLOW_BRANCH_COVERAGE_MIN', condition: 'WORKFLOW_CONDITION_CHECK_ENABLED',
  wiki: 'WORKFLOW_WIKI_CHECK_ENABLED',
  onePage: 'WORKFLOW_ONE_PAGE_ROUNDS_ENABLED', earlyMerge: 'WORKFLOW_EARLY_MERGE_ENABLED',
};

/** Every dev-workflow flag at once (throws FlagError on a bad value). */
export function readFlags(env = process.env) {
  return {
    guard: enabled(env, FLAG.guard, true), verifyEnv: enabled(env, FLAG.verifyEnv, true), prWhy: enabled(env, FLAG.prWhy, true),
    mutationCheck: enabled(env, FLAG.mutationCheck, true), mutationScoreMin: percent(env, FLAG.mutationScoreMin, 100), mutationSelect: mode(env, FLAG.mutationSelect, ['coverage', 'imports']),
    boardHtml: enabled(env, FLAG.boardHtml, true),
    testQuality: enabled(env, FLAG.testQuality, true), branchMin: percent(env, FLAG.branchMin, 100), condition: enabled(env, FLAG.condition, true),
    wiki: enabled(env, FLAG.wiki, true),
    onePage: enabled(env, FLAG.onePage, true), earlyMerge: enabled(env, FLAG.earlyMerge, true),
  };
}
