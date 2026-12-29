// Tests for the own-row index (ADR 0051, Row): upsertRow writes one row and keeps every other byte; writeIndex({ only }) does it for files.
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dropRow, upsertIndex, upsertRow } from './adr.mjs';
import { writeIndex } from './adrio.mjs';
import { README, adrFile, cleanup, seeded, tempPath, write } from './fixtures/numbers-kit.mjs';

after(cleanup);

const OPEN = '<!-- adr-index: written by dod.mjs adrs; do not edit -->\n| # | Title | Status | Touches |\n|---|---|---|---|\n';
const CLOSE = '<!-- /adr-index -->';
const STALE = '| [3](0003-old.md) | A stale title | Proposed | `gone/**` |\n';
const entry = (n, over = {}) => ({ n, file: `${String(n).padStart(4, '0')}-x.md`, title: `Title ${n}`, status: 'Accepted', touches: ['src/a/**', 'src/b.js'], ...over });
const row = n => `| [${n}](${String(n).padStart(4, '0')}-x.md) | Title ${n} | Accepted | \`src/a/**\`, \`src/b.js\` |\n`;
const readme = (...rows) => `# Ours\n\ntext\n\n${OPEN}${rows.join('')}${CLOSE}\n\nmore\n`;

describe('dropRow', () => {
  // Row / happy
  it('should take out only the row of the file when the index has it', () => {
    const outside = `${row(4)}\n`;
    assert.equal(dropRow(outside + readme(row(2), row(4), STALE) + outside, '0004-x.md'), outside + readme(row(2), STALE) + outside);
  });

  // Row / edge
  it('should give the same text when the file has no row or there is no index', () => {
    assert.equal(dropRow(readme(row(2)), '0004-x.md'), readme(row(2)));
    assert.equal(dropRow(row(4), '0004-x.md'), row(4));
  });
});

describe('upsertRow', () => {
  // Row / edge
  it('should find the index when it starts on the first line', () => {
    assert.equal(upsertRow(OPEN + CLOSE, entry(4)), OPEN + row(4) + CLOSE);
    assert.equal(upsertRow(OPEN + STALE + CLOSE, entry(4)), OPEN + STALE + row(4) + CLOSE);
  });

  // Row / edge
  it('should add a new index when the markers are not a whole one', () => {
    const [mark] = OPEN.split('\n');
    for (const broken of [`${mark}\n`, `text\n${CLOSE}\n`, `${mark}${CLOSE}\n`]) {
      assert.equal(dropRow(broken + row(4), '0004-x.md'), broken + row(4));
      assert.equal(upsertRow(broken, entry(4)), upsertIndex(broken, [entry(4)]));
    }
  });

  // Row / edge
  it('should go below the row of other work when both have one number', () => {
    const other = '| [4](0004-y.md) | Other | Accepted | `y` |\n';
    assert.equal(upsertRow(readme(other, row(5)), entry(4)), readme(other, row(4), row(5)));
  });

  // Row / edge
  it('should keep Windows line ends when it adds a row', () => {
    const crlf = t => t.replaceAll('\n', '\r\n');
    assert.equal(upsertRow(crlf(readme(row(2))), entry(4)), crlf(readme(row(2), row(4))));
  });

  // Row / edge
  it('should leave the cell empty when an entry has no touches', () => {
    assert.equal(upsertRow(readme(), entry(4, { touches: undefined })), readme('| [4](0004-x.md) | Title 4 | Accepted |  |\n'));
  });

  // Row / happy
  it('should insert the row in number order when the index does not have it', () => {
    assert.equal(upsertRow(readme(row(2), row(10)), entry(1)), readme(row(1), row(2), row(10)));
    assert.equal(upsertRow(readme(row(2), row(10)), entry(9)), readme(row(2), row(9), row(10)));
    assert.equal(upsertRow(readme(row(2), row(10)), entry(11)), readme(row(2), row(10), row(11)));
    assert.equal(upsertRow(readme(), entry(4)), readme(row(4)));
  });

  // Row / happy
  it('should replace the row where it stands when the index has the file', () => {
    const old = '| [4](0004-x.md) | Before | Proposed | `old/**` |\n';
    assert.equal(upsertRow(readme(row(9), old, STALE), entry(4)), readme(row(9), row(4), STALE));
    assert.equal(upsertRow(readme(row(9), row(4), STALE), entry(4)), readme(row(9), row(4), STALE));
  });

  // Row / fail
  it('should keep stale, broken and odd rows as they are when another row is written', () => {
    const odd = ['|[1](0001-y.md)|no spaces|x||\n', '| [5](0005-gone.md) | file is gone |  |  |\n', '| free text |\n', '\n'];
    const out = upsertRow(readme(...odd), entry(7));
    assert.equal(out.replace(row(7), ''), readme(...odd));
    assert.ok(out.includes(`\n${row(7)}`), 'the row is there');
  });

  // Row / edge
  it('should match the link of the row only when a name is part of other text', () => {
    const near = '| [4](0004-x-y.md) | see (0004-x.md) | Accepted | `a` |\n', outside = '| [4](0004-x.md) | not in the index | | |\n';
    const text = `${outside}\n${readme(near, row(6))}`;
    const out = upsertRow(text, entry(4));
    assert.equal(out.replace(row(4), ''), text);
    assert.ok(out.startsWith(`${outside}\n# Ours`));
  });

  // Row / edge
  it('should make a new index when the README has none', () => {
    assert.equal(upsertRow(null, entry(4)), `# Architecture decision records\n\n${OPEN}${row(4)}${CLOSE}\n`);
    assert.equal(upsertRow('# Ours\n', entry(4)), `# Ours\n\n${OPEN}${row(4)}${CLOSE}\n`);
    assert.equal(upsertRow('# Ours', entry(4)), `# Ours\n\n${OPEN}${row(4)}${CLOSE}\n`);
  });

  // Row / edge
  it('should write a title as it is when it has a pipe or a replacement sign', () => {
    const e = entry(4, { title: "a | b $& $1 $' $$", touches: [] });
    const want = "| [4](0004-x.md) | a \\| b $& $1 $' $$ | Accepted |  |\n";
    assert.equal(upsertRow(readme(row(4)), e), readme(want));
    assert.equal(upsertRow(readme(row(3), row(5)), e), readme(row(3), want, row(5)));
  });

  // Row / edge
  it('should keep the line ends when the README has CRLF', () => {
    const crlf = t => t.replaceAll('\n', '\r\n');
    const old = '| [4](0004-x.md) | Before | Proposed | `old/**` |\n';
    assert.equal(upsertRow(crlf(readme(row(2), old, row(6))), entry(4)), crlf(readme(row(2), row(4), row(6))));
  });

  // Row / edge
  it('should build the same index as a full write when random rows come in random order', () => {
    const r = seeded(30);
    for (let i = 0; i < 100; i++) {
      const numbers = [...new Set(Array.from({ length: 1 + r.int(8) }, () => 1 + r.int(120)))];
      const entries = numbers.map(n => entry(n, { title: r.pick(['A', 'b | c', '$&', 'ก', '(0001-x.md)']), status: r.pick(['', 'Accepted']), touches: r.pick([[], ['a/**'], ['a', 'b']]) }));
      let text = null;
      for (const e of entries) text = upsertRow(text, e);
      assert.equal(text, upsertIndex(null, entries));
      for (const e of entries) assert.equal(upsertRow(text, e), text, 'a second write changes nothing');
    }
  });
});

