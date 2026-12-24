#!/usr/bin/env node
// PreToolUse(Bash) hook (ADR 0030): denies a Bash call that waits a fixed time, so the agent waits on the state instead (lib/wait-for/wait-for.mjs in the
// background, or the Monitor tool). On by default: WAIT_GUARD_ENABLED=false turns it off; any other value than true or false denies every Bash call
// with the fix, so a typo never turns it off silently.
// It denies: a `sleep` command word anywhere the zero-trust parser sees a command (after ; && || | &, in loops, groups, $( ), backticks, behind
// timeout, nice, env, command, exec, nohup, time, coproc, sudo, doas, xargs and their options, in a function body), any number (also sleep 0); a
// bash -c / sh -c / zsh -c string or the words of eval parsed again (up to 3 deep); and time.sleep( or setTimeout( in the code string after -c or -e
// (python -c, node -e). Sleep as text (a quoted argument, a longer word, a file name, a comment, a word of an array assignment a=( ... )) passes. There is no escape marker: comments are not words to the parser. Not in scope: a sleep inside a script
// file the command runs. Fail open: it always exits 0 and denies only through the JSON decision.
import { readFileSync, realpathSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from './zt-guard.mjs';

const FLAG = 'WAIT_GUARD_ENABLED';
const WAIT_FOR = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'lib', 'wait-for', 'wait-for.mjs');
export const REASON = `wait-guard: a fixed sleep waits after the work ends (ADR 0030). Wait on the state instead: run node ${WAIT_FOR} --ci <sha> | --file <path> | --pid <n> | --cmd '<test>' --timeout <s> in the background (Bash run_in_background), or use the Monitor tool with an until-loop. ${FLAG}=false turns this check off.`;

