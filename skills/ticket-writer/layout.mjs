// Warns about dense text (ADR 0037): a text block of more than BLOCK_WORDS_MAX words is hard to scan. Pure: no IO.
// ticket.mjs issue-check uses it, and branch-summary's build-report.mjs when this skill is installed next to it.
import { enabled } from './flags.mjs';

export const BLOCK_WORDS_MAX = 60;
// One flag for the reply-style hook and both tools: the layout belongs to the reader, not to a skill (ADR 0037, like REVIEW_PAGE_LANGUAGE).
export const KIGOU_FLAG = 'REPLY_STYLE_KIGOU_ENABLED';

const KIGOU = /^[ \t\u3000]*[■□◆◇→※①-⑳]/;
const FENCE = /^[ \t]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)?(`{3,}(?!`)(?!.*`)|~{3,})/; // also as the first line of a list item
const HEADING = /^ {0,3}(#{1,6})[ \t]+(.*)$/;
const ITEM = /^[ \t]*(?:[-*+]|\d{1,9}[.)])[ \t]+(?:\[[ xX]\][ \t]+)?/;
const FIELD = /^\*\*[^*]+\*\*:/; // a `**Why**: ...` line of a branch-summary fast path
const TABLE = /^[ \t]*\|/;
const QUOTE = /^ {0,3}>/;
// Not to split: notes are kept word for word, and dod.mjs writes the checklist and reads it back one line an item.
const NOTES = /^(?:original notes|previous notes|บันทึกเดิม|definition of done)[ \t#]*$/i;
const WORDS = new Intl.Segmenter('th', { granularity: 'word' });

/** Words of a text in Thai, English or both; a code span or a URL is one word. */
export function countWords(text) {
  const plain = String(text).replace(/`[^`]+`|https?:\/\/[^\s)]+/g, ' x ');
  let n = 0;
  for (const s of WORDS.segment(plain)) if (s.isWordLike) n++;
  return n;
}

/** HTML comments become blank text with the same line count. indexOf, because a regex is quadratic on many unclosed `<!--`. */
function noComments(md) {
  let out = '', at = 0;
  for (;;) {
    const start = md.indexOf('<!--', at), end = start < 0 ? -1 : md.indexOf('-->', start + 4);
    if (end < 0) return out + md.slice(at);
    out += md.slice(at, start) + md.slice(start, end).replace(/[^\n]/g, '');
    at = end + 3;
  }
}

/** -> [{ line, words }]: each block over the limit; line starts at 1. */
export function denseBlocks(markdown) {
  const out = [];
  let block = null, fence = null, notes = 0;
  const end = () => {
    if (block) {
      const words = countWords(block.text.join('\n'));
      if (words > BLOCK_WORDS_MAX) out.push({ line: block.line, words });
    }
    block = null;
  };
  noComments(String(markdown).replace(/\r\n?/g, '\n')).split('\n').forEach((line, i) => {
    const f = FENCE.exec(line);
    if (fence) {
      if (f && f[1].startsWith(fence) && !line.trim().slice(f[1].length)) fence = null;
      return;
    }
    if (f) { end(); fence = f[1]; return; }
    const h = HEADING.exec(line);
    if (h) {
      end();
      if (!notes || h[1].length <= notes) notes = NOTES.test(h[2]) ? h[1].length : 0;
      return;
    }
    if (notes || !line.trim() || TABLE.test(line) || QUOTE.test(line)) { end(); return; }
    if (KIGOU.test(line) || ITEM.test(line) || FIELD.test(line)) end();
    block ??= { line: i + 1, text: [] };
    block.text.push(line.replace(ITEM, '')); // the marker is not a word
  });
  end();
  return out;
}

/** -> one line of text for each dense block; [] when the flag is false; throws a FlagError on another value. */
export function layoutWarnings(markdown, env = process.env) {
  if (!enabled(env, KIGOU_FLAG, true)) return [];
  return denseBlocks(markdown).map(b => `line ${b.line}: ${b.words} words in one block (over ${BLOCK_WORDS_MAX}): split it, one idea a line`);
}
