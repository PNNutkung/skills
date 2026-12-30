// Flags mean what they say, or the run stops: an invalid value, or a removed flag still set, throws a FlagError naming the fix.
//   VERIFY_GUARD_ENABLED=true|false (any case, default true)   VERIFY_RUN_TIMEOUT_MAX=<seconds above 0>|unlimited (default unlimited)
//   VERIFY_PERF_CHECK_ENABLED=true|false (default true)   VERIFY_PERF_RUNS_MIN=<whole number, 3 or more> (default 5)
//   VERIFY_PERF_P_MAX=<number above 0 and below 1> (default 0.05)   VERIFY_PRESET_TAG_ENABLED=true|false (default true)
//   VERIFY_REVIEW_HTML_ENABLED=true|false (default true)   VERIFY_IMAGE_SEEN_ENABLED=true|false (default true; ADR 0027)
//   VERIFY_SHARED_RUN_ENABLED=true|false (default true; ADR 0043)
//   VERIFY_FACTS_CHECK_ENABLED=true|false (default true; ADR 0041)
//   VERIFY_REAL_RUN_ENABLED, VERIFY_PROFILE_ENABLED, VERIFY_CASES_CHECK_ENABLED, VERIFY_BUG_TESTS_ENABLED=true|false (default true; ADR 0052)
// Unset or empty keeps the default. This skill reads only its own flags.
export class FlagError extends Error {}

export const FLAG = {
  guard: 'VERIFY_GUARD_ENABLED', timeout: 'VERIFY_RUN_TIMEOUT_MAX',
  perfCheck: 'VERIFY_PERF_CHECK_ENABLED', runsMin: 'VERIFY_PERF_RUNS_MIN', pMax: 'VERIFY_PERF_P_MAX',
  presetTag: 'VERIFY_PRESET_TAG_ENABLED',
  reviewHtml: 'VERIFY_REVIEW_HTML_ENABLED',
  imageSeen: 'VERIFY_IMAGE_SEEN_ENABLED',
  sharedRun: 'VERIFY_SHARED_RUN_ENABLED',
  factsCheck: 'VERIFY_FACTS_CHECK_ENABLED',
  realRun: 'VERIFY_REAL_RUN_ENABLED', profile: 'VERIFY_PROFILE_ENABLED', casesCheck: 'VERIFY_CASES_CHECK_ENABLED', bugTests: 'VERIFY_BUG_TESTS_ENABLED',
};
export const PERF_DEFAULT = { runsMin: 5, pMax: 0.05 };
// the exact test cannot say anything useful with fewer runs per side (ADR 0014 A3)
const RUNS_MIN_FLOOR = 3;
/** The most counted runs per side: plan checks and the exact test stay fast, and no plan can ask for a run count that never ends. */
export const RUNS_MAX = 50;
const DECIMAL_RE = /^(\d+(\.\d+)?|\.\d+)$/;
export const REMOVED = { VERIFY_FLAG_RUNS_ENABLED: 'flag runs always happen (ADR 0009 A15)' };
const UNLIMITED = 'unlimited';

const raw = (env, name) => String(env?.[name] ?? '').trim();

/** Throws when a removed flag is still set. The CLI and the hook call it first. */
export function checkRemoved(env = process.env) {
  for (const [name, why] of Object.entries(REMOVED)) {
    if (raw(env, name)) throw new FlagError(`${name} was removed: ${why}; unset ${name}`);
  }
}

function toggle(env, name) {
  const v = raw(env, name).toLowerCase();
  if (!v || v === 'true') return true;
  if (v === 'false') return false;
  throw new FlagError(`${name}=${env[name]} is not valid: use true or false`);
}

/** VERIFY_GUARD_ENABLED: true unless set to false. */
export const guardEnabled = (env = process.env) => toggle(env, FLAG.guard);

/** VERIFY_PERF_CHECK_ENABLED: true unless set to false; it turns on only the wall-time item refusal in plan. */
export const perfCheckEnabled = (env = process.env) => toggle(env, FLAG.perfCheck);

