// Reads a shell line and tells if it commits, pushes or opens a pull request, and what it sends (ADR 0038 A15). Pure: the caller gives the shell parser.
import { basename, dirname, isAbsolute, join } from 'node:path';

const DEPTH_MAX = 3;
/** The value of `rev` when a push sends every local branch. */
export const ALL = '*';
/** The value of `rev` when a push sends every tag. */
export const TAGS = 'refs/tags/*';
const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash', 'ksh']);
const GIT_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path', '--config-env']);
const PUSH_VALUE = new Set(['-o', '--push-option', '--receive-pack', '--exec', '--repo']);
const PUSH_ALL = ['--all', '--branches', '--mirror'];
// gh pr create --head owner:branch, glab mr create --source-branch branch
const HOSTS = { gh: { noun: 'pr', head: ['--head', '-H'] }, glab: { noun: 'mr', head: ['--source-branch', '-s'] } };

/** a path after a folder that can be unknown (null: the folder of the session); a `$` that is left in it is a variable that nobody can read here */
function under(dir, word) {
  if (word.includes('$(') || word.includes('`')) return dir; // a command names it, most often the root of this repo
  const path = word.replace(/^\$(?:HOME\b|\{HOME\})/, '~');
  return dir === null || isAbsolute(path) || path.startsWith('~') ? path : join(dir, path);
}

/** ['-C', 'x', 'push', 'origin'] in dir -> { dir, sub: 'push', args: ['origin'] } */
function gitWords(words, start) {
  let i = 0, dir = start;
  while (words[i]?.startsWith('-')) {
    const [name, joined] = words[i].split(/=(.*)/s), value = joined ?? words[i + 1];
    if (name === '-C' && value) dir = under(dir, value);
    if (name === '--git-dir' && value && basename(value) === '.git') dir = under(dir, dirname(value));
    i += joined === undefined && GIT_VALUE.has(name) ? 2 : 1;
  }
  return { dir, sub: words[i], args: words.slice(i + 1) };
}

const isDryRun = args => args.includes('--dry-run'), isUndo = args => args.includes('--abort') || args.includes('--quit');
const ADDS_COMMIT = new Set(['commit', 'cherry-pick', 'revert', 'am']);
/** What `git switch`, `checkout` or `branch` does: null (a file, a list), or { creates: the new branch or null, moves }. isRef: name -> git knows it as a branch, a tag or a commit. */
function branchChange(sub, args, isRef) {
  const names = args.filter(a => a === '-' || !a.startsWith('-')), make = args.some(a => /^-(?:[bBcC]|-create|-force-create|-orphan)$/.test(a));
  if (sub === 'branch') return names.length && !args.some(a => /^-(?:[dDmMcC]|-delete|-list|-l|-contains|-merged)$/.test(a)) ? { creates: names[0], moves: false } : null;
  if (make) return { creates: names[0], moves: true };
  const file = sub === 'checkout' && (args.includes('--') || names.length !== 1 || /^\.{1,2}(?:\/|$)/.test(names[0]) || (/\.[a-z]\w*$/i.test(names[0]) && !isRef(names[0])));
  return file ? null : { creates: null, moves: true };
}

const isDelete = spec => /^\+?:./.test(spec), isTag = spec => /^\+?refs\/tags\//.test(spec);
/** the local side of a refspec: a name, ALL, or null for what is checked out (also for a variable, which nobody can read here) */
function revOf(spec) {
  const local = spec.replace(/^\+/, '').split(':')[0].replace(/^refs\/heads\//, '');
  if (!local || local === 'HEAD' || local === '@' || local.includes('$')) return null;
  return local.includes('*') ? ALL : local;
}

/** the words of `git push` after push -> { revs, tagRevs, deletes, tags }; revs: the branches that it sends, tagRevs: the tags */
function pushTarget(args) {
  const flags = new Set(), names = [];
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('-')) names.push(args[i]);
    else { flags.add(args[i]); if (PUSH_VALUE.has(args[i])) i++; }
  }
  const specs = names.slice(1); // names[0] is the remote
  // --follow-tags sends only tags on commits that the branch sends too: nothing more to check
  const all = PUSH_ALL.some(f => flags.has(f)), allTags = ['--tags', '--mirror'].some(f => flags.has(f)) ? [TAGS] : [];
  if (all) return { revs: [ALL], tagRevs: allTags, deletes: false, tags: false };
  if (!specs.length) return { revs: flags.has('--tags') ? [] : [null], tagRevs: allTags, deletes: false, tags: flags.has('--tags') };
  if (flags.has('--delete') || flags.has('-d')) return { revs: [], tagRevs: [], deletes: true, tags: false };
  if (specs[0] === 'tag') return { revs: [], tagRevs: specs.slice(1).map(t => `refs/tags/${t}`), deletes: false, tags: true };
  return {
    revs: specs.filter(s => !isDelete(s) && !isTag(s)).map(revOf), tagRevs: [...allTags, ...specs.filter(isTag).map(revOf)],
    deletes: specs.every(isDelete), tags: specs.every(isTag),
  };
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

