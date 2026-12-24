// The one shared reader of shell command lines (ADR 0041 A12): which files a line writes, and which branch it makes. Pure: text in, data out.
// It reads the text the way bash splits it (quotes, comments, heredocs, redirects, `$( )`, `( )`, `(( ))`, `[[ ]]`), but it evaluates nothing: a variable, a
// glob, a list that comes through a pipe or a write inside a script stays unseen. A caller treats a path with `$` as unknown.
import { basename, isAbsolute, join } from 'node:path';

const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash']);
const KEYWORDS = new Set(['if', 'then', 'elif', 'else', 'while', 'until', 'do', '{', '!', 'coproc']);
/** A program that starts another one -> its options that take a value. */
const WRAPPERS = { env: /^-[uCS]$/, command: /^-$/, sudo: /^-[ughpCrtTUDR]$/, time: /^-[fo]$/, nohup: /^-$/, exec: /^-a$/, builtin: /^-$/, timeout: /^-[ks]$/, nice: /^-n$/, stdbuf: /^-[ioe]$/, setsid: /^-$/, xargs: /^-[ILnPsEad]$/ };
const COPIERS = new Set(['cp', 'mv', 'install', 'ln']);
const SCRIPT_DEPTH_MAX = 2;
const UNKNOWN = '$()'; // stands for the output of a command inside a word

