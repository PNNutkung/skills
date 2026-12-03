// open --resume (ADR 0020): find an expired DoD run, check it, and read its files into memory before session.open makes the new run.
// pickRun and slugOf are pure; listRuns and readOld only read. Nothing here writes, so a failed check leaves no new run behind.
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { IDLE_MS, RUN_META, markerDir, runBase } from './session.mjs';

export { RUN_META };
export const NOT_COPIED = ['.ticket-ok']; // the user's approval stays with the user: approve again in the new run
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

/** Every private folder directly under the run base, as {run, slug, repo, started}. */
export function listRuns({ env = process.env } = {}) {
  let base;
  try { base = realpathSync(runBase(env)); } catch { return []; }
  const out = [];
  for (const name of readdirSync(base)) {
    const run = join(base, name);
    let st;
    try { st = lstatSync(run); } catch { continue; }
    if (!trusted(st, 'dir')) continue;
    const m = readMeta(run);
    if (m && typeof m.repo === 'string' && typeof m.slug === 'string') out.push({ run, slug: m.slug, repo: m.repo, started: String(m.started ?? '') });
    else { const slug = slugOf(name); if (slug) out.push({ run, slug, repo: null, started: new Date(st.mtimeMs).toISOString() }); }
  }
  return out;
}

/** The session whose fresh, private marker points to run, or null. */
function holder(run, env, now) {
  let names;
  try { names = readdirSync(markerDir(env)); } catch { return null; }
  for (const name of names.filter(n => n.endsWith('.json'))) {
    try {
      const f = join(markerDir(env), name), st = lstatSync(f);
      if (!trusted(st, 'file') || now - st.mtimeMs > IDLE_MS) continue;
      const m = JSON.parse(readFileSync(f, 'utf8'));
      if (typeof m.run === 'string' && resolve(m.run) === run) return typeof m.session === 'string' ? m.session : basename(name, '.json');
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
  if (st.isSymbolicLink()) throw new Error(`unsafe ${path}: a symlink`);
  if (!st.isDirectory() || dirname(path) !== base) throw new ResumeError(`not a run folder directly under ${base}: ${run}`);
  if (!trusted(st, 'dir')) throw new Error(`unsafe ${path}: not private`);
  const held = holder(path, env, now);
  if (held) throw new ResumeError(`the run is held by session ${held} (not expired): close it there first, or wait`);
  const files = [];
  for (const name of readdirSync(path).sort()) {
    const f = join(path, name), s = lstatSync(f);
    if (!trusted(s, s.isDirectory() ? 'dir' : 'file')) throw new Error(`unsafe ${f}: a symlink, not a regular file, not yours, or writable by others`);
    if (s.isDirectory() || NOT_COPIED.includes(name) || name === RUN_META) continue;
    files.push({ name, data: readFileSync(f) });
  }
  const m = readMeta(path);
  const adrFiles = Array.isArray(m?.adrFiles) ? m.adrFiles.filter(x => typeof x === 'string') : [];
  return { run: path, files, meta: { whyFields: m?.whyFields !== false, adrFiles } };
}
