// The 3 wiki hooks (ADR 0038): push guard, private guard and session hint, in-process on temp git repos, and each one once as a process.
//   node --test hooks/wiki-hooks.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from '../skills/wiki/wiki.mjs';
import { handle } from './wiki-hint.mjs';
import { respond as privateRespond } from './wiki-private-guard.mjs';
import { respond as pushRespond } from './wiki-push-guard.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const BODY = '## Goal\n\n- g\n\n## Done\n\n- d\n\n## Tried, and it failed\n\n- none\n\n## Left, and the next step\n\n1. n\n\n## Skills to use\n\n- wiki\n';
const MAIL = ['someone', 'corp.io'].join('@');
const bases = [];
after(() => { for (const b of bases) rmSync(b, { recursive: true, force: true }); });

const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
/** A repo on branch feat/x with a wiki on main (or none) and a remote that has main. */
function repo({ wiki = true, code = true } = {}) {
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
const payload = (dir, command, tool = 'Bash') => JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: tool, tool_input: { command }, cwd: dir });
const reasonOf = out => { if (!out) return null; const h = JSON.parse(out).hookSpecificOutput; assert.equal(h.permissionDecision, 'deny'); assert.equal(h.hookEventName, 'PreToolUse'); return h.permissionDecisionReason; };
const push = (dir, command, env = {}) => reasonOf(pushRespond(payload(dir, command), env));
const secret = (dir, command, env = {}) => reasonOf(privateRespond(payload(dir, command), env));

describe('wiki-push-guard', () => {
  // Push / fail
  it('should deny a push and a new pull request when the branch has code and no note', () => {
    const { dir } = repo();
    for (const c of ['git push', 'git push -u origin feat/x', 'gh pr create --fill', 'glab mr create', 'make && git push', "bash -c 'git push'"]) {
      assert.match(push(dir, c), /^wiki-push-guard: this branch has code and no work note\. .*wiki\.mjs note --body <file>, commit docs\/wiki\/, then push again\. WIKI_PUSH_GUARD_ENABLED=false turns this check off\.$/, c);
    }
  });

  // Push / happy
  it('should ask for the commit and then allow the push when the note is written', () => {
    const r = repo();
    r.note();
    assert.match(push(r.dir, 'git push'), /the work note is not in a commit.* Commit docs\/wiki\/, then push again/);
    r.commit('note');
    assert.equal(push(r.dir, 'git push'), null);
    assert.equal(push(r.dir, 'gh pr create'), null);
  });

  // Push / fail
  it('should deny again when code is committed after the note', () => {
    const r = repo();
    r.note(); r.commit('note');
    r.write('src/b.js', 'new\n'); r.commit('three');
    assert.match(push(r.dir, 'git push'), /the code of this branch is newer than its work note/);
    r.write('docs/x.md', 'text\n');
    r.note();
    assert.match(push(r.dir, 'git push'), /not in a commit/);
  });

  // Push / edge
  it('should allow the push when only docs, main, a tag or a delete goes out', () => {
    const r = repo();
    for (const c of ['git push origin main', 'git push origin --delete feat/x', 'git push origin :feat/x', 'git push --tags', 'git push origin refs/tags/v1', 'git push --dry-run', 'git status', 'echo git push'])
      assert.equal(push(r.dir, c), null, c);
    const docs = repo({ code: false });
    docs.write('docs/a.md', 'x\n'); docs.write('README.md', 'x\n'); docs.commit('docs');
    assert.equal(push(docs.dir, 'git push'), null);
    git(r.dir, 'checkout', '-q', '--detach');
    assert.equal(push(r.dir, 'git push origin HEAD:x'), null, 'no branch is checked out');
  });

  // Push / edge
  it('should check the named branch when another one is checked out', () => {
    const r = repo();
    git(r.dir, 'checkout', '-q', 'main');
    assert.match(push(r.dir, 'git push origin feat/x'), /no work note/);
    assert.equal(push(r.dir, 'git push'), null);
    assert.equal(push(r.dir, 'git push origin nope'), null);
  });

  // Push / edge
  it('should refuse a commit and a push in one line when the repo has a wiki', () => {
    const r = repo();
    r.note();
    assert.match(push(r.dir, 'git add . && git commit -m x && git push'), /Run the commit first, then the push alone/);
    assert.equal(push(r.dir, 'git commit -m x && git push --tags'), null);
    assert.equal(push(r.dir, 'git commit -m x'), null);
  });

  // Push / edge
  it('should read the repo of the command when the session is in another folder', () => {
    const r = repo(), other = repo({ wiki: false });
    assert.match(push(r.base, 'cd "my repo" && git push'), /no work note/);
    assert.match(push(other.dir, `git -C "${r.dir}" push`), /no work note/);
    assert.equal(push(r.dir, `git -C "${other.dir}" push`), null);
    symlinkSync(r.dir, join(r.base, 'link'));
    assert.match(push(join(r.base, 'link', 'src'), 'git push'), /no work note/);
  });

  // Compat / happy
  it('should print nothing when the repo has no wiki, the tool is not Bash or the payload is broken', () => {
    const { dir } = repo({ wiki: false });
    assert.equal(push(dir, 'git push', { WIKI_PUSH_GUARD_ENABLED: 'maybe' }), null);
    assert.equal(pushRespond(payload(repo().dir, 'git push', 'Edit'), {}), '');
    for (const raw of ['', '{', 'null', '{"tool_name":"Bash"}']) assert.equal(pushRespond(raw, {}), '', raw);
  });

  // Flags / fail
  it('should allow the push when the flag is false and deny with the fix when it is not valid', () => {
    const { dir } = repo();
    assert.equal(push(dir, 'git push', { WIKI_PUSH_GUARD_ENABLED: 'false' }), null);
    assert.match(push(dir, 'git push', { WIKI_PUSH_GUARD_ENABLED: 'TRUE' }), /no work note/);
    assert.match(push(dir, 'git push', { WIKI_PUSH_GUARD_ENABLED: '0' }), /WIKI_PUSH_GUARD_ENABLED=0 is not valid: use true or false/);
    assert.equal(push(dir, 'ls', { WIKI_PUSH_GUARD_ENABLED: '0' }), null);
  });
});

