// Finds text that must not go into a wiki that others can read (ADR 0038 A11): the line and the kind, never the value.
const EMAIL = /[\w.+-]+@((?:[\w-]+\.)+[A-Za-z]{2,})/g;
const NOT_PRIVATE_USER = /^(?:git|noreply)@/;
const SAMPLE_DOMAIN = /(?:^|\.)(?:example\.(?:com|org|net)|example|test|invalid)$/i;
const KEYS = [
  /\bgh[pousr]_[A-Za-z0-9]{20,}/, /\bgithub_pat_\w{10,}/, /\bglpat-[\w-]{10,}/, /\bsk-[\w-]{20,}/, /\b[spr]k_(?:live|test)_\w{8,}/, /\bAKIA[0-9A-Z]{16}/,
  /\bAIza[\w-]{35}/, /\bxox[a-z]-[\w-]{10,}/, /\bnpm_[A-Za-z0-9]{36}/, /\beyJ[\w-]{5,}\.eyJ[\w-]{5,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
];
const ASSIGNED = /(?:password|passwd|secret|token|api[_-]?key)["']?\s*[:=]\s*["']?([A-Za-z0-9+/_=-]{16,})/gi;
const hasKey = line => KEYS.some(re => re.test(line)) || [...line.matchAll(ASSIGNED)].some(([, v]) => /\d/.test(v) && /[A-Za-z]/.test(v));
const hasEmail = line => [...line.matchAll(EMAIL)].some(([all, domain]) => !NOT_PRIVATE_USER.test(all) && !SAMPLE_DOMAIN.test(domain));

const KINDS = [
  ['email address', hasEmail],
  ['key or token', hasKey],
  ['home folder path', line => /(?<![\w.~/-])\/(?:home|Users|root)\/[\w.-]/.test(line) || /\b[A-Za-z]:\\Users\\\w/.test(line)],
  ['project files path', line => /\/mnt\/(?:project-files|user-data)\b/.test(line)],
  ['claude.ai link', line => /\bclaude\.ai\/\w/.test(line)],
];

/** -> [{ line, kind }], line from 1; one entry for each line and kind. */
export const findPrivate = text => text.split('\n').flatMap((line, i) => KINDS.filter(([, has]) => has(line)).map(([kind]) => ({ line: i + 1, kind })));
