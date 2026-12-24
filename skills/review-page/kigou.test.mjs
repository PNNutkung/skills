// Kigou lines on a review page (docs/adr/0037-kigou-style.md, Pages).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown, renderPage } from './page.mjs';

const row = (level, sign, html) => `<p class="k${level}"><span>${sign}</span><span>${html}</span></p>`;
const rows = (...list) => `<div class="kigou">${list.map(r => row(...r)).join('')}</div>`;
const J = '\u3000';
const SIGNS = [...'■□◆◇→※', ...Array.from({ length: 20 }, (_, i) => String.fromCodePoint(0x2460 + i))];
/** Blank space between two blocks does not matter. */
const tight = html => html.replace(/>\s+</g, '><');
const random = seed => n => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return (seed >>> 8) % n; };

describe('showing Kigou lines', () => {
  // Page / happy
  it('should give each line its own row with its indent when the lines start with a symbol', () => {
    assert.equal(renderMarkdown(`■ **Problem**\n${J}◆ The page shows it **two times**.\n${J}${J}→ See \`page.mjs\`.\n${J}${J}※ Seen in #122.`),
      rows([0, '■', '<strong>Problem</strong>'], [1, '◆', 'The page shows it <strong>two times</strong>.'], [2, '→', 'See <code>page.mjs</code>.'], [2, '※', 'Seen in #122.']));
  });

  // Page / happy
  it('should make a row when the line starts with any of the listed symbols', () => {
    for (const s of SIGNS) assert.equal(renderMarkdown(`${s} text`), rows([0, s, 'text']), s);
  });

  // Page / edge
  it('should keep a link whole when its URL holds a code span mark or the text holds a NUL', () => {
    assert.equal(renderMarkdown('◆ [x](https://e.test/`a`)'), rows([0, '◆', '<a href="https://e.test/`a`" rel="noopener noreferrer">x</a>']));
    assert.equal(renderMarkdown('◆ a\u00000\u0000 `b`'), rows([0, '◆', 'a0 <code>b</code>']));
  });

  // Same / edge
  it('should stay one paragraph when the symbol is inside a code span that wraps', () => {
    assert.equal(renderMarkdown('a `x\n◆ y` b'), '<p>a <code>x ◆ y</code> b</p>');
    assert.equal(renderMarkdown('a ` b\n◆ y'), `<p>a \` b</p>\n${rows([0, '◆', 'y'])}`);
    assert.equal(renderMarkdown('a `x\ny` b\n◆ z `c`'), `<p>a <code>x y</code> b</p>\n${rows([0, '◆', 'z <code>c</code>'])}`);
    assert.equal(renderMarkdown('a `x\n◆ y` b\n◆ z'), `<p>a <code>x ◆ y</code> b</p>\n${rows([0, '◆', 'z'])}`);
  });

  // Page / edge
  it('should show bold text around a code span when the text is in a row', () => {
    assert.equal(renderMarkdown('◆ **`x` two**'), rows([0, '◆', '<strong><code>x</code> two</strong>']));
  });

  // Page / edge
  it('should stop at the fourth level when a line has more full-width spaces', () => {
    for (const [n, level] of [[3, 3], [4, 4], [5, 4], [9, 4]]) assert.equal(renderMarkdown(`${J.repeat(n)}◆ a`), rows([level, '◆', 'a']), String(n));
  });

  // Page / edge
  it('should ignore spaces and tabs for the level when they come before the symbol', () => {
    for (const before of [' ', '      ', '\t']) assert.equal(renderMarkdown(`${before}◆ a`), rows([0, '◆', 'a']), JSON.stringify(before));
    assert.equal(renderMarkdown(` ${J} ◆ a`), rows([1, '◆', 'a']));
  });

  // Page / edge
  it('should drop the blanks between the symbol and the text when there are many or none', () => {
    for (const gap of ['', ' ', '   ', '\t', J]) assert.equal(renderMarkdown(`◆${gap}a b`), rows([0, '◆', 'a b']), JSON.stringify(gap));
  });

  // Page / happy
  it('should join a line to the row above when it has no symbol', () => {
    assert.equal(renderMarkdown('◆ one\n   two\nthree\n→ four'), rows([0, '◆', 'one two three'], [0, '→', 'four']));
  });

  // Page / edge
  it('should keep the plain lines as a paragraph when they come before the first Kigou line', () => {
    assert.equal(tight(renderMarkdown('Intro\nmore\n◆ one')), `<p>Intro more</p>${rows([0, '◆', 'one'])}`);
  });

  // Page / edge
  it('should start a new group when a blank line is between the rows', () => {
    assert.equal(tight(renderMarkdown('◆ one\n\n◆ two\n\nplain')), `${rows([0, '◆', 'one'])}${rows([0, '◆', 'two'])}<p>plain</p>`);
  });

  // Page / edge
  it('should show rows when the Kigou lines are in a quote', () => {
    assert.equal(renderMarkdown(`> ◆ one\n> ${J}→ two`), `<blockquote>${rows([0, '◆', 'one'], [1, '→', 'two'])}</blockquote>`);
  });

  // Page / edge
  it('should give the same rows when the file has Windows line ends', () => {
    assert.equal(renderMarkdown('◆ one\r\n→ two\r\n'), rows([0, '◆', 'one'], [0, '→', 'two']));
  });

  // Page / fail
  it('should show HTML and a script link as text when they are in a row', () => {
    assert.equal(renderMarkdown('◆ <img src=x onerror=alert(1)> & "q"'), rows([0, '◆', '&lt;img src=x onerror=alert(1)&gt; &amp; &quot;q&quot;']));
    assert.doesNotMatch(renderMarkdown('→ [x](javascript:alert(1))\n<script>alert(1)</script>'), /<script|<a /);
  });

  // Page / happy
  it('should put the rows and a two-column style on the page when the whole page is rendered', () => {
    const text = renderPage({ title: 'T', markdown: '# T\n\n◆ a long line', lang: 'en' });
    assert.ok(text.includes(rows([0, '◆', 'a long line'])));
    assert.match(text, /\.kigou[^{}]*\{[^}]*grid-template-columns/);
  });
});

