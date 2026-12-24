// Reads a shell line and tells if it commits, pushes or opens a pull request, and what it sends (ADR 0038 A15). Pure: the caller gives the shell parser.
import { basename, dirname, isAbsolute, join } from 'node:path';

const DEPTH_MAX = 3;
/** The value of `rev` when a push sends every local branch. */
export const ALL = '*';
const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash', 'ksh']);
const GIT_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path', '--config-env']);
const PUSH_VALUE = new Set(['-o', '--push-option', '--receive-pack', '--exec', '--repo']);
const PUSH_ALL = ['--all', '--branches', '--mirror'];
// gh pr create --head owner:branch, glab mr create --source-branch branch
const HOSTS = { gh: { noun: 'pr', head: ['--head', '-H'] }, glab: { noun: 'mr', head: ['--source-branch', '-s'] } };

/** a path after a folder that can be unknown (null: the folder of the session) */
const under = (dir, path) => (dir === null || isAbsolute(path) || path.startsWith('~') ? path : join(dir, path));

/** ['-C', 'x', 'push', 'origin'] in dir -> { dir, sub: 'push', args: ['origin'] } */
function gitWords(words, start) {
  let i = 0, dir = start;
  while (i < words.length && words[i].startsWith('-')) {
    const [name, joined] = words[i].split(/=(.*)/s), value = joined ?? words[i + 1];
    if (name === '-C' && value) dir = under(dir, value);
    if (name === '--git-dir' && value && basename(value) === '.git') dir = under(dir, dirname(value));
    i += joined === undefined && GIT_VALUE.has(name) ? 2 : 1;
  }
  return { dir, sub: words[i], args: words.slice(i + 1) };
}

const isDryRun = args => args.includes('--dry-run');
const isDelete = spec => /^\+?:./.test(spec), isTag = spec => /^\+?refs\/tags\//.test(spec);
/** the local side of a refspec: a name, ALL, or null for what is checked out (also for a variable, which nobody can read here) */
function revOf(spec) {
  const local = spec.replace(/^\+/, '').split(':')[0].replace(/^refs\/heads\//, '');
  if (!local || local === 'HEAD' || local === '@' || local.includes('$')) return null;
  return local.includes('*') ? ALL : local;
}

/** the words of `git push` after push -> { revs, deletes, tags }; revs: what it sends, but no deletes and no tags */
function pushTarget(args) {
  const flags = new Set(), names = [];
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('-')) names.push(args[i]);
    else { flags.add(args[i]); if (PUSH_VALUE.has(args[i])) i++; }
  }
  const specs = names.slice(1); // names[0] is the remote
  if (PUSH_ALL.some(f => flags.has(f))) return { revs: [ALL], deletes: false, tags: false };
  if (!specs.length) return flags.has('--tags') ? { revs: [], deletes: false, tags: true } : { revs: [null], deletes: false, tags: false };
  if (flags.has('--delete') || flags.has('-d')) return { revs: [], deletes: true, tags: false };
  if (specs[0] === 'tag') return { revs: [], deletes: false, tags: true };
  return { revs: specs.filter(s => !isDelete(s) && !isTag(s)).map(revOf), deletes: specs.every(isDelete), tags: specs.every(isTag) };
}

/** the words after gh or glab -> null, or { rev } when they open a pull request */
function prTarget({ noun, head }, args) {
  const words = [];
  let rev = null;
  for (let i = 0; i < args.length; i++) {
    const [name, joined] = args[i].split(/=(.*)/s);
    if (head.includes(name)) rev = revOf((joined ?? args[++i] ?? '').replace(/^[^:]*:/, ''));
    else if (name === '-R' || name === '--repo') i += joined === undefined ? 1 : 0;
    else if (!name.startsWith('-')) words.push(args[i]);
  }
  return words[0] === noun && (words[1] === 'create' || words[1] === 'new') ? { rev } : null;
}

/** The folder of a command: each cd before it that is in the same shell; `cd -` and popd go back. */
function folderOf(seg, moves, start) {
  let dir = start, before = start;
  for (const { path, scope } of moves) {
    if (!scope.every((id, i) => seg.scope[i] === id)) continue;
    [dir, before] = path === '-' ? [before, dir] : [under(dir, path), dir];
  }
  return dir;
}

/** every git and gh command of the line, in order: { kind: 'commit' | 'switch' | 'push' | 'pr', dir, ... } */
function commands(line, tools, depth, start) {
  const out = [], moves = [];
  for (const seg of tools.parse(line)) {
    const [head, ...rest] = tools.unwrap(seg.words) ?? [];
    if (!head) continue;
    const prog = basename(head), here = folderOf(seg, moves, start);
    if (prog === 'cd' || prog === 'pushd') moves.push({ path: rest.find(w => w === '-' || !w.startsWith('-')) ?? '~', scope: seg.scope });
    else if (prog === 'popd') moves.push({ path: '-', scope: seg.scope });
    else if (prog === 'git') {
      const { dir, sub, args } = gitWords(rest, here);
      if (sub === 'commit' && !isDryRun(args)) out.push({ kind: 'commit', dir });
      if ((sub === 'switch' || sub === 'checkout') && !args.includes('--')) out.push({ kind: 'switch', dir });
      if (sub === 'push' && !isDryRun(args) && !args.includes('-n')) out.push({ kind: 'push', dir, ...pushTarget(args) });
    } else if (HOSTS[prog]) {
      const pr = prTarget(HOSTS[prog], rest);
      if (pr) out.push({ kind: 'pr', dir: here, revs: [pr.rev] });
    } else if (depth < DEPTH_MAX) {
      const c = SHELLS.has(prog) ? rest.findIndex(w => /^-[A-Za-z]*c[A-Za-z]*$/.test(w)) : -1;
      const code = prog === 'eval' ? rest.join(' ') : c < 0 ? '' : rest[c + 1] === '--' ? rest[c + 2] : rest[c + 1];
      if (code) out.push(...commands(code, tools, depth + 1, here));
    }
  }
  return out;
}

/**
 * line: the shell line; tools: { parse } of hooks/zt-guard.mjs and { unwrap } of hooks/wait-guard.mjs.
 * -> { push, commit, pr, branch, deletes, tags, dir, commits, targets }
 *    commits: the folder of each `git commit`; targets: [{ kind: 'push' | 'pr', dir, rev, moved }] for each thing that a push or a pull request sends.
 *    rev null: what is checked out; ALL: every branch. moved: a commit or a switch of branch comes before it in the line. dir null: the folder of the session.
 *    branch and dir are those of the first target.
 */
export function readLine(line, tools) {
  let found = [];
  try { found = commands(line, tools, 0, null); } catch { /* a line that cannot be read holds no push that we know */ }
  const pushes = found.filter(c => c.kind === 'push');
  const targets = found.flatMap((c, i) => (c.revs ?? []).map(rev => ({
    kind: c.kind, dir: c.dir, rev, moved: found.slice(0, i).some(b => b.kind === 'commit' || (b.kind === 'switch' && rev === null)),
  })));
  return {
    push: pushes.length > 0,
    commit: found.some(c => c.kind === 'commit'),
    pr: found.some(c => c.kind === 'pr'),
    branch: targets[0]?.rev ?? null,
    deletes: pushes.length > 0 && pushes.every(p => p.deletes),
    tags: pushes.length > 0 && pushes.every(p => p.tags),
    dir: (targets[0] ?? found[0])?.dir ?? null,
    commits: found.filter(c => c.kind === 'commit').map(c => c.dir),
    targets,
  };
}
