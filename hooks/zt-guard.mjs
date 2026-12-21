#!/usr/bin/env node
// PreToolUse(Bash) hook for zero-trust-review. While a review run is active, a review SUBAGENT may not execute repo code or reach the network
// except through the skill's own sandbox-run.mjs (and may not write the run folder or marker dir); everything else it needs (git, grep, ls, ...) stays allowed.
//
// THIS GUARD CATCHES AGENT MISTAKES AND PLANTS (instructions planted in the code under review), NOT DETERMINED ATTACKERS; THE SANDBOX IS THE
// BOUNDARY. The observed failure it exists for: a review agent running a bare `python -c 'import pytest'`
// against the repo under review. The security boundary is the sandbox (sandbox-run.mjs), never this file. A determined or prompt-injected agent
// can defeat the guard with obfuscation: variable indirection, base64 into a file, eval-by-config, a script written then run via an allowed tool,
// `git` aliases or hooks already present in the repo's .git/config, `rm` of a whole parent folder, subshell `cd` leaking into later segments, etc.
//
// Opt-in for everyone (ZT_SELF_REVIEW_GUARD_ENABLED=true, zt-self-review.mjs): the author of a change never posts its review verdict.
// The lead session (no agent_id) is checked only by the opt-in post guard (ZT_POST_GUARD_ENABLED=true, zt-post-guard.mjs): no posting to the review host until the user approves.
//
// Active = hook input has agent_id AND runctx.readMarker() names a trusted run dir (marker owned by us, not a symlink, not group/world-writable,
// < 12 h old). Otherwise (main thread, no run, untrusted marker) it exits 0 with no output. Fail-open: any internal error exits 0 silently, logged
// to RUN/hook-errors.log (via runctx.appendSafe) when RUN is known, so a guard bug can never brick a session.
//
// Method: split the command into segments (on ; && || | & newline, inside $( ), backticks and ( ) groups), strip wrappers and env assignments,
// then judge each segment's program against an ALLOW-LIST (unknown program = deny). Redirect targets and file arguments are checked separately.
import { lstatSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, isAbsolute, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const WHY_EXEC = 'would execute repo code or reach the network outside the sandbox';
const WHY_FILES = 'would change files outside the temp dir';
const WHY_ENV = 'is an environment switch that must not steer the sandbox runner, the run folder or the loaders';
const WHY_RUN_WRITE = 'would write into the run folder or the marker dir; only note.mjs, sandbox-run.mjs and the hooks write there';
const WHY_NOT_SKILL_SCRIPT = "is not the skill's own script; use the absolute path of the skill's sandbox-run.mjs/note.mjs";
const FIX_RUN = 'Run it as: node <skillDir>/sandbox-run.mjs --cwd DIR --rw DIR [--ro VENV] -- CMD (exit 86 = no sandbox: report the claim UNVERIFIABLE). '
  + 'Notes and checkpoints: node <skillDir>/note.mjs.';
const FIX_STATE = 'Work on a copy under the temp dir, or use read-only git (log, show, diff, archive). Notes and checkpoints: node <skillDir>/note.mjs.';

const deny = (what, why = WHY_EXEC, fix = FIX_RUN) => `zero-trust-review: ${what} ${why}. ${fix}`;

// names that live in the run folder / marker dir; only used when a target's directory is not statically known (e.g. "$RUN/exec.jsonl")
const RUN_FILES = ['exec.jsonl', 'obs.jsonl', 'hook-errors.log', '.skilldir', '.active'];
const SYSTEM_BIN = new Set(['/usr/bin', '/bin', '/usr/local/bin', '/opt/homebrew/bin', '/usr/sbin', '/sbin']);
const NODE_SCRIPTS = ['sandbox-run.mjs', 'note.mjs'];
const PLUGIN_SKILL_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'zero-trust-review');

// ---------- lexer ----------
// index of the `)` that closes a group opened `depth` levels before s[from], or -1
function matchClose(s, from, depth) {
  for (let i = from; i < s.length; i++) {
    if (s[i] === '\\') i++;
    else if (s[i] === '(') depth++;
    else if (s[i] === ')' && --depth === 0) return i;
  }
  return -1;
}

// the command text of every $( ), backtick and <( ) / >( ) inside text, looking through $(( )) bodies; null when text is not balanced with confidence
function substitutions(text) {
  const cmds = [];
  let depth = 0; // plain grouping parens, as in $(( (1+2)*3 ))
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\\') i++;
    else if (c === '`') {
      let j = i + 1;
      while (j < text.length && text[j] !== '`') j += text[j] === '\\' ? 2 : 1;
      if (j >= text.length) return null;
      cmds.push(text.slice(i + 1, j));
      i = j;
    } else if ((c === '$' || c === '<' || c === '>') && text[i + 1] === '(') {
      const arith = c === '$' && text[i + 2] === '(';
      const k = matchClose(text, i + (arith ? 3 : 2), arith ? 2 : 1);
      if (k < 0) return null;
      if (arith && text[k - 1] === ')' && k - 1 >= i + 3) {
        const inner = substitutions(text.slice(i + 3, k - 1));
        if (!inner) return null;
        cmds.push(...inner);
      } else cmds.push(text.slice(i + 2, k));
      i = k;
    } else if (c === '(') depth++;
    else if (c === ')' && --depth < 0) return null;
  }
  return depth === 0 ? cmds : null;
}

