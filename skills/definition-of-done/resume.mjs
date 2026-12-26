// open --resume (ADR 0020): find an expired DoD run, check it, and read its files into memory before session.open makes the new run.
// pickRun and slugOf are pure; listRuns and readOld only read. Nothing here writes, so a failed check leaves no new run behind.
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { IDLE_MS, RUN_META, markerDir, runBase } from './session.mjs';

export { RUN_META };
export const NOT_COPIED = ['.ticket-ok', 'plan.json']; // the user's approval stays with the user: approve again in the new run
const RUN_NAME_RE = /^([a-z0-9][a-z0-9-]{0,63})-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}\.\d{3}Z-\d+$/;

/** A resume problem the caller can fix (missing path, run in use, flag off): dod.mjs exits 2. */
export class ResumeError extends Error {}

const uid = () => (typeof process.getuid === 'function' ? process.getuid() : null);
/** True when an lstat result is a real file (kind 'file') or folder ('dir'), not a symlink, owned by me (no uid: Windows) and not writable by others. */
export function trusted(st, kind, me = uid()) {
  const isKind = kind === 'dir' ? st.isDirectory() : st.isFile();
  return isKind && !st.isSymbolicLink() && (me === null || st.uid === me) && (st.mode & 0o022) === 0;
}

/** The slug of a run folder name `<slug>-<ISO time, : as ->-<pid>`, or null. */
export function slugOf(name) {
  const m = RUN_NAME_RE.exec(String(name ?? ''));
  return m ? m[1] : null;
}

/** The newest candidate of this slug whose repo is this repo, or unknown (a run made before run.json existed); null when none. */
export function pickRun(candidates, { slug, repo } = {}) {
  let best = null;
  for (const c of Array.isArray(candidates) ? candidates : []) {
    if (!c || c.slug !== slug || (c.repo !== null && c.repo !== repo)) continue;
    if (!best || c.started > best.started) best = c;
  }
  return best;
}

function readMeta(run) {
  try {
    const f = join(run, RUN_META), st = lstatSync(f);
    if (!trusted(st, 'file')) return null;
    const m = JSON.parse(readFileSync(f, 'utf8'));
    return m && typeof m === 'object' ? m : null;
  } catch { return null; }
}

/** How many files open --resume would copy from run (0: an empty run, never worth resuming by search). */
function copyableCount(run) {
  try { return readdirSync(run).filter(n => n !== RUN_META && !NOT_COPIED.includes(n) && lstatSync(join(run, n)).isFile()).length; } catch { return 0; }
}

/** Every private folder directly under the run base, as {run, slug, repo, started, copyable}. */
export function listRuns({ env = process.env } = {}) {
  let base;
  try { base = realpathSync(runBase(env)); } catch { return []; }
  const out = [];
  let names;
  try { names = readdirSync(base); } catch { return []; }
  for (const name of names) {
    const run = join(base, name);
    let st;
    try { st = lstatSync(run); } catch { continue; }
    if (!trusted(st, 'dir')) continue;
    const m = readMeta(run), copyable = copyableCount(run);
    if (m && typeof m.repo === 'string' && typeof m.slug === 'string') out.push({ run, slug: m.slug, repo: m.repo, started: String(m.started ?? ''), copyable });
    else { const slug = slugOf(name); if (slug) out.push({ run, slug, repo: null, started: new Date(st.mtimeMs).toISOString(), copyable }); }
  }
  return out;
}

/** The session whose fresh, private marker points to run, or to a run resumed from it; else null. */
function holder(run, env, now) {
  let names;
  try { names = readdirSync(markerDir(env)); } catch { return null; }
  for (const name of names.filter(n => n.endsWith('.json'))) {
    try {
      const f = join(markerDir(env), name), st = lstatSync(f);
      if (!trusted(st, 'file') || now - st.mtimeMs > IDLE_MS) continue;
      const m = JSON.parse(readFileSync(f, 'utf8'));
      if (typeof m.run !== 'string') continue;
      // the run itself, or a live run that was resumed from it (a second resume would make a second live copy)
      if (resolve(m.run) === run || readMeta(resolve(m.run))?.resumedFrom === run) return typeof m.session === 'string' ? m.session : basename(name, '.json');
    } catch { /* not a marker */ }
  }
  return null;
}

/** Check the old run and read its files. ResumeError: not a run under the base, or in use. Error: something in it is not safe. */
export function readOld({ run, env = process.env, now = Date.now() } = {}) {
  if (typeof run !== 'string' || run === '') throw new ResumeError('--resume needs a run folder');
  let base;
  try { base = realpathSync(runBase(env)); } catch { throw new ResumeError(`no run base ${runBase(env)}: nothing to resume`); }
  const path = resolve(run);
  let st;
  try { st = lstatSync(path); } catch { throw new ResumeError(`no such run: ${run}`); }
  let parent;
  try { parent = realpathSync(dirname(path)); } catch { parent = null; }
  if (parent !== base) throw new ResumeError(`not a run folder directly under ${base}: ${run}`);
  if (st.isSymbolicLink()) throw new Error(`unsafe ${path}: a symlink`);
  if (!st.isDirectory()) throw new ResumeError(`not a run folder directly under ${base}: ${run}`);
  if (!trusted(st, 'dir') || (st.mode & 0o077) !== 0) throw new Error(`unsafe ${path}: not private (the run folder must be 0700)`);
  const held = holder(path, env, now);
  if (held) throw new ResumeError(`the run is held by session ${held} (not expired): close it there first, or wait`);
  const files = [];
  for (const name of readdirSync(path).sort()) {
    const f = join(path, name), s = lstatSync(f);
    if (s.isDirectory() || NOT_COPIED.includes(name) || name === RUN_META) continue; // folders are not copied
    // inside a 0700 folder of mine no one else can reach a file, so its own group/other bits (umask 002 or 000) do not matter
    if (!trusted({ ...s, mode: 0, isFile: () => s.isFile(), isDirectory: () => s.isDirectory(), isSymbolicLink: () => s.isSymbolicLink() }, 'file')) throw new Error(`unsafe ${f}: a symlink, not a regular file, or not yours`);
    files.push({ name, data: readFileSync(f) });
  }
  const m = readMeta(path);
  // run.json sits in a folder the agent may write: carry only ADR paths inside the old run's repo, as .md files
  const repo = typeof m?.repo === 'string' ? m.repo : null;
  const adrFiles = repo && Array.isArray(m.adrFiles) ? m.adrFiles.filter(x => typeof x === 'string' && x.startsWith(repo + '/') && !x.split('/').includes('..') && x.endsWith('.md')) : [];
  return { run: path, files, meta: { whyFields: m?.whyFields !== false, adrFiles } };
}
