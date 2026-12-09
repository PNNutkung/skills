// runDir gives each collect its own run folder, also when two collects of the same branch start in the same millisecond
// (two test files run at once on a fast CI runner shared one folder, and one test saw the other's report.html).
// flags: none.
import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { runDir } from './collect.mjs';

describe('runDir', () => {
  it('should give two different new folders when the same branch is collected twice in the same millisecond', () => {
    const stamp = mock.method(Date.prototype, 'toISOString', () => '2026-01-01T00:00:00.000Z');
    try {
      const a = runDir('rundir-test-same-ms');
      const b = runDir('rundir-test-same-ms');
      assert.notEqual(a, b);
      assert.ok(existsSync(a) && existsSync(b));
    } finally { stamp.mock.restore(); }
  });
});
