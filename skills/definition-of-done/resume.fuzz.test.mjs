// Property tests for the pure parts of resume.mjs (ADR 0020 A12): pickRun and slugOf, on inputs from a seeded PRNG (no deps, same inputs every run).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickRun, slugOf } from './resume.mjs';

function prng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SEED = 20201203;
const ROUNDS = 400;
const int = (rnd, lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const pick = (rnd, list) => list[int(rnd, 0, list.length - 1)];
const SLUG_HEAD = 'abcdefghijklmnopqrstuvwxyz0123456789', SLUG_TAIL = SLUG_HEAD + '-';
const FROM = Date.parse('2000-01-01T00:00:00.000Z'), TO = Date.parse('2099-12-31T23:59:59.999Z');
function slug(rnd, max = 64) {
  let s = pick(rnd, [...SLUG_HEAD]);
  const len = int(rnd, 0, Math.min(max, 64) - 1);
  for (let i = 0; i < len; i++) s += pick(rnd, [...SLUG_TAIL]);
  return s;
}
const isoName = ms => new Date(ms).toISOString().replaceAll(':', '-');
const folderName = (s, ms, pid) => `${s}-${isoName(ms)}-${pid}`;

// ResumeSearch / edge
test('should pick only a run of the asked slug and of the same repo or no repo, and the latest of them, when candidates are random', () => {
  const rnd = prng(SEED);
  const slugs = ['csv', 'csv-export', 'report', 'a'], repos = ['/r/one', '/r/two', '/r/three', null];
  for (let round = 0; round < ROUNDS; round++) {
    const used = new Set(), list = [];
    const count = int(rnd, 0, 12);
    for (let i = 0; i < count; i++) {
      let ms; do ms = int(rnd, FROM, TO); while (used.has(ms));
      used.add(ms);
      list.push({ run: `/base/run-${round}-${i}`, slug: pick(rnd, slugs), repo: pick(rnd, repos), started: new Date(ms).toISOString() });
    }
    const want = { slug: pick(rnd, slugs), repo: pick(rnd, repos.filter(Boolean)) };
    const eligible = list.filter(c => c.slug === want.slug && (c.repo === want.repo || c.repo === null));
    const got = pickRun(list, want);
    const ctx = JSON.stringify({ round, want, list });
    if (!eligible.length) { assert.equal(got, null, ctx); continue; }
    assert.ok(got, ctx);
    assert.equal(got.slug, want.slug, ctx);
    assert.ok(got.repo === want.repo || got.repo === null, ctx);
    const latest = Math.max(...eligible.map(c => Date.parse(c.started)));
    assert.equal(Date.parse(got.started), latest, ctx);
    assert.ok(eligible.some(c => c.run === got.run), ctx);
  }
});

// ResumeSearch / happy
test('should read back the slug when a folder name is built from a random valid slug, time and pid', () => {
  const rnd = prng(SEED + 1);
  for (let round = 0; round < ROUNDS * 5; round++) {
    const s = slug(rnd), name = folderName(s, int(rnd, FROM, TO), int(rnd, 1, 4194304));
    assert.equal(slugOf(name), s, name);
  }
});

// OtherSlug / edge
test('should return null when the folder name is random junk or a broken run folder name', () => {
  const rnd = prng(SEED + 2);
  const junkChars = [...'abcxyzABCXYZ0189-_.:/ TZ'];
  for (let round = 0; round < ROUNDS * 5; round++) {
    // shorter than any run folder name (1 slug char + '-' + 24 time chars + '-' + 1 pid digit = 28)
    let junk = '';
    for (let i = 0, len = int(rnd, 0, 27); i < len; i++) junk += pick(rnd, junkChars);
    assert.equal(slugOf(junk), null, JSON.stringify(junk));
  }
  for (let round = 0; round < ROUNDS; round++) {
    const s = slug(rnd, 20), ms = int(rnd, FROM, TO), pid = int(rnd, 1, 99999), time = isoName(ms);
    const broken = [
      `${s}-${time}`, // no pid
      `${s}-${pid}`, // no time
      `${s}-${time}-${pid}x`, // pid not a number
      `${s}-${new Date(ms).toISOString()}-${pid}`, // ':' kept in the time
      `${s.toUpperCase()}X-${time}-${pid}`, // upper case slug
      `-${s}-${time}-${pid}`, // slug starts with '-'
      `${s}/${time}-${pid}`, // a path, not a name
      `${time}-${pid}`, // no slug
    ];
    for (const name of broken) assert.equal(slugOf(name), null, name);
  }
});
