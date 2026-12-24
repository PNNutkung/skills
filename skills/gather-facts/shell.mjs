// The one shared reader of shell command lines (ADR 0041 A12): which files a line writes, and which branch it makes. Pure: text in, data out.
// Pattern matching, no shell evaluation: a variable, a glob or a write inside a script stays unseen, so a caller treats a path with `$` as unknown.
import { basename, isAbsolute, join } from 'node:path';

export const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash']);
const WRAPPERS = new Set(['env', 'command', 'sudo', 'time', 'nohup', 'exec', 'builtin']);
const COPIERS = new Set(['cp', 'mv', 'install', 'ln']);
const HEREDOC_RE = /<<-?\s*(['"]?)([A-Za-z_]\w*)\1/g;
const QUOTED = String.raw`"[^"]*"|'[^']*'`;
const COMMENT_RE = new RegExp(String.raw`${QUOTED}|(?<=^|[\s;])#[^\n]*`, 'gm');
// a quoted span, or a redirect: its operator and its file
const REDIRECT_RE = new RegExp(String.raw`${QUOTED}|\d*((?<![<>=&-])>>?|<{1,3})\s*(${QUOTED}|[^\s;|&<>()]+)`, 'g');
const SEPARATOR_RE = /&&|\|\||\$\(|[;|&\n()`]/g;
const SCRIPT_DEPTH_MAX = 2;

/** The command line without heredoc bodies: a body is data, not commands or redirects. */
export function stripHeredocs(command) {
  const out = [];
  let ends = [];
  for (const line of String(command).split('\n')) {
    if (ends.length) { if (line.replace(/^\t+/, '') === ends[0]) ends.shift(); continue; }
    out.push(line);
    ends = [...line.matchAll(HEREDOC_RE)].map(m => m[2]);
  }
  return out.join('\n');
}

const unquote = t => t.replace(/^(["'])(.*)\1$/s, '$2');
export const tokenize = seg => (seg.match(/"[^"]*"|'[^']*'|\S+/g) ?? []).map(unquote);
/** The tokens of a simple command without `NAME=value` and wrappers such as sudo. */
export function stripPrefix(tokens) {
  let i = 0;
  while (i < tokens.length && (/^[A-Za-z_]\w*=/.test(tokens[i]) || WRAPPERS.has(tokens[i]))) i++;
  return tokens.slice(i);
}

/** Simple commands of a command line: [{ text, sep }], sep the separator after it; a quoted span is data, so it is blanked before splitting. */
function split(command) {
  const masked = command.replace(/"[^"]*"|'[^']*'/g, m => ' '.repeat(m.length)), out = [];
  let start = 0;
  for (const m of masked.matchAll(SEPARATOR_RE)) { out.push({ text: command.slice(start, m.index), sep: m[0] }); start = m.index + m[0].length; }
  return [...out, { text: command.slice(start), sep: '' }];
}
export const segments = command => split(command).map(s => s.text);

/** p as seen from dir (null: the folder of the session); a path that starts at /, ~ or a variable stays as it is. */
const from = (dir, p) => (dir === null || isAbsolute(p) || /^[~$]/.test(p) ? p : join(dir, p));

/** Each simple command of a line with the folder it runs in: [{ tokens, redirects, dir }]. It follows cd, ( ) and `bash -c`. */
function commands(line, start = null, depth = 0) {
  const text = stripHeredocs(line).replace(COMMENT_RE, m => (m[0] === '#' ? '' : m)).replace(/\d*>&\d*-?/g, ' ').replace(/&>>?|>\|/g, '>');
  const out = [], outer = [];
  let dir = start;
  for (const { text: seg, sep } of split(text)) {
    const redirects = [];
    const bare = seg.replace(REDIRECT_RE, (m, op, file) => { if (!op) return m; if (op[0] === '>') redirects.push(unquote(file)); return ' '; });
    const tokens = stripPrefix(tokenize(bare)), prog = basename(tokens[0] ?? '');
    out.push({ tokens: [prog, ...tokens.slice(1)], redirects, dir });
    const script = tokens.findIndex(t => /^-[a-z]*c$/.test(t));
    if (SHELLS.has(prog) && script > 0 && tokens[script + 1] && depth < SCRIPT_DEPTH_MAX) out.push(...commands(tokens[script + 1], dir, depth + 1));
    if (prog === 'cd' || prog === 'pushd') {
      const to = tokens.slice(1).find(t => t === '-' || !t.startsWith('-')) ?? '~';
      dir = to === '-' ? '$OLDPWD' : from(dir, to);
    }
    if (sep === '(' || sep === '$(') outer.push(dir);
    if (sep === ')' && outer.length) dir = outer.pop();
  }
  return out;
}

const isFlag = t => t.startsWith('-');
/** The files that `sed -i` or `perl -i` edits: its arguments without the script. */
function editedFiles(args) {
  const files = [];
  let script = false;
  for (let i = 0; i < args.length; i++) {
    if (/^-[A-Za-z]*[ef]$|^--(expression|file)$/.test(args[i])) { script = true; i++; } else if (/^--(expression|file)=/.test(args[i])) script = true;
    else if (args[i] && !isFlag(args[i])) files.push(args[i]);
  }
  return script ? files : files.slice(1);
}
const EDITS_IN_PLACE = { sed: /^-[A-Za-z]*i|^--in-place/, perl: /^-[a-z]*i/ };

/** What a command line writes: [{ path, from }]; from: the sources of a copy, whose names the files get when path is a folder. */
export function writes(line) {
  const out = [];
  for (const { tokens: [prog, ...args], redirects, dir } of commands(line)) {
    const add = (path, sources = []) => { if (!path.startsWith('/dev/')) out.push({ path: from(dir, path), from: sources }); };
    const files = args.filter(a => a && !isFlag(a));
    redirects.forEach(f => add(f));
    if (prog === 'tee' || prog === 'touch') files.forEach(f => add(f));
    if (COPIERS.has(prog) && files.length > 1) add(files.at(-1), files.slice(0, -1));
    if (Object.hasOwn(EDITS_IN_PLACE, prog) && args.some(a => EDITS_IN_PLACE[prog].test(a))) editedFiles(args).forEach(f => add(f));
  }
  return out;
}
/** Files a command line writes: redirects, tee, touch, copies, sed -i and perl -i. */
export const writeTargets = line => writes(line).map(w => w.path);

const MAKES = { checkout: /^(?:-b|-B|--orphan)$/, switch: /^(?:-c|-C|--create|--force-create|--orphan)$/, worktree: /^-[bB]$/ };
const GIT_VALUE_FLAGS = new Set(['-c', '--git-dir', '--work-tree', '--namespace']);
/** The branch that a command line makes: { name, dir } (dir null: the folder of the session), or null. A new worktree counts: it has its own folder. */
export function newBranch(line) {
  let made = null;
  for (const { tokens: [prog, ...args], dir } of commands(line)) {
    if (prog !== 'git') continue;
    let at = dir, i = 0;
    for (; i < args.length && isFlag(args[i]); i++) {
      if (args[i] === '-C') at = from(at, args[++i] ?? '.');
      else if (GIT_VALUE_FLAGS.has(args[i])) i++;
    }
    const [sub, ...rest] = args.slice(i);
    if (!Object.hasOwn(MAKES, sub ?? '')) continue;
    const flag = rest.findIndex(a => MAKES[sub].test(a));
    const name = flag < 0 ? rest.find(a => /^--(?:force-)?create=/.test(a))?.split('=')[1] : rest[flag + 1];
    if (sub !== 'worktree') { if (name) made = { name, dir: at }; continue; }
    if (rest[0] !== 'add') continue;
    const places = rest.filter((a, n) => n > 0 && !isFlag(a) && (flag < 0 || n !== flag + 1));
    if (places[0]) made = { name: name ?? places[1] ?? basename(places[0]), dir: from(at, places[0]) };
  }
  return made;
}
