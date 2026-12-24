// Temp git repos and hook payloads for the wiki hook tests (ADR 0038).
import { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { main } from '../../skills/wiki/wiki.mjs';
import { respond as privateRespond } from '../wiki-private-guard.mjs';
import { respond as pushRespond } from '../wiki-push-guard.mjs';

export const BODY = '## Goal\n\n- g\n\n## Done\n\n- d\n\n## Tried, and it failed\n\n- none\n\n## Left, and the next step\n\n1. n\n\n## Skills to use\n\n- wiki\n';
export const MAIL = ['someone', 'corp.io'].join('@');
export const bases = [];
after(() => { for (const b of bases) rmSync(b, { recursive: true, force: true }); });

export const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
/** A repo on branch feat/x with a wiki on main (or none) and a remote that has main. */
export function repo({ wiki = true, code = true } = {}) {
  const base = mkdtempSync(join(tmpdir(), 'wiki-hook-')), dir = join(base, 'my repo');
  bases.push(base);
  mkdirSync(dir);
  git(base, 'init', '-q', '--bare', 'origin.git');
  git(dir, 'init', '-q', '-b', 'main');
  for (const [k, v] of [['user.name', 't'], ['user.email', 'dev@example.com'], ['commit.gpgsign', 'false']]) git(dir, 'config', k, v);
  const write = (file, text) => { mkdirSync(dirname(join(dir, file)), { recursive: true }); writeFileSync(join(dir, file), text); };
  const commit = m => { git(dir, 'add', '-A'); git(dir, 'commit', '-qm', m); };
  const run = (...argv) => main(argv, { cwd: dir, env: {}, now: new Date('2026-12-24T05:00:00Z') });
  write('src/a.js', '1\n');
  if (wiki) run('init');
  commit('one');
  git(dir, 'remote', 'add', 'origin', join(base, 'origin.git'));
  git(dir, 'push', '-q', 'origin', 'main');
  git(dir, 'checkout', '-qb', 'feat/x');
  if (code) { write('src/a.js', '2\n'); commit('two'); }
  const note = () => { write('../note.md', BODY); assert.equal(run('note', '--body', '../note.md').code, 0); };
  return { base, dir, write, commit, run, note };
}
export const payload = (dir, command, tool = 'Bash') => JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: tool, tool_input: { command }, cwd: dir });
export const reasonOf = out => { if (!out) return null; const h = JSON.parse(out).hookSpecificOutput; assert.equal(h.permissionDecision, 'deny'); assert.equal(h.hookEventName, 'PreToolUse'); return h.permissionDecisionReason; };
export const push = (dir, command, env = {}) => reasonOf(pushRespond(payload(dir, command), env));
export const secret = (dir, command, env = {}) => reasonOf(privateRespond(payload(dir, command), env));
