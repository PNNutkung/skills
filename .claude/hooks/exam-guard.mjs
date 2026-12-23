#!/usr/bin/env node
// PreToolUse hook of this repo only (ADR 0035, LockHook). The plugin does not ship it. The session that changes skills must not change its own exam:
//   - branch with no exam mark: an edit of a `locked` path (tools/exam/settings.json) is denied,
//   - exam branch (`exam.mjs open`): an edit of a `judged` path is denied,
//   - no `open --hidden`: skills-exam, the cache with its raw output and the folder of a run cannot be cloned, attached or read.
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
const TEXT_COMMANDS = new Set(['git commit', 'git log', 'git tag', 'gh pr', 'gh issue', 'echo', 'printf']); // their quoted arguments are text
const SEARCHES = new Set(['grep', 'rg', 'git grep']); // their first argument is a pattern
const EXAM_CLI_RE = /^\s*node\s+(?:\S*\/)?tools\/exam\/exam\.mjs(?:\s[^;&|<>`$()\n]*)?$/;
// the hidden repo, the cache with its raw output, and the temporary folder of a run
const NAMES = ['skills-exam', 'skills-exam-runs'];
const HIDDEN_RE = /(?:^|[/:])skills-exam(?:-runs|-[A-Za-z0-9]{6})?(?:\.git)?(?:\/|$)/;
const HEREDOC_RE = /<<-?\s*(["']?)([A-Za-z_]\w*)\1/;

/** realpath of a path that may not exist yet. */
function realLoose(path) {
  return existsSync(path) ? realpathSync(path) : dirname(path) === path ? path : join(realLoose(dirname(path)), basename(path));
}

function dropHeredocs(text) {
  let end = null;
  return text.split('\n').filter(line => {
    if (end !== null) {
      if (line.trim() === end) end = null;
      return false;
    }
    end = HEREDOC_RE.exec(line)?.[2] ?? null;
    return true;
  }).join('\n');
}

/** Splits a shell command into parts: [{words: [{text, quoted}], writes: [path]}]. One pass, no evaluation; a heredoc body is left out. */
export function shellParts(command) {
  const text = dropHeredocs(command), parts = [];
  let part = { words: [], writes: [] }, word = null, redirect = false;
  const endWord = () => {
    if (word === null) return;
    if (redirect) part.writes.push(word.text); else part.words.push(word);
    word = null;
    redirect = false;
  };
  const endPart = () => { endWord(); parts.push(part); part = { words: [], writes: [] }; redirect = false; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'") {
      word ??= { text: '', quoted: false };
      word.quoted = true;
      for (i++; i < text.length && text[i] !== c; i++) {
        if (c === '"' && text[i] === '\\') i++;
        word.text += text[i] ?? '';
      }
    } else if (c === '\\') {
      i++;
      if (text[i] !== '\n') { word ??= { text: '', quoted: false }; word.text += text[i] ?? ''; }
    } else if (c === '>') {
      if (word && /^\d$/.test(word.text)) word = null; // the 2 of 2>
      endWord();
      while (text[i + 1] === '>' || text[i + 1] === '|') i++;
      if (text[i + 1] === '&') i++; else redirect = true; // 2>&1 writes no file
    } else if (';|&\n()'.includes(c)) endPart();
    else if (/\s/.test(c)) endWord();
    else { word ??= { text: '', quoted: false }; word.text += c; }
  }
  endPart();
  return parts.filter(p => p.words.length || p.writes.length);
}

const nameOf = texts => (['git', 'gh'].includes(texts[0]) ? `${texts[0]} ${texts[1] ?? ''}` : texts[0] ?? '');

/** Paths a shell command clearly writes, each with the folder that a `cd` before it leads to. */
export function writtenPaths(command, cwd) {
  const out = [];
  let dir = cwd;
  for (const { words, writes } of shellParts(command)) {
    const texts = words.map(w => w.text), args = texts.slice(1), plain = args.filter(a => !a.startsWith('-')), name = nameOf(texts);
    const add = paths => out.push(...paths.map(p => resolve(dir, p)));
    add(writes);
    if (texts[0] === 'cd' && plain[0]) dir = resolve(dir, plain[0]);
    if (WRITERS.has(name)) add(LAST_ONLY.has(name) ? plain.slice(-1) : plain);
    if (name === 'sed' && args.some(a => /^(-[a-zA-Z]*i|--in-place)/.test(a))) add(plain);
    if (['git restore', 'git rm', 'git mv'].includes(name)) add(plain.slice(1));
    if (name === 'git checkout' && args.includes('--')) add(args.slice(args.indexOf('--') + 1));
  }
  return out;
}

/** Does the command name the hidden repo or its output as a path or a URL? A commit message or a search pattern that names it does not count. */
function opensHidden(command) {
  if (!command.includes('skills-exam')) return false;
  return shellParts(command).some(({ words, writes }) => {
    const name = nameOf(words.map(w => w.text));
    let list = words.slice(1);
    if (TEXT_COMMANDS.has(name)) list = list.filter(w => !w.quoted && w.text.includes('/'));
    if (SEARCHES.has(name)) {
      const pattern = list.findIndex((w, i) => !w.text.startsWith('-') && !(name === 'git grep' && i === 0));
      list = list.filter((_, i) => i !== pattern);
    }
    return [...list.map(w => w.text), ...writes].some(t => t.split('=').some(piece => HIDDEN_RE.test(piece)));
  });
}

function readsHidden(tool, args, cwd, root) {
  if (tool === 'Bash') return opensHidden(String(args.command ?? ''));
  const named = [args.file_path, args.notebook_path, args.path, args.glob, tool === 'Glob' ? args.pattern : null].filter(t => typeof t === 'string');
  if (named.some(t => HIDDEN_RE.test(t) || HIDDEN_RE.test(realLoose(resolve(cwd, t))))) return true;
  // a search of a folder above the repo also reads the hidden repo next to it
  const base = realLoose(resolve(cwd, typeof args.path === 'string' ? args.path : '.'));
  return ['Grep', 'Glob'].includes(tool) && !(base + sep).startsWith(realLoose(root) + sep) && NAMES.some(n => existsSync(join(base, n)));
}

/** The work tree a path lies in: the nearest folder with a .git, else the repo of this hook. */
function treeOf(full, top) {
  for (let dir = dirname(full); dir !== dirname(dir); dir = dirname(dir)) if (existsSync(join(dir, '.git'))) return dir;
  return full.startsWith(top + sep) ? top : null;
}

function editReason(paths, { root, mark, markOf, settings }) {
  const top = realLoose(root);
  for (const path of paths) {
    const full = realLoose(path), tree = full === top ? top : treeOf(full, top);
    if (!tree || !existsSync(join(tree, 'tools', 'exam', 'settings.json'))) continue; // another repo
    const branchMark = tree === top ? mark : markOf(tree);
    const rel = full.slice(tree.length + 1).split(sep).join('/');
    // a write to a folder (cp x skills/, rm -r evals) counts as a write in it
    const hits = globs => matches(rel, globs) || matches(`${rel}/x.md`, globs);
    if (hits(settings.locked)) {
      if (!branchMark) return `${rel} belongs to the exam that judges skills, and this branch is not an exam branch. Put the exam change on its own branch, and run there: ${EXAM} open`;
    } else if (hits(settings.judged) && branchMark) {
      return `${rel} is a skill or rule, and this branch is an exam branch. Change it on another branch, or end the exam work here first: ${EXAM} close`;
    }
  }
  return null;
}

/** -> null to allow, or the reason to deny. markOf(folder) gives the mark of another work tree of this repo. */
export function verdict({ tool_name: tool, tool_input: args = {}, cwd }, { root, mark, markOf = () => null, settings = loadSettings(root) }) {
  const at = cwd ?? root, command = tool === 'Bash' ? String(args.command ?? '') : '';
  if (EXAM_CLI_RE.test(command)) return null;
  if (mark !== 'hidden') {
    const attach = /add_repo$/.test(tool) && /skills-exam/.test(JSON.stringify(args));
    if (attach || readsHidden(tool, args, at, root)) {
      return `skills-exam holds the hidden cases, and only an exam session may open it. Use the totals from ${EXAM} run, or start an exam session on its own branch with: ${EXAM} open --hidden <folder>`;
    }
  }
  const paths = EDIT_TOOLS.has(tool) ? [args.file_path ?? args.notebook_path].filter(Boolean).map(p => resolve(at, p)) : writtenPaths(command, at);
  return editReason(paths, { root, mark, markOf, settings });
}

function gitLine(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

/** The mark of the branch of a work tree. During a rebase HEAD is detached, and git keeps the name of the branch in a file. */
function readMark(root) {
  let branch = gitLine(root, 'symbolic-ref', '--quiet', '--short', 'HEAD');
  for (const folder of ['rebase-merge', 'rebase-apply']) {
    const file = branch ? null : gitLine(root, 'rev-parse', '--git-path', `${folder}/head-name`);
    if (file && existsSync(resolve(root, file))) branch = readFileSync(resolve(root, file), 'utf8').trim().replace(/^refs\/heads\//, '');
  }
  return branch ? gitLine(root, 'config', `branch.${branch}.exam`) || null : null;
}

export function main(text, root) {
  try {
    const reason = verdict(JSON.parse(text), { root, mark: readMark(root), markOf: readMark });
    return reason && { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } };
  } catch { return null; }
}

const HERE = fileURLToPath(import.meta.url);
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(HERE)) {
  const out = main(readFileSync(0, 'utf8'), resolve(dirname(HERE), '..', '..'));
  if (out) console.log(JSON.stringify(out));
}
