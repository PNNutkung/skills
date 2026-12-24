// The private guard and the session hint of the wiki (ADR 0038), in-process on temp git repos, and the 3 hooks once as a process.
//   node --test hooks/wiki-hooks.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAIL, git, repo, payload, reasonOf, push, secret } from './fixtures/wiki.mjs';
import { handle } from './wiki-hint.mjs';
import { respond as privateRespond } from './wiki-private-guard.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

describe('wiki-private-guard', () => {
  // Private / fail
  it('should deny a commit with the file and line and without the value when the wiki holds an email address', () => {
    const r = repo();
    r.write('docs/wiki/ci.md', `a\nask ${MAIL}\n`);
    const why = secret(r.dir, 'git commit -am x');
    assert.match(why, /^wiki-private-guard: private text in the wiki.*: docs\/wiki\/ci\.md:2 email address\. Remove the text, then commit again\. WIKI_PRIVATE_GUARD_ENABLED=false turns this check off\.$/);
    assert.ok(!why.includes(MAIL));
    assert.equal(secret(r.dir, 'git push'), null, 'it is not in a commit yet');
    for (const file of ['docs/wiki/log/old/x.md', 'docs/wiki/data.json']) {
      const other = repo();
      other.write(file, `${MAIL}\n`);
      assert.match(secret(other.dir, 'git commit -am x'), new RegExp(`${file}:1 email address`));
    }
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
    assert.equal(secret(r.dir, 'git push origin nope'), null);
    assert.match(secret(r.dir, 'git push origin main && git push --all'), /log\/n\.md:1/);
    git(r.dir, 'tag', 'v1');
    for (const c of ['git push origin v1', 'git push --tags', 'git push origin refs/tags/v1', 'git push origin tag v1']) assert.match(secret(r.dir, c), /log\/n\.md:1/, c);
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

  // Private / edge
  it('should read the files after a repo in the wiki folder when a commit holds both', () => {
    const r = repo();
    r.write('docs/wiki/aa/x.md', 'x\n');
    const sub = join(r.dir, 'docs/wiki/aa');
    git(sub, 'init', '-q'); git(sub, 'add', '-A'); git(sub, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'x');
    r.write('docs/wiki/zz.md', `ok\n${MAIL}\n`); r.commit('both');
    assert.match(secret(r.dir, 'git push'), /docs\/wiki\/zz\.md:2 email address in commit/);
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
    const said = start(r.dir), one = said.stdout.hookSpecificOutput;
    assert.equal(said.code, 0);
    assert.equal(one.hookEventName, 'SessionStart');
    assert.match(one.additionalContext, /^This repo has a wiki.* read docs\/wiki\/index\.md before you start.*$/);
    r.note();
    const lines = start(r.dir).stdout.hookSpecificOutput.additionalContext.split('\n');
    assert.equal(lines.length, 2);
    assert.match(lines[1], /docs\/wiki\/log\/2026-12-24-feat--x\.md: continue from "Left, and the next step"/);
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
  // allow: Blank Flags
  // allow: Kill Flags
  it('should start the 3 hooks when the plugin reads hooks.json', () => {
    const { hooks } = JSON.parse(readFileSync(join(HERE, 'hooks.json'), 'utf8'));
    const names = event => hooks[event].filter(h => !h.matcher || h.matcher.split('|').includes('Bash')).flatMap(h => h.hooks.map(x => x.command));
    for (const [event, file] of [['PreToolUse', 'wiki-push-guard.mjs'], ['PreToolUse', 'wiki-private-guard.mjs'], ['SessionStart', 'wiki-hint.mjs']])
      assert.equal(names(event).filter(c => c.includes(`/hooks/${file}`)).length, 1, file);
  });
});
