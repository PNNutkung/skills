// Integration (ADR 0052): a command run by many users at once, with a real HTTP server as the service and a file that loses updates.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { goodPlan, greet, makeRepo } from './fixtures/realrun.mjs';

// mode: ok answers all, busy refuses every 5th user of 20, die ends when the second of 20 users comes
const SERVER = `import { createServer } from 'node:http';
import { appendFileSync } from 'node:fs';
const mode = process.argv[2] ?? 'ok';
appendFileSync(process.env.HOME + '/pids', process.pid + '\\n');
createServer((q, res) => {
  const p = new URL(q.url, 'http://x').searchParams;
  if (mode === 'die' && Number(p.get('users')) >= 20 && Number(p.get('user')) >= 2) process.exit(1);
  if (mode === 'busy' && Number(p.get('users')) >= 20 && Number(p.get('user')) % 5 === 0) { res.statusCode = 503; return res.end('another session is saving'); }
  res.end('saved');
}).listen(Number(process.env.PORT), '127.0.0.1', () => console.log('listening'));
`;
const CLIENT = `const q = 'user=' + (process.env.VERIFY_USER ?? 1) + '&users=' + (process.env.VERIFY_USERS ?? 1);
try {
  const r = await fetch('http://127.0.0.1:' + process.env.PORT + '/?' + q);
  console.log(await r.text());
  process.exitCode = r.ok ? 0 : 1;
} catch { console.log('no answer from the server'); process.exitCode = 1; }
`;
// reads, waits until every user has read, and writes: two users at once lose a row
const ADD = `import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
const file = process.env.HOME + '/count';
const n = existsSync(file) ? Number(readFileSync(file, 'utf8')) : 0;
const { HOME, VERIFY_USERS: all = '1', VERIFY_USER: me = '1' } = process.env, mark = 'read-' + all + '-';
writeFileSync(HOME + '/' + mark + me, '');
const pause = new Int32Array(new SharedArrayBuffer(4));
while (readdirSync(HOME).filter(f => f.startsWith(mark)).length < Number(all)) Atomics.wait(pause, 0, 0, 10);
writeFileSync(file, String(n + 1));
console.log('saved');
`;
const CHECK = `import { existsSync, readFileSync } from 'node:fs';
const file = process.env.HOME + '/count';
const found = existsSync(file) ? Number(readFileSync(file, 'utf8')) : 0;
const want = Number(process.argv[2]);
console.log('expected ' + want + ' rows, found ' + found);
process.exitCode = found === want ? 0 : 1;
`;
const FILES = { 'server.mjs': SERVER, 'client.mjs': CLIENT, 'add.mjs': ADD, 'check.mjs': CHECK };
const ENV = { VERIFY_CASES_CHECK_ENABLED: 'false' };
const ONCE = { once: 'it saves a row' };

const freePort = async () => {
  const s = createServer().listen(0, '127.0.0.1');
  await once(s, 'listening');
  const { port } = s.address();
  s.close();
  return String(port);
};
const service = (mode, more = {}) => ({ run: `node server.mjs ${mode}`, ready: 'node client.mjs', ...more });
const shared = (mode, users = {}, more = {}) => greet('AC1', {
  run: 'node client.mjs', expect: 'saved', alone: undefined, service: service(mode), users: { check: 'true', alive: 'node client.mjs', ...users }, profile: ONCE, ...more,
});
const adding = (users = {}, more = {}) => greet('AC1', {
  run: 'node add.mjs', expect: 'saved', alone: undefined, profile: ONCE,
  users: { levels: [1, 5, 20], reset: 'rm -f "$HOME/count"', check: 'node check.mjs $VERIFY_USERS', ...users }, ...more,
});
const LEVEL = n => String.raw`${n}: p50 \d+ ms, p95 \d+ ms, \d+ MB, errors `;
const line = (...errors) => new RegExp(`^users: ${errors.map(([n, e]) => `${LEVEL(n)}${e}`).join(String.raw` \| `)}$`, 'm');

async function verified(t, entry, { answers } = {}) {
  const fx = makeRepo(t, { files: FILES, env: { ...ENV, PORT: await freePort() } });
  await fx.open();
  if (answers) fx.answers(answers);
  fx.putPlan(goodPlan([entry]));
  return { fx, r: await fx.run() };
}
const alive = pid => { try { process.kill(pid, 0); return true; } catch { return false; } };
const serverPids = fx => readFileSync(join(fx.base, 'pids'), 'utf8').trim().split('\n').map(Number);
/** Waits for a killed process to leave the process table; fails after 2 s. */
async function gone(pids) {
  const end = Date.now() + 2000;
  while (pids.some(alive) && Date.now() < end) await new Promise(r => setImmediate(r));
  assert.deepEqual(pids.filter(alive), [], 'server processes that still run');
}

