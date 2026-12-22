// A line diff for the ticket page (ADR 0033, Ticket): what the new text adds and drops, so the reader sees each change. Pure.
const lines = text => (text === '' ? [] : String(text).replace(/\r\n?/g, '\n').split('\n'));

/** -> [{ kind: 'same' | 'old' | 'new', text }], a shortest edit; at one place the removed lines come first. */
export function lineDiff(before, after) {
  const a = lines(before), b = lines(after);
  // len[i][j]: the longest common run of lines of a from i and b from j
  const len = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) len[i][j] = a[i] === b[j] ? len[i + 1][j + 1] + 1 : Math.max(len[i + 1][j], len[i][j + 1]);
  }
  const out = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { out.push({ kind: 'same', text: a[i++] }); j++; }
    else if (i < a.length && (j === b.length || len[i + 1][j] >= len[i][j + 1])) out.push({ kind: 'old', text: a[i++] });
    else out.push({ kind: 'new', text: b[j++] });
  }
  return out;
}