const DEPTH_MAX = 3;
const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash', 'ksh']);
const CONTROL = new Set(['if', 'then', 'else', 'elif', 'do', 'while', 'until', '!', '{', '}']);
// wrapper -> the options that take the next word as their value; any other word that starts with - is an option without a value
const WRAPPERS = {
  timeout: new Set(['-k', '--kill-after', '-s', '--signal']),
  nice: new Set(['-n', '--adjustment']),
  env: new Set(['-u', '--unset', '-C', '--chdir']),
  command: new Set(),
  exec: new Set(['-a']),
  nohup: new Set(),
  time: new Set(),
  builtin: new Set(),
  setsid: new Set(),
  stdbuf: new Set(['-i', '-o', '-e', '--input', '--output', '--error']),
  ionice: new Set(['-c', '-n', '-p', '--class', '--classdata', '--pid']),
  coproc: new Set(),
  sudo: new Set(['-u', '-g', '-h', '-p', '-C', '-D', '-r', '-t', '-T', '-U', '-c', '--user', '--group', '--host', '--prompt', '--close-from', '--chdir', '--role',
    '--type', '--command-timeout', '--other-user', '--login-class']),
  doas: new Set(['-u', '-C', '-a']),
  xargs: new Set(['-a', '-d', '-E', '-I', '-L', '-n', '-P', '-s', '--arg-file', '--delimiter', '--max-args', '--max-procs', '--max-chars', '--process-slot-var']),
};
const ASSIGNMENT = /^[A-Za-z_]\w*\+?=/;
// tools whose -e or -c value is a pattern, a script of their own or a config, not code that waits
const TEXT_TOOLS = new Set(['grep', 'egrep', 'fgrep', 'rg', 'ag', 'ack', 'git', 'sed']);
const CODE_FLAGS = new Set(['-c', '-e', '--eval']);
const INLINE_WAIT = /\btime\.sleep\(|\bsetTimeout\(/;
const SHELL_C = /^-[A-Za-z]*c[A-Za-z]*$/;
const MARK = '\u0001';
const ARRAY_OPEN = /(?<![\w$\]=+-])([A-Za-z_]\w*(?:\[[^\]\s]*\])?\+?=)\(/g; // a=( a+=( a[0]=(

/** The words a segment runs, without control words, assignments and wrappers (with their options); null when it runs nothing (`command -v x`). */
export function unwrap(words) {
  const w = [...words];
  while (w.length) {
    const head = w[0];
    if (CONTROL.has(head) || ASSIGNMENT.test(head)) { w.shift(); continue; }
    if (head === 'function') { w.splice(0, 2); continue; } // function NAME { body: the body runs when NAME is called
    const wrapper = WRAPPERS[basename(head)];
    if (!wrapper) break;
    w.shift();
    if (head === 'coproc' && w[1] === '{') w.shift(); // coproc NAME { body; }
    while (w.length && w[0].startsWith('-') && w[0] !== '-') {
      const opt = w.shift();
      if (opt === '--') break;
      if (basename(head) === 'command' && /^-[a-zA-Z]*[vV]/.test(opt)) return null; // command -v / -V only names a command
      if (wrapper.has(opt)) w.shift();
    }
    if (basename(head) === 'timeout' && w.length) w.shift(); // the duration (env's NAME=value words are taken as assignments by the next turn)
  }
  return w;
}

function scan(command, depth) {
  const hits = [];
  // the parser gives the body of name=( ... ) as a ( ) group: a marker word put first in each such body names the scopes that are data
  const segs = parse(command.replaceAll(MARK, '').replace(ARRAY_OPEN, `$1(${MARK} `));
  const arrays = new Set(segs.filter(s => s.words[0] === MARK).map(s => s.scope.at(-1)));
  for (const seg of segs) {
    if (arrays.has(seg.scope.at(-1))) continue; // a word of an array; a $( ) inside the array is a scope of its own and still runs
    const words = unwrap(seg.words);
    if (!words?.length) continue;
    const prog = basename(words[0]);
    if (prog === 'sleep') { hits.push({ form: 'sleep', text: words.join(' ') }); continue; }
    if (TEXT_TOOLS.has(prog)) continue;
    if (prog === 'eval') { // eval joins its words and runs them as a shell string, like bash -c
      if (depth < DEPTH_MAX) hits.push(...scan(words.slice(1).join(' '), depth + 1).map(h => ({ form: 'nested', text: h.text })));
      continue;
    }
    const shell = SHELLS.has(prog);
    // the word after the option that carries code: a shell's -c (also -lc, -ec ...) is parsed again; -c, -e or --eval of any other program is code text
    for (const [i, flag] of words.entries()) {
      const code = shell && words[i + 1] === '--' ? words[i + 2] : words[i + 1]; // bash -c -- 'code': -- ends the options
      if (shell && SHELL_C.test(flag)) {
        if (code !== undefined && depth < DEPTH_MAX) hits.push(...scan(code, depth + 1).map(h => ({ form: 'nested', text: h.text })));
        break;
      }
      if (!shell && CODE_FLAGS.has(flag) && INLINE_WAIT.test(code ?? '')) hits.push({ form: 'inline', text: code });
    }
  }
  return hits;
}

/** -> [{form: 'sleep' | 'inline' | 'nested', text}] for each fixed wait the Bash command runs. Never throws: input it cannot parse gives []. */
export function findWaits(command) {
  if (typeof command !== 'string') return [];
  try { return scan(command, 0); } catch { return []; }
}

const denyLine = reason => `${JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } })}\n`;

/** raw: the PreToolUse payload as text; env: the environment. -> '' (allow) or one JSON deny line. */
export function respond(raw, env = process.env) {
  let input;
  try { input = JSON.parse(raw); } catch { return ''; }
  if (input?.tool_name !== 'Bash') return '';
  const flag = env[FLAG] ?? '';
  if (flag === 'false') return '';
  if (flag !== '' && flag !== 'true') return denyLine(`wait-guard: ${FLAG}=${flag} is not valid: set ${FLAG} to true or false (shell or settings.json env) and start again`);
  return findWaits(input.tool_input?.command).length ? denyLine(REASON) : '';
}

/** The text on file descriptor fd (stdin by default), or '' when it cannot be read (closed): the hook then allows. */
export function readInput(fd = 0) {
  try { return readFileSync(fd, 'utf8'); } catch { return ''; }
}

// CLI: only when this file is the script node was started with, never on import. respond() never throws, so the hook always exits 0.
let isMain = false;
try { isMain = !!process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { /* not the main script */ }
if (isMain) {
  process.stdout.write(respond(readInput()));
  process.exit(0);
}
