// Tests for settings.mjs: loadSettings on this repo and on temp roots with one bad key (ADR 0035).
// Run: node --test tools/exam/settings.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SettingsError, loadSettings } from './settings.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GOOD = Object.freeze({
  model: 'model-x', runsPerCase: 3, maxTurns: 15, practiceMin: 3, hiddenCount: 2, costMaxUsd: 20.5, concurrency: 4, examRepo: 'owner/exam',
  judged: ['skills/**'], locked: ['evals/**'],
  loop: { linesMax: 60, candidatesMax: 3, costMaxUsd: 20 }, textCapBytes: 1000, textRoomBytes: 200,
});
const TEMP = [];
after(() => { for (const d of TEMP) rmSync(d, { recursive: true, force: true }); });

/** A temp root whose settings.json holds text (null: no file). */
function rootWith(text) {
  const root = mkdtempSync(join(tmpdir(), 'exam-settings-'));
  TEMP.push(root);
  mkdirSync(join(root, 'tools', 'exam'), { recursive: true });
  if (text !== null) writeFileSync(join(root, 'tools', 'exam', 'settings.json'), text);
  return root;
}
const load = o => loadSettings(rootWith(JSON.stringify(o)));
const refuses = (o, key) => assert.throws(() => load(o), e => e instanceof SettingsError && e.message.includes(key), `${key}: ${JSON.stringify(o[key])}`);

describe('exam settings', () => {
  // Model / happy
  it('should name one fixed model and lock the exam files when this repo is read', () => {
    const s = loadSettings(ROOT);
    assert.match(s.model, /^claude-opus-5-6$/);
    for (const glob of ['skills/**', 'rules/*.md']) assert.ok(s.judged.includes(glob), glob);
    for (const glob of ['evals/**', 'tools/exam/**', '.claude/settings.json', '.github/workflows/exam-*.yml']) assert.ok(s.locked.includes(glob), glob);
  });

  // Limits / happy
  it('should hold the limits of a loop round and the text cap when this repo is read', () => {
    const s = loadSettings(ROOT);
    assert.deepEqual(s.loop, { linesMax: 60, candidatesMax: 3, costMaxUsd: 20 });
    assert.ok(s.textCapBytes > 100_000 && s.textCapBytes < 1_000_000, String(s.textCapBytes));
  });

  // Room / happy
  it('should leave 2,000 bytes for an add and judge the text of the proposer when this repo is read', () => {
    const s = loadSettings(ROOT);
    assert.equal(s.textRoomBytes, 2000);
    assert.ok(s.judged.includes('.claude/skills/improve/**'));
  });

  // Limits / fail
  it('should throw naming loop when one of its limits is missing, unknown or out of range', () => {
    const { loop } = GOOD;
    const bad = [null, [], 'x', {}, { ...loop, linesMax: 0 }, { ...loop, linesMax: 1.5 }, { ...loop, candidatesMax: 0 }, { ...loop, candidatesMax: '3' }, { ...loop, costMaxUsd: 0 },
      { ...loop, costMaxUsd: '20' }, { ...loop, more: 1 }, { linesMax: 60, candidatesMax: 3 }];
    for (const v of bad) refuses({ ...GOOD, loop: v }, 'loop');
    assert.equal(load({ ...GOOD, loop: { linesMax: 1, candidatesMax: 1, costMaxUsd: 0.5 } }).loop.costMaxUsd, 0.5);
  });

  // Model / happy
  it('should return every key as written when all keys are valid', () => {
    assert.deepEqual({ ...load(GOOD) }, GOOD);
  });

  // Model / fail
  it('should throw naming the key when a required key is missing', () => {
    for (const key of Object.keys(GOOD)) {
      const o = { ...GOOD };
      delete o[key];
      refuses(o, key);
    }
  });

  // Model / fail
  it('should throw naming the key when a key is unknown', () => {
    refuses({ ...GOOD, modle: 'x' }, 'modle');
  });

  // Model / edge
  it('should throw naming the key when a value has the wrong type or range', () => {
    const bad = {
      model: ['', 3, null], runsPerCase: [0, 1.5, '3', -1], maxTurns: [0, 2.5, '15'], practiceMin: [0, '3'], hiddenCount: [0, 0.5],
      costMaxUsd: [0, -1, '20', null], concurrency: [0, 9, 1.5, '4'], examRepo: ['', 'noslash', 'a/b/c', 7],
      judged: [[], 'skills/**', [''], [1]], locked: [[], 'evals/**', [''], [null]],
      textCapBytes: [0, 1.5, '9', null], textRoomBytes: [0, 1.5, '9', null],
    };
    for (const [key, values] of Object.entries(bad)) for (const v of values) refuses({ ...GOOD, [key]: v }, key);
  });

  // Model / edge
  it('should accept the limits when concurrency is 1 or 8 and the counts are 1', () => {
    for (const concurrency of [1, 8]) assert.equal(load({ ...GOOD, concurrency }).concurrency, concurrency);
    const s = load({ ...GOOD, runsPerCase: 1, maxTurns: 1, practiceMin: 1, hiddenCount: 1, costMaxUsd: 0.01 });
    assert.deepEqual([s.runsPerCase, s.maxTurns, s.practiceMin, s.hiddenCount, s.costMaxUsd], [1, 1, 1, 1, 0.01]);
  });

  // Model / fail
  it('should throw a SettingsError when the file is missing, not JSON or not an object', () => {
    for (const text of [null, '{', '[]', 'null', '3']) assert.throws(() => loadSettings(rootWith(text)), SettingsError, String(text));
  });
});
