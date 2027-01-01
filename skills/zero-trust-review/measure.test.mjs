// measure.mjs: the names of the three roles and the price of a cache read (ADR 0053, D11).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('./measure.mjs', import.meta.url));

/** a transcript dir with one agent per [label, usage], started one second after each other */
function transcripts(t, agents) {
  const dir = mkdtempSync(join(tmpdir(), 'measure-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  agents.forEach(([label, usage = { input_tokens: 1 }], i) => {
    const row = { timestamp: `2027-01-01T00:00:0${i}.000Z`, message: { id: `m${i}`, role: 'assistant', usage, content: [] } };
    writeFileSync(join(dir, `agent-${i}.jsonl`), `${JSON.stringify(row)}\n`);
    writeFileSync(join(dir, `agent-${i}.meta.json`), JSON.stringify({ description: label }));
  });
  return dir;
}
const measure = async dir => (await import('./measure.mjs')).measureDir(dir);

// Measure / happy
test('should give test-writer, code-driver and judge their own nodes when the labels name these roles', async t => {
  const m = await measure(transcripts(t, [['test-writer:a'], ['test-writer:a:findings'], ['code-driver:a'], ['judge']]));
  assert.deepEqual(m.agents.map(a => [a.label, a.node]), [['test-writer:a', 'test-writer'], ['test-writer:a:findings', 'test-writer'], ['code-driver:a', 'code-driver'], ['judge', 'judge']]);
  assert.deepEqual(m.by, { 'test-writer': 2, 'code-driver': 1, judge: 1 });
});

// Measure / happy
test('should count a cache read as 0.05 of an input token when an agent read the cache', async t => {
  const m = await measure(transcripts(t, [['reviewer:a', { input_tokens: 100, output_tokens: 10, cache_creation_input_tokens: 40, cache_read_input_tokens: 1000 }], ['fixer:a', { cache_read_input_tokens: 2000 }]]));
  assert.deepEqual(m.agents.map(a => a.units), [250, 100]);
  assert.equal(m.units, 350);
});

// Measure / fail
test('should count no reviewer when the run holds only the rounds of the test writer after the final gate', async t => {
  const m = await measure(transcripts(t, [['test-writer:a:final'], ['test-writer:a:final2']]));
  assert.deepEqual(m.by, { 'test-writer': 2 });
});

// Measure / edge
test('should count an agent as reviewer when its label only starts like a new role', async t => {
  const m = await measure(transcripts(t, [['judgement'], ['test-writers:a'], ['code-drivers'], ['something:a']]));
  assert.deepEqual(m.by, { reviewer: 4 });
});

// Measure / edge
test('should name the date and both cache read ratios in runs.md when a cache read counts 0.05', async t => {
  const m = await measure(transcripts(t, [['judge', { cache_read_input_tokens: 200 }]]));
  assert.equal(m.units, 10);
  const lines = readFileSync(new URL('./runs.md', import.meta.url), 'utf8').split('\n');
  const said = lines.filter(l => l.includes('2027-01-01') && /\b0\.05(?!\d)/.test(l) && /\b0\.1(?!\d)/.test(l));
  assert.equal(said.length > 0, true, 'no line of runs.md holds 2027-01-01, 0.05 and 0.1');
});

// Measure / happy
// allow: Blank Measure
test('should print the roles and the new units in the runs.md line when measure.mjs runs on a transcript dir', t => {
  const dir = transcripts(t, [['test-writer:a', { cache_read_input_tokens: 100000 }], ['code-driver:a', { cache_read_input_tokens: 100000 }], ['judge', { cache_read_input_tokens: 100000 }]]);
  const r = spawnSync(process.execPath, [CLI, dir, 'abc12345', 'standard'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /\| abc12345 \| standard \| test-writer 1, code-driver 1, judge 1 \(=3\) \| 15k units, 0 calls \|/);
});
