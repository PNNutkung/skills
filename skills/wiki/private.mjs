// Finds text that must not go into a wiki that others can read (ADR 0038 A11): the line and the kind, never the value.
// each repeat has a limit, so a very long line cannot make the hook slow
const EMAIL = /(?<![\w.+-])[\w.+-]{1,64}@((?:[\w-]{1,63}\.){1,8}[A-Za-z]{2,24})/g;
const NOT_PRIVATE_USER = /^(?:git|noreply)@/;
const SAMPLE_DOMAIN = /(?:^|\.)(?:example\.(?:com|org|net)|example|test|invalid)$/i;
const KEYS = [
  /\bgh[pousr]_[A-Za-z0-9]{20,}/, /\bgithub_pat_\w{10,}/, /\bglpat-[\w-]{10,}/, /\bsk-[\w-]{20,}/, /\b[spr]k_(?:live|test)_\w{8,}/, /\bA[KS]IA[0-9A-Z]{16}/,
  /\bAIza[\w-]{35}/, /\bxox[a-z]-[\w-]{10,}/, /\bnpm_[A-Za-z0-9]{36}/, /\beyJ[\w-]{5,}\.eyJ[\w-]{5,}/, /-----BEGIN [A-Z ]{0,30}PRIVATE KEY-----/,
  /\bGOCSPX-[\w-]{10,}/, /\bhf_[A-Za-z0-9]{20,}/, /\bhooks\.slack\.com\/services\/\w/, /\bBearer\s+[\w.~+/-]{20,}/i,
  /\b[a-z][a-z\d+.-]{1,20}:\/\/[^\s/:@]{1,64}:[^\s/@]{1,128}@/i, // a login in a URL
];
const ASSIGNED = /(?:(?:secret|token|api[_-]?key|access[_-]?key)\w{0,40}["'`]?\s{0,5}[:=]\s{0,5}["'`]?([A-Za-z0-9+/_=-]{16,})|passw(?:or)?d\w{0,40}["'`]?\s{0,5}[:=]\s{0,5}["'`]?([^\s"'`]{6,}))/gi;
const hasKey = line => KEYS.some(re => re.test(line)) || [...line.matchAll(ASSIGNED)].some(([, key, word]) => /\d/.test(key ?? word) && /[A-Za-z]/.test(key ?? word));
const hasEmail = line => [...line.matchAll(EMAIL)].some(([all, domain]) => !NOT_PRIVATE_USER.test(all) && !SAMPLE_DOMAIN.test(domain));

const KINDS = [
  ['email address', hasEmail],
  ['key or token', hasKey],
  ['home folder path', line => /(?:(?<![\w.~/-])|\bfile:\/\/|\/mnt\/[a-z])\/(?:home|Users|root)\/[\w.-]/.test(line) || /\b[A-Za-z]:\\Users\\\w|\\\\wsl[$.]/i.test(line)],
  ['project files path', line => /\/mnt\/(?:project-files|user-data)\b/.test(line)],
  ['claude.ai link', line => /\bclaude\.ai\/\w/.test(line)],
];

/** -> [{ line, kind }], line from 1; one entry for each line and kind. */
export const findPrivate = text => text.split('\n').flatMap((line, i) => KINDS.filter(([, has]) => has(line)).map(([kind]) => ({ line: i + 1, kind })));
