// Unit and fuzz tests for the word count of a text block (docs/adr/0037-kigou-style.md, Module).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FlagError } from './flags.mjs';
import * as layout from './layout.mjs';

// A namespace import, so a missing export fails its own tests instead of the whole file.
const { BLOCK_WORDS_MAX: MAX, KIGOU_FLAG, countWords, denseBlocks, layoutWarnings } = layout;
const words = n => Array.from({ length: n }, () => 'word').join(' ');
const dense = () => words(MAX + 1);
const fits = () => words(MAX);

describe('counting the words of a text', () => {
  // Count / happy
  it('should count each word when the text is English', () => {
    assert.equal(countWords('The page shows each proposal two times.'), 7);
    assert.equal(countWords(words(25)), 25);
  });

  // Count / happy
  it('should count the words between which there is no space when the text is Thai', () => {
    assert.equal(countWords('ฉันกินข้าว'), 3);
    assert.ok(countWords('หน้านี้แสดงข้อเสนอแต่ละข้อสองครั้งและอ่านยาก') > 5);
  });

  // Count / happy
  it('should count both languages when the text mixes Thai and English', () => {
    assert.equal(countWords('ฉันกินข้าว with friends'), 5);
  });

  // Count / edge
  it('should count one word when the text is a code span or a URL', () => {
    assert.equal(countWords('`node ticket.mjs issue-check --body FILE`'), 1);
    assert.equal(countWords('https://example.test/a-b/c_d?e=f&g=h#i'), 1);
    assert.equal(countWords('run `a b c` and read https://example.test/x/y now'), 6);
  });

  // Count / fail
  it('should count zero when the text holds no word', () => {
    for (const text of ['', '   \n\t', '... -- !? ()', '■ ◆ → ※', '\u3000\u3000']) assert.equal(countWords(text), 0, JSON.stringify(text));
  });
});