/** every git and gh command of the line, in order: { kind: 'commit' | 'branch' | 'push' | 'pr', dir, ... } */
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
      if (ADDS_COMMIT.has(sub) && !isDryRun(args) && !isUndo(args)) out.push({ kind: 'commit', dir });
      const change = ['switch', 'checkout', 'branch'].includes(sub) && branchChange(sub, args, name => tools.isRef(dir, name));
      if (change) out.push({ kind: 'branch', dir, ...change });
      if (sub === 'push' && !isDryRun(args) && !args.includes('-n')) out.push({ kind: 'push', dir, ...pushTarget(args) });
    } else if (HOSTS[prog]) {
      const pr = prTarget(HOSTS[prog], rest);
      if (pr) out.push({ kind: 'pr', dir: here, revs: [pr.rev] });
    } else if (depth < DEPTH_MAX) {
      const flag = SHELLS.has(prog) && rest.find(w => /^-[A-Za-z]*c[A-Za-z]*$/.test(w));
      const [first, second] = flag ? rest.slice(rest.indexOf(flag) + 1) : [];
      const code = prog === 'eval' ? rest.join(' ') : first === '--' ? second : first;
      if (code) out.push(...commands(code, tools, depth + 1, here));
    }
  }
  return out;
}

/**
 * line: the shell line; tools: { parse } of hooks/zt-guard.mjs and { unwrap } of hooks/wait-guard.mjs, and what only the disk can tell:
 *    same(a, b): the folders a and b are in one repo; isRef(dir, name): git knows the name there. Without them a folder is compared as text, and no name is known.
 * -> { push, commit, pr, branch, deletes, tags, dir, commits, targets }
 *    commits: the folder of each `git commit`; targets: [{ kind: 'push' | 'tag' | 'pr', dir, rev, moved }] for each thing that a push or a pull request sends.
 *    rev null: what is checked out; ALL: every branch; TAGS: every tag. moved: in the same repo, a commit or a change of the branch comes before it in the line.
 *    dir null: the folder of the session; a dir with a `$` is not known.
 *    branch and dir are those of the first target.
 */
export function readLine(line, { same = (a, b) => a === b, isRef = () => false, ...parser }) {
  const tools = { ...parser, isRef };
  let found = [];
  try { found = commands(line, tools, 0, null); } catch { /* a line that cannot be read holds no push that we know */ }
  const pushes = found.filter(c => c.kind === 'push');
  const targets = found.flatMap((c, i) => {
    const before = found.slice(0, i).filter(b => same(b.dir, c.dir));
    const moved = rev => before.some(b => b.kind === 'commit' || (b.kind === 'branch' && (rev === null ? b.moves : b.creates === rev)));
    return [...(c.revs ?? []).map(rev => ({ kind: c.kind, dir: c.dir, rev, moved: moved(rev) })), ...(c.tagRevs ?? []).map(rev => ({ kind: 'tag', dir: c.dir, rev, moved: false }))];
  });
  return {
    push: pushes.length > 0,
    commit: found.some(c => c.kind === 'commit'),
    pr: found.some(c => c.kind === 'pr'),
    branch: targets.find(t => t.kind !== 'tag')?.rev ?? null,
    deletes: pushes.length > 0 && pushes.every(p => p.deletes),
    tags: pushes.length > 0 && pushes.every(p => p.tags),
    dir: (targets[0] ?? found[0])?.dir ?? null,
    commits: found.filter(c => c.kind === 'commit').map(c => c.dir),
    targets,
  };
}