describe('wiki-private-guard', () => {
  // Private / fail
  it('should deny a commit with the file and line and without the value when the wiki holds an email address', () => {
    const r = repo();
    r.write('docs/wiki/ci.md', `a\nask ${MAIL}\n`);
    const why = secret(r.dir, 'git commit -am x');
    assert.match(why, /^wiki-private-guard: private text in the wiki.*: docs\/wiki\/ci\.md:2 email address\. Remove the text, then commit again\. WIKI_PRIVATE_GUARD_ENABLED=false turns this check off\.$/);
    assert.ok(!why.includes(MAIL));
    assert.equal(secret(r.dir, 'git push'), null, 'it is not in a commit yet');
  });

  // Private / fail
  it('should deny the push when a commit that is not on the remote holds it, also after a later commit removed it', () => {
    const r = repo();
    r.write('docs/wiki/log/n.md', `${MAIL}\n`); r.commit('bad');
    const bad = git(r.dir, 'rev-parse', 'HEAD').slice(0, 9);
    r.write('docs/wiki/log/n.md', 'clean\n'); r.commit('good');
    assert.match(secret(r.dir, 'git push'), new RegExp(`docs/wiki/log/n\\.md:1 email address in commit ${bad}\\. Remove the text, then rewrite the commits`));
    assert.equal(secret(r.dir, 'git commit -m x'), null, 'the disk is clean');
    assert.equal(secret(r.dir, 'git push origin :feat/x'), null);
    assert.equal(secret(r.dir, 'git push origin main'), null);
    git(r.dir, 'push', '-q', 'origin', 'feat/x');
    assert.equal(secret(r.dir, 'git push'), null, 'the remote has it already');
  });

  // Private / edge
  it('should name 10 places and a count when there are more', () => {
    const r = repo();
    r.write('docs/wiki/ci.md', `${MAIL}\n`.repeat(12));
    assert.match(secret(r.dir, 'git commit -m x'), /ci\.md:10 email address and 2 more\. Remove/);
    r.write('docs/wiki/ci.md', `${MAIL}\n`.repeat(10));
    assert.match(secret(r.dir, 'git commit -m x'), /ci\.md:10 email address\. Remove/);
  });

  // Private / happy
  it('should allow the command when the text is clean or outside the wiki', () => {
    const r = repo();
    r.write('docs/other.md', `${MAIL}\n`);
    for (const c of ['git commit -m x', 'git push', 'ls']) assert.equal(secret(r.dir, c), null, c);
  });

  // Compat / edge
  it('should print nothing when there is no wiki, another tool or a broken payload', () => {
    const { dir } = repo({ wiki: false });
    assert.equal(secret(dir, 'git commit -m x', { WIKI_PRIVATE_GUARD_ENABLED: 'x' }), null);
    assert.equal(privateRespond(payload(repo().dir, 'git commit', 'Edit'), { WIKI_PRIVATE_GUARD_ENABLED: 'x' }), '');
    assert.equal(privateRespond('{', {}), '');
  });

  // Flags / edge
  it('should follow its flag when it is false or not valid', () => {
    const r = repo();
    r.write('docs/wiki/ci.md', `${MAIL}\n`);
    assert.equal(secret(r.dir, 'git commit -m x', { WIKI_PRIVATE_GUARD_ENABLED: 'false' }), null);
    assert.match(secret(r.dir, 'git commit -m x', { WIKI_PRIVATE_GUARD_ENABLED: 'no' }), /WIKI_PRIVATE_GUARD_ENABLED=no is not valid: use true or false/);
  });
});

