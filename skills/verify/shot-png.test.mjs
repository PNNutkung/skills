// The SHOT fixture script writes a valid PNG (ADR 0027: the e2e and the real run use it; no DoD tag: it tests the helper). The PNG is parsed here by hand:
// signature, chunk lengths and CRCs (an independent bitwise CRC-32), IHDR, IDAT rows and IEND last.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { SHOT } from './fixture.mjs';

const SIGNATURE = '89504e470d0a1a0a';
// CRC-32 (ISO 3309), bit by bit with no table, so it does not share code with the fixture
const crc32 = buf => {
  let c = 0xffffffff;
  for (const b of buf) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
  return (c ^ 0xffffffff) >>> 0;
};

/** -> [{ type, data }] after checking the signature, each length and each CRC; throws on a bad file. */
function chunks(png) {
  assert.equal(png.subarray(0, 8).toString('hex'), SIGNATURE, 'signature');
  const out = [];
  let at = 8;
  while (at < png.length) {
    const len = png.readUInt32BE(at);
    const type = png.subarray(at + 4, at + 8).toString('latin1');
    assert.match(type, /^[A-Za-z]{4}$/, `chunk type at ${at}`);
    const data = png.subarray(at + 8, at + 8 + len);
    assert.equal(data.length, len, `${type} length`);
    assert.equal(png.readUInt32BE(at + 8 + len), crc32(png.subarray(at + 4, at + 8 + len)), `${type} CRC`);
    out.push({ type, data });
    at += 12 + len;
  }
  assert.equal(at, png.length, 'no bytes after the last chunk');
  return out;
}

function shot(args) {
  const dir = mkdtempSync(join(tmpdir(), 'verify-shot-'));
  writeFileSync(join(dir, 'shot.mjs'), SHOT);
  const r = spawnSync(process.execPath, ['shot.mjs', 'out/s.png', ...args], { cwd: dir, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return { png: readFileSync(join(dir, 'out', 's.png')), stdout: r.stdout };
}

describe('SHOT fixture PNG', () => {
  it('should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs', () => {
    const { png, stdout } = shot(['5', '3', '3366cc']);
    assert.equal(stdout, 'wrote out/s.png 5x3\n');
    const cs = chunks(png);
    assert.deepEqual(cs.map(c => c.type), ['IHDR', 'IDAT', 'IEND']);
    const ihdr = cs[0].data;
    assert.equal(ihdr.length, 13);
    assert.deepEqual([ihdr.readUInt32BE(0), ihdr.readUInt32BE(4), ihdr[8], ihdr[9], ihdr[10], ihdr[11], ihdr[12]], [5, 3, 8, 2, 0, 0, 0]);
    const raw = inflateSync(cs[1].data);
    assert.equal(raw.length, 3 * (1 + 3 * 5));
    for (let y = 0; y < 3; y++) {
      const row = raw.subarray(y * 16, (y + 1) * 16);
      assert.equal(row[0], 0, `row ${y} filter byte`);
      assert.equal(row.subarray(1).toString('hex'), '3366cc'.repeat(5), `row ${y} pixels`);
    }
    assert.equal(cs[2].data.length, 0, 'IEND is empty');
  });

  it('should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given', () => {
    assert.equal(shot(['--empty']).png.length, 0);
    const ihdr = chunks(shot([]).png)[0].data;
    assert.deepEqual([ihdr.readUInt32BE(0), ihdr.readUInt32BE(4)], [64, 32]);
  });

  it('should reject a PNG when one CRC byte is wrong', () => {
    const png = Buffer.from(shot(['2', '2']).png);
    png[29] ^= 0xff; // the first byte of the IHDR CRC
    assert.throws(() => chunks(png), /IHDR CRC/);
  });
});
