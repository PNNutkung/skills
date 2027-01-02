// The pure part of the run with many users (ADR 0052): who uses a command, the fields of the plan, and the percentile.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkUse, percentile } from './users.mjs';

const WHO = 'AC1: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"';
const BOTH = 'AC1: give users or alone, not both: take out the one that does not fit';
const LEVELS = 'AC1: users.levels must be rising whole numbers from 1 to 200';
const CHECK = 'AC1: users.check is missing: a command that shows that the data is right after the runs';
const ALIVE = 'AC1: users.alive is missing: a command that shows that the system still answers';
const SERVICE = 'AC1: service needs run (starts the server) and ready (exits 0 when it answers)';
const PROFILE = 'AC1: profile takes before, prepare or once, each a text';
const ONCE = 'AC1: profile.once needs the reason why it cannot run again';

const base = { id: 'AC1', kind: 'run', env: 'cloud', run: 'node cli.mjs export' };
const alone = (more = {}) => ({ ...base, alone: 'each person has a file', ...more });
const shared = (users = {}, more = {}) => ({ ...base, users: { check: 'node count.mjs', ...users }, ...more });
const errors = (e, answers = {}) => checkUse(e, { answers });
const service = { run: 'node server.mjs', ready: 'curl -fsS localhost:4010/health' };

// Alone / happy
test('should give no error when an entry says alone in 3 words or names users with a check', () => {
  assert.deepEqual(errors(alone({ alone: 'one person only' })), []);
  assert.deepEqual(errors(shared()), []);
});

// Alone / fail
test('should ask who uses it when an entry has neither users nor alone or a short alone', () => {
  const cases = [base, alone({ alone: 'one person' }), alone({ alone: '' })];
  for (const e of cases) assert.deepEqual(errors(e), [WHO], JSON.stringify(e));
});

// NotBoth / happy
test('should say to give one of the two when an entry has users and alone', () => {
  for (const text of ['each person has a file', 'me', '']) assert.deepEqual(errors(shared({}, { alone: text })), [BOTH], JSON.stringify(text));
});

// NotBoth / fail
test('should also name the missing check when an entry has alone and users without one', () => {
  assert.deepEqual(errors(shared({ check: undefined }, { alone: 'each person has a file' })), [BOTH, CHECK]);
});

// NotBoth / edge
test('should ask only for a local run when an entry of another kind has users and alone', () => {
  assert.deepEqual(errors({ id: 'AC1', kind: 'ci', users: { check: 'true' }, alone: 'each person has a file' }), ['AC1: users need a local run: verify.mjs starts them itself, on this machine or a test system']);
});

// Alone / edge
test('should ask nothing when the entry is not of kind run', () => {
  for (const kind of ['ci', 'remote', 'accept']) assert.deepEqual(errors({ id: 'AC1', kind }), [], kind);
});

// Users / fail
test('should refuse users next to flag or perf when an entry holds both', () => {
  for (const more of [{ flag: { name: 'A_ENABLED' } }, { perf: { claim: 'faster' } }]) {
    assert.deepEqual(errors(shared({}, more)), ['AC1: users cannot share an entry with flag or perf']);
  }
});

// Users / happy
test('should give no error when levels rise from 1 to 200', () => {
  for (const levels of [[1, 5, 20], [1], [200], [1, 200]]) assert.deepEqual(errors(shared({ levels })), [], levels.join());
});

// Users / fail
test('should refuse the levels when they do not rise or leave 1 to 200 or are not whole', () => {
  for (const levels of [[0, 5], [1, 201], [5, 5], [20, 5], [1.5], ['5'], 5]) {
    assert.deepEqual(errors(shared({ levels })), [LEVELS], JSON.stringify(levels));
  }
});

// Users / fail
test('should ask for the data check when users has no check text', () => {
  for (const check of [undefined, '', 1]) assert.deepEqual(errors(shared({ check })), [CHECK], String(check));
});

// Service / fail
test('should ask for alive when users run against a service without it', () => {
  assert.deepEqual(errors(shared({}, { service })), [ALIVE]);
});

// Service / happy
test('should give no error when a service has run, ready and alive, or an alone entry has a service', () => {
  assert.deepEqual(errors(shared({ alive: 'curl -fsS localhost:4010/health' }, { service })), []);
  assert.deepEqual(errors(alone({ service })), []);
});

// Service / fail
test('should refuse the service when run or ready is not a text', () => {
  const bad = [{ run: 'node server.mjs' }, { ready: 'curl x' }, { run: 1, ready: 'curl x' }, 'node server.mjs'];
  for (const s of bad) assert.deepEqual(errors(shared({ alive: 'curl x' }, { service: s })), [SERVICE], JSON.stringify(s));
});

// Place / fail
test('should refuse many users when the environment is named production, prod or live in any case', () => {
  assert.deepEqual(errors(shared({}, { env: 'prod' })), ['AC1: many users at once never run on "prod": use this machine or a test system']);
  for (const env of ['production', 'live', 'PROD', 'Production', 'Live']) {
    const got = errors(shared({}, { env }));
    assert.equal(got.length, 1, env);
    assert.match(got[0], /^AC1: many users at once never run on ".+": use this machine or a test system$/);
  }
});

// Place / edge
test('should give no error when the name only holds prod or one person runs on prod', () => {
  assert.deepEqual(errors(shared({}, { env: 'preprod-test' })), []);
  assert.deepEqual(errors(alone({ env: 'prod' })), []);
});

// Once / happy
test('should give no error when profile holds before, prepare or a once reason of 3 words', () => {
  for (const profile of [{ before: 'node old.mjs' }, { prepare: 'node seed.mjs' }, { once: 'it sends mail' }]) {
    assert.deepEqual(errors(alone({ profile })), [], JSON.stringify(profile));
  }
});

// Once / fail
test('should refuse profile when a key is unknown or a value is not a text', () => {
  for (const profile of [{ after: 'x' }, { before: 1 }, { prepare: true }]) {
    assert.deepEqual(errors(alone({ profile })), [PROFILE], JSON.stringify(profile));
  }
});

// Once / edge
test('should ask for the reason when once has fewer than 3 words', () => {
  assert.deepEqual(errors(alone({ profile: { once: 'sends mail' } })), [ONCE]);
});

// Accept / happy
test('should give no error when the accepted answer id is in the answers', () => {
  assert.deepEqual(errors(alone({ accept: { slower: 'A7' } }), { A7: 'yes' }), []);
  assert.deepEqual(errors(shared({}, { accept: { users: 'A8' } }), { A8: 'yes' }), []);
});

// Accept / fail
test('should name the accept field and id when the answer is not there', () => {
  assert.deepEqual(errors(alone({ accept: { slower: 'A7' } }), { A8: 'yes' }), ['AC1: accept.slower A7 is not in answers.md']);
  assert.deepEqual(errors(shared({}, { accept: { users: 'A9' } })), ['AC1: accept.users A9 is not in answers.md']);
});

// Users / happy
test('should give the nearest rank value when a percentile is asked', () => {
  const to20 = Array.from({ length: 20 }, (_, i) => i + 1);
  assert.equal(percentile(to20, 95), 19);
  assert.equal(percentile(to20, 50), 10);
  assert.equal(percentile([5], 50), 5);
});

// Users / edge
test('should rank by number and not by text or position when the times are not sorted', () => {
  assert.equal(percentile([100, 9, 20], 50), 20);
  assert.equal(percentile([100, 9, 20], 95), 100);
});
