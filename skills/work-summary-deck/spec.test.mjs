// spec.mjs: the checks a deck spec must pass before build_deck.py turns it into slides.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSpec, LIMITS } from './spec.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const EXAMPLE = join(HERE, 'example-spec.json');
const example = () => JSON.parse(readFileSync(EXAMPLE, 'utf8'));
const cli = file => spawnSync(process.execPath, [join(HERE, 'spec.mjs'), 'check', '--spec', file], { encoding: 'utf8' });

test('should pass when the spec is the shipped example', () => {
  assert.deepEqual(checkSpec(example()), []);
});

test('should name the empty cell when a tickets row has no benefit', () => {
  const spec = example();
  spec.slides[3].rows[0].benefit = '  ';
  assert.deepEqual(checkSpec(spec), ['slides[3].rows[0].benefit is empty']);
});

test('should ask for a source when a metrics row has none', () => {
  const spec = example();
  delete spec.slides[0].rows[1].source;
  assert.deepEqual(checkSpec(spec), ['slides[0].rows[1].source is empty']);
});

test('should ask for the not-additive note when a flow slide has no note', () => {
  const spec = example();
  delete spec.slides[1].note;
  const errors = checkSpec(spec);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /^slides\[1\]\.note .*not additive/);
});

test('should refuse when a tickets slide has more rows than fit', () => {
  const spec = example();
  const row = spec.slides[3].rows[0];
  spec.slides[3].rows = Array.from({ length: LIMITS.rows.tickets + 1 }, () => ({ ...row }));
  assert.deepEqual(checkSpec(spec), [`slides[3] has ${LIMITS.rows.tickets + 1} rows; split it, ${LIMITS.rows.tickets} rows a slide at most`]);
});

test('should give the length and the limit when a cell is too long', () => {
  const spec = example();
  spec.slides[3].rows[1].what = 'x'.repeat(LIMITS.cell.what + 1);
  assert.deepEqual(checkSpec(spec), [`slides[3].rows[1].what is ${LIMITS.cell.what + 1} characters; shorten it to ${LIMITS.cell.what} or fewer`]);
});

test('should refuse when a flow slide has one step or a total bar with no length', () => {
  const spec = example();
  spec.slides[1].steps = spec.slides[1].steps.slice(0, 1);
  spec.slides[1].total.beforeValue = 0;
  assert.deepEqual(checkSpec(spec), [
    'slides[1].steps has 1 steps; use 2 to 4',
    'slides[1].total needs beforeValue above 0 and afterValue 0 or more (the bar lengths)',
  ]);
});

test('should refuse when the kind is unknown or the source and slides are missing', () => {
  assert.deepEqual(checkSpec({ source: 'x', slides: [{ kind: 'pie', title: 't' }] }), ['slides[0].kind must be one of metrics, flow, categories, tickets, next']);
  assert.deepEqual(checkSpec({}), ['source is empty', 'slides must be a non-empty list']);
  assert.deepEqual(checkSpec([]), ['the spec must be a JSON object']);
});

test('should exit 0, 1 and 2 when the CLI reads a good spec, a bad spec and no file', () => {
  const dir = mkdtempSync(join(tmpdir(), 'wsd-spec-'));
  const good = cli(EXAMPLE);
  assert.equal(good.status, 0, good.stdout);
  assert.deepEqual(JSON.parse(good.stdout), { ok: true, slides: 5, errors: [] });
  const bad = join(dir, 'bad.json');
  writeFileSync(bad, JSON.stringify({ source: 'x', slides: [{ kind: 'next', title: 't', rows: [] }] }));
  const r = cli(bad);
  assert.equal(r.status, 1);
  assert.deepEqual(JSON.parse(r.stdout).errors, ['slides[0].rows is empty']);
  const missing = cli(join(dir, 'nope.json'));
  assert.equal(missing.status, 2);
  assert.match(JSON.parse(missing.stdout).errors[0], /^cannot read /);
});

test('should name the field when a category has no result, too many bullets or a long bullet', () => {
  const spec = example();
  const cat = spec.slides[2];
  delete cat.items[0].result;
  cat.items[1].did = Array.from({ length: LIMITS.categories.did + 1 }, () => 'x');
  cat.items[1].did[0] = 'y'.repeat(LIMITS.categories.bullet + 1);
  assert.deepEqual(checkSpec(spec), [
    'slides[2].items[0].result is empty',
    `slides[2].items[1].did has ${LIMITS.categories.did + 1} bullets; use 1 to ${LIMITS.categories.did}`,
    `slides[2].items[1].did[0] is ${LIMITS.categories.bullet + 1} characters; shorten it to ${LIMITS.categories.bullet} or fewer`,
  ]);
});

test('should refuse when a categories slide has no items or more cards than fit', () => {
  const spec = example();
  const one = spec.slides[2].items[0];
  spec.slides[2].items = [];
  assert.deepEqual(checkSpec(spec), ['slides[2].items is empty']);
  spec.slides[2].items = Array.from({ length: LIMITS.categories.items + 1 }, () => ({ ...one }));
  assert.deepEqual(checkSpec(spec), [`slides[2] has ${LIMITS.categories.items + 1} categories; split it, ${LIMITS.categories.items} a slide at most`]);
});

test('should ask for a source and a short value when a category impact has neither', () => {
  const spec = example();
  const m = spec.slides[2].items[0].impact[0];
  delete m.source;
  m.value = 'z'.repeat(LIMITS.categories.value + 1);
  assert.deepEqual(checkSpec(spec), [
    'slides[2].items[0].impact[0].source is empty',
    `slides[2].items[0].impact[0].value is ${LIMITS.categories.value + 1} characters; shorten it to ${LIMITS.categories.value} or fewer`,
  ]);
  spec.slides[2].items[0].impact = [m, m, m];
  assert.deepEqual(checkSpec(spec), [`slides[2].items[0].impact must be a list of ${LIMITS.categories.impacts} items at most`]);
});

test('should name the ticket when notesNoTickets is on and the notes cite a key or a ticket number', () => {
  const spec = example();
  spec.slides[2].notes = 'Done in DEMO-105; see 105 too. A 9-chart report took 197 s.';
  assert.deepEqual(checkSpec(spec), ['slides[2].notes names a ticket (DEMO-105, 105); notesNoTickets is on']);
  spec.notesNoTickets = false;
  assert.deepEqual(checkSpec(spec), []);
});

test('should refuse when the speaker notes are too long', () => {
  const spec = example();
  const line = 'n'.repeat(99);
  spec.slides[1].notes = Array.from({ length: Math.ceil((LIMITS.notes + 1) / 100) }, () => line).join('\n').slice(0, LIMITS.notes + 1);
  assert.deepEqual(checkSpec(spec), [`slides[1].notes is ${LIMITS.notes + 1} characters; shorten it to ${LIMITS.notes} or fewer`]);
});

test('should ask for one sentence a line when a speaker-notes line runs on', () => {
  const spec = example();
  spec.slides[0].notes = `Title\n\n${'w'.repeat(LIMITS.notesLine + 1)}`;
  assert.deepEqual(checkSpec(spec), [`slides[0].notes line 3 is ${LIMITS.notesLine + 1} characters; put one sentence a line, ${LIMITS.notesLine} at most`]);
});

test('should refuse when a bridge line is too long', () => {
  const spec = example();
  spec.slides[0].bridge = 'b'.repeat(LIMITS.bridge + 1);
  assert.deepEqual(checkSpec(spec), [`slides[0].bridge is ${LIMITS.bridge + 1} characters; shorten it to ${LIMITS.bridge} or fewer`]);
});
