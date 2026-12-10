// Unit tests for image seen (ADR 0027): the flag, the pure rules of seen.mjs and the reads log of readlog.mjs.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FLAG, FlagError, imageSeenEnabled } from './flags.mjs';
import { BARE_WORDS, SEEN_FIX, SEEN_MIN, checkImageEntry, checkSeenText, readOk, seenFix } from './seen.mjs';
import { READS_FILE, appendRead, readReads, sha256File } from './readlog.mjs';

const WANT = 'a KPI tile that shows about 55.8M rows';
const GOOD = 'the KPI tile shows 55.8M rows in large type';

describe('image seen flag', () => {
  // Flag / happy
  it('should turn image seen on when VERIFY_IMAGE_SEEN_ENABLED is unset, empty or true in any case', () => {
    assert.equal(FLAG.imageSeen, 'VERIFY_IMAGE_SEEN_ENABLED');
    for (const v of [undefined, '', '  ', 'true', 'TRUE', ' True ']) assert.equal(imageSeenEnabled({ [FLAG.imageSeen]: v }), true, String(v));
  });

  // Flag / happy
  it('should turn image seen off when VERIFY_IMAGE_SEEN_ENABLED is false in any case', () => {
    for (const v of ['false', 'FALSE', ' False']) assert.equal(imageSeenEnabled({ [FLAG.imageSeen]: v }), false, v);
  });

  // Flag / fail
  it('should throw a FlagError naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid', () => {
    for (const v of ['maybe', '0', '1', 'yes', 'off']) {
      assert.throws(() => imageSeenEnabled({ [FLAG.imageSeen]: v }), e => e instanceof FlagError && e.message === `VERIFY_IMAGE_SEEN_ENABLED=${v} is not valid: use true or false`, v);
    }
  });

  // Flag / edge
  it('should read process.env when no env is passed', () => {
    const old = process.env[FLAG.imageSeen];
    try {
      process.env[FLAG.imageSeen] = 'false';
      assert.equal(imageSeenEnabled(), false);
    } finally {
      if (old === undefined) delete process.env[FLAG.imageSeen]; else process.env[FLAG.imageSeen] = old;
    }
  });
});

describe('image plan entry', () => {
  // Want / happy
  it('should accept a run entry with an image and a one-line want when the plan says what the image must show', () => {
    assert.deepEqual(checkImageEntry({ id: 'AC1', run: 'node shot.mjs', image: 'out/s.png', want: WANT }, 'run'), []);
    assert.deepEqual(checkImageEntry({ id: 'AC1', run: 'node shot.mjs' }, 'run'), [], 'no image: nothing to check');
  });

  // Want / fail
  it('should refuse an image entry and name the fix when it has no want', () => {
    assert.deepEqual(checkImageEntry({ id: 'AC1', run: 'node shot.mjs', image: 's.png' }, 'run'), ['AC1: image needs want: what the image must show (one line), written before the run']);
  });

  // Want / edge
  it('should refuse a want that is empty, blank, more than one line or not a string when the entry has an image', () => {
    for (const want of ['', '   ', 'line one\nline two', 42, ['x'], null]) {
      assert.match(checkImageEntry({ id: 'AC1', run: 'x', image: 's.png', want }, 'run').join(), /AC1: image needs want/, JSON.stringify(want));
    }
  });

  // Kinds / happy
  it('should accept an image when the entry is a run entry with perf', () => {
    assert.deepEqual(checkImageEntry({ id: 'P1', run: 'node bench.mjs', perf: { target: 1 }, image: 'p.png', want: WANT }, 'run'), []);
  });

  // Kinds / fail
  it('should refuse an image and name the copy step when the entry is remote, ci or accepted', () => {
    for (const [kind, shown] of [['remote', 'remote'], ['ci', 'ci'], ['accept', 'accepted']]) {
      assert.ok(checkImageEntry({ id: 'AC2', image: 's.png', want: WANT }, kind).includes(`AC2: image is only for run entries (this one is ${shown}): copy the image into the repo with a run entry`), kind);
    }
  });

  // Kinds / edge
  it('should list both errors when a remote entry has an image and no want', () => {
    assert.equal(checkImageEntry({ id: 'AC2', image: 's.png' }, 'remote').length, 2);
  });
});