describe('finding the dense blocks of a text', () => {
  // Count / happy
  it('should name the first line and the word count when a paragraph is over the limit', () => {
    assert.deepEqual(denseBlocks(`# T\n\nshort\n\n${words(MAX)}\n${words(24)}\n\nshort`), [{ line: 5, words: MAX + 24 }]);
  });

  // Count / edge
  it('should allow a block when it holds exactly the limit and name it when it holds one word more', () => {
    assert.deepEqual(denseBlocks(fits()), []);
    assert.deepEqual(denseBlocks(dense()), [{ line: 1, words: MAX + 1 }]);
  });

  // Count / happy
  it('should find a dense block when the paragraph is Thai with no space', () => {
    const [b, ...rest] = denseBlocks('ฉันกินข้าว'.repeat(MAX));
    assert.equal(b.line, 1);
    assert.ok(b.words > MAX);
    assert.deepEqual(rest, []);
  });

  // Count / happy
  it('should name every block in order when the text holds more than one', () => {
    assert.deepEqual(denseBlocks(`${dense()}\n\nok\n\n${words(MAX + 5)}`), [{ line: 1, words: MAX + 1 }, { line: 5, words: MAX + 5 }]);
  });

  // Count / fail
  it('should count nothing when the long text is a heading, a table, a quote, code or an HTML comment', () => {
    const long = dense();
    for (const [what, md] of Object.entries({
      heading: `## ${long}`,
      table: `| a | b |\n|---|---|\n| ${long} | ${long} |`,
      quote: `> ${long}\n> ${long}`,
      'backtick fence': `\`\`\`js\n${long}\n\n${long}\n\`\`\``,
      'tilde fence': `~~~\n${long}\n~~~`,
      'fence never closed': `\`\`\`\n${long}`,
      'fence with a shorter fence in it': `\`\`\`\`\n\`\`\`\n${long}\n\`\`\`\n${long}\n\`\`\`\``,
      comment: `<!-- ${long} -->`,
      'comment over many lines': `<!--\n${long}\n\n${long}\n-->`,
    })) assert.deepEqual(denseBlocks(md), [], what);
  });

  // Count / edge
  it('should keep the right line number when code and comments come before the block', () => {
    assert.deepEqual(denseBlocks(`<!-- a\nb\nc -->\n\`\`\`\n${dense()}\n\`\`\`\n${dense()}`), [{ line: 7, words: MAX + 1 }]);
    assert.deepEqual(denseBlocks(`# T\r\n\r\n${dense()}\r\n`), [{ line: 3, words: MAX + 1 }]);
  });

  // Count / edge
  it('should end a block when a heading, a table, a quote, a fence, a list item or a Kigou line follows with no blank line', () => {
    const half = words(MAX - 5);
    for (const next of [`# H\n${half}`, `| a |\n|---|\n${half}`, `> q\n\n${half}`, `\`\`\`\nx\n\`\`\`\n${half}`, `- ${half}`, `* ${half}`, `◆ ${half}`, `\u3000→ ${half}`]) {
      assert.deepEqual(denseBlocks(`${half}\n${next}`), [], next.slice(0, 8));
    }
  });

  // Count / happy
  it('should judge each list item alone when a list holds many words', () => {
    assert.deepEqual(denseBlocks(Array.from({ length: 5 }, () => `- ${fits()}`).join('\n')), []);
    assert.deepEqual(denseBlocks(`- ok\n- ${dense()}\n  - ok`), [{ line: 2, words: MAX + 1 }]);
  });

  // Count / edge
  it('should count the text after the code when a fence opens in a list item or a line only starts with a code span', () => {
    assert.deepEqual(denseBlocks(`- \`\`\`js\n${dense()}\n  \`\`\`\n\n${dense()}`), [{ line: 5, words: MAX + 1 }]);
    assert.deepEqual(denseBlocks(`\`\`\`x\`\`\` ${dense()}`), [{ line: 1, words: MAX + 2 }]);
  });

  // Count / edge
  it('should warn when a block holds 61 words and skip a fence in a numbered item', () => {
    assert.deepEqual(denseBlocks(words(61)), [{ line: 1, words: 61 }]);
    assert.deepEqual(denseBlocks(`1. \`\`\`js\n${dense()}\n   \`\`\``), []);
  });

  // Count / edge
  it('should count the text when an HTML comment never closes', () => {
    assert.deepEqual(denseBlocks(`<!-- ${dense()} -->\nok <!-- ${dense()}`), [{ line: 2, words: MAX + 2 }]);
    assert.deepEqual(denseBlocks(`<!---->\n\n${dense()}\n\n-->`), [{ line: 3, words: MAX + 1 }]);
    // 800 KB: a regex that looks for the end from each start needs over a minute here, past the time cap of a test file
    assert.deepEqual(denseBlocks('<!--'.repeat(200_000)), []);
  });

  // Count / edge
  it('should count only the text when a list item starts with a number or a checkbox', () => {
    assert.deepEqual(denseBlocks(`1. ${fits()}\n- [x] ${fits()}\n- [ ] ${fits()}`), []);
    assert.deepEqual(denseBlocks(`- [x] ${dense()}`), [{ line: 1, words: MAX + 1 }]);
  });

  // Count / edge
  it('should judge each line alone when the lines are bold fields with a colon', () => {
    assert.deepEqual(denseBlocks(`**Why**: ${words(MAX - 1)}\n**How we know**: ${words(MAX - 3)}`), []);
    assert.deepEqual(denseBlocks(`**Why**: ${words(3)}\n**Cost**: ${fits()}`), [{ line: 2, words: MAX + 1 }]);
    assert.deepEqual(denseBlocks(`**bold** ${words(MAX - 1)}\n**bold** word`), [{ line: 1, words: MAX + 2 }]);
  });

  // Count / edge
  it('should count a line with no marker as part of the item when it follows a list item or a Kigou line', () => {
    for (const start of ['-', '◆', '\u3000※']) {
      assert.deepEqual(denseBlocks(`intro\n${start} ${words(MAX)}\n  more words`), [{ line: 2, words: MAX + 2 }], start);
    }
  });

  // Count / edge
  it('should start a new block at each Kigou symbol when the lines follow each other', () => {
    for (const sign of ['■', '□', '◆', '◇', '→', '※', '①', '⑳']) {
      const line = `\u3000${sign} ${words(MAX - 1)}`;
      assert.deepEqual(denseBlocks(`${line}\n${line}\n${line}`), [], sign);
    }
  });

  // Count / fail
  it('should stay one block when a symbol is only in the middle of the lines', () => {
    assert.deepEqual(denseBlocks(`${words(MAX)}\nthis → that`), [{ line: 1, words: MAX + 2 }]);
  });

  // Count / fail
  it('should skip the original notes when the heading names them in any listed way', () => {
    for (const h of ['Definition of Done', 'Original notes', 'ORIGINAL NOTES', 'Previous notes', 'previous Notes', 'บันทึกเดิม']) {
      assert.deepEqual(denseBlocks(`## ${h}\n\n${dense()}\n\n### Part\n\n${dense()}`), [], h);
    }
  });

  // Count / edge
  it('should count again when a heading of the same or a higher level ends the original notes', () => {
    for (const end of ['### Next', '## Next', '# Next']) {
      assert.deepEqual(denseBlocks(`### Original notes\n${dense()}\n#### Sub\n${dense()}\n${end}\n${dense()}`), [{ line: 6, words: MAX + 1 }], end);
    }
  });

  // Count / edge
  it('should count the text when a heading only contains the words of the notes heading', () => {
    assert.deepEqual(denseBlocks(`## About the original notes of the page\n${dense()}`), [{ line: 2, words: MAX + 1 }]);
  });

  // Count / edge
  it('should find nothing when the text is empty', () => {
    for (const md of ['', '\n\n', '   ']) assert.deepEqual(denseBlocks(md), []);
  });
});