describe('writeIndex with only', () => {
  const INDEX = 'docs/adr/README.md';
  const own = '| [8](0008-new.md) | New | Accepted | `src/n/**` |\n';
  function folder(text = README) {
    const dir = tempPath('index');
    mkdirSync(dir, { recursive: true });
    write(dir, 'docs/adr/0003-old.md', adrFile(3, 'Old'));
    write(dir, 'docs/adr/0007-base.md', adrFile(7, 'Base'));
    write(dir, 'docs/adr/0008-new.md', adrFile(8, 'New', 'src/n/**'));
    if (text !== null) write(dir, INDEX, text);
    return { dir, index: () => readFileSync(join(dir, INDEX), 'utf8') };
  }

  // Row / happy
  it('should write only the row of the named ADR when other rows are stale or missing', () => {
    const f = folder();
    assert.deepEqual(writeIndex(f.dir, { only: ['docs/adr/0008-new.md'] }), { file: INDEX, changed: true });
    assert.equal(f.index(), README.replace(CLOSE, () => own + CLOSE));
    assert.deepEqual(writeIndex(f.dir, { only: ['docs/adr/0008-new.md'] }), { file: INDEX, changed: false });
  });

  // Row / fail
  it('should change nothing when no ADR is named', () => {
    const f = folder();
    assert.deepEqual(writeIndex(f.dir, { only: [] }), { file: INDEX, changed: false });
    assert.equal(f.index(), README);
  });

  // Row / edge
  it('should write each named row when two ADRs are named', () => {
    const f = folder();
    assert.equal(writeIndex(f.dir, { only: ['docs/adr/0008-new.md', 'docs/adr/0003-old.md'] }).changed, true);
    assert.equal(f.index(), README.replace(STALE, '| [3](0003-old.md) | Old | Accepted | `src/x/**` |\n').replace(CLOSE, () => own + CLOSE));
  });

  // Row / edge
  it('should leave the title and the status empty when a file has neither', () => {
    const f = folder(`# Ours\n\n${OPEN}${CLOSE}\n`);
    write(f.dir, 'docs/adr/0009-bare.md', 'only text\n');
    writeIndex(f.dir, { only: ['docs/adr/0009-bare.md'] });
    assert.equal(f.index(), `# Ours\n\n${OPEN}| [9](0009-bare.md) |  |  |  |\n${CLOSE}\n`);
  });

  // Row / edge
  it('should index every ADR when there is no index yet', () => {
    const f = folder(null);
    assert.equal(existsSync(join(f.dir, INDEX)), false);
    assert.deepEqual(writeIndex(f.dir, { only: ['docs/adr/0008-new.md'] }), { file: INDEX, changed: true });
    assert.equal(f.index(), `# Architecture decision records\n\n${OPEN}| [3](0003-old.md) | Old | Accepted | \`src/x/**\` |\n| [7](0007-base.md) | Base | Accepted | \`src/x/**\` |\n${own}${CLOSE}\n`);
  });

  // Row / edge
  it('should rewrite every row as before when only is left out', () => {
    const f = folder();
    assert.deepEqual(writeIndex(f.dir), { file: INDEX, changed: true });
    assert.equal(f.index(), README.replace(STALE, () => `| [3](0003-old.md) | Old | Accepted | \`src/x/**\` |\n| [7](0007-base.md) | Base | Accepted | \`src/x/**\` |\n${own}`));
  });
});
