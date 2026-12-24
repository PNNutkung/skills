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
// a value after a word that names a secret, a header or a login in a URL. end: the rest of the name (TOKEN_PROD, access_key_id)
const TOKEN = /(?:secret|token|api[_-]?key|access[_-]?key)(?<end>\w{0,40})["'`]?\s{0,5}[:=]\s{0,5}["'`]?(?<value>[\w+/=.:$<{[-]{16,})/gi;
const BEARER = /\bBearer\s+(?<value>[\w.~+/-]{20,})/gi;
const PASSWORD = /passw(?:or)?d(?<end>\w{0,40})["'`]?\s{0,5}[:=]\s{0,5}["'`]?(?<value>[^\s"'`]{6,})/gi;
const URL_LOGIN = /\b[a-z][a-z\d+.-]{1,20}:\/\/[^\s/:@]{1,64}:(?<value>[^\s/@]{1,128})@(?!localhost\b|127\.)/gi;
const HARMLESS_NAME = /(?:_(?:budget|hash|name|file|path|type|env)|izer)$/i, HARMLESS_CAMEL = /(?:Budget|Hash|Name|File|Path|Type|Env)$/; // password_hash, tokenizer, secretName
// a placeholder, a variable, code that reads the secret
const PLACEHOLDER = /^(?:[<{[(]|\$[{(]|\$[A-Z_][A-Z\d_]*[;,]?$|(?:process|os|env|import|config|secrets)\.)/;
// what a token never is: a variable, a URL, a time, a file name with or without a line, a SAMPLE_NAME. A password can look like each of these
const NOT_A_TOKEN = /^(?:\$|https?:\/\/|\d{4}-\d\d-\d\dT)|^[\w./-]+\.[a-z]{1,5}(?::\d+)*$|^[A-Z]+(?:_[A-Z\d]+)+$/;
const valuesOf = (line, pattern) => [...line.matchAll(pattern)].map(m => m.groups).filter(g => !PLACEHOLDER.test(g.value) && !HARMLESS_NAME.test(g.end) && !HARMLESS_CAMEL.test(g.end)).map(g => g.value);
const isMixed = value => /\d/.test(value) && /[A-Za-z]/.test(value);
const hasKey = line => KEYS.some(re => re.test(line)) || valuesOf(line, URL_LOGIN).length > 0 || valuesOf(line, PASSWORD).some(isMixed)
  || [TOKEN, BEARER].some(p => valuesOf(line, p).some(v => isMixed(v) && !NOT_A_TOKEN.test(v)));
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
