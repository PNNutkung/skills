// Finds text that must not go into a wiki that others can read (ADR 0038 A11): the line and the kind, never the value.
// each repeat has a limit, so a very long line cannot make the hook slow
const EMAIL = /(?<![\w.+-])[\w.+-]{1,64}@((?:[\w-]{1,63}\.){1,8}[A-Za-z]{2,24})/g;
const NOT_PRIVATE_USER = /^(?:git|noreply)@/;
const SAMPLE_DOMAIN = /(?:^|\.)(?:example\.(?:com|org|net)|example|test|invalid)$/i;
const KEYS = [
  /\bgh[pousr]_[A-Za-z0-9]{20,}/, /\bgithub_pat_\w{10,}/, /\bglpat-[\w-]{10,}/, /\bsk-[\w-]{20,}/, /\b[spr]k_(?:live|test)_\w{8,}/, /\bA[KS]IA[0-9A-Z]{16}/,
  /\bAIza[\w-]{35}/, /\bxox[a-z]-[\w-]{10,}/, /\bnpm_[A-Za-z0-9]{36}/, /\beyJ[\w-]{5,}\.eyJ[\w-]{5,}/, /-----BEGIN [A-Z ]{0,30}PRIVATE KEY-----/,
  /\bGOCSPX-[\w-]{10,}/, /\bhf_[A-Za-z0-9]{20,}/, /\bhooks\.slack\.com\/services\/\w/,
];
// a value after a word that names a secret; each pattern has the value in its last group
const VALUES = [
  /(?:secret|token|api[_-]?key|access[_-]?key)(?:_?(?:access_?)?key)?["'`]?\s{0,5}[:=]\s{0,5}["'`]?([\w+/=.:$<{[-]{16,})/gi,
  /passw(?:or)?d["'`]?\s{0,5}[:=]\s{0,5}["'`]?([^\s"'`]{6,})/gi,
  /\bBearer\s+([\w.~+/-]{20,})/gi,
  /\b[a-z][a-z\d+.-]{1,20}:\/\/[^\s/:@]{1,64}:([^\s/@]{1,128})@(?!localhost\b|127\.)/gi, // a login in a URL
];
// a variable, a placeholder, code that reads the secret, a file name, a SAMPLE_NAME
const NOT_A_VALUE = /^(?:[$<{[(]|(?:process|os|env|import|config|secrets)\.)|^[\w./-]+\.[a-z]{1,5}$|^[A-Z]+(?:_[A-Z0-9]+)+$/;
const URL_LOGIN = VALUES.length - 1; // any password there is one, also with no digit
const hasKey = line => KEYS.some(re => re.test(line)) || VALUES.some((re, i) => [...line.matchAll(re)].some(([, v]) => !NOT_A_VALUE.test(v) && (i === URL_LOGIN || (/\d/.test(v) && /[A-Za-z]/.test(v)))));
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
