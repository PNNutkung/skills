// node --test skills/branch-summary/why-fuzz.test.mjs
// Fuzz (ADR 0015 Fuzz): random markdown into the why check and the source merge; they never throw and return only ok or problems.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { checkReport } from './build-report.mjs';
import { linkedRefs, mergeSources, parseVerify, providerOf, renderDodParts, renderWhy, resolveConflicts } from './why-sources.mjs';

// Seeded PRNG (mulberry32), so a failure prints a seed that replays it.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FRAGMENTS = [
  '# Title', '**Branch**: `b` | **Base**: `main`', '## Summary', '## Test Coverage', '## Why', '## Expected outcome', '## If we do nothing',
  '## How we know', '## ทำไม (Why)', '## ผลที่คาดหวัง (Expected outcome)', '### Why', '## Diagrams', '**Why**: x', '**Why**:',
  '**Expected outcome**: not measurable: docs', '**If we do nothing**: unknown:', '**How we know**: tests', 'unknown: ask', 'unknown:',
  'not measurable:', 'not measurable: docs', '| Metric | Today | Target |', '|---|---|---|', '| a | 0 | 1 |', '| a | | |', '<!-- c -->',
  '<!--', '```', '~~~', '```mermaid', '', 'text </script>', '﻿', '#', '##', '**', '| x |', 'closes #12', '!7', 'PROJ-1', '\r',
];

function randomText(next, max = 24) {
  const n = Math.floor(next() * max);
  const out = [];
  for (let i = 0; i < n; i++) out.push(next() < 0.9 ? FRAGMENTS[Math.floor(next() * FRAGMENTS.length)] : String.fromCharCode(Math.floor(next() * 0x2fff)));
  return out.join(next() < 0.2 ? '\r\n' : '\n');
}

const SEED = Number(process.env.FUZZ_SEED) || 20261201;

describe('Fuzz', () => {
  test('should never throw and return ok exactly when nothing is missing or wrong when random markdown is checked', () => {
    const next = rng(SEED);
    for (let i = 0; i < 2000; i++) {
      const text = randomText(next);
      for (const opts of [{ why: true }, { why: true, tw: null }]) {
        let r;
        assert.doesNotThrow(() => { r = checkReport(text, opts); }, `seed ${SEED} case ${i}`);
        assert.equal(typeof r.ok, 'boolean');
        assert.ok(Array.isArray(r.missing) && r.missing.every(m => typeof m === 'string'));
        assert.ok(Array.isArray(r.problems) && r.problems.every(m => typeof m === 'string'));
        assert.equal(r.ok, r.missing.length === 0 && r.problems.length === 0, `seed ${SEED} case ${i}:\n${text}`);
      }
    }
  });

  test('should never throw and keep the result shape when random sources are merged, resolved and rendered', () => {
    const next = rng(SEED + 1);
    for (let i = 0; i < 1500; i++) {
      const sources = Array.from({ length: Math.floor(next() * 5) }, (_, k) => ({
        name: `s${k}`, kind: ['pr', 'issue', 'adr', 'verify', 'commits', undefined][Math.floor(next() * 6)],
        updatedAt: next() < 0.5 ? null : new Date(Math.floor(next() * 4e12)).toISOString(), body: randomText(next, 16),
      }));
      let m, r, text;
      assert.doesNotThrow(() => {
        m = mergeSources(sources);
        r = resolveConflicts(m, { interactive: next() < 0.5 });
        text = renderWhy(r, { lang: next() < 0.5 ? 'en' : 'th' }) + renderDodParts({ items: [{ id: 'A', text: randomText(next, 3) }] });
        linkedRefs({ prBody: randomText(next, 8), branch: randomText(next, 3) });
        providerOf(randomText(next, 2));
        parseVerify(randomText(next, 12));
      }, `seed ${SEED} case ${i}`);
      assert.deepEqual(Object.keys(m.sections), ['why', 'outcome', 'cost', 'how']);
      assert.ok(Array.isArray(m.conflicts) && Array.isArray(m.missing));
      assert.equal(typeof text, 'string');
    }
  });

  test('should never throw when the inputs are not text or not lists', () => {
    for (const bad of [undefined, null, 7, {}, [], [null, 3, 'x'], { sections: 5, conflicts: 'x' }]) {
      assert.doesNotThrow(() => {
        checkReport(bad, { why: true });
        mergeSources(bad);
        resolveConflicts(bad, { interactive: false });
        renderWhy(bad);
        renderDodParts(bad ?? undefined);
        parseVerify(bad);
      }, String(bad));
    }
  });
});