const HEREDOC_RE = /(?<!<)<<-?(?!<)\s*(['"]?)([A-Za-z_]\w*)\1/g;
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

/**
 * The simple commands of a text: [{ words, redirects, inside, own }], inside: the command lists that run in a folder of their own, before or in place of the words;
 * own: the command itself does too, because it is in a pipe.
 * Text with a quote or a bracket that never closes is read up to its end.
 */
function parse(text) {
  let i = 0;
  const until = (end, at) => { const n = text.indexOf(end, at); return n === -1 ? text.length : n; };
  /** What a sticky regex matches at i. */
  const sticky = re => { re.lastIndex = i; return re.exec(text)?.[0] ?? ''; };
  const command = () => ({ words: [], redirects: [], inside: [], own: false });
  /** The place after the bracket that brings depth to 0; what stands in quotes is skipped. quoted: it all stands in "...", where a ' is a normal sign. */
  function after(at, depth, opens, close, quoted) {
    while (text[at] && depth > 0) {
      const c = text[at];
      if (c === '\\') at++;
      else if (!quoted && text.startsWith("$'", at)) at = ansiEnd(at + 2);
      else if (!quoted && c === "'") at = until("'", at + 1);
      else if (c === '"') { at++; while (text[at] && text[at] !== '"') at += text[at] === '\\' ? 2 : 1; }
      else if (text.startsWith(opens, at)) { depth++; at += opens.length - 1; }
      else if (c === close) depth--;
      at++;
    }
    return at;
  }
  /** The place of the ' that ends a $'...' text: a backslash keeps the next sign, a quote too. */
  const ansiEnd = at => { while (text[at] && text[at] !== "'") at += text[at] === '\\' ? 2 : 1; return at; };
  const arithmetic = at => after(at, 2, '(', ')');

  /**
   * outer: the open heredocs of the list around this one, null at the top. The bodies start at the next newline: a plain ( ) shares them, and a $( ) has its own
   * and hands over what is still open at its end.
   */
  function list(outer, shared) {
    const out = [], heredocs = shared ? outer : [];
    let begin = 0, joined = -1; // the first command of the present && || list; the number of commands when the last && || or | came
    let cmd = command(), word = null, next = null; // next: what the word after an operator is: 'write', 'heredoc' or 'skip'
    const add = s => { word = (word ?? '') + s; };
    const endWord = () => {
      if (word === null) return;
      if (next === null) cmd.words.push(word); else if (next === 'write') cmd.redirects.push(word); else if (next === 'heredoc') heredocs.push(word);
      word = null; next = null;
    };
    const endCommand = () => { endWord(); next = null; if (cmd.words.length || cmd.redirects.length || cmd.inside.length) { out.push(cmd); cmd = command(); } };
    const atStart = () => word === null && next === null && cmd.words.every(w => KEYWORDS.has(w));
    const inside = shared => { i++; cmd.inside.push(list(heredocs, shared)); };
    const backtick = () => {
      const from = ++i;
      while (text[i] && text[i] !== '`') i += text[i] === '\\' ? 2 : 1;
      cmd.inside.push(parse(text.slice(from, i++).replace(/\\([`\\$])/g, '$1')));
      add(UNKNOWN);
    };
    /** What starts with `$`: arithmetic, a substitution, `${ }`, or the sign itself. */
    const dollar = quoted => {
      if (text.startsWith('$((', i)) { i = arithmetic(i + 3); add(UNKNOWN); }
      else if (text[i + 1] === '(') { i++; inside(); add(UNKNOWN); }
      else if (text[i + 1] === '{') { i = after(i + 2, 1, '${', '}', quoted); add(UNKNOWN); }
      else { add('$'); i++; }
    };
    const doubleQuoted = () => {
      add('');
      i++;
      while (text[i] && text[i] !== '"') {
        if (text[i] === '\\') { add(/["\\$`]/.test(text[i + 1] ?? '') ? text[i + 1] : text.slice(i, i + 2)); i += 2; }
        else if (text[i] === '$') dollar(true);
        else if (text[i] === '`') backtick();
        else add(text[i++]);
      }
      i++;
    };
    const ansiQuoted = () => { // $'...': a backslash keeps the next sign, a quote too
      add('');
      for (i += 2; text[i] && text[i] !== "'"; i++) { if (text[i] === '\\') i++; add(text[i] ?? ''); }
      i++;
    };
    const skipBodies = () => {
      for (const end of heredocs.splice(0)) {
        while (text[i]) {
          const eol = until('\n', i), line = text.slice(i, eol);
          i = eol + 1;
          if (line.replace(/^\t+/, '') === end) break;
        }
      }
    };
    const redirect = () => {
      if (/^\d+$/.test(word ?? '')) word = null; // the number of the stream
      endWord();
      const op = sticky(/&>>?|<<<|<<-?|<>|<&|<|>>|>\||>&|>/y);
      i += op.length;
      const stream = op.length === 2 && op[1] === '&' && sticky(/\s*(?:\d+-?|-)(?![^\s;|&<>()])/y);
      if (stream) i += stream.length;
      else if (text[i] === '(' && op.length === 1) { inside(); add(UNKNOWN); } // <( ) and >( )
      else if (op === '<<' || op === '<<-') next = 'heredoc';
      else next = op.includes('>') && op !== '<>' ? 'write' : 'skip';
    };

    while (text[i]) {
      const c = text[i];
      if (c === '\\') { if (text[i + 1] !== '\n') add(text[i + 1] ?? ''); i += 2; }
      else if (c === "'") { const end = until("'", i + 1); add(text.slice(i + 1, end)); i = end + 1; }
      else if (c === '"') doubleQuoted();
      else if (c === '$' && text[i + 1] === "'") ansiQuoted();
      else if (c === '$') dollar();
      else if (c === '`') backtick();
      else if (c === '#' && word === null) i = until('\n', i);
      else if (c === '\n') { i++; endCommand(); if (out.length !== joined) begin = out.length; skipBodies(); }
      else if (/\s/.test(c)) { i++; endWord(); }
      else if (c === '<' || c === '>' || (c === '&' && text[i + 1] === '>')) redirect();
      else if (c === '(' && atStart() && text[i + 1] === '(') i = arithmetic(i + 2);
      else if (c === '(' && atStart()) inside(true);
      else if (c === '(') { i++; if (!list(heredocs, true).length) { cmd = command(); word = null; } } // f() starts a new command; what an array or a pattern holds is no command
      else if (c === ')') { i++; endCommand(); if (outer) { if (!shared) outer.push(...heredocs); return out; } }
      else if (/[;|&]/.test(c)) {
        const op = sticky(/&&|\|\||\|&|./y), pipe = op === '|' || op === '|&';
        i += op.length;
        cmd.own ||= pipe;
        endCommand();
        cmd.own = pipe;
        if (op === '&') out.push({ ...command(), inside: [out.splice(begin)] }); // the whole list runs in the background
        if (op === '&' || op === ';') begin = out.length; else joined = out.length;
      }
      else if (atStart() && sticky(/\[\[\s/y)) i = until(']]', i) + 2;
      else { add(c); i++; }
    }
    endCommand();
    return out;
  }
  return list(null);
}

/** The words of a simple command without `NAME=value`, keywords such as `then`, and wrappers such as sudo with their options. */
function unwrap(words) {
  let i = 0;
  for (;;) {
    while (/^[A-Za-z_]\w*=/.test(words[i] ?? '') || KEYWORDS.has(words[i]) || words[i] === 'function') i += words[i] === 'function' ? 2 : 1;
    const name = basename(words[i] ?? '');
    if (!Object.hasOwn(WRAPPERS, name)) return words.slice(i);
    if (name === 'command' && /^-[vV]$/.test(words[i + 1] ?? '')) return []; // it only looks the program up
    i++;
    while (words[i]?.startsWith('-')) i += WRAPPERS[name].test(words[i]) ? 2 : 1;
    if (name === 'timeout') i++;
  }
}

/** `find <folder> -name <pattern> -exec <command> {} +` runs the command on `<folder>/<pattern>`. */
function execOf([prog, ...args]) {
  if (basename(prog ?? '') !== 'find') return [];
  while (/^-(?:[HLP]|O\d)$/.test(args[0] ?? '')) args.shift();
  const [first = '-'] = args, folder = /^[-(!]/.test(first) ? '.' : first, named = args.findIndex(a => /^-i?name$/.test(a)), file = join(folder, named < 0 ? '*' : args[named + 1] ?? '*');
  return args.flatMap((a, at) => {
    if (!/^-(?:exec|ok)(?:dir)?$/.test(a)) return [];
    const rest = args.slice(at + 1), end = rest.findIndex(t => t === ';' || t === '+');
    return [rest.slice(0, end === -1 ? rest.length : end).map(t => t.replaceAll('{}', file))];
  });
}

/** p as seen from dir (null: the folder of the session); a path that starts at /, ~ or a variable stays as it is. */
const from = (dir, p) => (dir === null || isAbsolute(p) || /^[~$]/.test(p) ? p : join(dir, p));

/** Each simple command that a line runs, with the folder it runs in: [{ words, redirects, dir }]. It follows cd, ( ), $( ), `find -exec`, eval and `bash -c`. */
export function commands(line) {
  const out = [];
  function walk(list, start, depth) {
    let dir = start;
    const stack = [];
    const run = (words, redirects, own) => {
      const w = unwrap(words), prog = basename(w[0] ?? '');
      out.push({ words: w, redirects, dir });
      for (const inner of execOf(w)) run(inner, [], true);
      const args = w.slice(1), script = prog === 'eval' ? args.join(' ') : SHELLS.has(prog) ? args.find((_, n) => /^-[a-z]*c$/.test(w[n])) : null;
      if (script && depth < SCRIPT_DEPTH_MAX) walk(parse(script), dir, depth + 1);
      if (own) return;
      if (prog === 'popd' && stack.length) dir = stack.pop();
      if (prog === 'pushd') stack.push(dir);
      if (prog === 'cd' || prog === 'pushd') {
        const to = args.find(t => t === '-' || !t.startsWith('-')) ?? '~';
        dir = to === '-' ? '$OLDPWD' : from(dir, to);
      }
    };
    for (const { words, redirects, inside, own } of list) { for (const l of inside) walk(l, dir, depth); run(words, redirects, own); }
  }
  walk(parse(String(line)), null, 0);
  return out;
}

const isFlag = t => t.startsWith('-');
/** The arguments that are not options; valued: the options whose next word is their value. */
const plain = (args, valued) => args.filter((a, i) => a && !isFlag(a) && !valued?.test(args[i - 1] ?? ''));
/** The files that `sed -i` or `perl -i` edits: its arguments without the script. */
function editedFiles(args) {
  const SCRIPT = /^-[0-9A-Za-z]*[ef]$|^--(?:expression|file)$/, files = plain(args, SCRIPT);
  return args.some(a => SCRIPT.test(a) || /^--(?:expression|file)=/.test(a)) ? files : files.slice(1);
}
const EDITS_IN_PLACE = { sed: /^-[A-Za-z]*i|^--in-place/, perl: /^-[0-9a-z]*i/ };
const INTO_RE = /^--target-directory=|^-t./;

/** What a command line writes: [{ path, from }]; from: the sources of a copy, whose names the files get when path is a folder. */
export function writes(line) {
  const out = [];
  for (const { words: [first = '', ...args], redirects, dir } of commands(line)) {
    const add = (path, sources = []) => { if (path && !path.startsWith('/dev/')) out.push({ path: from(dir, path), from: sources }); }, prog = basename(first);
    redirects.forEach(f => add(f));
    if (prog === 'tee') plain(args).forEach(f => add(f));
    if (prog === 'touch') plain(args, /^-[a-z]*[drt]$/).forEach(f => add(f));
    if (prog === 'dd') args.filter(a => a.startsWith('of=')).forEach(a => add(a.slice(3)));
    if (COPIERS.has(prog)) {
      const flag = args.findIndex(a => a === '-t' || a === '--target-directory'), into = flag < 0 ? args.find(a => INTO_RE.test(a))?.replace(INTO_RE, m => (m === '--target-directory=' ? '' : m.slice(2))) : args[flag + 1];
      const files = plain(args, /^(?:-t|--target-directory)$/);
      if (into) { if (files.length) add(`${into}/`, files); } else if (files.length > 1) add(files.at(-1), files.slice(0, -1));
    }
    if (Object.hasOwn(EDITS_IN_PLACE, prog) && args.some(a => EDITS_IN_PLACE[prog].test(a))) editedFiles(args).forEach(f => add(f));
  }
  return out;
}
/** Files a command line writes: redirects, tee, touch, dd, copies, sed -i and perl -i. */
export const writeTargets = line => writes(line).map(w => w.path);

const MAKES = { checkout: /^-[a-z]*[bB]$|^--orphan$/, switch: /^-[a-z]*[cC]$|^--(?:force-)?create$|^--orphan$/, worktree: /^-[bB]$/ };
const GIT_VALUE_FLAGS = new Set(['-c', '--git-dir', '--work-tree', '--namespace']);
/** The branch that a command line makes and checks out: { name, dir } (dir null: the folder of the session), or null. A new worktree counts: it has its own folder. */
export function newBranch(line) {
  let made = null;
  const names = new Set(); // made by `git branch <name>`, not checked out yet
  for (const { words: [prog, ...args], dir } of commands(line)) {
    if (basename(prog ?? '') !== 'git') continue;
    let at = dir, i = 0;
    for (; i < args.length && isFlag(args[i]); i++) {
      if (args[i] === '-C') at = from(at, args[++i] ?? '.');
      else if (GIT_VALUE_FLAGS.has(args[i])) i++;
    }
    const [sub, ...rest] = args.slice(i);
    if (sub === 'branch' && rest[0] && !isFlag(rest[0])) names.add(rest[0]);
    if (!Object.hasOwn(MAKES, sub ?? '')) continue;
    const flag = rest.findIndex(a => MAKES[sub].test(a));
    const name = flag < 0 ? rest.find(a => /^--(?:force-)?create=/.test(a))?.split('=')[1] ?? rest.find(a => names.has(a)) : rest[flag + 1];
    if (sub !== 'worktree') { if (name) made = { name, dir: at }; continue; }
    if (rest[0] !== 'add') continue;
    const places = rest.filter((a, n) => n > 0 && !isFlag(a) && n !== flag + 1);
    if (places[0]) made = { name: name ?? places[1] ?? basename(places[0]), dir: from(at, places[0]) };
  }
  return made;
}