describe('many users', { concurrency: true }, () => {
  // Users / happy
  test('should show each level with no errors when the server answers 1, 5 and 20 users', async t => {
    const { fx, r } = await verified(t, shared('ok'));
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.section('AC1'), line([1, 0], [5, 0], [20, 0]));
  });

  // Down / fail
  test('should fail at 20 users with the count and the first error when the server refuses some', async t => {
    const { fx, r } = await verified(t, shared('busy'));
    assert.deepEqual(r.out.failed, [{ id: 'AC1', why: ['20 users: 4 of 20 got an error: another session is saving'] }], JSON.stringify(r.out));
    assert.match(fx.section('AC1'), line([1, 0], [5, 0], [20, 4]));
  });

  // Down / edge
  test('should say that the system does not answer when the server goes down at 20 users', async t => {
    const { fx, r } = await verified(t, shared('die'));
    assert.equal(r.code, 1);
    const why = r.out.failed[0].why.join('; ');
    assert.match(why, /^20 users: \d+ of 20 got an error: /);
    assert.match(why, /; the system does not answer after the run: no answer from the server/);
    assert.match(fx.section('AC1'), /^result: fail$/m);
  });

  // Down / fail
  test('should stop at 5 users and name the data when users lose each other\'s rows', async t => {
    const { fx, r } = await verified(t, adding());
    assert.equal(r.code, 1);
    assert.match(r.out.failed[0].why.join('; '), /^5 users: the data is wrong: expected 5 rows, found [1-4]$/);
    assert.match(fx.section('AC1'), line([1, 0], [5, 0]));
  });

  // Accept / happy
  test('should pass and show the failure as accepted when the user accepted it', async t => {
    const { fx, r } = await verified(t, adding({ levels: [1, 5] }, { accept: { users: 'A8' } }), { answers: 'A8: one person saves at a time for now\n' });
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.section('AC1'), /^users accepted: A8 \(5 users: the data is wrong: expected 5 rows, found [1-4]\)$/m);
  });

  // Users / edge
  test('should run reset before each level and give each user its number when the plan names the levels', async t => {
    const run = 'echo "$VERIFY_USER of $VERIFY_USERS" >> "$HOME/rows"; echo saved';
    const entry = greet('AC1', {
      run, expect: 'saved', alone: undefined, profile: ONCE,
      users: { levels: [2, 3], reset: 'rm -f "$HOME/rows"; echo reset >> "$HOME/resets"', check: 'test $(wc -l < "$HOME/rows") -eq $VERIFY_USERS' },
    });
    const { fx, r } = await verified(t, entry);
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.equal(readFileSync(join(fx.base, 'resets'), 'utf8'), 'reset\nreset\n');
    assert.deepEqual(readFileSync(join(fx.base, 'rows'), 'utf8').trim().split('\n').sort(), ['1 of 3', '2 of 3', '3 of 3']);
    assert.match(fx.section('AC1'), line([2, 0], [3, 0]));
  });
});

describe('service', { concurrency: true }, () => {
  // Service / happy
  test('should stop its own server and no other process when the item passes', async t => {
    const home = mkdtempSync(join(tmpdir(), 'verify-bystander-'));
    const bystander = spawn(process.execPath, ['--input-type=module', '-e', SERVER, 'ok'], { env: { PATH: process.env.PATH, HOME: home, PORT: await freePort() }, stdio: ['ignore', 'pipe', 'ignore'] });
    t.after(() => { bystander.kill('SIGKILL'); rmSync(home, { recursive: true, force: true }); });
    await once(bystander.stdout, 'data');
    const { fx, r } = await verified(t, shared('ok', { levels: [1] }));
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    await gone(serverPids(fx));
    assert.equal(bystander.exitCode, null);
    assert.equal(alive(bystander.pid), true);
  });

  // Service / edge
  test('should leave no server process when the item fails with many users', async t => {
    const { fx, r } = await verified(t, shared('busy'));
    assert.equal(r.code, 1);
    await gone(serverPids(fx));
  });

  // Service / edge
  test('should start the service of an item when the profile flag is false', async t => {
    const fx = makeRepo(t, { files: FILES, env: { ...ENV, VERIFY_PROFILE_ENABLED: 'false', PORT: await freePort() } });
    const r = await fx.verify(goodPlan([greet('AC1', { run: 'node client.mjs', expect: 'saved', service: service('ok') })]));
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out.failed));
  });

  // Service / fail
  test('should fail with the last line when the service ends before it is ready', async t => {
    const entry = shared('ok', {}, { service: { run: 'echo "port 4010 is in use"; exit 1', ready: 'false' } });
    const { fx, r } = await verified(t, entry);
    assert.equal(r.code, 1);
    assert.ok(r.out.failed[0].why.includes('the service ended before it was ready: port 4010 is in use'), JSON.stringify(r.out.failed));
    assert.match(fx.section('AC1'), /^result: fail$/m);
  });
});
