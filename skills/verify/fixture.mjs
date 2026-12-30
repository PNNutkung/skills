// Test helper, not part of the skill: a throwaway git repo with an ADR, a tiny CLI with one flag and a node test file.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

export const SLUG = 'demo';
export const DEMO_FLAG = 'DEMO_X_ENABLED';

/** The rules of a run from before ADR 0052: plans whose proof is a test, with no tries and no profile. realrun.e2e.test.mjs covers the defaults. */
export const OLD_RULES = Object.fromEntries(['VERIFY_REAL_RUN_ENABLED', 'VERIFY_PROFILE_ENABLED', 'VERIFY_CASES_CHECK_ENABLED', 'VERIFY_BUG_TESTS_ENABLED'].map(f => [f, 'false']));

const ADR = booked => `---
dod: ${SLUG}
---
# 1. Demo

## Definition of done

- [ ] AC1 (happy): the tool prints x (A1)
- [ ] Flag1 (happy, fail): ${DEMO_FLAG} turns x on and off (A2)

- feature flag: ${DEMO_FLAG}=true|false, default true (A2)
- verify env: ${booked}
`;

export const TOOL = `const v = String(process.env.${DEMO_FLAG} ?? '').trim().toLowerCase();
if (v && v !== 'true' && v !== 'false') { console.error('${DEMO_FLAG}=' + process.env.${DEMO_FLAG} + ' is not valid: use true or false'); process.exit(2); }
console.log('x=' + (v !== 'false'));
`;

const TOOL_TEST = `import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
test('should print x when the tool runs (AC1)', () => {
  assert.match(execFileSync(process.execPath, [new URL('./tool.mjs', import.meta.url).pathname], { encoding: 'utf8' }), /x=/);
});
`;

const write = (root, files) => { for (const [f, t] of Object.entries(files)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), t); } };

/** -> { base, repo, cache } with the repo committed on main. */
export function makeRepo({ booked = '[cloud] this container', files = {} } = {}) {
  const base = mkdtempSync(join(tmpdir(), 'verify-fx-'));
  const repo = join(base, 'repo');
  mkdirSync(repo);
  write(repo, { 'docs/adr/0001-demo.md': ADR(booked), 'tool.mjs': TOOL, 'tool.test.mjs': TOOL_TEST, ...files });
  const git = (...a) => execFileSync('git', a, { cwd: repo, stdio: 'ignore' });
  git('init', '-q', '-b', 'main');
  git('-c', 'user.email=t@t', '-c', 'user.name=t', 'add', '.');
  git('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'init');
  return { base, repo, cache: join(base, 'cache') };
}

export const writeFiles = write;

/** A plan that covers the fixture ADR: a real node --test for AC1 and the three flag runs for Flag1. */
export const goodPlan = () => ({ items: [
  { id: 'AC1', env: 'cloud', run: 'node --test tool.test.mjs' },
  { id: 'Flag1', env: 'cloud', run: 'node tool.mjs', expect: '/^x=(true|false)$/m', flag: { name: DEMO_FLAG, default: 'true' } },
] });

// ADR 0027: a script that writes a real PNG (solid colour, width x height) to the path it gets; `--empty` writes 0 bytes.
//   node shot.mjs <out.png> [width] [height] [rrggbb] [--empty]
export const SHOT = `import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { deflateSync } from 'node:zlib';
const [out, w = '64', h = '32', rgb = '3366cc'] = process.argv.slice(2).filter(a => a !== '--empty');
const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const x of b) c = table[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
const W = Number(w), H = Number(h), px = Buffer.from(rgb, 'hex');
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
const row = Buffer.concat([Buffer.from([0]), ...Array.from({ length: W }, () => px)]);
const png = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.concat(Array.from({ length: H }, () => row)))), chunk('IEND', Buffer.alloc(0))]);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, process.argv.includes('--empty') ? Buffer.alloc(0) : png);
console.log('wrote ' + out + ' ' + W + 'x' + H);
`;
export const IMAGE = 'out/kpi.png';
export const WANT = 'a blue 64x32 tile with no text on it';

/** goodPlan with AC1 as an image entry: shot.mjs makes IMAGE (extra args go to shot.mjs). Needs SHOT as shot.mjs in the repo. */
export const imagePlan = (args = '', more = {}) => ({ items: [
  { id: 'AC1', env: 'cloud', run: `node shot.mjs ${IMAGE}${args ? ` ${args}` : ''}`, expect: `wrote ${IMAGE}`, image: IMAGE, want: WANT, ...more },
  goodPlan().items[1],
] });
