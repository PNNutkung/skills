// Fuzz (ADR 0052): random plan values and texts never make the pure parts throw, a percentile is always one of the times, and a
// verdict never breaks its section. Seeded, so a failure repeats.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issueCases } from './bugs.mjs';
import { applyReasons } from './cases.mjs';
import { markedSections } from './marker.mjs';
import { checkReal, checkTries, stackTrace } from './real.mjs';
import { openTries, trySection, withVerdict } from './tries.mjs';
import { checkUse, percentile } from './users.mjs';

let seed = 0x1a2b3c4d;
const rand = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 2 ** 32; };
const pick = a => a[Math.floor(rand() * a.length)];
const many = (n, make) => Array.from({ length: Math.floor(rand() * n) }, make);
const RUNS = 500;
const PIECES = ['## ', 'Test cases', '- unit: ', '- e2e: ', '<', '>', ' ', '\n', '\t', '```', 'at ', '(', ')', ':12:3', 'result: ', 'T1', 'Try:T1', 'node --test ', 'npm test', 'é', '\u0000', 'a.mjs', '<!-- verify: written by verify.mjs; sha256:'];
const text = (n = 20) => many(n, () => pick(PIECES)).join('');
const KEYS = ['id', 'kind', 'run', 'ci', 'inside', 'exit', 'next', 'env', 'users', 'alone', 'levels', 'check', 'alive', 'service', 'ready', 'profile', 'once', 'accept', 'slower', 'flag', 'perf', 'tries', 'want', 'at', 'case', 'why'];
const SCALARS = [null, true, false, 0, 1, -1, 1.5, 201, '', 'run', 'remote', 'ci', 'prod', 'A1', 'T1', 'wrong', 'src/a.mjs:30', 'true'];
const json = (depth = 0) => {
  const r = rand();
  if (depth > 2 || r < 0.4) return rand() < 0.3 ? text() : pick(SCALARS);
  if (r < 0.55) return many(4, () => json(depth + 1));
  return Object.fromEntries(many(6, () => [pick(KEYS), json(depth + 1)]));
};
const entry = () => (rand() < 0.2 ? json() : { id: 'AC1', kind: pick(['run', 'remote', 'ci', 'accept']), ...Object.fromEntries(many(6, () => [pick(KEYS.slice(2)), json(1)])) });
const fuzz = fn => { for (let i = 0; i < RUNS; i++) fn(); };
const allTexts = list => { assert.ok(Array.isArray(list)); for (const e of list) assert.equal(typeof e, 'string'); };

// Real / fuzz
test('should give a list of texts and not throw when entries are random', () => {
  fuzz(() => allTexts(checkReal(entry())));
});

// Alone / fuzz
test('should give a list of texts and not throw when the use fields are random', () => {
  fuzz(() => allTexts(checkUse(entry(), { answers: { A1: 'yes' } })));
});

// Tries / fuzz
test('should give a list of texts and not throw when the tries are random', () => {
  fuzz(() => allTexts(checkTries(rand() < 0.3 ? json() : { tries: many(5, () => json(1)) }, ['AC1'])));
});

// Errors / fuzz
test('should give null or one line of the output when the output is random', () => {
  fuzz(() => {
    const output = text(40);
    const got = stackTrace(output);
    if (got !== null) assert.ok(output.split('\n').some(l => l.trim() === got), JSON.stringify(output));
  });
});

// BugIssue / fuzz
test('should name only known levels as missing when the issue text is random', () => {
  fuzz(() => {
    const { missing } = issueCases(rand() < 0.2 ? `## Test cases\n${text(40)}` : text(40));
    for (const level of missing) assert.ok(['unit', 'integration', 'e2e'].includes(level), level);
  });
});

// Unreached / fuzz
test('should keep every row and give a list of texts when the cases of the plan are random', () => {
  const rows = [{ file: 'src/a.mjs', line: 30, text: 'full', case: 'true', runs: [], told: true }];
  fuzz(() => {
    const got = applyReasons(rows, rand() < 0.5 ? json() : many(4, () => json(1)));
    allTexts(got.errors);
    assert.equal(got.rows.length, rows.length);
  });
});

// Finds / fuzz
test('should report only the asked tries when the verify file is random', () => {
  fuzz(() => {
    for (const open of openTries(`## Try:T1\n${text(30)}`, ['T1', 'T2'])) assert.ok(['T1', 'T2'].includes(open.id), open.id);
  });
});

// Finds / fuzz
test('should keep the section intact when the output, the found text and the issue are random', () => {
  fuzz(() => {
    const s = trySection({ id: 'T1', kind: 'wrong', run: 'node a.mjs', want: text() }, { env: 'cloud', run: 'node a.mjs', commit: 'abc1234', output: text(40), code: 1 });
    const out = withVerdict(s, { verdict: pick(['nothing found', 'bug', 'use case']), text: text(), issue: text() });
    assert.equal(markedSections(out).get('Try:T1').intact, true, JSON.stringify(out));
    assert.deepEqual([...markedSections(out).keys()], ['Try:T1']);
  });
});

// Users / fuzz
test('should give one of the times when the times and the percentile are random', () => {
  fuzz(() => {
    const times = [Math.floor(rand() * 1000), ...many(40, () => Math.floor(rand() * 1000))];
    const p = 1 + Math.floor(rand() * 100);
    assert.ok(times.includes(percentile(times, p)), `${p}: ${times.join()}`);
  });
});
