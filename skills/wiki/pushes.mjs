// Reads a shell line and tells if it commits, pushes or opens a pull request, and what it pushes (ADR 0038 A15). Pure: the caller gives the shell parser.
import { basename, join } from 'node:path';

const DEPTH_MAX = 3;
const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash', 'ksh']);
const GIT_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path', '--config-env']);
const PUSH_VALUE = new Set(['-o', '--push-option', '--receive-pack', '--exec', '--repo']);
const HOSTS = { gh: 'pr', glab: 'mr' };

/** ['-C', 'x', 'push', 'origin'] -> { dirs: ['x'], sub: 'push', args: ['origin'] } */
function gitWords(words) {
  const dirs = [];
  let i = 0;
  while (i < words.length && words[i].startsWith('-')) {
    if (words[i] === '-C' && words[i + 1]) dirs.push(words[i + 1]);
    i += GIT_VALUE.has(words[i]) ? 2 : 1;
  }
  return { dirs, sub: words[i], args: words.slice(i + 1) };
}

const isDryRun = args => args.includes('--dry-run');

/** the words of `git push` after push -> { branch, deletes, tags } */
function pushTarget(args) {
  const flags = new Set(), names = [];
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('-')) names.push(args[i]);
    else { flags.add(args[i]); if (PUSH_VALUE.has(args[i])) i++; }
  }
  const specs = names.slice(1); // names[0] is the remote
  const tagWord = specs[0] === 'tag';
  const isDelete = s => /^\+?:./.test(s), isTag = s => /^\+?refs\/tags\//.test(s);
  const deletes = specs.length > 0 && (flags.has('--delete') || flags.has('-d') || specs.every(isDelete));
  const tags = specs.length ? tagWord || specs.every(isTag) : flags.has('--tags');
  const spec = tagWord || deletes ? undefined : specs.find(s => !isDelete(s) && !isTag(s));
  const local = spec?.replace(/^\+/, '').split(':')[0].replace(/^refs\/heads\//, '');
  return { branch: !local || local === 'HEAD' || local === '@' ? null : local, deletes, tags };
}

function isPrCreate(prog, args) {
  const words = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '-R' || args[i] === '--repo') i++;
    else if (!args[i].startsWith('-')) words.push(args[i]);
  }
  return words[0] === HOSTS[prog] && (words[1] === 'create' || words[1] === 'new');
}

/** every git and gh command of the line, in order: { kind: 'commit' | 'push' | 'pr', dir, ... } */
function commands(line, tools, depth, at) {
  const out = [];
  for (const seg of tools.parse(line)) {
    const [head, ...rest] = tools.unwrap(seg.words) ?? [];
    if (!head) continue;
    const prog = basename(head);
    if (prog === 'cd' && rest[0]) at.dir = at.dir && !rest[0].startsWith('/') ? join(at.dir, rest[0]) : rest[0];
    else if (prog === 'git') {
      const { dirs, sub, args } = gitWords(rest);
      const dir = dirs.reduce((a, d) => (a && !d.startsWith('/') ? join(a, d) : d), at.dir);
      if (sub === 'commit' && !isDryRun(args)) out.push({ kind: 'commit', dir });
      if (sub === 'push' && !isDryRun(args) && !args.includes('-n')) out.push({ kind: 'push', dir, ...pushTarget(args) });
    } else if (HOSTS[prog]) {
      if (isPrCreate(prog, rest)) out.push({ kind: 'pr', dir: at.dir });
    } else if (depth < DEPTH_MAX) {
      const c = SHELLS.has(prog) ? rest.findIndex(w => /^-[A-Za-z]*c[A-Za-z]*$/.test(w)) : -1;
      const code = prog === 'eval' ? rest.join(' ') : c < 0 ? '' : rest[c + 1] === '--' ? rest[c + 2] : rest[c + 1];
      if (code) out.push(...commands(code, tools, depth + 1, at));
    }
  }
  return out;
}

/**
 * line: the shell line; tools: { parse } of hooks/zt-guard.mjs and { unwrap } of hooks/wait-guard.mjs.
 * -> { push, commit, pr, branch, deletes, tags, dir }; branch null: the branch that is checked out; dir null: the folder of the session.
 */
export function readLine(line, tools) {
  let found = [];
  try { found = commands(line, tools, 0, { dir: null }); } catch { /* a line that cannot be read holds no push that we know */ }
  const pushes = found.filter(c => c.kind === 'push');
  const main = pushes.find(p => !p.deletes && !p.tags) ?? pushes[0];
  return {
    push: pushes.length > 0,
    commit: found.some(c => c.kind === 'commit'),
    pr: found.some(c => c.kind === 'pr'),
    branch: main?.branch ?? null,
    deletes: pushes.length > 0 && pushes.every(p => p.deletes),
    tags: pushes.length > 0 && pushes.every(p => p.tags),
    dir: (main ?? found[0])?.dir ?? null,
  };
}