/** VERIFY_PRESET_TAG_ENABLED: true unless set to false; a preset also credits a passing test whose title has a `// <Id> / <kind>` tag (ADR 0024). */
export const presetTagEnabled = (env = process.env) => toggle(env, FLAG.presetTag);

/** VERIFY_REVIEW_HTML_ENABLED: true unless set to false; run and record write the verify doc's HTML page into the run folder (ADR 0025). */
export const reviewHtmlEnabled = (env = process.env) => toggle(env, FLAG.reviewHtml);

/** VERIFY_IMAGE_SEEN_ENABLED: true unless set to false; an image item needs want: in the plan and a seen: after a recorded Read (ADR 0027). */
export const imageSeenEnabled = (env = process.env) => toggle(env, FLAG.imageSeen);

/** VERIFY_SHARED_RUN_ENABLED: true unless set to false; items with the same command share one start of it (ADR 0043). */
export const sharedRunEnabled = (env = process.env) => toggle(env, FLAG.sharedRun);

/** VERIFY_FACTS_CHECK_ENABLED: true unless set to false; run needs the verify part of the branch's facts (ADR 0041). */
export const factsCheckEnabled = (env = process.env) => toggle(env, FLAG.factsCheck);

/** VERIFY_REAL_RUN_ENABLED: true unless set to false; proof comes from real runs, with tries outside the DoD, and the tests run on CI (ADR 0052). */
export const realRunEnabled = (env = process.env) => toggle(env, FLAG.realRun);

/** VERIFY_PROFILE_ENABLED: true unless set to false; each real run is compared with the old code and, where people share something, run by many users at once. */
export const profileEnabled = (env = process.env) => toggle(env, FLAG.profile);

/** VERIFY_CASES_CHECK_ENABLED: true unless set to false; the Cases section says which real run reached each case of a new condition. */
export const casesCheckEnabled = (env = process.env) => toggle(env, FLAG.casesCheck);

/** VERIFY_BUG_TESTS_ENABLED: true unless set to false; a bug that a real run found needs a unit, an integration and an e2e test. */
export const bugTestsEnabled = (env = process.env) => toggle(env, FLAG.bugTests);

/** VERIFY_PERF_RUNS_MIN: counted runs per side, at least 3. */
export function perfRunsMin(env = process.env) {
  const v = raw(env, FLAG.runsMin);
  if (!v) return PERF_DEFAULT.runsMin;
  if (/^\d+$/.test(v) && Number(v) >= RUNS_MIN_FLOOR && Number(v) <= RUNS_MAX) return Number(v);
  throw new FlagError(`${FLAG.runsMin}=${env[FLAG.runsMin]} is not valid: use a whole number from ${RUNS_MIN_FLOOR} to ${RUNS_MAX}`);
}

/** VERIFY_PERF_P_MAX: a difference is measurable only with p below this. */
export function perfPMax(env = process.env) {
  const v = raw(env, FLAG.pMax);
  if (!v) return PERF_DEFAULT.pMax;
  if (DECIMAL_RE.test(v) && Number(v) > 0 && Number(v) < 1) return Number(v);
  throw new FlagError(`${FLAG.pMax}=${env[FLAG.pMax]} is not valid: use a number above 0 and below 1, such as ${PERF_DEFAULT.pMax}`);
}

/** VERIFY_RUN_TIMEOUT_MAX: seconds per planned command, or Infinity. */
export function timeoutMax(env = process.env) {
  const v = raw(env, FLAG.timeout);
  if (!v || v.toLowerCase() === UNLIMITED) return Infinity;
  if (/^\d+$/.test(v) && Number(v) > 0) return Number(v);
  throw new FlagError(`${FLAG.timeout}=${env[FLAG.timeout]} is not valid: use a whole number of seconds above 0, or ${UNLIMITED}`);
}
