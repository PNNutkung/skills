// The flags of the wiki skill (ADR 0038): true or false, any case; unset or empty keeps the default; another value throws a FlagError that names the fix.
export class FlagError extends Error {}

export const FLAG = { push: 'WIKI_PUSH_GUARD_ENABLED', private: 'WIKI_PRIVATE_GUARD_ENABLED', hint: 'WIKI_SESSION_HINT_ENABLED' };

export function enabled(env, name, dflt) {
  const v = String(env[name] ?? '').trim().toLowerCase();
  if (!v) return dflt;
  if (v === 'true') return true;
  if (v === 'false') return false;
  throw new FlagError(`${name}=${env[name]} is not valid: use true or false`);
}

export const readFlags = (env = process.env) => Object.fromEntries(Object.entries(FLAG).map(([key, name]) => [key, enabled(env, name, true)]));