describe('seen text', () => {
  // SeenText / happy
  it('should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw', () => {
    assert.deepEqual(checkSeenText(GOOD, WANT), []);
    assert.deepEqual(checkSeenText('x'.repeat(SEEN_MIN), WANT), []);
  });

  // SeenText / fail
  it('should refuse each bare word and text under 20 characters when the text says nothing', () => {
    for (const w of ['ok', 'fine', 'good', 'looks good', 'pass', 'done', ...BARE_WORDS]) assert.ok(checkSeenText(w, WANT).length > 0, w);
    for (const w of ['OK.', ' Looks  Good! ', 'As expected.', 'DONE']) assert.match(checkSeenText(w, WANT).join(), /bare word/, w);
    assert.match(checkSeenText('a chart with bars', WANT).join(), /fewer than 20 characters/);
  });

  // SeenText / fail
  it('should refuse text equal to want when case and spaces differ only', () => {
    assert.match(checkSeenText(`  ${WANT.toUpperCase().replace(/ /g, '   ')} `, WANT).join(), /same as want/);
  });

  // SeenText / edge
  it('should refuse empty, multi-line and non-string text when seen is given', () => {
    assert.match(checkSeenText('', WANT).join(), /seen is empty/);
    assert.match(checkSeenText('   ', WANT).join(), /seen is empty/);
    assert.match(checkSeenText(`${GOOD}\nmore`, WANT).join(), /one line/);
    assert.match(checkSeenText(undefined, WANT).join(), /seen is empty/);
    assert.deepEqual(checkSeenText(GOOD, undefined), [], 'no want: only the text rules');
    assert.deepEqual(checkSeenText(`  ${'y'.repeat(19)}  `, WANT).length, 1, 'length counts after trim');
  });
});

describe('read record', () => {
  const rec = { session: 's1', path: 'out/s.png', sha256: 'ab'.repeat(32), time: 't' };

  // Read / happy
  it('should find the read when one record has this session, path and hash', () => {
    assert.equal(readOk([{ ...rec, session: 's0' }, rec], { session: 's1', path: 'out/s.png', sha256: rec.sha256 }), true);
  });

  // Read / fail
  it('should not find the read when the session, path or hash differs', () => {
    assert.equal(readOk([rec], { session: 's2', path: 'out/s.png', sha256: rec.sha256 }), false);
    assert.equal(readOk([rec], { session: 's1', path: 'out/t.png', sha256: rec.sha256 }), false);
    assert.equal(readOk([rec], { session: 's1', path: 'out/s.png', sha256: 'cd'.repeat(32) }), false);
  });

  // Read / edge
  it('should not find the read when the records are empty, not an array, or hold junk and no session is given', () => {
    assert.equal(readOk([], { session: 's1', path: 'out/s.png', sha256: rec.sha256 }), false);
    assert.equal(readOk(null, { session: 's1', path: 'out/s.png', sha256: rec.sha256 }), false);
    assert.equal(readOk([null, 1, 'x', {}], { session: undefined, path: undefined, sha256: undefined }), false);
  });

  // NoRecord / happy
  it('should name the Read tool, the hook and the flag when the fix is shown', () => {
    assert.match(SEEN_FIX, /^open <image> with the Read tool while the plugin hook verify-read is on, then run seen again; or set VERIFY_IMAGE_SEEN_ENABLED=false for the old behaviour$/);
    assert.equal(seenFix('out/s.png'), SEEN_FIX.replace('<image>', 'out/s.png'));
  });
});

describe('reads log', () => {
  const dir = () => mkdtempSync(join(tmpdir(), 'verify-reads-'));

  // Read / happy
  it('should append one JSON line per read with mode 0600 and read every record back when reads are logged', () => {
    const run = join(dir(), 'run');
    appendRead(run, { session: 's1', path: 'a.png', sha256: 'x', time: 't1' });
    appendRead(run, { session: 's1', path: 'b.png', sha256: 'y', time: 't2' });
    const f = join(run, READS_FILE);
    assert.equal(READS_FILE, 'reads.jsonl');
    assert.equal(readFileSync(f, 'utf8').split('\n').filter(Boolean).length, 2);
    assert.equal(statSync(f).mode & 0o777, 0o600);
    assert.deepEqual(readReads(run).map(r => r.path), ['a.png', 'b.png']);
  });

  // Read / edge
  it('should skip bad lines and give no records when the log is broken or missing', () => {
    const run = dir();
    assert.deepEqual(readReads(run), []);
    writeFileSync(join(run, READS_FILE), '{"session":"s1","path":"a.png","sha256":"x"}\nnot json\n[1]\n\n{"session":"s1","path":"b.png","sha256":"y"}\n');
    assert.deepEqual(readReads(run).map(r => r.path), ['a.png', 'b.png']);
  });

  // Stale / happy
  it('should give the sha256 hex of the file bytes when a file is hashed', () => {
    const f = join(dir(), 'i.png');
    writeFileSync(f, Buffer.from([0x89, 0x50, 0x4e, 0x47]));
    assert.equal(sha256File(f), createHash('sha256').update(Buffer.from([0x89, 0x50, 0x4e, 0x47])).digest('hex'));
    assert.equal(sha256File(join(dir(), 'none.png')), null, 'a missing file has no hash');
  });
});