describe('wiki-hint', () => {
  const start = (dir, env = {}) => handle({ hook_event_name: 'SessionStart', cwd: dir }, env);

  // Find / happy
  it('should add one line with the index, and a second with the note when the branch has one', () => {
    const r = repo();
    const one = start(r.dir).stdout.hookSpecificOutput;
    assert.equal(one.hookEventName, 'SessionStart');
    assert.match(one.additionalContext, /^This repo has a wiki.* read docs\/wiki\/index\.md before you start.*$/);
    r.note();
    const lines = start(r.dir).stdout.hookSpecificOutput.additionalContext.split('\n');
    assert.equal(lines.length, 2);
    assert.match(lines[1], /docs\/wiki\/log\/2026-12-24-feat-x\.md: continue from "Left, and the next step"/);
  });

  // Find / edge
  it('should give one line when no branch is checked out', () => {
    const r = repo();
    git(r.dir, 'checkout', '-q', '--detach');
    assert.equal(start(r.dir).stdout.hookSpecificOutput.additionalContext.split('\n').length, 1);
  });

  // Compat / edge
  it('should say nothing when there is no wiki, no index or another event', () => {
    const r = repo();
    assert.deepEqual(start(repo({ wiki: false }).dir, { WIKI_SESSION_HINT_ENABLED: 'x' }), { code: 0 });
    assert.deepEqual(handle({ hook_event_name: 'Stop', cwd: r.dir }, {}), { code: 0 });
    assert.deepEqual(handle(null, {}), { code: 0 });
    rmSync(join(r.dir, 'docs/wiki/index.md'));
    assert.deepEqual(start(r.dir), { code: 0 });
  });

  // Flags / fail
  it('should be quiet when the flag is false and give the fix when it is not valid', () => {
    const { dir } = repo();
    assert.deepEqual(start(dir, { WIKI_SESSION_HINT_ENABLED: 'false' }), { code: 0 });
    assert.deepEqual(start(dir, { WIKI_SESSION_HINT_ENABLED: '1' }), { code: 2, stderr: 'wiki-hint: WIKI_SESSION_HINT_ENABLED=1 is not valid: use true or false' });
  });
});

describe('the hooks as processes', () => {
  // flags: defaults
  const spawn = (name, input, extra = {}) => {
    const env = { ...process.env, ...extra };
    for (const k of Object.keys(env)) if (k.startsWith('WIKI_') && !(k in extra)) delete env[k];
    try { return { code: 0, out: execFileSync(process.execPath, [join(HERE, name)], { input, env, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }) }; } catch (e) { return { code: e.status, out: e.stdout, err: e.stderr }; }
  };

  // Push / happy
  it('should deny through the JSON decision when each guard runs as the plugin starts it', () => {
    const r = repo();
    r.write('docs/wiki/ci.md', `${MAIL}\n`);
    const denied = spawn('wiki-push-guard.mjs', payload(r.dir, 'git push'));
    assert.equal(denied.code, 0);
    assert.match(reasonOf(denied.out), /no work note/);
    assert.match(reasonOf(spawn('wiki-private-guard.mjs', payload(r.dir, 'git commit -m x')).out), /ci\.md:1 email address/);
    assert.deepEqual(spawn('wiki-push-guard.mjs', payload(r.dir, 'ls')), { code: 0, out: '' });
  });

  // Find / fail
  it('should start the session when the hint gets a broken payload and stop with the fix when its flag is not valid', () => {
    const r = repo(), input = JSON.stringify({ hook_event_name: 'SessionStart', cwd: r.dir });
    assert.match(JSON.parse(spawn('wiki-hint.mjs', input).out).hookSpecificOutput.additionalContext, /docs\/wiki\/index\.md/);
    assert.deepEqual(spawn('wiki-hint.mjs', '{'), { code: 0, out: '' });
    const bad = spawn('wiki-hint.mjs', input, { WIKI_SESSION_HINT_ENABLED: 'x' });
    assert.equal(bad.code, 2);
    assert.equal(bad.err, 'wiki-hint: WIKI_SESSION_HINT_ENABLED=x is not valid: use true or false\n');
  });

  // Flags / happy
  it('should start the 3 hooks when the plugin reads hooks.json', () => {
    const { hooks } = JSON.parse(readFileSync(join(HERE, 'hooks.json'), 'utf8'));
    const names = event => hooks[event].filter(h => !h.matcher || h.matcher.split('|').includes('Bash')).flatMap(h => h.hooks.map(x => x.command));
    for (const [event, file] of [['PreToolUse', 'wiki-push-guard.mjs'], ['PreToolUse', 'wiki-private-guard.mjs'], ['SessionStart', 'wiki-hint.mjs']])
      assert.equal(names(event).filter(c => c.includes(`/hooks/${file}`)).length, 1, file);
  });
});
