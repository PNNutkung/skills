// Fuzz (seeded): random records never make review.mjs throw, and an open verdict never hides an unreviewed product commit (ADR 0034).
// Run: node --test skills/dev-workflow/review.fuzz.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isProduct, judgeReview, parseReview } from './review.mjs';

/** a fresh seeded generator per test, so no test depends on which ran before it */
function random(seed) {
  const rand = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 2 ** 32; };
  const int = n => Math.floor(rand() * n);
  const pick = a => a[int(a.length)];
  const many = (n, f) => Array.from({ length: int(n) }, f);
  return { rand, int, pick, many };
}
const RUNS = 2000;
const hex = i => i.toString(16).padStart(2, '0').repeat(20);
const FILES = ['src/a.js', 'SKILL.md', 'docs/x.md', 'README.md', 'a.test.mjs', 'package.json'];
const KEYS = ['reviews', 'commit', 'reviewer', 'findings', 'noFindings', 'skipped', 'id', 'severity', 'title', 'state', 'commits', 'answer', 'reason', 'x', '__proto__', 'toString'];
const ATOMS = [null, true, false, 0, -1, 1.5, '', ' ', 'A1', 'F1', 'high', 'low', 'fixed', 'kept', 'accepted', 'refuted', hex(1).slice(0, 7), 'é', '\u0000', 'constructor'];
const ANSWERS = { A1: 'A: keep it', A2: 'x' };

const shape = (g, depth = 0) => {
  const k = depth > 3 ? 0 : g.int(3);
  if (k === 0) return g.pick(ATOMS);
  if (k === 1) return g.many(4, () => shape(g, depth + 1));
  return Object.fromEntries(g.many(6, () => [g.pick(KEYS), shape(g, depth + 1)]));
};
const history = g => Array.from({ length: 1 + g.int(6) }, (_, i) => ({ sha: hex(i + 1), parents: i ? [hex(i)] : [], files: g.many(3, () => g.pick(FILES)) }));
/** a record that is close to valid, so the judge is reached and often opens */
const record = (g, commits) => {
  let n = 0, at = 0;
  const id = () => g.pick(commits).sha.slice(0, 7 + g.int(4));
  const finding = () => {
    const state = g.pick(['fixed', 'fixed', 'accepted', 'kept', 'refuted']);
    return { id: `F${++n}`, severity: state === 'kept' ? 'low' : g.pick(['critical', 'high', 'medium', 'low']), title: 't', state,
      ...(state === 'fixed' ? { commits: [commits[g.int(commits.length)].sha.slice(0, 7), ...g.many(3, id)] } : state === 'accepted' ? { answer: 'A1' } : { reason: 'because' }) };
  };
  const reviews = Array.from({ length: 1 + g.int(3) }, () => {
    at += g.int(commits.length - at);
    const commit = commits[at].sha.slice(0, 7);
    if (g.rand() < 0.1) return { commit, skipped: 'A1' };
    const findings = g.many(4, finding);
    return { commit, reviewer: 'r', findings, ...(findings.length ? {} : { noFindings: true }) };
  });
  return { reviews };
};
/** one random edit somewhere in a record */
const damage = (g, value) => {
  if (value && typeof value === 'object' && Object.keys(value).length && g.rand() < 0.75) {
    const k = g.pick(Object.keys(value));
    value[k] = damage(g, value[k]);
    return value;
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) { value[g.pick(KEYS)] = shape(g); return value; }
  return shape(g);
};

function run(text, commits) {
  const p = parseReview(text);
  assert.ok(Array.isArray(p.reviews) && Array.isArray(p.errors), text);
  if (p.errors.length) return { parsed: false };
  const r = judgeReview({ reviews: p.reviews, commits, answers: ANSWERS });
  assert.ok(Array.isArray(r.errors) && Array.isArray(r.notes), text);
  assert.equal(r.ok, r.errors.length === 0, text);
  return { parsed: true, ok: r.ok, reviews: p.reviews };
}

// Refuse / edge
test('should never throw and always return arrays when the record is random text', () => {
  const g = random(0x9e3779b9);
  const PIECES = ['{', '}', '[', ']', '"', ':', ',', 'reviews', 'commit', 'findings', 'null', '1', ' ', '\n', '\u0000', 'é'];
  for (let i = 0; i < RUNS; i++) run(g.many(30, () => g.pick(PIECES)).join(''), history(g));
});

// Record / edge
test('should never throw and always return arrays when the record is a random JSON shape', () => {
  const g = random(12345);
  for (let i = 0; i < RUNS; i++) {
    const commits = history(g);
    run(JSON.stringify(shape(g)), commits);
    run(JSON.stringify({ reviews: g.many(4, () => shape(g, 1)) }), commits);
    run(JSON.stringify(damage(g, record(g, commits))), commits);
  }
});

// Delta / edge
test('should list every later product commit as a fix when a random record passes', () => {
  const g = random(777);
  let opened = 0, shut = 0;
  for (let i = 0; i < RUNS * 3; i++) {
    const commits = history(g);
    const text = JSON.stringify(record(g, commits));
    const r = run(text, commits);
    if (!r.parsed) continue;
    if (!r.ok) { shut++; continue; }
    opened++;
    const last = commits.findIndex(c => c.sha.startsWith(r.reviews.at(-1).commit));
    const fixes = r.reviews.flatMap(x => x.findings ?? []).flatMap(f => f.commits ?? []);
    for (const c of commits.slice(last + 1)) {
      if (c.files.some(isProduct)) assert.ok(fixes.some(f => c.sha.startsWith(f)), `${c.sha.slice(0, 7)} passed unseen: ${text} ${JSON.stringify(commits)}`);
    }
  }
  assert.ok(opened > 50 && shut > 50, `the generator must reach both verdicts: ${opened} open, ${shut} shut`);
});
