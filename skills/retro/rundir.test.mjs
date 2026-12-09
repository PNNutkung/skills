// runDir gives each collect its own run folder, also when two collects of the same branch start in the same millisecond
// (two test files run at once on a fast CI runner shared one folder, and one test saw the other's report.html).
// flags: none.
import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { runDir } from './collect.mjs';

describe('runDir', () => {
  it('should give the plain name, then the name with -2, when the same branch is collected twice in the same millisecond', () => {
    const stamp = mock.method(Date.prototype, 'toISOString', () => '2026-01-01T00:00:00.000Z');
    try {
      const slug = `rundir-test-${process.pid}-${Math.random().toString(36).slice(2)}`;
      const a = runDir(slug);
      const b = runDir(slug);
      assert.ok(a.endsWith(`${slug}-2026-01-01T00-00-00-000Z`));
      assert.equal(b, `${a}-2`);
      assert.ok(existsSync(a) && existsSync(b));
    } finally { stamp.mock.restore(); }
  });
});
