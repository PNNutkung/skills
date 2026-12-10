// Tests for the verify-read hook (ADR 0027 Read, A17): the hook is spawned with a real PostToolUse JSON on stdin.
// The session marker and the run folder sit under VERIFY_CACHE_DIR in a temp dir, as skills/verify/paths.mjs puts them.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOK = join(dirname(fileURLToPath(import.meta.url)), 'verify-read.mjs');
const SESSION = 'read-s1';
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
const sha = b => createHash('sha256').update(b).digest('hex');
// the caller's own VERIFY_* flags must not leak into a test: each test sets the flags it means
const callerEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('VERIFY_')));

function fixture({ open = true } = {}) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'vr-')));
  const repo = join(base, 'repo'), cache = join(base, 'cache');
  const run = join(cache, 'repo-0123456789ab', 'demo');
  mkdirSync(join(repo, '.git'), { recursive: true });
  mkdirSync(join(repo, 'out'), { recursive: true });
  mkdirSync(run, { recursive: true });
  writeFileSync(join(repo, 'out', 'kpi.png'), PNG);
  writeFileSync(join(repo, 'out', 'other.png'), PNG);
  writeFileSync(join(run, 'plan.json'), JSON.stringify({ items: [{ id: 'AC1', env: 'cloud', run: 'node shot.mjs', image: 'out/kpi.png', want: 'a tile' }, { id: 'AC2', env: 'cloud', run: 'node a.mjs' }] }));
  if (open) {
    mkdirSync(join(cache, 'sessions'), { recursive: true });
    writeFileSync(join(cache, 'sessions', `${SESSION}.json`), JSON.stringify({ run, repo, slug: 'demo' }));
  }
  const hook = (input, env = {}) => {
    const r = spawnSync(process.execPath, [HOOK], { input: typeof input === 'string' ? input : JSON.stringify(input), env: { ...callerEnv(), VERIFY_CACHE_DIR: cache, ...env }, encoding: 'utf8' });
    return { code: r.status, stdout: r.stdout, stderr: r.stderr };
  };
  const read = (file_path, more = {}) => hook({ session_id: SESSION, cwd: repo, hook_event_name: 'PostToolUse', tool_name: 'Read', tool_input: { file_path }, tool_response: {}, ...more });
  const reads = () => (existsSync(join(run, 'reads.jsonl')) ? readFileSync(join(run, 'reads.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : []);
  return { base, repo, run, cache, hook, read, reads };
}

describe('verify-read hook records a Read of a planned image', () => {
  // Read / happy
  it('should append the session, repo path, file hash and time when this session reads a planned image', () => {
    const fx = fixture();
    const r = fx.read(join(fx.repo, 'out', 'kpi.png'));
    assert.deepEqual([r.code, r.stdout], [0, '']);
    const [rec, ...more] = fx.reads();
    assert.deepEqual(more, []);
    assert.deepEqual({ ...rec, time: typeof rec.time }, { session: SESSION, path: 'out/kpi.png', sha256: sha(PNG), time: 'string' });
    assert.ok(!Number.isNaN(Date.parse(rec.time)));
    assert.equal(statSync(join(fx.run, 'reads.jsonl')).mode & 0o777, 0o600);
  });

  // Read / edge
  it('should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so', () => {
    const fx = fixture();
    fx.read('out/kpi.png');
    symlinkSync(fx.repo, join(fx.base, 'link'));
    fx.read(join(fx.base, 'link', 'out', 'kpi.png'));
    symlinkSync(join(fx.repo, 'out', 'kpi.png'), join(fx.base, 'shot-link.png'));
    fx.read(join(fx.base, 'shot-link.png'));
    assert.deepEqual(fx.reads().map(r => r.path), ['out/kpi.png', 'out/kpi.png', 'out/kpi.png']);
  });
});

describe('verify-read hook with a symlinked planned image', () => {
  // Read / edge
  it('should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target', () => {
    const fx = fixture();
    mkdirSync(join(fx.repo, 'gen'));
    writeFileSync(join(fx.repo, 'gen', 'kpi.png'), Buffer.concat([PNG, Buffer.from('gen')]));
    symlinkSync(join(fx.repo, 'gen', 'kpi.png'), join(fx.repo, 'out', 'latest.png'));
    writeFileSync(join(fx.run, 'plan.json'), JSON.stringify({ items: [{ id: 'AC1', env: 'cloud', run: 'node shot.mjs', image: 'out/latest.png', want: 'a tile' }] }));
    fx.read(join(fx.repo, 'out', 'latest.png'));
    fx.read('gen/kpi.png');
    const want = { session: SESSION, path: 'out/latest.png', sha256: sha(Buffer.concat([PNG, Buffer.from('gen')])) };
    assert.deepEqual(fx.reads().map(({ time, ...r }) => r), [want, want]);
  });
});

describe('verify-read hook ignores other reads', () => {
  // Read / fail
  it('should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read', () => {
    const fx = fixture();
    writeFileSync(join(fx.base, 'kpi.png'), PNG);
    for (const p of [join(fx.repo, 'out', 'other.png'), join(fx.base, 'kpi.png'), join(fx.repo, 'out', 'none.png'), '../kpi.png']) assert.deepEqual(fx.read(p), { code: 0, stdout: '', stderr: '' }, p);
    fx.read(join(fx.repo, 'out', 'kpi.png'), { tool_name: 'Write' });
    assert.deepEqual(fx.reads(), []);
  });

  // Read / fail
  it('should record nothing when another session with no run open reads the image', () => {
    const fx = fixture();
    assert.equal(fx.read(join(fx.repo, 'out', 'kpi.png'), { session_id: 'other-session' }).code, 0);
    assert.equal(fx.read(join(fx.repo, 'out', 'kpi.png'), { session_id: '../evil' }).code, 0);
    assert.deepEqual(fx.reads(), []);
  });

  // Flag / happy
  it('should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false', () => {
    const fx = fixture();
    assert.deepEqual(fx.hook({ session_id: SESSION, cwd: fx.repo, tool_name: 'Read', tool_input: { file_path: 'out/kpi.png' } }, { VERIFY_IMAGE_SEEN_ENABLED: 'false' }), { code: 0, stdout: '', stderr: '' });
    assert.deepEqual(fx.reads(), []);
    fx.hook({ session_id: SESSION, cwd: fx.repo, tool_name: 'Read', tool_input: { file_path: 'out/kpi.png' } }, { VERIFY_GUARD_ENABLED: 'false' });
    assert.equal(fx.reads().length, 1, 'not tied to the guard flag');
  });

  // Read / edge
  it('should exit 0 with no output when stdin is not JSON, a field is missing or no run is open', () => {
    const fx = fixture({ open: false });
    for (const input of ['not json', '', '[]', '{}', JSON.stringify({ session_id: SESSION, tool_name: 'Read' }), JSON.stringify({ session_id: SESSION, tool_name: 'Read', tool_input: { file_path: 7 } })]) {
      assert.deepEqual(fx.hook(input), { code: 0, stdout: '', stderr: '' }, input);
    }
    assert.deepEqual(fx.read(join(fx.repo, 'out', 'kpi.png')), { code: 0, stdout: '', stderr: '' });
    assert.deepEqual(fx.reads(), []);
  });

  // Read / edge
  it('should record nothing and stay silent when the run has no plan.json or a broken one', () => {
    const fx = fixture();
    writeFileSync(join(fx.run, 'plan.json'), '{ broken');
    assert.deepEqual(fx.read(join(fx.repo, 'out', 'kpi.png')), { code: 0, stdout: '', stderr: '' });
    assert.deepEqual(fx.reads(), []);
  });
});

describe('verify-read hook with a broken session marker', () => {
  // Read / edge
  it('should record nothing and exit 0 silently when the session marker has no run or repo string', () => {
    const fx = fixture();
    const marker = join(fx.cache, 'sessions', `${SESSION}.json`);
    for (const m of [{}, null, true, { run: 5, repo: fx.repo }, { run: fx.run }, { run: fx.run, repo: 42 }, { repo: fx.repo }]) {
      writeFileSync(marker, JSON.stringify(m));
      assert.deepEqual(fx.read(join(fx.repo, 'out', 'kpi.png')), { code: 0, stdout: '', stderr: '' }, JSON.stringify(m));
    }
    assert.deepEqual(fx.reads(), []);
  });
});

describe('verify-read hook flag error', () => {
  // Flag / fail
  it('should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid', () => {
    const fx = fixture();
    const r = fx.hook({ session_id: SESSION, cwd: fx.repo, tool_name: 'Read', tool_input: { file_path: 'out/kpi.png' } }, { VERIFY_IMAGE_SEEN_ENABLED: 'maybe' });
    assert.equal(r.code, 0);
    const out = JSON.parse(r.stdout);
    assert.equal(out.decision, 'block');
    assert.match(out.reason, /VERIFY_IMAGE_SEEN_ENABLED=maybe is not valid: use true or false/);
    assert.match(out.reason, /settings\.json/);
    assert.deepEqual(fx.reads(), []);
  });

  // Flag / edge
  it('should still print the block when the flag is invalid and stdin is not JSON', () => {
    const fx = fixture();
    const r = fx.hook('not json', { VERIFY_IMAGE_SEEN_ENABLED: 'yes' });
    assert.equal(r.code, 0);
    assert.match(JSON.parse(r.stdout).reason, /VERIFY_IMAGE_SEEN_ENABLED=yes is not valid/);
  });
});

describe('verify-read hook wiring', () => {
  // Read / happy
  it('should be registered as a PostToolUse hook for Read when hooks.json is read', () => {
    const post = JSON.parse(readFileSync(join(dirname(HOOK), 'hooks.json'), 'utf8')).hooks.PostToolUse;
    const entry = post.find(e => e.hooks.some(h => h.command.includes('hooks/verify-read.mjs')));
    assert.equal(entry?.matcher, 'Read');
    assert.deepEqual(entry.hooks, [{ type: 'command', command: 'node "${CLAUDE_PLUGIN_ROOT}/hooks/verify-read.mjs"', timeout: 5 }]);
  });
});

describe('verify-read hook with a hand-written plan', () => {
  // Read / edge
  it('should record nothing when the plan names an image outside the repo and that file is read', () => {
    const fx = fixture();
    const outside = join(fx.base, 'outside.png');
    writeFileSync(outside, PNG);
    writeFileSync(join(fx.run, 'plan.json'), JSON.stringify({ items: [{ id: 'AC1', env: 'cloud', run: 'x', image: '../outside.png', want: 'w' }, { id: 'AC2', env: 'cloud', run: 'y', image: outside, want: 'w' }] }));
    assert.deepEqual([fx.read(outside).code, fx.reads()], [0, []]);
  });

  // Read / edge
  it('should name the image that was read when an earlier planned image does not exist', () => {
    const fx = fixture();
    writeFileSync(join(fx.run, 'plan.json'), JSON.stringify({ items: [{ id: 'AC1', env: 'cloud', run: 'x', image: 'out/missing.png', want: 'w' }, { id: 'AC2', env: 'cloud', run: 'y', image: 'out/other.png', want: 'w' }] }));
    fx.read(join(fx.repo, 'out', 'other.png'));
    assert.deepEqual(fx.reads().map(r => r.path), ['out/other.png']);
  });
});
