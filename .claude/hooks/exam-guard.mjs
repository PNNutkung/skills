#!/usr/bin/env node
// PreToolUse hook of this repo only (ADR 0035, LockHook). The plugin does not ship it. The session that changes skills must not change its own exam:
//   - branch with no exam mark: an edit of a `locked` path (tools/exam/settings.json) is denied,
//   - exam branch (`exam.mjs open`): an edit of a `judged` path is denied,
//   - no `open --hidden`: skills-exam and the cache with its raw output cannot be cloned, attached or read.
// The Bash check is best effort: it reads the command text, not what a script does. The backstop is the CI check of tools/exam/lock.mjs.
// Fail open: always exit 0, deny only through the JSON on stdout.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matches } from '../../tools/exam/lock.mjs';
import { loadSettings } from '../../tools/exam/settings.mjs';

const EXAM = 'node tools/exam/exam.mjs';
const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const WRITERS = new Set(['tee', 'rm', 'mv', 'cp', 'ln', 'touch', 'truncate', 'install']);
const LAST_ONLY = new Set(['cp', 'ln', 'install']); // these write only to their last argument
const EXAM_CLI_RE = /^\s*node\s+(?:\S*\/)?tools\/exam\/exam\.mjs(?:\s[^;&|<>`$()\n]*)?$/;
// a path or URL form of the hidden repo or of the run cache; the bare word in a commit message or a grep is no access
const HIDDEN_RE = /(?:[/~]|^|[\s"'=:])(?:[\w.@:~-]*\/)+skills-exam(?:-runs)?(?![\w-])|(?:^|[\s"'=:(])skills-exam(?:-runs)?(?:\.git)?\//;

/** realpath of a path that may not exist yet. */
function realLoose(path) {
  return existsSync(path) ? realpathSync(path) : dirname(path) === path ? path : join(realLoose(dirname(path)), basename(path));
}

const words = text => (text.match(/"[^"]*"|'[^']*'|[^\s"']+/g) ?? []).map(w => w.replace(/^(["'])(.*)\1$/s, '$2'));

/** Paths a shell command clearly writes. */
export function writtenPaths(command) {
  const out = [];
  for (const part of command.split(/&&|\|\||[;|\n]/)) {
    for (const m of part.matchAll(/(?<![0-9&])[0-9]?>{1,2}\|?\s*("[^"]+"|'[^']+'|[^\s&"'<>]+)/g)) out.push(...words(m[1]));
    const [name, ...args] = words(part.replace(/[0-9]?>{1,2}\|?\s*\S+/g, '')), plain = args.filter(a => !a.startsWith('-'));
    if (WRITERS.has(name)) out.push(...(LAST_ONLY.has(name) ? plain.slice(-1) : plain));
    if (name === 'sed' && args.some(a => /^(-[a-zA-Z]*i|--in-place)/.test(a))) out.push(...plain);
    if (name === 'git' && plain[0] === 'restore') out.push(...plain.slice(1));
    if (name === 'git' && plain[0] === 'checkout' && args.includes('--')) out.push(...args.slice(args.indexOf('--') + 1));
    if (name === 'git' && ['rm', 'mv'].includes(plain[0])) out.push(...plain.slice(1));
  }
  return out;
}

function editReason(paths, { root, mark, cwd, settings }) {
  const top = realLoose(root);
  for (const path of paths) {
    const full = realLoose(resolve(cwd, path));
    if (!full.startsWith(top + sep)) continue;
    const rel = full.slice(top.length + 1).split(sep).join('/');
    // a write to a folder (cp x skills/, rm -r evals) counts as a write in it
    const hits = globs => matches(rel, globs) || matches(`${rel}/x.md`, globs);
    if (hits(settings.locked)) {
      if (!mark) return `${rel} belongs to the exam that judges skills, and this branch is not an exam branch. Put the exam change on its own branch, and run there: ${EXAM} open`;
    } else if (hits(settings.judged) && mark) {
      return `${rel} is a skill or rule, and this branch is an exam branch. Change it on another branch, or end the exam work here first: ${EXAM} close`;
    }
  }
  return null;
}

/** -> null to allow, or the reason to deny. */
export function verdict({ tool_name: tool, tool_input: args = {}, cwd }, { root, mark, settings = loadSettings(root) }) {
  const command = tool === 'Bash' ? String(args.command ?? '') : '';
  if (EXAM_CLI_RE.test(command)) return null;
  if (mark !== 'hidden') {
    const attach = /add_repo$/.test(tool) && /skills-exam/.test(JSON.stringify(args));
    const texts = [command, args.file_path, args.notebook_path, args.path, args.glob].filter(t => typeof t === 'string');
    const seen = texts.some(t => HIDDEN_RE.test(t)) || [args.file_path, args.path].some(p => typeof p === 'string' && HIDDEN_RE.test(realLoose(resolve(cwd ?? root, p))));
    if (attach || seen) return `skills-exam holds the hidden cases, and only an exam session may open it. Use the totals from ${EXAM} run, or start an exam session on its own branch with: ${EXAM} open --hidden <folder>`;
  }
  const paths = EDIT_TOOLS.has(tool) ? [args.file_path ?? args.notebook_path].filter(Boolean) : writtenPaths(command);
  return editReason(paths, { root, mark, cwd: cwd ?? root, settings });
}

function gitLine(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

export function main(text, root) {
  try {
    const branch = gitLine(root, 'symbolic-ref', '--quiet', '--short', 'HEAD');
    const reason = verdict(JSON.parse(text), { root, mark: branch && gitLine(root, 'config', `branch.${branch}.exam`) || null });
    return reason && { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } };
  } catch { return null; }
}

const HERE = fileURLToPath(import.meta.url);
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(HERE)) {
  const out = main(readFileSync(0, 'utf8'), resolve(dirname(HERE), '..', '..'));
  if (out) console.log(JSON.stringify(out));
}
