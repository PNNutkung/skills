// Flags mean what they say, or the run stops: a value that is not valid, or an old flag name still set, throws a FlagError naming the fix.
//   NAME_ENABLED=true|false (any case)   NAME_MODE=<one of the listed modes>   NAME_MAX=<whole number above 0>|unlimited
// Unset or empty keeps the default. This skill reads only its own flags; it shares no flag with another skill.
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

/** NAME_MAX: a whole number above 0; null (no limit) for unlimited or when unset. */
export function positiveInt(env, name, { renamedFrom } = {}) {
  oldName(env, renamedFrom, name, `${name}=<number> or ${name}=unlimited`);
  const v = raw(env, name);
  if (!v || v.toLowerCase() === 'unlimited') return null;
  if (/^\d+$/.test(v) && Number(v) > 0) return Number(v);
  throw new FlagError(`${name}=${env[name]} is not valid: use a whole number above 0, or unlimited`);
}

/** NAME_MODE: one of modes (any case); dflt when unset. */
export function oneOf(env, name, modes, dflt, { renamedFrom } = {}) {
  oldName(env, renamedFrom, name, `${name}=${modes.join('|')}`);
  const v = raw(env, name).toLowerCase();
  if (!v) return dflt;
  if (modes.includes(v)) return v;
  throw new FlagError(`${name}=${env[name]} is not valid: use one of ${modes.join(', ')}`);
}

// ADR 0046: how mutate.mjs picks the tests of a mutant (all: every given test file, as before), and how many times its budget may start. A caller that gives --select and
// --rounds (paired-agent-tdd reads its own flags) decides alone: then these are not read.
export const SELECT_FLAGS = { select: 'ZT_MUTATION_SELECT_MODE', roundsMax: 'ZT_MUTATION_ROUNDS_MAX' };
export const SELECT_MODES = ['coverage', 'all'], ROUNDS_DEFAULT = 4;
/** NAME_MAX that must have an end: a whole number above 0; dflt when unset; unlimited is refused. */
export function bounded(env, name, dflt) {
  const v = raw(env, name);
  if (!v) return dflt;
  if (/^\d+$/.test(v) && Number(v) > 0) return Number(v);
  throw new FlagError(`${name}=${env[name]} is not valid: use a whole number above 0`);
}
/** -> { select, roundsMax }; a value that is not valid throws a FlagError naming the fix. */
export const selectFlags = env => ({ select: oneOf(env, SELECT_FLAGS.select, SELECT_MODES, 'coverage'), roundsMax: bounded(env, SELECT_FLAGS.roundsMax, ROUNDS_DEFAULT) });

// The probes' flags (mutate.mjs, testprobe.mjs), resolved in one place: a caller that runs the probes (paired-agent-tdd) validates them up front and keys its gate cache on them.
export const PROBE_FLAGS = { baselineReuse: 'ZT_MUTATION_BASELINE_REUSE_ENABLED', budgetStrict: 'ZT_MUTATION_BUDGET_STRICT_ENABLED', testProcessMax: 'ZT_TEST_PROCESS_MAX' };
/** -> { baselineReuse, budgetStrict, testProcessMax (null = unlimited) }; a value that is not valid throws a FlagError naming the fix. */
export function probeFlags(env) {
  return { baselineReuse: enabled(env, PROBE_FLAGS.baselineReuse, true), budgetStrict: enabled(env, PROBE_FLAGS.budgetStrict, true), testProcessMax: positiveInt(env, PROBE_FLAGS.testProcessMax) };
}
