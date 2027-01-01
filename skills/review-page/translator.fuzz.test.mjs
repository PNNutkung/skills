// ADR 0053: random documents and copies that lose random ids. The page is written only when every id is in the copy, and the
// warning names exactly the lost ones. The expected set comes from how each copy is built, not from a second parser.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writePage } from './page.mjs';

delete process.env.REVIEW_PAGE_TRANSLATOR_ENABLED; // the default: true

const SEED = 20270101, CASES = 120;
const ITEMS = ['AC1', 'AC10', 'AC100', 'Name', 'NameX', 'B2', 'Abcdefghijkl'];
const DECISIONS = ['D1', 'D12', 'D2', 'D123'];
const NOISE = ['出力', 'ข้อความ', 'the file', '| a | b |', '---', '`code`', '<b>', '**bold**', '(happy)', 'AC', 'D', '1'];

/** mulberry32: a small seeded generator. */
function random(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = n => Math.floor(next() * n);
  const pick = list => list[int(list.length)];
  return { int, pick, some: list => list.filter(() => next() < 0.5), shuffle: list => list.map(v => [next(), v]).sort((x, y) => x[0] - y[0]).map(p => p[1]) };
}
/** One way a copy holds an id in its place. */
const holds = (r, id) => r.pick([...(DECISIONS.includes(id) ? [] : [`- [ ] ${id} 甲`, `- [x] ${id}: 乙`, `| ${id} | 丁 |`]), `**${id}** 丙`, `- **${id}**項目`]);
/** One way a copy only speaks of an id: this does not keep the item. */
const mentions = (r, id) => r.pick([`ดู ${id} ด้วย`, `(${id})`, `${id}.`, `甲${id}乙`]);

describe('ids of a copy, random', () => {
  // CopyCheck / edge
  it('should ask again with exactly the lost ids when random copies drop random ids', t => {
    const d = mkdtempSync(join(tmpdir(), 'page-tr-fuzz-'));
    t.after(() => rmSync(d, { recursive: true, force: true }));
    const r = random(SEED);
    let asked = 0, written = 0;
    for (let n = 0; n < CASES; n++) {
      const items = r.some(ITEMS), decisions = r.some(DECISIONS), ids = [...items, ...decisions];
      const lost = n % 3 === 0 ? [] : r.some(ids);
      const source = r.shuffle([...items.map(i => `- [${r.pick([' ', 'x'])}] ${i} (happy): text`), ...decisions.map(i => `**${i}** title`), r.pick(NOISE)]).join('\n\n');
      const copy = r.shuffle([...ids.filter(i => !lost.includes(i)).map(i => holds(r, i)), ...r.some(lost).map(i => mentions(r, i)), r.pick(NOISE), r.pick(NOISE)]).join('\n\n');
      const md = join(d, `c${n}.md`), page = join(d, `c${n}.html`), why = `seed ${SEED} case ${n}\n${source}\n=== copy\n${copy}`;
      writeFileSync(md, `${source}\n`);
      writeFileSync(join(d, `c${n}.ja.md`), `${copy}\n`);
      const result = writePage(md, { lang: 'ja' });
      if (!lost.length) {
        assert.deepEqual(result, { page }, why);
        written++;
        continue;
      }
      assert.equal(result.page, undefined, why);
      assert.equal(result.translate, join(d, `c${n}.ja.md`), why);
      assert.ok(!existsSync(page), why);
      const warning = String(result.pageWarning).split(d).join('');
      const named = ids.filter(id => new RegExp(`(?<![A-Za-z0-9])${id}(?![A-Za-z0-9])`).test(warning));
      assert.deepEqual(named, ids.filter(id => lost.includes(id)), why);
      asked++;
    }
    assert.ok(asked > 20 && written > 20, `both sides ran: ${asked} asked, ${written} written`);
  });
});
