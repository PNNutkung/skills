#!/usr/bin/env node
// PostToolUse hook (Read) for the verify skill (ADR 0027 A17). Claude Code starts it after every Read in every session while the plugin is
// installed; it records only while this session has a verify run open (skills/verify/paths.mjs session marker): a Read whose real path is the
// real path of an image the run's plan.json names is appended to <run>/reads.jsonl as { session, path (the planned repo path), sha256, time }.
// `verify.mjs seen` accepts a seen text only after such a Read of the current file. It records while VERIFY_IMAGE_SEEN_ENABLED is true
// (default), whatever VERIFY_GUARD_ENABLED says. An invalid VERIFY_IMAGE_SEEN_ENABLED prints a block with the fix; anything else fails open
// and silent: always exit 0. verify-guard denies any Bash, Write or Edit that names reads.jsonl or this file, so only a real Read makes a record.
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, normalize, resolve, sep } from 'node:path';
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
    if (typeof m?.run === 'string' && typeof m?.repo === 'string') {
      const real = realpathSync(isAbsolute(path) ? path : resolve(input.cwd || process.cwd(), path));
      const repo = realpathSync(m.repo);
      // a planned image matches when its real path is the real path read, so a planned path that is a symlink matches too (the record names the planned path)
      const planned = (readJson(join(m.run, 'plan.json'))?.items ?? []).filter(e => typeof e?.image === 'string').map(e => normalize(e.image))
        .filter(p => p && !p.startsWith(`..${sep}`) && p !== '..' && !isAbsolute(p));
      const hit = planned.find(p => { try { return realpathSync(join(repo, p)) === real; } catch { return false; } });
      if (hit) {
        const sha256 = mods.sha256File(real);
        if (sha256) mods.appendRead(m.run, { session, path: hit, sha256, time: new Date().toISOString() });
      }
    }
  }
} catch { /* fail open */ }
process.exit(0);