describe('writing the warnings', () => {
  const env = v => ({ [KIGOU_FLAG]: v });

  // WarnTicket / happy
  it('should write one line with the line number, the count and the limit when a block is dense', () => {
    assert.deepEqual(layoutWarnings(`# T\n\n${words(MAX + 24)}`, {}), [`line 3: ${MAX + 24} words in one block (over ${MAX}): split it, one idea a list item`]);
  });

  // WarnTicket / edge
  it('should write no warning when every block is within the limit', () => {
    assert.deepEqual(layoutWarnings(`${fits()}\n\n${fits()}`, {}), []);
  });

  // Flag / happy
  it('should warn when the flag is true in any case, or blank', () => {
    for (const v of ['true', 'TRUE', 'True', '', undefined]) assert.equal(layoutWarnings(dense(), env(v)).length, 1, String(v));
  });

  // Flag / edge
  it('should write no warning when the flag is false in any case', () => {
    for (const v of ['false', 'FALSE', 'False']) assert.deepEqual(layoutWarnings(dense(), env(v)), [], v);
  });

  // allow: Kill Flag
  // Flag / fail
  it('should throw a FlagError with the flag and the value when the flag is not true or false', () => {
    for (const v of ['1', 'off', 'yes']) {
      for (const text of [dense(), 'short']) {
        assert.throws(() => layoutWarnings(text, env(v)), e => e instanceof FlagError && e.message.includes(KIGOU_FLAG) && e.message.includes(v) && /true or false/.test(e.message), v);
      }
    }
  });
});

describe('random texts', () => {
  const random = seed => n => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return (seed >>> 8) % n; };

  // Count / edge
  it('should find exactly the dense blocks that were built in when the text is made of random parts', () => {
    const rand = random(37);
    for (let k = 0; k < 300; k++) {
      const lines = [], want = [];
      for (let parts = 1 + rand(8); parts; parts--) {
        const n = 1 + rand(MAX * 2), text = words(n), kind = rand(8);
        const counted = start => { if (n > MAX) want.push({ line: lines.length + 1, words: n }); lines.push(start + text); };
        if (kind === 0) counted('');
        else if (kind === 1) counted(`${' '.repeat(rand(3))}- `);
        else if (kind === 2) counted(`${'\u3000'.repeat(rand(4))}${'■□◆◇→※'[rand(6)]} `);
        else if (kind === 3) lines.push(`## ${text}`);
        else if (kind === 4) lines.push('```', text, '', text, '```');
        else if (kind === 5) lines.push(`> ${text}`);
        else if (kind === 6) lines.push(`| ${text} |`, '|---|', `| ${text} |`);
        else lines.push(`<!-- ${text}`, `${text} -->`);
        lines.push('');
      }
      const md = lines.join('\n');
      assert.deepEqual(denseBlocks(md), want, md);
    }
  });

  // Count / edge
  it('should return ordered lines inside the text with counts over the limit when the text is random characters', () => {
    const rand = random(12);
    const bits = ['word ', 'คำไทย', '\n', '\n\n', '- ', '1. ', '> ', '| ', '```', '~~~', '`', '# ', '<!--', '-->', '◆ ', '\u3000', '→', '①', '\r\n', 'https://x.test/a ', words(30), '## Original notes\n'];
    let found = 0;
    for (let k = 0; k < 400; k++) {
      const md = Array.from({ length: rand(40) }, () => bits[rand(bits.length)]).join('');
      const total = md.split(/\r?\n/).length;
      let last = 0;
      for (const b of denseBlocks(md)) {
        assert.ok(b.line > last && b.line <= total, JSON.stringify(md));
        assert.ok(b.words > MAX, JSON.stringify(md));
        last = b.line;
        found++;
      }
    }
    assert.ok(found > 0, 'the random texts hold some dense blocks');
  });
});