describe('text with no Kigou line', () => {
  // Same / happy
  it('should give the same HTML as before when the text has no symbol', () => {
    for (const [md, html] of [
      ['a\nb', '<p>a b</p>'],
      ['# T\n\none **two**', '<h1 id="t">T</h1>\n<p>one <strong>two</strong></p>'],
      ['env: cloud\nexpect: exit 0', '<p class="fields">env: cloud<br>expect: exit 0</p>'],
      ['> a\n> b', '<blockquote><p>a b</p></blockquote>'],
      [`a\n${J}b`, '<p>a b</p>'],
    ]) assert.equal(renderMarkdown(md), html, md);
  });

  // Same / edge
  it('should change nothing when the symbol is in the middle of a line, in code, in a list or in a table', () => {
    for (const [md, html] of [
      ['a → b ※ c', '<p>a → b ※ c</p>'],
      ['`◆ a`', '<p><code>◆ a</code></p>'],
      ['**◆** a', '<p><strong>◆</strong> a</p>'],
      [`\`\`\`\n◆ a\n${J}→ b\n\`\`\``, `<pre><code>◆ a\n${J}→ b</code></pre>`],
      ['- ◆ a\n- → b', '<ul><li>◆ a</li><li>→ b</li></ul>'],
      [`- a\n${J}→ b`, '<ul><li>a → b</li></ul>'],
      ['◆ a | b\n--|--\n→ 1 | 2', '<div class="table-wrap"><table><thead><tr><th class="short">◆ a</th><th class="short">b</th></tr></thead><tbody><tr><td class="short">→ 1</td><td class="short">2</td></tr></tbody></table></div>'],
      ['## ■ Why', '<h2 id="why">■ Why</h2>'],
    ]) assert.equal(renderMarkdown(md), html, md);
  });

  // Same / fail
  it('should stay a paragraph when a symbol has no text after it or is not a listed one', () => {
    for (const [md, html] of [['◆', '<p>◆</p>'], ['a\n→', '<p>a →</p>'], ['→  \nb', '<p>→ b</p>'], ['● a\n★ b', '<p>● a ★ b</p>'], ['㉑ a', '<p>㉑ a</p>']]) assert.equal(renderMarkdown(md), html, md);
  });
});

describe('random texts', () => {
  // Page / edge
  it('should show exactly the rows that were built in when the paragraph is random', () => {
    const rand = random(4);
    const TEXT = [['a b', 'a b'], ['**x**', '<strong>x</strong>'], ['<b>', '&lt;b&gt;'], ['"q" & r', '&quot;q&quot; &amp; r'], ['ไทย → en', 'ไทย → en'], ['`1 < 2`', '<code>1 &lt; 2</code>']];
    for (let k = 0; k < 300; k++) {
      const lines = [], want = [];
      for (let n = 1 + rand(6); n; n--) {
        const level = rand(7), sign = SIGNS[rand(SIGNS.length)], [md, html] = TEXT[rand(TEXT.length)];
        lines.push(`${' '.repeat(rand(3))}${J.repeat(level)}${sign}${' '.repeat(rand(3))}${md}`);
        want.push([Math.min(level, 4), sign, html]);
        if (!rand(3)) { const [m2, h2] = TEXT[rand(TEXT.length)]; lines.push(`${J.repeat(rand(2))}z ${m2}`); want.at(-1)[2] += ` z ${h2}`; }
      }
      assert.equal(renderMarkdown(lines.join('\n')), rows(...want), lines.join('\n'));
    }
  });

  // Page / fail
  it('should put no tag of its own in the page when random text holds markup', () => {
    const rand = random(99);
    const bits = ['<script>', '</script>', '<img src=x onerror=alert(1)>', '</span>', '</div>', '<p class="k0" onclick="x">', '"', "'", '&', '&lt;', '<', '>', '◆ ', '→', '※ ', '① ', J, '\n', '\n', '\n\n', ' ', 'word', '**', '`', '[x](javascript:alert(1))'];
    const OURS = /<\/?(?:p|div|span|strong|em|code|blockquote)>|<hr>|<div class="kigou">|<p class="k[0-4]">/g;
    let withRows = 0;
    for (let k = 0; k < 600; k++) {
      const md = Array.from({ length: 1 + rand(25) }, () => bits[rand(bits.length)]).join('');
      const html = renderMarkdown(md);
      if (html.includes('<div class="kigou">')) withRows++;
      assert.doesNotMatch(html.replace(OURS, ''), /[<>]/, JSON.stringify(md));
      for (const tag of ['p', 'div', 'span']) assert.equal(html.split(`<${tag}`).length, html.split(`</${tag}>`).length, `${tag}: ${JSON.stringify(md)}`);
    }
    assert.ok(withRows > 0, 'the random texts hold some rows');
  });
});
