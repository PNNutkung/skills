// The signals of the old retros in this repo (ADR 0040). These tests read real data, so the Kill check does not fit them.
// Run: node --test tools/improve/imported.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseLog, parseSignals, rowKey } from './format.mjs';

const read = name => readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'retro', name), 'utf8');

describe('the signals of the old retros', () => {
  const { signals, errors } = parseSignals(read('signals.jsonl')), old = signals.filter(s => s.date < '2026-12-25' && !s.asked);

  // allow: Kill SigOld
  // SigOld / happy
  it('should be 99 good lines with a proof when the file is read', () => {
    assert.deepEqual(errors, []);
    assert.equal(old.length, 99);
  });

  // allow: Kill SigOld
  // SigOld / fail
  it('should hold no private text when the file is read', () => {
    assert.deepEqual(errors.filter(e => e.why.startsWith('private')), []);
    for (const s of signals) assert.doesNotMatch(s.text, /\bNut\b|transcript:/, s.proof);
  });

  // allow: Kill SigOld
  // SigOld / edge
  it('should belong to a row of the log when the date and the work are compared', () => {
    const rows = new Set(parseLog(read('log.md')).map(rowKey));
    assert.deepEqual(old.filter(s => !rows.has(rowKey(s))), []);
  });
});
