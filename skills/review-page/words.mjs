// How many words a text has, for the layout limits (ADR 0037, ADR 0047). skills/ticket-writer/words.mjs is a byte copy of
// skills/review-page/words.mjs, so each skill installs alone (rules/checks/copies.mjs).
const WORDS = new Intl.Segmenter('th', { granularity: 'word' });

/** Words of a text in Thai, English or both; a code span or a URL is one word. */
export function countWords(text) {
  const plain = String(text).replace(/`[^`]+`|https?:\/\/[^\s)]+/g, ' x ');
  let n = 0;
  for (const s of WORDS.segment(plain)) if (s.isWordLike) n++;
  return n;
}
