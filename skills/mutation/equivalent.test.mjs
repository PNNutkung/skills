// Unit and fuzz tests for equivalent.mjs (ADR 0011 Interface, A16): the file mutation-equivalent.json = {"schema": 1, "marks": [{id, file, line, reason, judge}]}.
// API these tests fix (the Interface names only addMarks): parseMarks(text) -> marks (throws on anything else), readMarks(path) -> marks ([] when the file
// is missing), addMarks(path, marks, result) adds marks to the file or throws and leaves the file as it was, applyMarks(mutants, marks) -> new mutant list where
// a survivor whose id has a mark is `equivalent`. Each may be sync or async.
import { describe, it, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { attempt, pick, rng, tempDir } from './fixtures/repo.mjs';
import { addMarks, applyMarks, carryMarks, main as equivalentCli, parseMarks, readMarks } from './equivalent.mjs';

const REASON = 'no input can tell the two regexes apart here';
const mutant = (id, result, line = 3) => ({ id, file: 'src/a.mjs', line, op: 'const-inc', before: 'x = 1', after: 'x = 2', result });
const RESULT = { available: 3, mutants: [mutant('X-aaaaaaaa', 'survived', 3), mutant('X-bbbbbbbb', 'killed', 4), mutant('X-cccccccc', 'survived', 5)] };
const mark = (id, line, more = {}) => ({ id, file: 'src/a.mjs', line, reason: REASON, judge: 'judge', ...more });
const fileOf = t => join(tempDir(t).dir, 'mutation-equivalent.json');
const doc = path => JSON.parse(readFileSync(path, 'utf8'));
const EDIT = { op: 'const-inc', before: 'x = 1', after: 'x = 2' }; // retro P4: the file keeps the edit a mark marks, so a move can carry it
const kept = (id, line) => mark(id, line, EDIT);

test('should write a schema 1 file holding the mark when a survivor is marked with a long enough reason (EquivJudge happy)', async t => {
  const path = fileOf(t);
  await addMarks(path, [mark('X-aaaaaaaa', 3)], RESULT);
  assert.deepEqual(doc(path), { schema: 1, marks: [kept('X-aaaaaaaa', 3)] });
  assert.deepEqual(await readMarks(path), [kept('X-aaaaaaaa', 3)]);
});

test('should refuse and leave the file unchanged when a marked id is not a survivor of the result (EquivJudge fail)', async t => {
  const path = fileOf(t);
  await addMarks(path, [mark('X-aaaaaaaa', 3)], RESULT);
  const before = readFileSync(path, 'utf8');
  for (const id of ['X-bbbbbbbb', 'X-deadbeef']) { // killed, and not in the result at all
    const r = await attempt(() => addMarks(path, [mark('X-cccccccc', 5), mark(id, 4)], RESULT));
    assert.equal(r.ok, false, `${id} must be refused`);
    assert.match(r.error.message, new RegExp(id));
    assert.equal(readFileSync(path, 'utf8'), before, 'a refused call writes nothing, not even its valid marks');
  }
});

test('should refuse a reason of 19 characters and accept one of 20 when the reason is checked (EquivJudge edge)', async t => {
  const path = fileOf(t);
  const short = await attempt(() => addMarks(path, [mark('X-aaaaaaaa', 3, { reason: 'x'.repeat(19) })], RESULT));
  assert.equal(short.ok, false);
  assert.match(short.error.message, /20/);
  assert.equal(existsSync(path), false, 'nothing written on refusal');
  await addMarks(path, [mark('X-aaaaaaaa', 3, { reason: 'y'.repeat(20) })], RESULT);
  assert.equal(doc(path).marks[0].reason, 'y'.repeat(20));
});

test('should keep earlier marks when a second call adds more (EquivJudge)', async t => {
  const path = fileOf(t);
  await addMarks(path, [mark('X-aaaaaaaa', 3)], RESULT);
  await addMarks(path, [mark('X-cccccccc', 5)], RESULT);
  assert.deepEqual(doc(path).marks.map(m => m.id).sort(), ['X-aaaaaaaa', 'X-cccccccc']);
});

test('should give no marks when the file does not exist (EquivJudge)', async t => {
  assert.deepEqual(await readMarks(fileOf(t)), []);
});

test('should throw when the file is not a schema 1 marks document (EquivJudge)', async t => {
  const path = fileOf(t);
  for (const text of ['not json', '[]', '{"schema":2,"marks":[]}', '{"schema":1}', '{"schema":1,"marks":[{"id":"X-1"}]}']) {
    writeFileSync(path, text);
    assert.equal((await attempt(() => readMarks(path))).ok, false, text);
  }
});

test('should mark a survivor equivalent only while its id matches when marks are applied (EquivJudge)', () => {
  const marks = [mark('X-aaaaaaaa', 3), mark('X-bbbbbbbb', 4), mark('X-0ld0ld00', 5)]; // X-0ld0ld00: a mark from before the line changed (its id no longer exists)
  const out = applyMarks(RESULT.mutants, marks);
  assert.deepEqual(out.map(m => m.result), ['equivalent', 'killed', 'survived'], 'a killed mutant stays killed; a stale mark marks nothing');
  assert.equal(RESULT.mutants[0].result, 'survived', 'the input list is not changed');
});

// A random JSON value, biased toward near-valid mark documents so both branches are exercised.
function randomDoc(rand) {
  const scalar = () => pick(rand, [0, 1, -1, 2.5, '', 'X-12345678', 'src/a.mjs', REASON, 'judge', true, false, null]);
  const value = depth => (depth > 2 || rand() < 0.5 ? scalar() : rand() < 0.5 ? Array.from({ length: Math.floor(rand() * 3) }, () => value(depth + 1)) : {});
  const goodMark = () => ({ id: `X-${Math.floor(rand() * 1e8).toString(16).padStart(8, '0')}`, file: pick(rand, ['src/a.mjs', 'b.py']), line: 1 + Math.floor(rand() * 50), reason: REASON, judge: pick(rand, ['judge', 'j2']) });
  const markish = () => {
    const m = goodMark();
    if (rand() < 0.4) { const k = pick(rand, ['id', 'file', 'line', 'reason', 'judge']); if (rand() < 0.5) delete m[k]; else m[k] = value(2); }
    return m;
  };
  const d = { schema: rand() < 0.85 ? 1 : value(1), marks: rand() < 0.9 ? Array.from({ length: Math.floor(rand() * 4) }, markish) : value(1) };
  if (rand() < 0.1) delete d.schema;
  if (rand() < 0.1) delete d.marks;
  return rand() < 0.1 ? value(0) : d;
}
const validMark = m => typeof m === 'object' && m !== null && !Array.isArray(m) && typeof m.id === 'string' && m.id !== '' && typeof m.file === 'string' && m.file !== ''
  && Number.isInteger(m.line) && m.line >= 1 && typeof m.reason === 'string' && typeof m.judge === 'string';

test('should return exactly the marks of a valid document and throw on any other when it parses random JSON (EquivJudge fuzz)', async () => {
  const rand = rng(7);
  let valid = 0;
  for (let k = 0; k < 1500; k++) {
    const d = randomDoc(rand), text = JSON.stringify(d);
    const ok = typeof d === 'object' && d !== null && !Array.isArray(d) && d.schema === 1 && Array.isArray(d.marks) && d.marks.every(validMark);
    const r = await attempt(() => parseMarks(text));
    assert.equal(r.ok, ok, `case ${k}: ${text}`);
    if (ok) { valid++; assert.deepEqual(r.value, d.marks, `case ${k}`); } else assert.ok(r.error instanceof Error, `case ${k}: throws an Error`);
  }
  assert.ok(valid > 100 && valid < 1400, `both branches exercised (${valid} valid)`);
});

test('should return every mark in the file when marks are added (EquivJudge happy)', async t => {
  const path = fileOf(t);
  assert.deepEqual(await addMarks(path, [mark('X-aaaaaaaa', 3)], RESULT), [kept('X-aaaaaaaa', 3)]);
  assert.deepEqual(await addMarks(path, [mark('X-cccccccc', 5), mark('X-aaaaaaaa', 3)], RESULT), [kept('X-aaaaaaaa', 3), kept('X-cccccccc', 5)]);
});

test('should name the expected shape when the document or a mark is null (EquivJudge fail)', async t => {
  assert.throws(() => parseMarks('null'), /^Error: equivalent file: want \{"schema": 1, "marks": \[\.\.\.\]\}$/);
  assert.throws(() => parseMarks('{"schema":1,"marks":[null]}'), /^Error: equivalent file: mark 0 needs id, file, line/);
  const r = await attempt(() => addMarks(fileOf(t), [null], RESULT));
  assert.match(r.error.message, /^addMarks: a mark needs id, file, line, reason and judge: null$/);
});

// P4: marks were added again by hand when their lines moved ("the line moved from 20"), and the agent that wrote the code judged its own survivors
describe('a mark whose line moved', () => {
  const moved = (id, line, more = {}) => ({ ...mutant(id, 'survived', line), ...more });

  // P4 / happy
  it('should carry the mark to the new id with carried from the old id when the same edit survives on a line with the same text', async t => {
    const path = fileOf(t);
    await addMarks(path, [mark('X-aaaaaaaa', 3)], RESULT);
    const r = carryMarks(path, { mutants: [moved('X-11111111', 20)] });
    assert.deepEqual(r.carried, [{ from: 'X-aaaaaaaa', to: 'X-11111111', file: 'src/a.mjs', line: 20 }]);
    assert.deepEqual(doc(path).marks, [{ ...kept('X-11111111', 20), reason: `${REASON} (carried from X-aaaaaaaa)` }]);
  });

  // P4 / fail
  it('should never carry a mark when the line text or the edit changed', async t => {
    const path = fileOf(t);
    await addMarks(path, [mark('X-aaaaaaaa', 3)], RESULT);
    const before = readFileSync(path, 'utf8');
    for (const other of [{ before: 'x = 1;' }, { after: 'x = 0' }, { op: 'const-dec' }, { file: 'src/b.mjs' }, { result: 'killed' }]) {
      assert.deepEqual(carryMarks(path, { mutants: [moved('X-11111111', 20, other)] }).carried, [], JSON.stringify(other));
    }
    assert.equal(readFileSync(path, 'utf8'), before);
  });

  // P4 / edge
  it('should leave a mark in place when two survivors have its edit or its id is still in the result', async t => {
    const path = fileOf(t);
    await addMarks(path, [mark('X-aaaaaaaa', 3)], RESULT);
    assert.deepEqual(carryMarks(path, { mutants: [moved('X-11111111', 20), moved('X-22222222', 30)] }).carried, []);
    assert.deepEqual(carryMarks(path, { mutants: [moved('X-aaaaaaaa', 3), moved('X-11111111', 20)] }).carried, []);
  });

  // P4 / edge
  it('should take the edit from the older result when a mark was written without one', async t => {
    const path = fileOf(t);
    writeFileSync(path, JSON.stringify({ schema: 1, marks: [mark('X-aaaaaaaa', 3)] }));
    assert.deepEqual(carryMarks(path, { mutants: [moved('X-11111111', 20)] }).carried, [], 'no edit known: stays');
    const r = carryMarks(path, { mutants: [moved('X-11111111', 20)] }, { from: RESULT });
    assert.deepEqual(r.carried.map(c => c.to), ['X-11111111']);
  });

  // P4 / happy
  it('should print the carried marks and exit 0 when the carry command runs, and exit 2 with the usage when a flag is missing', async t => {
    const { dir } = tempDir(t);
    const path = join(dir, 'mutation-equivalent.json'), result = join(dir, 'mutation.json');
    await addMarks(path, [mark('X-aaaaaaaa', 3)], RESULT);
    writeFileSync(result, JSON.stringify({ mutants: [moved('X-11111111', 20)] }));
    assert.deepEqual(equivalentCli(['carry', '--file', path, '--result', result]), { code: 0, out: { ok: true, carried: [{ from: 'X-aaaaaaaa', to: 'X-11111111', file: 'src/a.mjs', line: 20 }] } });
    assert.equal(equivalentCli(['carry', '--file', path]).code, 2);
    assert.match(equivalentCli(['carry', '--file', path, '--result']).out.error, /^usage: equivalent\.mjs carry/);
    assert.match(equivalentCli(['carry', '--file', path, '--result', join(dir, 'none.json')]).out.error, /ENOENT/);
  });

  // P4 / edge
  it('should carry with the edit of the older result when the carry command gets --from', t => {
    const { dir } = tempDir(t);
    const path = join(dir, 'mutation-equivalent.json'), result = join(dir, 'mutation.json'), older = join(dir, 'old.json');
    writeFileSync(path, JSON.stringify({ schema: 1, marks: [mark('X-aaaaaaaa', 3), mark('X-cccccccc', 5)] }));
    writeFileSync(result, JSON.stringify({ mutants: [moved('X-11111111', 20)] }));
    writeFileSync(older, JSON.stringify(RESULT));
    const r = spawnSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), 'equivalent.mjs'), 'carry', '--file', path, '--result', result, '--from', older], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout).carried.map(c => c.from), ['X-aaaaaaaa']);
    assert.deepEqual(readMarks(path).map(m => [m.id, 'before' in m]), [['X-11111111', true], ['X-cccccccc', false]], 'a mark with no known edit stays as written');
  });

  // P4 / edge
  it('should carry nothing and refuse every mark when no result is given', async t => {
    const path = fileOf(t);
    await addMarks(path, [mark('X-aaaaaaaa', 3)], RESULT);
    assert.deepEqual(carryMarks(path, undefined).carried, []);
    const r = await attempt(() => addMarks(path, [mark('X-cccccccc', 5)], undefined));
    assert.match(r.error.message, /X-cccccccc is not a survivor/);
  });
});

describe('the judge of a mark', () => {
  // P4 / fail
  it('should refuse and write nothing when the judge is the author of the code', async t => {
    const path = fileOf(t);
    for (const judge of ['code-driver', ' Code-Driver ']) {
      const r = await attempt(() => addMarks(path, [mark('X-aaaaaaaa', 3, { judge })], RESULT, { author: 'code-driver' }));
      assert.match(r.error.message, /the judge of X-aaaaaaaa \(.*\) wrote the code/);
    }
    assert.equal(existsSync(path), false);
  });

  // P4 / happy
  it('should add the mark when the judge is not the author or no author is known', async t => {
    const path = fileOf(t);
    await addMarks(path, [mark('X-aaaaaaaa', 3)], RESULT, { author: 'code-driver' });
    await addMarks(path, [mark('X-cccccccc', 5, { judge: 'code-driver' })], RESULT);
    assert.deepEqual(doc(path).marks.map(m => [m.id, m.judge]), [['X-aaaaaaaa', 'judge'], ['X-cccccccc', 'code-driver']]);
  });
});