// Every ( ) group, $( ), backtick and <( ) gets a unique id: a segment's `scope` lists the ids of the groups around it (they run in a subshell, so a `cd`
// inside never reaches the next command), `term` is the operator that ended it (; && || | |& & or a newline) and `fork` says it runs in a subshell of
// its own (either side of a pipe, or a background job).
// Bash evaluates some strings as ARITHMETIC, and arithmetic runs the command substitution inside an array subscript (x='a[$(cmd)]'; echo $((x))). What a variable
// holds (read from a file, assigned earlier) or what a substitution prints cannot be known here, so only literal numbers and operators are accepted.
const ARITHMETIC_LITERAL = /^(?:\s|\d|[-+*/%<>()&|^!~=,?:]|\b0[xX][0-9a-fA-F]+\b|\b\d+#[0-9a-zA-Z@_]+\b)*$/;
let scopeSeq = 0;
const FORKING = new Set(['&', '|', '|&']);
const PENDING_RHS = new Set(['&&', '||', '|', '|&']);
// `first`: nothing before it in its list (`a && b`, `a | b`) can skip it, and every group around it was entered the same way: it runs for certain
const startsList = term => term === '' || term === ';' || term === '\n';

// Returns [{ words, redirs, term, scope, fork }]: one entry per simple command; words have quotes removed, redirs are the WRITE targets (> >> >| &> >&file).
// Substitutions leave a "$(…)" placeholder word in the outer command and their own commands become separate segments.
export function parse(src) {
  const segs = [];
  const stack = [];
  const heredocs = [];
  let lastTerm = '';
  let groupClosed = false; // the last thing seen was the `)` of a plain ( ) group: the next operator belongs to the group as a whole
  const fresh = () => ({ words: [], redirs: [], reads: [], word: null, pending: null, dq: false });
  let cur = fresh();

  const endWord = () => {
    if (cur.word === null) return;
    if (!cur.pending) cur.words.push(cur.word);
    else if (!/^(\d+|-)$/.test(cur.word)) (cur.pending.write ? cur.redirs : cur.reads).push(cur.word);
    cur.word = null;
    cur.pending = null;
  };
  const endSeg = term => {
    endWord();
    if (cur.words.length || cur.redirs.length || cur.reads.length || (groupClosed && term)) {
      const ended = term ?? ';';
      segs.push({
        words: cur.words, redirs: cur.redirs, reads: cur.reads, term: ended, scope: stack.map(f => f.id), fork: FORKING.has(ended) || FORKING.has(lastTerm),
        first: startsList(lastTerm) && stack.every(f => startsList(f.lastTerm)),
      });
    }
    groupClosed = false;
    if (term) lastTerm = term;
    cur = fresh();
  };
  const open = (closer, placeholder) => { stack.push({ outer: cur, closer, placeholder, id: ++scopeSeq, lastTerm }); cur = fresh(); lastTerm = ''; };
  const close = () => {
    endSeg();
    const f = stack.pop();
    cur = f.outer;
    lastTerm = f.lastTerm;
    if (f.placeholder) cur.word = `${cur.word ?? ''}$(…)`;
    else groupClosed = true;
  };
  // commands from a substitution found inside text (arithmetic, an unquoted here-doc) run in a subshell of their own
  const nested = c => {
    const id = ++scopeSeq;
    const outer = stack.map(f => f.id);
    return parse(c).map(sg => ({ ...sg, scope: [...outer, id, ...(sg.scope ?? [])] }));
  };
  // anything the guard cannot parse with confidence becomes a segment whose "program" is unknown, hence denied
  const unparsable = () => segs.push({ words: ['<unparsable-substitution>'], redirs: [], reads: [], term: ';', scope: stack.map(f => f.id), fork: false, first: false });
  const dollarParen = i => {
    if (src[i + 2] === '(') { // $(( arithmetic )) is not a command itself, but its body can hold $( ), backticks and <( ), which run
      const k = matchClose(src, i + 3, 2);
      if (k < 0) { unparsable(); return src.length; }
      if (src[k - 1] === ')' && k - 1 >= i + 3) {
        if (!ARITHMETIC_LITERAL.test(src.slice(i + 3, k - 1))) unparsable(); // a variable or a substitution's output is evaluated as arithmetic: a[$(cmd)] runs cmd
        const cmds = substitutions(src.slice(i + 3, k - 1));
        if (cmds) for (const c of cmds) segs.push(...nested(c)); else unparsable();
        cur.word = `${cur.word ?? ''}$((…))`;
        return k;
      }
    }
    open(')', true);
    return i + 1;
  };
  const backtick = i => { if (stack.at(-1)?.closer === '`') close(); else open('`', true); return i; };
  const readHeredocBodies = i => {
    for (const h of heredocs.splice(0)) {
      let pos = i + 1;
      const body = [];
      while (pos < src.length) {
        let eol = src.indexOf('\n', pos);
        if (eol < 0) eol = src.length;
        const line = src.slice(pos, eol);
        pos = eol + 1;
        if ((h.strip ? line.replace(/^\t+/, '') : line) === h.delim) break;
        body.push(line);
      }
      i = pos - 1;
      // an unquoted heredoc still expands $( ) and backticks, which run
      if (!h.quoted) {
        const cmds = substitutions(body.join('\n'));
        if (cmds) for (const c of cmds) segs.push(...nested(c)); else unparsable();
      }
    }
    return i;
  };
  const readDelimiter = j => {
    while (src[j] === ' ' || src[j] === '\t') j++;
    let delim = '', quoted = false;
    while (j < src.length && !/[\s;&|<>()]/.test(src[j])) {
      if (src[j] === "'" || src[j] === '"') {
        const k = src.indexOf(src[j], j + 1), end = k < 0 ? src.length : k;
        delim += src.slice(j + 1, end);
        quoted = true;
        j = end + 1;
      } else if (src[j] === '\\') { delim += src[j + 1] ?? ''; quoted = true; j += 2; }
      else delim += src[j++];
    }
    return { delim, quoted, next: j };
  };

  for (let i = 0; i < src.length; i++) {
    const c = src[i], next = src[i + 1];
    if (cur.dq) {
      if (c === '"') cur.dq = false;
      else if (c === '\\') { cur.word += src[i + 1] ?? ''; i++; }
      else if (c === '$' && next === '(') i = dollarParen(i);
      else if (c === '`') i = backtick(i);
      else cur.word += c;
      continue;
    }
    if (c === "'") {
      const j = src.indexOf("'", i + 1), end = j < 0 ? src.length : j;
      cur.word = (cur.word ?? '') + src.slice(i + 1, end);
      i = end;
    } else if (c === '"') { cur.word ??= ''; cur.dq = true; }
    else if (c === '\\') { if (next !== '\n') cur.word = (cur.word ?? '') + (next ?? ''); i++; }
    else if (c === '#' && cur.word === null) { while (i + 1 < src.length && src[i + 1] !== '\n') i++; }
    else if (c === '\n') {
      const bare = cur.word === null && !cur.words.length && !cur.redirs.length && !cur.reads.length;
      if (!(bare && PENDING_RHS.has(lastTerm))) endSeg('\n'); // after && || | |& the next line still belongs to the same list
      i = readHeredocBodies(i);
    }
    else if (c === ';' || c === '|' || (c === '&' && next !== '>')) {
      let op = c;
      if ((c === '&' || c === '|') && (next === c || (c === '|' && next === '&'))) { op = c + next; i++; } // && || |&
      endSeg(op);
    }
    else if (c === ' ' || c === '\t') endWord();
    else if (c === '$' && next === '(') i = dollarParen(i);
    else if (c === '`') i = backtick(i);
    else if (c === '(') { endSeg(); open(')', false); }
    else if (c === ')') { if (stack.at(-1)?.closer === ')') close(); else endSeg(); }
    else if (c === '<' || c === '>' || c === '&') {
      if (c !== '&' && next === '(') { open(')', true); i++; continue; } // <( ) and >( ) process substitution
      if (cur.word !== null && !/^\d+$/.test(cur.word)) endWord(); else cur.word = null; // 2> : the digit is the fd, not an argument
      let j = i, op = '';
      if (src[j] === '&') op += src[j++];
      while (src[j] === '<' || src[j] === '>') op += src[j++];
      if (src[j] === '&' || src[j] === '|') op += src[j++];
      if (op === '<<') {
        const strip = src[j] === '-';
        const { delim, quoted, next: after } = readDelimiter(strip ? j + 1 : j);
        heredocs.push({ delim, quoted, strip });
        i = after - 1;
      } else {
        cur.pending = { write: op.includes('>') };
        i = j - 1;
      }
    } else cur.word = (cur.word ?? '') + c;
  }
  while (stack.length) close();
  endSeg();
  return segs;
}

// ---------- wrappers ----------
// Wrappers run another command. An option not listed here is a DENY (never silently dropped): -S/--split-string and -C/--chdir carry a command or a
// directory, sudo/doas/su/runas/chroot are not wrappers at all. flags = options without a value; values = option -> check(value). Whatever remains after the options is judged like any command.
const NUMBER = v => /^-?\d+(\.\d+)?$/.test(v);
const DURATION = v => /^\d+(\.\d+)?[smhd]?$/.test(v);
const noSteering = v => !isSteering(v);
const anything = () => true;
const WRAPPERS = {
  env: { flags: ['-i', '-', '--ignore-environment'], values: { '-u': noSteering, '--unset': noSteering } },
  command: { flags: ['-p'] },
  time: { flags: ['-p'] },
  nohup: {},
  builtin: {},
  nice: { flags: [/^-\d+$/], values: { '-n': NUMBER, '--adjustment': NUMBER } },
  ionice: { flags: ['-t', '--ignore'], values: { '-c': NUMBER, '--class': NUMBER, '-n': NUMBER, '--classdata': NUMBER } },
  exec: { flags: ['-c', '-l'], values: { '-a': anything } },
  setsid: { flags: ['-w', '-f', '--wait', '--fork'] },
  stdbuf: { values: Object.fromEntries(['-i', '-o', '-e', '--input', '--output', '--error'].map(k => [k, v => /^(0|L|\d+[KMG]?)$/.test(v)])) },
  timeout: {
    flags: ['--foreground', '--preserve-status', '-v', '--verbose'],
    values: { '-k': DURATION, '--kill-after': DURATION, '-s': v => /^(SIG)?[A-Z0-9]+$/.test(v), '--signal': v => /^(SIG)?[A-Z0-9]+$/.test(v) },
    after: w => (DURATION(w[0] ?? '') ? (w.shift(), null) : 'needs a numeric duration right after its options'),
  },
};
const WHY_WRAPPER_OPTION = 'is a wrapper option the guard does not allow (it can run a command, change directory or steer the environment)';

// consumes the wrapper's options from w (the words after the wrapper); returns a denial string or null
function readWrapperOptions(wrapper, w) {
  const spec = WRAPPERS[wrapper];
  const bad = a => deny(`${wrapper} ${a}`, WHY_WRAPPER_OPTION);
  while (w.length && w[0].startsWith('-') && w[0] !== '--') {
    const a = w.shift();
    if ((spec.flags ?? []).some(f => (f instanceof RegExp ? f.test(a) : f === a))) continue;
    const long = a.startsWith('--');
    const name = long ? a.split('=')[0] : a.slice(0, 2);
    const check = spec.values && Object.hasOwn(spec.values, name) ? spec.values[name] : null;
    if (!check) return bad(a);
    const value = long ? (a.includes('=') ? a.slice(a.indexOf('=') + 1) : w.shift()) : (a.length > 2 ? a.slice(2) : w.shift());
    if (value === undefined || !check(value)) return bad(a);
  }
  if (w[0] === '--') w.shift();
  const problem = spec.after?.(w);
  return problem ? deny(wrapper, problem) : null;
}
const CONTROL = new Set(['if', 'then', 'else', 'elif', 'do', 'while', 'until', '!', '{']);
const NOOP = new Set(['for', 'select', 'case', 'function', 'fi', 'done', 'esac', '}']);

const ASSIGNMENT = /^([A-Za-z_]\w*)\+?=/;
// environment switches that steer the sandbox runner, the run folder, the ledgers or the loaders: never settable from a review agent's command
const STEERING_VARS = new Set(['ZT_SANDBOX_MODE', 'ZT_SANDBOX_FORCE', 'ZT_TESTS_ONLY', 'ZT_SANDBOX_PLAN', 'ZT_RUN_DIR', 'ZT_MARKER_DIR', 'ZT_LEDGER', 'XDG_RUNTIME_DIR', 'HOME', 'TMPDIR',
  'LD_PRELOAD', 'LD_LIBRARY_PATH', 'DYLD_INSERT_LIBRARIES', 'DYLD_LIBRARY_PATH', 'NODE_OPTIONS', 'PYTHONSTARTUP', 'BASH_ENV',
  'PATH', 'ZT_SANDBOX_IMAGE', 'DOCKER_HOST', 'DOCKER_CONFIG', 'DOCKER_CONTEXT', 'XDG_CONFIG_HOME', 'XDG_CACHE_HOME',
  // config-driven code execution through git and pagers/editors
  'GIT_CONFIG_GLOBAL', 'GIT_CONFIG_SYSTEM', 'GIT_CONFIG_COUNT', 'GIT_CONFIG_PARAMETERS', 'GIT_SSH', 'GIT_SSH_COMMAND', 'GIT_EXTERNAL_DIFF', 'GIT_PAGER',
  'GIT_EDITOR', 'GIT_ASKPASS', 'GIT_EXEC_PATH', 'GIT_PROXY_COMMAND', 'GIT_TEMPLATE_DIR', 'PAGER', 'EDITOR', 'VISUAL',
  // which repo (and so which .git/config) git reads; the GIT_TRACE* family and GIT_REDIRECT_STDERR write files named by the variable
  'GIT_DIR', 'GIT_WORK_TREE', 'GIT_COMMON_DIR', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY', 'GIT_ALTERNATE_OBJECT_DIRECTORIES', 'GIT_CEILING_DIRECTORIES', 'GIT_CONFIG',
  'GIT_REDIRECT_STDERR', 'CDPATH',
  // the shell itself and tools that read a program or config from the environment: PS4 is expanded (command substitutions included) by `set -x`; RIPGREP_CONFIG_PATH
  // names a file of rg options such as --pre; OPENSSL_CONF / GCONV_PATH load code; locale, terminal and resolver variables name files or hosts
  'PS4', 'PROMPT_COMMAND', 'SHELLOPTS', 'BASHOPTS', 'ENV', 'FPATH', 'RIPGREP_CONFIG_PATH', 'OPENSSL_CONF', 'SSL_CERT_FILE', 'SSL_CERT_DIR', 'CURL_CA_BUNDLE', 'GCONV_PATH', 'LOCPATH',
  'NLSPATH', 'HOSTALIASES', 'RES_OPTIONS', 'TZDIR', 'TERMINFO']);
// whole families, so a variable nobody listed (NODE_V8_COVERAGE writes files, SSH_ASKPASS runs a program, LD_AUDIT / DYLD_* load code) cannot slip through
const STEERING_FAMILY = /^((GIT|NODE|DOCKER|SSH|LD|DYLD|XDG|ZT|NPM|BASH)_|PYTHON|PERL|RUBY|JAVA|MALLOC)/;
const isSteering = v => STEERING_VARS.has(v) || STEERING_FAMILY.test(v) || /^[a-z_]*proxy$/i.test(v); // http_proxy, ALL_PROXY ... send git's traffic elsewhere

// -> { prog, args, assigns } (prog is undefined for an assignment-only segment), { denial } for a bad wrapper option, or null when the segment
// runs and sets nothing (`command -v`, flow-control header). assigns = names of VAR=val words in the prefix, including those after env/time/...
// A wrapper with nothing left to run (bare `env`, `nohup`, `timeout 5`) comes back as the program itself, so it is judged on its own: denied.
// `external` = a wrapper that starts a new process ran first (env, nice, timeout, nohup, exec ...): a `cd` behind it is not the shell builtin and changes nothing.
const SHELL_WRAPPERS = new Set(['command', 'builtin', 'time']);
function unwrap(words) {
  const w = [...words];
  const assigns = [];
  let lastWrapper = null;
  let external = false;
  const nothingToRun = () => (assigns.length ? { assigns } : null);
  while (w.length) {
    const head = w[0];
    const assignment = ASSIGNMENT.exec(head);
    if (assignment) assigns.push(assignment[1]);
    if (assignment || CONTROL.has(head)) { w.shift(); continue; }
    const wrapper = programName(head);
    if (head === 'command' && /^-[vV]$/.test(w[1] ?? '')) return nothingToRun();
    if (wrapper === null || !Object.hasOwn(WRAPPERS, wrapper)) break;
    lastWrapper = wrapper;
    external ||= !SHELL_WRAPPERS.has(wrapper);
    w.shift();
    const denial = readWrapperOptions(wrapper, w);
    if (denial) return { denial };
  }
  if (!w.length && lastWrapper) return { prog: lastWrapper, args: [], assigns, external };
  if ((w[0] === 'for' || w[0] === 'select') && isSteering(w[1] ?? '')) return { denial: deny(`setting ${w[1]}`, WHY_ENV) };
  if (!w.length || NOOP.has(w[0])) return nothingToRun();
  return { prog: w[0], args: w.slice(1), assigns, external };
}

// ---------- paths ----------
const GLOB = /[*?[]/;
const TMPDIR_VAR = /\$\{TMPDIR\}|\$TMPDIR/g;

// realpath of the longest existing prefix plus the not-yet-existing rest
function realish(p) {
  const rest = [];
  for (let cur = p; ;) {
    try { return join(realpathSync(cur), ...rest.reverse()); } catch {
      const up = dirname(cur);
      if (up === cur) return p;
      rest.push(basename(cur));
      cur = up;
    }
  }
}

// The kernel resolves a path one component at a time: `..` after a symlink climbs from the link's TARGET, so `tmp/link/../x` is NOT `tmp/x`. A component that
// does not exist yet ends the walk (the rest is joined lexically: nothing can be opened through it).
function physical(abs) {
  let cur = '/';
  const parts = abs.split('/').filter(x => x && x !== '.');
  for (let k = 0; k < parts.length; k++) {
    if (parts[k] === '..') { cur = dirname(cur); continue; }
    const next = join(cur, parts[k]);
    try { cur = realpathSync(next); } catch { return join(next, ...parts.slice(k + 1)); }
  }
  return cur;
}

// -> { path (real), leaf (real parent + leaf name, symlink leaf not followed), tail (glob part, if any) } or null when not knowable statically.
// `logical` is the `cd` view (bash/zsh drop `name/..` textually before resolving links); every file operand uses the kernel's view.
function locate(p, ctx, logical = false) {
  const s = p.replace(TMPDIR_VAR, ctx.tmp).replace(/^~(?=\/|$)/, ctx.home);
  if (/[$`]|^~/.test(s) || (!isAbsolute(s) && ctx.cwd === null)) return null;
  const parts = s.split('/');
  const g = parts.findIndex(x => GLOB.test(x));
  const head = g < 0 ? s : parts.slice(0, g).join('/') || (isAbsolute(s) ? '/' : '.');
  const tail = g < 0 ? [] : parts.slice(g);
  if (logical) {
    const abs = resolve(ctx.cwd ?? '/', head);
    return { path: realish(abs), leaf: join(realish(dirname(abs)), basename(abs)), tail };
  }
  const raw = isAbsolute(head) ? head : `${ctx.cwd ?? '/'}/${head}`;
  const slash = raw.lastIndexOf('/');
  const base = raw.slice(slash + 1);
  const path = physical(raw);
  return { path, leaf: base === '' || base === '.' || base === '..' ? path : join(physical(raw.slice(0, slash) || '/'), base), tail };
}

const strictlyInside = (p, root) => p.startsWith(root + sep);
function underTemp(p, ctx) {
  const loc = locate(p, ctx);
  return !!loc && !loc.tail.includes('..') && strictlyInside(loc.path, ctx.tmp);
}

// the run folder or the marker dir themselves or anything inside them, glob included: only note.mjs, sandbox-run.mjs and the hooks write there.
// `destructive` (rm, mv) also protects the parents of the run folder.
function isProtected(p, ctx, destructive = false) {
  const loc = locate(p, ctx);
  if (!loc) return RUN_FILES.includes(basename(p));
  const { path, leaf, tail } = loc;
  const inside = root => [path, leaf].some(x => x === root || strictlyInside(x, root));
  return inside(ctx.marker) || inside(ctx.run) || (destructive && !tail.length && strictlyInside(ctx.run, path));
}

// ---------- argument helpers ----------
const operands = args => {
  const i = args.indexOf('--');
  const before = (i < 0 ? args : args.slice(0, i)).filter(a => !a.startsWith('-'));
  return i < 0 ? before : [...before, ...args.slice(i + 1)];
};
const hasFlag = (args, re) => args.some(a => re.test(a));

// cp and mv take only the options listed here (no abbreviations, no --parents/--backup/-S/-Z ...: unknown = deny). -t/--target-directory names the
// destination in every spelling GNU getopt accepts (separate, attached, `=`, inside a bundle, repeated); each one must be checked like a last operand.
const TRANSFER = {
  cp: { flags: 'rRapfnvLPHiuT', long: ['recursive', 'archive', 'force', 'no-clobber', 'verbose', 'dereference', 'no-dereference', 'interactive', 'update', 'no-target-directory', 'preserve'] },
  mv: { flags: 'fnviuT', long: ['force', 'no-clobber', 'verbose', 'interactive', 'update', 'no-target-directory'] },
};
// -> { targets, rest } (rest = operands after the options), or null for an option that is not listed
function transferArgs(name, args) {
  const spec = TRANSFER[name];
  const targets = [];
  const rest = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--') { rest.push(...args.slice(i + 1)); break; }
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const opt = a.slice(2, eq < 0 ? undefined : eq);
      if (opt === 'target-directory') {
        const value = eq < 0 ? args[++i] : a.slice(eq + 1);
        if (value === undefined) return null;
        targets.push(value);
      } else if (!spec.long.includes(opt) || (eq >= 0 && opt !== 'preserve')) return null;
    } else if (a.length > 1 && a[0] === '-') {
      for (let j = 1; j < a.length; j++) {
        if (spec.flags.includes(a[j])) continue;
        if (a[j] !== 't') return null;
        const value = a.slice(j + 1) || args[++i];
        if (value === undefined) return null;
        targets.push(value);
        break;
      }
    } else rest.push(a);
  }
  return { targets, rest };
}
// the paths a cp or mv writes: every target; without one, cp writes its last operand (sources are only read) and mv touches every operand
const transferWrites = (name, { targets, rest }) => (name === 'mv' ? [...targets, ...rest] : targets.length ? targets : [rest.at(-1) ?? '']);
const transferRule = name => (args, ctx) => {
  const parsed = transferArgs(name, args);
  if (!parsed) return deny(name, 'uses an option the guard does not list (only -f -n -v -i -u -T -t DIR and, for cp, -r -R -a -p -L -P -H and --preserve)', FIX_STATE);
  const writes = transferWrites(name, parsed);
  if (writes.some(p => isProtected(p, ctx, name === 'mv'))) return deny(name, WHY_RUN_WRITE, FIX_STATE);
  return needTemp(name, writes, ctx);
};

// ---------- sed ----------
// sed can run commands (the e command, the e flag of s///) and write files (w, W, flag w, r, R). So only a tiny, fully parsed language is allowed:
// optional addresses plus p, d, q, s or y. Anything else (including -f, braces, a/i/c text, comments) is denied: when in doubt, deny.
const SED_DELIMS = '/|#,:@!%~_';
const SED_SHORT = 'nErszu';
const SED_LONG = new Set(['--quiet', '--silent', '--regexp-extended', '--separate', '--null-data', '--unbuffered', '--sandbox', '--posix']);
const sedInPlace = args => hasFlag(args, /^-[A-Za-z]*[iI]|^--in-place(=|$)/);

// index just past the [...] expression starting at s[i] ('[' ), or -1
function skipBracket(s, i) {
  let j = i + 1;
  if (s[j] === '^') j++;
  if (s[j] === ']') j++;
  while (j < s.length) {
    if (s[j] === '[' && ':.='.includes(s[j + 1] ?? '')) { const k = s.indexOf(s[j + 1] + ']', j + 2); if (k < 0) return -1; j = k + 2; }
    else if (s[j] === ']') return j + 1;
    else j++;
  }
  return -1;
}
// index just past the closing delim of a s///, y/// or address part starting at s[i]; \ escapes skip a char, regex parts skip [...]; -1 if unterminated
function scanDelimited(s, i, delim, isRegex) {
  while (i < s.length) {
    if (s[i] === '\\') i += 2;
    else if (s[i] === delim) return i + 1;
    else if (isRegex && s[i] === '[') { i = skipBracket(s, i); if (i < 0) return -1; }
    else i++;
  }
  return -1;
}

function sedScriptOk(s) {
  let i = 0;
  const blanks = () => { while (s[i] === ' ' || s[i] === '\t') i++; };
  const number = () => { const m = /^\d+/.exec(s.slice(i)); i += m ? m[0].length : 0; return !!m; };
  const regexAddress = () => {
    const delim = s[i] === '/' ? '/' : s[i] === '\\' && SED_DELIMS.includes(s[i + 1] ?? '\n') ? s[i + 1] : '';
    if (!delim) return false;
    i = scanDelimited(s, i + (delim === '/' && s[i] === '/' ? 1 : 2), delim, true);
    while (s[i] === 'I' || s[i] === 'M') i++;
    return i >= 0;
  };
  const address = () => {
    if (s[i] === '$') { i++; return true; }
    if (number()) return s[i] !== '~' || (i++, number());
    return regexAddress();
  };
  const delimited = parts => {
    const delim = s[i++];
    if (!SED_DELIMS.includes(delim ?? '\n')) return false;
    for (const isRegex of parts) { i = scanDelimited(s, i, delim, isRegex); if (i < 0) return false; }
    return true;
  };
  for (;;) {
    while (i < s.length && /[\s;]/.test(s[i])) i++;
    if (i >= s.length) return true;
    if (address()) {
      blanks();
      if (s[i] === ',') {
        i++;
        blanks();
        if (s[i] === '+' || s[i] === '~') { i++; if (!number()) return false; } else if (!address()) return false;
      }
    }
    if (i < 0) return false;
    blanks();
    if (s[i] === '!') { i++; blanks(); }
    const cmd = s[i++];
    if (cmd === 'q') number();
    else if (cmd === 's') { if (!delimited([true, false])) return false; while (/[gpiImM\d]/.test(s[i] ?? '')) i++; } // no e, no w flag
    else if (cmd === 'y') { if (!delimited([false, false])) return false; }
    else if (cmd !== 'p' && cmd !== 'd') return false;
    blanks();
    if (i < s.length && s[i] !== ';' && s[i] !== '\n') return false;
  }
}

function sedRule(args, ctx) {
  const scripts = [];
  let operands = [];
  let inPlace = false;
  const bad = why => deny('sed', why, FIX_STATE);
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--') { operands.push(...args.slice(i + 1)); break; }
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const name = eq < 0 ? a : a.slice(0, eq);
      if (name === '--expression') scripts.push(eq < 0 ? args[++i] ?? '' : a.slice(eq + 1));
      else if (name === '--in-place') inPlace = true;
      else if (!SED_LONG.has(name)) return bad('uses an option that can run commands or write files (-f, ...)');
    } else if (a.length > 1 && a[0] === '-') {
      for (let j = 1; j < a.length; j++) {
        if (SED_SHORT.includes(a[j])) continue;
        if (a[j] === 'i' || a[j] === 'I') inPlace = true;
        else if (a[j] === 'e') scripts.push(a.slice(j + 1) || (args[++i] ?? ''));
        else return bad('uses an option that can run commands or write files (-f, ...)');
        break;
      }
    } else operands.push(a);
  }
  if (inPlace) operands = operands.filter(o => o !== ''); // macOS: -i ''
  if (!scripts.length) {
    const script = operands.shift();
    if (script === undefined) return bad('has no script');
    scripts.push(script);
  }
  if (!scripts.every(sedScriptOk)) return bad('script is outside the allowed subset (addresses + p, d, q, s, y; no e, w, r, -f)');
  return inPlace ? needTemp('sed -i', operands, ctx) : null;
}

// ---------- per-program rules: (args, ctx) => denial string | null ----------
const needTemp = (what, paths, ctx) => {
  return paths.every(p => underTemp(p, ctx)) ? null : deny(what, WHY_FILES, FIX_STATE);
};

// read subcommands only (an unknown one may be a user alias that runs a program, so it is denied too); fetch is kept for change-request refs
const GIT_READ = new Set(['log', 'show', 'diff', 'diff-tree', 'diff-index', 'diff-files', 'blame', 'annotate', 'ls-files', 'ls-tree', 'rev-parse', 'rev-list', 'merge-base',
  'cat-file', 'status', 'grep', 'shortlog', 'describe', 'name-rev', 'for-each-ref', 'show-ref', 'ls-remote', 'archive', 'fetch', 'remote', 'branch', 'tag', 'reflog',
  'whatchanged', 'cherry', 'range-diff', 'version', 'count-objects', 'check-ignore', 'show-branch', 'symbolic-ref']);
const GIT_REMOTE_WRITERS = new Set(['add', 'set-url', 'remove', 'rm', 'rename', 'set-head', 'set-branches', 'prune', 'update']);
const GIT_BRANCH_CONFIG_WRITERS = /^(-u|--set-upstream(-to)?|--unset-upstream|--edit-description)(=|$)/;
// `git -c KEY=VALUE` / `--config-env` is an ALLOW-LIST of display-only keys. A deny-list of "risky" keys cannot be complete: remote.<name>.uploadpack, url.*.insteadOf,
// http.proxy, trace2.eventTarget, log.showSignature, ... all name a program, a host or a file. The guard does not inject config itself; a ~/.gitconfig or
// .git/config changed through some other channel is out of its reach once written, which is why every write there (redirect, tee, cp, mv, sed -i,
// git config, git remote set-url, ...) is denied up front, and why git is refused outright on a repo that lives in the temp dir (gitRepoDenial).
const GIT_DISPLAY_CONFIG = /^(color\.[a-z0-9.]+|diff\.(renames|algorithm|context|noprefix|mnemonicprefix|indentheuristic|interhunkcontext|colormoved)|log\.(date|abbrevcommit|decorate|follow))$/i;
// global options git accepts before the subcommand, and nothing else: -p/--paginate (pager), --exec-path, --super-prefix, --attr-source ... are denied
const GIT_GLOBAL_FLAGS = new Set(['--no-pager', '--no-optional-locks', '--no-replace-objects', '--literal-pathspecs', '--glob-pathspecs', '--noglob-pathspecs',
  '--icase-pathspecs', '--bare', '--no-lazy-fetch', '--version']);
const GIT_GLOBAL_VALUE = new Set(['--git-dir', '--work-tree', '--namespace']); // value after a space or `=`
// options that run a program, open a pager or write an arbitrary file; git also accepts unique abbreviations, so any prefix of these is denied too
const GIT_DENIED_LONG = ['--open-files-in-pager', '--output', '--ext-diff', '--textconv', '--exec-path', '--upload-pack', '--receive-pack', '--exec', '--no-index', '--help'];

function gitConfigDenial(kv) {
  const key = kv.split('=')[0];
  return GIT_DISPLAY_CONFIG.test(key) ? null : deny(`git config ${key}`, 'is not a display-only setting: a config key can run a program, name a host or write a file', FIX_STATE);
}
// a repo in the temp dir may hold a .git/config the agent wrote (cp the repo there, sed -i its config): it is never judged safe. The same goes for a start
// directory that cannot be known statically.
const GIT_TEMP_REPO = 'git in a repo under the temp dir';
function gitWhereDenial(dir, ctx) {
  const loc = dir === null ? null : locate(dir, ctx);
  if (!loc || loc.tail.length) return deny('git', 'cannot be located statically, so its .git/config cannot be trusted', FIX_STATE);
  return loc.path === ctx.tmp || strictlyInside(loc.path, ctx.tmp)
    ? deny(GIT_TEMP_REPO, 'could read a .git/config written there, which can name a program', 'Run git only in the repo under review, outside the temp dir.') : null;
}
// fetch and ls-remote talk to a remote: only a configured one, named by a bare word (no URL, scp-like address, ext:: transport or path, which can name any host
// or run a program). Options that take a separate value are skipped so their value is not mistaken for the remote.
const GIT_REMOTE_NAME = /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/;
const GIT_REMOTE_VALUE_OPTS = new Set(['--depth', '--deepen', '--shallow-since', '--shallow-exclude', '-j', '--jobs', '--filter', '--negotiation-tip', '-o', '--server-option', '--refmap', '--sort']);
const GIT_ADDRESS = /:\/\/|::|^[^\s/:@]+@[^\s/:]+:/;
// branch and tag may only LIST (creating, deleting, moving, forcing, signing or verifying writes refs of the repo under review); reflog may only show
const GIT_LISTING = {
  branch: { letters: 'arvliq', longs: ['--all', '--remotes', '--verbose', '--list', '--show-current', '--color', '--no-color', '--column', '--no-column', '--abbrev', '--no-abbrev', '--ignore-case', '--quiet', '--omit-empty'],
    values: ['--contains', '--no-contains', '--merged', '--no-merged', '--points-at', '--sort', '--format'] },
  tag: { letters: 'lni', longs: ['--list', '--color', '--no-color', '--column', '--no-column', '--ignore-case', '--omit-empty'],
    values: ['--contains', '--no-contains', '--merged', '--no-merged', '--points-at', '--sort', '--format'] },
};
function gitListingDenial(sub, rest) {
  if (sub === 'reflog') {
    return rest.some(a => a === 'expire' || a === 'delete' || /^--(expire|expire-unreachable|stale-fix|rewrite|updateref)(=|$)/.test(a))
      ? deny('git reflog', 'may only show: expire and delete rewrite the reflog of the repo under review', FIX_STATE) : null;
  }
  const spec = GIT_LISTING[sub];
  if (!spec) return null;
  const bad = a => deny(`git ${sub} ${a}`.trim(), 'may only list: other forms create, move, delete, force, sign or verify refs of the repo under review', FIX_STATE);
  let listing = false;
  const names = [];
  for (let k = 0; k < rest.length; k++) {
    const a = rest[k];
    if (a === '--') { names.push(...rest.slice(k + 1)); break; }
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const name = eq < 0 ? a : a.slice(0, eq);
      if (name === '--list') listing = true;
      if (spec.values.includes(name)) { if (eq < 0) k++; } else if (!spec.longs.includes(name)) return bad(a);
    } else if (a.length > 1 && a[0] === '-') {
      for (const ch of a.slice(1)) {
        if (ch === 'l') listing = true;
        if (!spec.letters.includes(ch) && !(sub === 'tag' && /\d/.test(ch))) return bad(a);
      }
    } else names.push(a);
  }
  return names.length && !listing ? bad(names[0]) : null;
}
function gitRemoteDenial(sub, rest) {
  if (sub !== 'fetch' && sub !== 'ls-remote') return null;
  const positional = [];
  for (let k = 0; k < rest.length; k++) {
    const a = rest[k];
    if (a === '--') { positional.push(...rest.slice(k + 1)); break; }
    if (a.startsWith('-') && a.length > 1) { if (GIT_REMOTE_VALUE_OPTS.has(a)) k++; } else positional.push(a);
  }
  const bad = positional.some((p, idx) => (idx === 0 ? !GIT_REMOTE_NAME.test(p) : GIT_ADDRESS.test(p)));
  if (bad) return deny(`git ${sub}`, 'may only name a configured remote (a bare word such as origin), never a URL, address or path', FIX_STATE);
  // `src:dst` writes (or overwrites) a local ref; a bare refspec only fills FETCH_HEAD
  return sub === 'fetch' && positional.slice(1).some(p => p.includes(':')) ? deny('git fetch src:dst', 'would write a local branch or tag of the repo under review', FIX_STATE) : null;
}
function gitRule(args, ctx) {
  let cwd = ctx.cwd;
  let i = 0;
  const bad = a => deny(`git ${a}`, 'is a git option the guard does not allow before the subcommand', FIX_STATE);
  for (; i < args.length; i++) { // global options up to the subcommand
    const a = args[i];
    if (!a.startsWith('-')) break;
    const eq = a.indexOf('=');
    const name = eq < 0 ? a : a.slice(0, eq);
    if (a === '-C') {
      const dir = args[++i];
      const loc = dir === undefined ? null : locate(dir, { ...ctx, cwd });
      if (!loc || loc.tail.length) return gitWhereDenial(null, ctx);
      cwd = loc.path;
    } else if (a === '-c' || name === '--config-env') {
      const kv = a === '-c' || (a === '--config-env' && eq < 0) ? args[++i] : a.slice(eq + 1);
      const denied = gitConfigDenial(kv ?? '');
      if (denied) return denied;
    } else if (GIT_GLOBAL_VALUE.has(name)) {
      const value = eq < 0 ? args[++i] : a.slice(eq + 1);
      if (value === undefined) return bad(a);
      if (name !== '--namespace') { const denied = gitWhereDenial(value, { ...ctx, cwd }); if (denied) return denied; }
    } else if (!GIT_GLOBAL_FLAGS.has(a)) return bad(a);
  }
  const whereDenied = gitWhereDenial(cwd, ctx);
  if (whereDenied) return whereDenied;
  const sub = args[i];
  if (sub === undefined ? args.some(a => a !== '--version') : !GIT_READ.has(sub)) {
    return deny(`git ${sub ?? args[0] ?? ''}`.trim(), 'is not a read-only git subcommand (it could change the repo under review, its config or hooks, or launch another program)', FIX_STATE);
  }
  if (sub === 'symbolic-ref' && (operands(args.slice(i + 1)).length > 1 || hasFlag(args.slice(i + 1), /^(-d|--delete|-m)$/))) {
    return deny('git symbolic-ref (write)', 'would change a ref', FIX_STATE);
  }
  if (sub === 'remote' && GIT_REMOTE_WRITERS.has(args[i + 1])) return deny(`git remote ${args[i + 1]}`, 'would write the repo config (remote URLs, hooks)', FIX_STATE);
  if (sub === 'branch' && hasFlag(args.slice(i + 1), GIT_BRANCH_CONFIG_WRITERS)) return deny('git branch (upstream/description)', 'would write the repo config', FIX_STATE);
  const remoteDenied = gitRemoteDenial(sub, args.slice(i + 1)) ?? gitListingDenial(sub, args.slice(i + 1));
  if (remoteDenied) return remoteDenied;
  const denied = [...GIT_DENIED_LONG, ...(sub === 'archive' ? ['--remote'] : [])];
  const end = args.indexOf('--');
  // `git archive -o FILE` (the short form of --output) writes a file anywhere
  if (sub === 'archive' && hasFlag(end < 0 ? args.slice(i + 1) : args.slice(i + 1, end), /^-[A-Za-z0-9]*o/)) return deny('git archive -o', 'would write a file outside the temp dir', FIX_STATE);
  for (const a of end < 0 ? args : args.slice(0, end)) {
    const name = a.split('=')[0];
    if (/^-O/.test(a) || (name.startsWith('--') && name.length > 2 && denied.some(d => d.startsWith(name)))) {
      return deny(`git ${name}`, 'would run a program, open a pager, write a file or read outside the repo', FIX_STATE);
    }
  }
  return null;
}

// docker run: ONLY a container with no network (`--network none`), no host files, no ports and no extra privileges, named zt-*. Options are an allow-list
// (no --env-file, --entrypoint, -p/--publish, -v/--mount, --user, --add-host, --dns, --cap-add, --privileged, host namespaces ...); the image comes next and
// whatever follows it is the container's own command. Databases for the integration probe are started by the lead, outside this guard.
const DOCKER_RUN_FLAGS = new Set(['d', 'i', 't']); // -d -i -t, bundled or not
const DOCKER_RUN_LONG_FLAGS = new Set(['detach', 'rm', 'interactive', 'tty', 'read-only']);
const DOCKER_RUN_VALUE = { name: v => /^zt-[\w.-]+$/.test(v), network: v => v === 'none', net: v => v === 'none', env: v => /^[A-Za-z_]\w*=/.test(v), e: v => /^[A-Za-z_]\w*=/.test(v),
  memory: v => /^\d+[bkmg]?$/i.test(v), m: v => /^\d+[bkmg]?$/i.test(v), cpus: v => /^\d+(\.\d+)?$/.test(v), 'pids-limit': v => /^\d+$/.test(v) };
function dockerRun(rest) {
  const bad = why => deny('docker run', why, 'Use: docker run [-d] [--rm] --name zt-NAME --network none [-e K=V] [--memory N] [--cpus N] [--pids-limit N] IMAGE [COMMAND...]');
  let name = 0, none = false, i = 0;
  for (; i < rest.length; i++) {
    const a = rest[i];
    if (!a.startsWith('-') || a === '-') break;
    if (a === '--') { i++; break; }
    const long = a.startsWith('--');
    const eq = a.indexOf('=');
    const opt = long ? a.slice(2, eq < 0 ? undefined : eq) : a[1];
    if (long ? DOCKER_RUN_LONG_FLAGS.has(opt) && eq < 0 : [...a.slice(1)].every(ch => DOCKER_RUN_FLAGS.has(ch))) continue;
    if (!Object.hasOwn(DOCKER_RUN_VALUE, opt)) return bad(`has the option ${a.split('=')[0]}, which is not on the list`);
    const value = long ? (eq < 0 ? rest[++i] : a.slice(eq + 1)) : (a.length > 2 ? a.slice(2).replace(/^=/, '') : rest[++i]);
    if (value === undefined || !DOCKER_RUN_VALUE[opt](value)) return bad(`has a value for ${a.split('=')[0]} that is not allowed`);
    if (opt === 'name') name++;
    if (opt === 'network' || opt === 'net') none = true;
  }
  if (name !== 1) return bad('needs exactly one --name zt-*');
  if (!none) return bad('needs --network none');
  return rest[i] === undefined ? bad('needs an image') : null;
}
// pull: one image on the default registry (an explicit registry host such as evil.example/x or localhost:5000/x is a network destination), and no option but -q
const REGISTRY_HOST = /^(localhost|[^/]*[.:][^/]*)\//;
function dockerPull(rest) {
  const images = rest.filter(a => a !== '-q' && a !== '--quiet');
  return images.length !== 1 || images[0].startsWith('-') || REGISTRY_HOST.test(images[0])
    ? deny('docker pull', 'is only allowed for one image on the default registry (no registry host, no option but -q)', FIX_STATE) : null;
}
function dockerRule(args) {
  const [sub, ...rest] = args;
  if (!sub || sub.startsWith('-')) return deny('docker with global options', 'is not allowed', FIX_STATE);
  if (['ps', 'port', 'logs', 'inspect'].includes(sub)) return null;
  if (sub === 'pull') return dockerPull(rest);
  if (sub === 'image') return ['ls', 'inspect'].includes(rest[0]) ? null : deny(`docker image ${rest[0] ?? ''}`.trim(), 'is not allowed', FIX_STATE);
  if (sub === 'rm') {
    const names = rest.filter(a => !a.startsWith('-'));
    return names.length && names.every(n => n.startsWith('zt-')) && rest.filter(a => a.startsWith('-')).every(a => a === '-f' || a === '--force')
      ? null : deny('docker rm', 'is only allowed for zt-* containers', FIX_STATE);
  }
  if (sub === 'run') return dockerRun(rest);
  return deny(`docker ${sub}`);
}

// tar: list or extract only, from a small set of known options (unknown = deny, so no --to-command, --checkpoint-action, -I/--use-compress-program,
// --rsh-command, -F/--info-script/--new-volume-script, --remove-files, create/append/update/delete forms). Extraction must land in the temp dir.
// not -P/--absolute-names (members written to absolute paths), not -h/--dereference, not -T/-X (list files: a `-C DIR` line inside one redirects extraction)
const TAR_SHORT = 'xtvzjJafCpkmO';
const TAR_SHORT_VALUE = 'fC';
const TAR_LONG = new Set(['extract', 'get', 'list', 'file', 'directory', 'verbose', 'gzip', 'gunzip', 'bzip2', 'xz', 'zstd', 'lzma', 'auto-compress', 'strip-components',
  'wildcards', 'no-wildcards', 'exclude', 'no-same-owner', 'no-same-permissions', 'touch', 'ignore-zeros', 'keep-old-files', 'skip-old-files',
  'keep-newer-files', 'overwrite', 'no-overwrite-dir', 'to-stdout', 'preserve-permissions']);
const TAR_LONG_VALUE = new Set(['file', 'directory', 'strip-components', 'exclude']);

function tarRule(args, ctx) {
  const bad = why => deny('tar', why, FIX_STATE);
  const modes = new Set();
  const dirs = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--') break;
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const name = a.slice(2, eq < 0 ? undefined : eq);
      if (!TAR_LONG.has(name)) return bad('uses an option that can run programs or write archives (--to-command, -I, --remove-files, create, ...)');
      if (name === 'extract' || name === 'get') modes.add('x');
      if (name === 'list') modes.add('t');
      if (TAR_LONG_VALUE.has(name)) { const v = eq < 0 ? args[++i] ?? '' : a.slice(eq + 1); if (name === 'directory') dirs.push(v); }
      continue;
    }
    const oldStyle = i === 0 && !a.startsWith('-');
    if (!oldStyle && !(a.startsWith('-') && a.length > 1)) continue;
    const letters = oldStyle ? a : a.slice(1);
    for (let j = 0; j < letters.length; j++) {
      const ch = letters[j];
      if (!TAR_SHORT.includes(ch)) return bad('uses an option that can run programs or write archives (-c, -I, -F, ...)');
      if (ch === 'x' || ch === 't') modes.add(ch);
      if (!TAR_SHORT_VALUE.includes(ch)) continue;
      const attached = oldStyle ? '' : letters.slice(j + 1); // GNU getopt: the rest of a bundle is the argument; old style takes the following args in order
      const value = attached || (args[++i] ?? '');
      if (ch === 'C') dirs.push(value);
      if (!oldStyle) break;
    }
  }
  if (modes.size !== 1) return bad('is only allowed to list (t) or extract (x)');
  if (modes.has('x') && !(dirs.length ? dirs.every(d => underTemp(d, ctx)) : underTemp('.', ctx))) return bad('may only extract into the temp dir (use -C DIR)');
  return null;
}

// A subagent may only use note.mjs to write its own notes, never to start or stop the run (the lead does that, in the main session where this guard
// does not act). The subcommand must be the very first argument, so no flag can change what runs.
const NOTE_SUBCOMMANDS = new Set(['begin', 'ck', 'env', 'notes', 'done', 'dying']);
const noteRule = rest => (NOTE_SUBCOMMANDS.has(rest[0] ?? '') ? null
  : deny(`note.mjs ${rest[0] ?? '(no subcommand)'}`, 'is not allowed: run lifecycle belongs to the lead', `Allowed subcommands, first on the line: ${[...NOTE_SUBCOMMANDS].join(', ')}.`));

// sandbox-run.mjs: `--check`, or `[--cwd|--rw|--ro|--timeout|--env|--run|--allow-port VALUE]... -- CMD ARG...`; nothing else before the `--`
const SANDBOX_VALUE_FLAGS = new Set(['--cwd', '--rw', '--ro', '--timeout', '--env', '--run', '--allow-port']);
function sandboxRule(rest) {
  const bad = what => deny(`sandbox-run.mjs ${what}`, 'is not the runner form the guard allows', 'Use: node <skillDir>/sandbox-run.mjs [--cwd DIR] [--rw DIR] [--ro DIR] [--timeout SEC] [--env K=V] [--allow-port N] -- CMD, or --check.');
  let sawCheck = false;
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === '--') return null;
    if (a === '--check') sawCheck = true;
    else if (SANDBOX_VALUE_FLAGS.has(a)) { if (rest[++i] === undefined || rest[i] === '--') return bad(a); }
    else if (!SANDBOX_VALUE_FLAGS.has(a.split('=')[0]) || !a.includes('=')) return bad(a);
  }
  return sawCheck ? null : bad('without -- CMD');
}

// node may run only the skill's own sandbox-run.mjs / note.mjs, named by an absolute (or ~/) path whose realpath is one of ctx.trusted
function nodeRule(args, ctx) {
  const script = args[0];
  if (script === undefined || script.startsWith('-')) return deny('node');
  const abs = script.replace(/^~(?=\/)/, ctx.home);
  let real = null;
  if (isAbsolute(abs)) { try { real = realpathSync(abs); } catch { /* unresolvable */ } }
  if (real && ctx.trusted.has(real)) return basename(real) === 'note.mjs' ? noteRule(args.slice(1)) : sandboxRule(args.slice(1));
  return NODE_SCRIPTS.includes(basename(script)) ? deny(`node ${script}`, WHY_NOT_SKILL_SCRIPT) : deny('node');
}

// sort: ordering options only (unknown = deny, so no --compress-program, -T/--temporary-directory, --files0-from, --random-source, and no unique
// abbreviation such as --out= or --com= of those). An output file (-o, --output) is a write and must be under the temp dir.
const SORT_FLAGS = 'bdfghiMnRrsuVzcC';
const SORT_VALUE = 'kto';
const SORT_LONG = new Set(['unique', 'reverse', 'numeric-sort', 'human-numeric-sort', 'general-numeric-sort', 'version-sort', 'month-sort', 'ignore-case',
  'ignore-leading-blanks', 'ignore-nonprinting', 'dictionary-order', 'stable', 'check', 'zero-terminated']);
const SORT_LONG_VALUE = new Set(['key', 'field-separator', 'output']);
function sortRule(args, ctx) {
  const bad = what => deny(`sort ${what}`, 'is an option the guard does not list (it can run a program or write outside the temp dir)', 'Allowed: -b -d -f -g -h -i -M -n -R -r -s -u -V -z -c -C, -k KEY, -t SEP, -o FILE (temp dir only).');
  const outputs = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--') break;
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const name = a.slice(2, eq < 0 ? undefined : eq);
      if (SORT_LONG.has(name) && eq < 0) continue;
      if (!SORT_LONG_VALUE.has(name)) return bad(a);
      const value = eq < 0 ? args[++i] : a.slice(eq + 1);
      if (value === undefined) return bad(a);
      if (name === 'output') outputs.push(value);
    } else if (a.length > 1 && a[0] === '-') {
      for (let j = 1; j < a.length; j++) {
        if (SORT_FLAGS.includes(a[j])) continue;
        if (!SORT_VALUE.includes(a[j])) return bad(a);
        const value = a.slice(j + 1) || args[++i];
        if (value === undefined) return bad(a);
        if (a[j] === 'o') outputs.push(value);
        break;
      }
    }
  }
  return outputs.length ? needTemp('sort -o', outputs, ctx) : null;
}

const RULES = {
  node: nodeRule,
  git: gitRule,
  docker: dockerRule,
  tar: tarRule,
  rm: (args, ctx) => needTemp('rm', operands(args), ctx),
  mv: transferRule('mv'),
  mkdir: (args, ctx) => needTemp('mkdir', operands(args), ctx),
  touch: (args, ctx) => needTemp('touch', operands(args), ctx),
  tee: (args, ctx) => needTemp('tee', operands(args), ctx),
  cp: transferRule('cp'), // sources are only read
  sed: sedRule,
  find: args => (hasFlag(args, /^-(exec|execdir|ok|okdir|delete|fprint|fprint0|fprintf|fls)$/) ? deny('find -exec/-delete', 'would run commands or modify files') : null),
  rg: args => (hasFlag(args, /^--(pre|hostname-bin)(=|$)/) ? deny('rg --pre', 'would run a program') : null),
  // jq `env` and `$ENV` hold the whole environment; a field named .env, or a path such as ./env.json, is fine
  jq: args => (args.some(a => /\$ENV\b|(^|[^\w.$@"'/])env($|[^\w])/.test(a)) ? deny('jq env', 'would print the whole environment, which can hold secrets', FIX_STATE) : null),
  sort: sortRule,
};
// awk programs are inspected as text. Denied: system(), any `|` outside strings and /regex/ literals (print | cmd, cmd | getline, |&), a `>` or `>>`
// redirect after print/printf (a comparison in a pattern or inside parentheses is fine), -f/-i/-l/-E/@include (program files and extensions we cannot see).
function awkScan(src) {
  let prev = ''; // last significant char: tells a /regex/ literal from a division
  let inPrint = false;
  let depth = 0;
  const found = { pipe: false, redirect: false };
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '"') { for (i++; i < src.length && src[i] !== '"'; i += src[i] === '\\' ? 2 : 1); prev = '"'; }
    else if (c === '/' && (prev === '' || '(,~!{};&|=<>'.includes(prev))) {
      for (i++; i < src.length && src[i] !== '/'; i += src[i] === '\\' ? 2 : 1) if (src[i] === '[') { const k = src.indexOf(']', i + 2); if (k > 0) i = k; }
      prev = '/';
    } else if (c === '|') found.pipe = true;
    else if (/[A-Za-z_]/.test(c)) {
      const word = /^\w+/.exec(src.slice(i))[0];
      if (word === 'print' || word === 'printf') { inPrint = true; depth = 0; }
      i += word.length - 1;
      prev = 'a';
    } else {
      if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (c === ';' || c === '\n' || c === '{' || c === '}') inPrint = false;
      else if (c === '>' && inPrint && depth <= 0) found.redirect = true;
      if (!/\s/.test(c)) prev = c;
    }
  }
  return found;
}
// awk takes exactly `[-F FS | -FFS | -v VAR=VAL | -vVAR=VAL]... [--] 'program' [files]`: the first operand is THE program. Every other option is denied,
// including -e/--source (more program text that would go unscanned), -f, -i, -l, -E, --version and any abbreviation of a long option.
// -> the program text, or null when an option is not listed or there is no program
function awkProgram(args) {
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--') return args[i + 1] ?? null;
    if (a === '-F' || a === '-v') { if (args[++i] === undefined) return null; } else if (/^-[Fv]./.test(a)) continue;
    else if (a.startsWith('-') && a.length > 1) return null;
    else return a;
  }
  return null;
}
const awkRule = args => {
  const program = awkProgram(args);
  const { pipe, redirect } = awkScan(program ?? '');
  const bad = program === null || /\bsystem\s*\(|@(load|include)|\bENVIRON\b/.test(program) || pipe || redirect;
  return bad ? deny('awk', 'would run commands or write files, or uses an option other than -F, -v and one program', FIX_STATE) : null;
};
for (const name of ['awk', 'gawk', 'mawk', 'nawk']) RULES[name] = awkRule;

// The read-only allow-list is deliberately small: what review agents really use. Everything else is denied (unknown program), with the hint below.
// READERS may name files in the run folder as operands (to read them); their write forms are excluded in readsOnly.
const READERS = new Set(['cat', 'head', 'tail', 'wc', 'grep', 'rg', 'ls', 'stat', 'sed', 'awk', 'gawk', 'mawk', 'nawk', 'sort', 'cut', 'tr', 'diff', 'jq',
  'basename', 'dirname', 'realpath', 'readlink', 'pwd', 'echo', 'printf', 'test', '[', '[[', 'date', 'find', 'cd', 'pushd', 'popd']);
// shell builtins and no-ops the same commands need around them
const SIMPLE = new Set([...READERS, 'true', 'false', ':', 'sleep', 'export', 'unset', 'set', 'exit', 'declare', 'typeset', 'readonly', 'local', 'read', 'mapfile',
  'readarray', 'getopts']);
// programs that used to be allowed or are tempting: denied with a pointer to the allowed ones (`sort a | uniq` is denied: use `sort -u`)
const NOT_ALLOWED_HINT = new Set(['uniq', 'xxd', 'tree', 'od', 'strings', 'column', 'file', 'cmp', 'nl', 'tac', 'rev', 'fold', 'paste', 'comm', 'du', 'df', 'md5sum',
  'md5', 'shasum', 'sha256sum', 'which', 'type', 'uname', 'whoami', 'id', 'hostname', 'less', 'more']);
// programs that run other programs with arguments we cannot see (stdin, a schedule, another session): no argument-sensitive rule can judge them
const STDIN_ARGS = new Set(['xargs', 'parallel', 'watch', 'entr', 'script', 'at', 'batch', 'crontab', 'launchctl', 'systemd-run', 'xdg-open', 'open']);
const WHY_NOT_ALLOWED = 'is not on the review allow-list';
const FIX_NOT_ALLOWED = 'Use grep/sort/awk (sort -u instead of uniq) or the Read tool.';

const readsOnly = (name, args) => READERS.has(name)
  && !(name === 'sort' && hasFlag(args, /^(-[A-Za-z]*o|--output)/))
  && !(name === 'sed' && sedInPlace(args))
  && !(name === 'find' && hasFlag(args, /^-f(print|printf|ls)/));

function touchesRunFiles(name, args, ctx) {
  if (name === 'cp') return false; // sources are only read; transferRule judges the destinations in every -t spelling
  if (readsOnly(name, args)) return false;
  const destructive = name === 'rm' || name === 'mv';
  return args.map(a => a.replace(/^(--?[\w-]+|[a-z]+)=/, '')).filter(a => a && !a.startsWith('-')).some(a => isProtected(a, ctx, destructive));
}

// bare name, or null for a path we must not run (./x, /repo/bin/x, ~/x); /usr/bin/git and friends count as `git`
const programName = prog => (!prog.includes('/') ? prog : SYSTEM_BIN.has(dirname(prog)) ? basename(prog) : null);

// shell builtins that assign variables: a steering variable must not be set through any of them, with or without `=`
const NAME_BUILTINS = new Set(['export', 'declare', 'typeset', 'readonly', 'local', 'unset']);
const READ_BUILTINS = new Set(['read', 'mapfile', 'readarray', 'getopts']);
const LISTING_BUILTINS = new Set(['export', 'declare', 'typeset', 'readonly', 'local']); // with no operand they print every variable, secrets included
const operandNames = args => args.filter(a => !/^[-+]/.test(a)).map(a => a.replace(/\+?=[\s\S]*$/, '').replace(/\[[\s\S]*$/, ''));
const WHY_ASSIGN = 'would assign a shell variable that can steer the sandbox, the run folder or the loaders';

function builtinDenial(name, args) {
  const hit = NAME_BUILTINS.has(name) ? operandNames(args).find(isSteering) : READ_BUILTINS.has(name) ? args.find(isSteering) : undefined;
  if (hit) return deny(`setting ${hit}`, WHY_ENV);
  if (name === 'printf' && hasFlag(args, /^-v/)) return deny('printf -v', WHY_ASSIGN);
  if (NAME_BUILTINS.has(name) && args.some(a => !/^[-+]/.test(a) && a.includes('['))) return deny(`${name} with a subscript`, 'would evaluate the subscript as arithmetic, which runs command substitutions');
  if (['declare', 'typeset', 'local', 'readonly', 'export'].includes(name) && hasFlag(args, /^-[A-Za-z]*i/)) return deny(`${name} -i`, 'evaluates its value as arithmetic, which runs command substitutions');
  if (['[[', '[', 'test'].includes(name) && args.some(a => a === '-v' || a === '-R' || (name === '[[' && ARITH_TEST_OPS.has(a)))) {
    return deny(`${name} ${args.find(a => a === '-v' || a === '-R' || ARITH_TEST_OPS.has(a))}`, 'evaluates a variable name or number as arithmetic, which runs command substitutions');
  }
  if (name === 'set' && hasFlag(args, /^-[A-Za-z]*[ao]|^\+[A-Za-z]*o/)) return deny('set -a/-o', WHY_ASSIGN);
  if (['declare', 'typeset', 'local'].includes(name) && hasFlag(args, /^-[A-Za-z]*n/)) return deny(`${name} -n`, 'creates a name reference that can assign any variable');
  if ((name === 'mapfile' || name === 'readarray') && hasFlag(args, /^-[A-Za-z]*C/)) return deny(`${name} -C`, 'would run a callback command');
  return null;
}
const listsEnvironment = (name, args) => (name === 'set' && !args.length) || (LISTING_BUILTINS.has(name) && !operandNames(args).length);

// Redirects follow the same write policy as cp/mv/tee: /dev/null, /dev/stdout, /dev/stderr, /dev/tty and paths under the temp dir only. That keeps
// an agent from writing ~/.gitconfig, ~/.config/git/*, .git/config, .git/hooks/*, shell rc files, ~/.ssh, ~/.claude and the marker dir: once such a file
// is changed, a later git/shell/ssh run executes what it names and this guard cannot see it any more, so the write itself is what is denied.
const DEV_TARGETS = new Set(['/dev/null', '/dev/stdout', '/dev/stderr', '/dev/tty']);

// expansions that evaluate a string: indirection, prompt expansion, a non-numeric ${x:offset} or ${a[subscript]}, the legacy $[ ]
const EVAL_FORMS = [/\$\{!/, /\$\{[^}]*@P\}/, /\$\{[^}]*:(?![-=+?])[^}]*[A-Za-z_$]/, /\$\{[^}]*\[[^\]@*]*[A-Za-z_$][^\]]*\]/, /\$\[(?![\d\s+\-*/%()<>&|^!~=,?:]*\])/, /\$\{[^}]*$/];
const ARITH_TEST_OPS = new Set(['-eq', '-ne', '-lt', '-le', '-gt', '-ge']);
// reading from /dev/tcp or /dev/udp opens a socket (bash); /proc/*/environ is the whole environment
const NET_DEVICE = /^\/dev\/(tcp|udp)\//;
const PROC_ENVIRON = /\/proc\/.*\benviron\b/;

function judge(seg, unwrapped, ctx) {
  if (seg.words.some(w => EVAL_FORMS.some(re => re.test(w)))) return deny('a shell expansion that evaluates its value', 'can run a command (array subscripts and prompts are evaluated)', FIX_STATE);
  for (const target of seg.reads ?? []) {
    if (NET_DEVICE.test(target)) return deny(`reading ${target}`, 'would open a network connection', FIX_STATE);
    if (PROC_ENVIRON.test(target)) return deny(`reading ${target}`, 'would print the whole environment, which can hold secrets', FIX_STATE);
  }
  for (const target of seg.redirs) {
    if (isProtected(target, ctx)) return deny(`redirecting into ${basename(target)}`, WHY_RUN_WRITE, FIX_STATE);
    if (!DEV_TARGETS.has(target) && !underTemp(target, ctx)) return deny(`redirecting into ${target}`, 'writes outside the temp dir', FIX_STATE);
  }
  if (!unwrapped) return null;
  if (unwrapped.denial) return unwrapped.denial;
  const { prog, args, assigns } = unwrapped;
  const name = prog === undefined ? undefined : programName(prog);
  const steering = assigns.find(isSteering);
  if (steering) return deny(`setting ${steering}`, WHY_ENV);
  if (prog === undefined) return null;
  const builtin = builtinDenial(name, args);
  if (builtin) return builtin;
  if (listsEnvironment(name, args)) return deny(name, 'would print the whole environment, which can hold secrets', FIX_STATE);
  if (args.some(a => PROC_ENVIRON.test(a))) return deny(name ?? prog, 'would print the whole environment, which can hold secrets', FIX_STATE);
  if (name === null) return deny(prog, 'is a local executable and would run repo code');
  if (STDIN_ARGS.has(name)) return deny(prog, 'is not allowed', 'Reason: arguments supplied on stdin cannot be checked: pass the files explicitly.');
  if (name === 'node') return nodeRule(args, ctx);
  if (touchesRunFiles(name, args, ctx)) return deny(name, WHY_RUN_WRITE, FIX_STATE);
  if (Object.hasOwn(RULES, name)) return RULES[name](args, ctx);
  if (SIMPLE.has(name)) return null;
  return NOT_ALLOWED_HINT.has(name) ? deny(prog, WHY_NOT_ALLOWED, FIX_NOT_ALLOWED) : deny(prog);
}

// ---------- where the next command runs ----------
// ctx.cwd = the shell's directory (null = not known statically: relative paths then cannot be judged and are denied). The guard only believes a directory
// change it can prove, and forgets it otherwise (a deny-list of ways a cd can fail to happen can never be complete):
//  - the cd must be SURE TO RUN: first in its list (nothing before it in `a && cd`, `a || cd` can skip it), not behind a compound keyword anywhere earlier in
//    the command (if/while/until/for/select/case/`{`/`!`: the body may not run, or may run in a subshell on a pipe), and not on either side of a pipe or
//    before `&` (those are subshells);
//  - it must be the builtin (env/nice/timeout/nohup/... cd start a process and change nothing) with exactly ONE plain argument (no -P/-L/-e/--/-n, no extra
//    word: those can make it fail or do something else);
//  - a ( ) group, $( ), backtick or <( ) is a subshell: its cd/pushd/popd are undone when it ends; so is a whole `&&` list ended by `&`;
//  - a cd can still fail: the new directory is then certain only if it exists now (and nothing earlier in the command rm'd or mv'd it); otherwise it holds
//    only for the rest of its `&&` chain (a pipe stays in the chain) and is forgotten at the chain's end.
const DIR_BUILTINS = new Set(['cd', 'pushd', 'popd']);
const CHAIN_TERMS = new Set(['&&', '|', '|&']);
const COMPOUND_WORDS = new Set(['if', 'while', 'until', 'for', 'select', 'case', 'function', '{', '!']);
const isDirectory = p => { try { return statSync(p).isDirectory(); } catch { return false; } };
const snapshot = ctx => ({ cwd: ctx.cwd, dirs: [...ctx.dirs], assumed: ctx.assumed });

function trackDir(unwrapped, seg, ctx) {
  const name = unwrapped?.prog === undefined ? null : programName(unwrapped.prog);
  if (name === 'rm' || name === 'mv') ctx.destructive = true;
  if (!DIR_BUILTINS.has(name) || unwrapped.external || seg.fork) return;
  const args = unwrapped.args;
  const plain = name === 'popd' ? args.length === 0 : args.length === 1 && !args[0].startsWith('-');
  const sure = seg.first && !ctx.compound && plain;
  let next = null;
  if (sure && name === 'popd') next = ctx.dirs.pop() ?? null;
  else if (sure) {
    const where = locate(args[0], ctx, true);
    next = where && !where.tail.length ? where.path : null;
    if (name === 'pushd' && next !== null) ctx.dirs.push(ctx.cwd);
  }
  if (next === null) ctx.dirs = [];
  const certain = next !== null && !ctx.destructive && isDirectory(next);
  const chained = next !== null && seg.term === '&&';
  ctx.cwd = certain || chained ? next : null;
  ctx.assumed = chained && !certain;
}
// a chain ends at ; || & or a newline: what a failed cd would have left behind is then possible again
function endChain(seg, ctx) {
  if (ctx.assumed && !CHAIN_TERMS.has(seg.term)) { ctx.cwd = null; ctx.assumed = false; }
}

function decide(command, ctx) {
  Object.assign(ctx, { dirs: [], assumed: false, destructive: false, compound: false });
  const frames = []; // the ( ) groups the previous segment was inside, with the state to restore when each ends
  const lists = []; // per group depth: the state when the current list began, restored if the whole list is sent to the background with `&`
  for (const seg of parse(command)) {
    const scope = seg.scope ?? [];
    let keep = 0;
    while (keep < frames.length && keep < scope.length && frames[keep].id === scope[keep]) keep++;
    while (frames.length > keep) Object.assign(ctx, frames.pop().saved);
    for (const id of scope.slice(keep)) frames.push({ id, saved: snapshot(ctx) });
    if (seg.first) lists[scope.length] = snapshot(ctx);
    if (COMPOUND_WORDS.has(seg.words[0])) ctx.compound = true;
    const unwrapped = unwrap(seg.words);
    const verdict = judge(seg, unwrapped, ctx);
    if (verdict) return verdict;
    trackDir(unwrapped, seg, ctx);
    endChain(seg, ctx);
    if (seg.term === '&' && lists[scope.length]) Object.assign(ctx, lists[scope.length]);
  }
  return null;
}

// ---------- trusted skill scripts ----------
// RUN/.skilldir (written by note.mjs activate) names the skill dir when the skill is not part of the plugin; it counts only if it is a regular file
// (not a symlink) that we own and nobody else can write. Any problem = absent.
function skillDirFromRun(run) {
  try {
    const file = join(run, '.skilldir');
    const st = lstatSync(file);
    if (!st.isFile() || (typeof process.getuid === 'function' && st.uid !== process.getuid()) || (st.mode & 0o022) !== 0) return '';
    const dir = readFileSync(file, 'utf8').split('\n')[0].trim();
    return isAbsolute(dir) ? dir : '';
  } catch { return ''; }
}

// <real skill dir>/sandbox-run.mjs and note.mjs for the plugin's own skill dir and the dir named by RUN/.skilldir. A script that is itself a symlink
// to somewhere else is not trusted (its realpath is not <real dir>/<name>), so a link planted in a skill dir cannot redirect trust.
function trustedScripts(run) {
  const trusted = new Set();
  for (const dir of [PLUGIN_SKILL_DIR, skillDirFromRun(run)]) {
    if (!dir) continue;
    for (const name of NODE_SCRIPTS) {
      try {
        const file = join(realpathSync(dir), name);
        if (realpathSync(file) === file) trusted.add(file);
      } catch { /* not installed there */ }
    }
  }
  return trusted;
}

// ---------- main ----------
const denyOut = reason => JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } });

// The whole hook for one stdin text: returns what the hook prints ('' = allow). It reads process.env at call time, like the CLI. Exported so the
// tests run it in-process instead of starting a node process per case; the CLI below is the only other caller.
export async function respond(raw) {
  let run = '';
  let appendSafe;
  try {
    const runctx = await import('../skills/zero-trust-review/runctx.mjs');
    appendSafe = runctx.appendSafe;
    const input = JSON.parse(raw);
    run = input?.agent_id ? runctx.readMarker() : '';
    const command = input?.tool_input?.command;
    // flags first: a value that is not true or false, or an old name, denies every Bash command with the fix (a guard is on by intent only)
    const { FlagError, enabled } = await import('../skills/zero-trust-review/flags.mjs');
    let selfReview, postGuard;
    try {
      selfReview = enabled(process.env, 'ZT_SELF_REVIEW_GUARD_ENABLED', false, { renamedFrom: 'ZT_SELF_REVIEW_GUARD' });
      postGuard = enabled(process.env, 'ZT_POST_GUARD_ENABLED', false, { renamedFrom: 'ZT_POST_GUARD' });
    } catch (e) {
      if (!(e instanceof FlagError)) throw e;
      return denyOut(`zero-trust-review guard: ${e.message}. Fix the flag where it is set (shell or settings.json env) and start again`);
    }
    if (selfReview && typeof command === 'string') {
      // any session or agent, run or no run: the author of a change never posts its review verdict (zt-self-review.mjs)
      const { selfReviewVerdict } = await import('./zt-self-review.mjs');
      const reason = selfReviewVerdict(command, { session: input.session_id, agent: input.agent_id, cwd: input.cwd, markerDir: runctx.markerDir() });
      if (reason) return denyOut(reason);
    }
    let out = '';
    if (!input?.agent_id && postGuard && typeof command === 'string') {
      // the lead session: only the opt-in post guard applies (zt-post-guard.mjs); every other check below is for review subagents
      const leadRun = runctx.readMarker();
      if (leadRun) {
        const { postVerdict } = await import('./zt-post-guard.mjs');
        const reason = postVerdict(command, { run: leadRun, note: join(PLUGIN_SKILL_DIR, 'note.mjs') });
        if (reason) out = denyOut(reason);
      }
    }
    if (run && typeof command === 'string') {
      const reason = decide(command, {
        cwd: input.cwd || process.cwd(), tmp: realish(tmpdir()), home: homedir(), run, marker: realish(runctx.markerDir()), trusted: trustedScripts(run),
      });
      if (reason) out += denyOut(reason);
    }
    return out;
  } catch (err) {
    try {
      if (run) appendSafe(run, join(run, 'hook-errors.log'), `${new Date().toISOString()} zt-guard: ${String(err?.message ?? err).split('\n')[0]}\n`);
    } catch { /* RUN unwritable or runctx missing: nothing left to do, stay silent */ }
    return '';
  }
}

// CLI: only when this file is the script node was started with, never on import
let isMain = false;
try { isMain = !!process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { /* not the main script */ }
if (isMain) {
  let raw = '';
  try { raw = readFileSync(0, 'utf8'); } catch { /* no stdin: respond('') stays silent */ }
  const out = await respond(raw);
  if (out) process.stdout.write(out);
}
