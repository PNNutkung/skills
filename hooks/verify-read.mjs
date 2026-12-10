#!/usr/bin/env node
// PostToolUse hook (Read) for the verify skill (ADR 0027 A17): while this session has a verify run open (skills/verify/paths.mjs session
// marker), a Read of an image the run's plan.json names is appended to <run>/reads.jsonl as { session, path (repo-relative), sha256, time }.
// `verify.mjs seen` accepts a seen text only after such a Read of the current file. It records while VERIFY_IMAGE_SEEN_ENABLED is true
// (default), whatever VERIFY_GUARD_ENABLED says. An invalid VERIFY_IMAGE_SEEN_ENABLED prints a block with the fix; anything else fails open
// and silent: always exit 0.
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, normalize, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'verify');
const READ = 'Read';

let mods = null;
try {
  mods = { ...(await import(join(SKILL, 'flags.mjs'))), ...(await import(join(SKILL, 'paths.mjs'))), ...(await import(join(SKILL, 'readlog.mjs'))) };
} catch { mods = null; } // a hook copied without its skill records nothing

let on = false;
if (mods) {
  try { on = mods.imageSeenEnabled(process.env); } catch (e) {
    if (e instanceof mods.FlagError) process.stdout.write(JSON.stringify({ decision: 'block', reason: `verify-read: ${e.message}. Fix the flag where it is set (shell or settings.json env)` }));
  }
}

const readJson = p => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return null; } };

try {
  if (on) {
    const input = JSON.parse(readFileSync(0, 'utf8'));
    const path = input?.tool_input?.file_path;
    const session = input?.session_id;
    const marker = input?.tool_name === READ && typeof path === 'string' ? mods.sessionMarker(session, process.env) : null;
    const m = marker ? readJson(marker) : null;
    if (m && typeof m.run === 'string' && typeof m.repo === 'string') {
      const real = realpathSync(isAbsolute(path) ? path : resolve(input.cwd || process.cwd(), path));
      const rel = relative(realpathSync(m.repo), real);
      const images = new Set((readJson(join(m.run, 'plan.json'))?.items ?? []).filter(e => typeof e?.image === 'string').map(e => normalize(e.image)));
      if (rel && !rel.startsWith('..') && !isAbsolute(rel) && images.has(rel)) {
        const sha256 = mods.sha256File(real);
        if (sha256) mods.appendRead(m.run, { session, path: rel, sha256, time: new Date().toISOString() });
      }
    }
  }
} catch { /* fail open */ }
process.exit(0);
