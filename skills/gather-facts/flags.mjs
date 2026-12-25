// The flag of the gather-facts skill (ADR 0041): true or false, any case; unset or empty keeps the default; another value throws a FlagError that names the fix.
export class FlagError extends Error {}

export const FLAG = { guard: 'FACTS_GUARD_ENABLED' };

/** FACTS_GUARD_ENABLED: true unless set to false; it turns on the guard and the reminder. */
export function guardEnabled(env = process.env) {
  const v = String(env[FLAG.guard] ?? '').trim().toLowerCase();
  if (!v || v === 'true') return true;
  if (v === 'false') return false;
  throw new FlagError(`${FLAG.guard}=${env[FLAG.guard]} is not valid: use true or false`);
}
