// Turns a review document (Markdown) into one static HTML page for the user (ADR 0025). No npm dependencies.
// The Markdown is untrusted (PR comments, commit messages, ticket text): every raw HTML tag shows as text, only
// http and https links are live, and the page's CSP allows no network except one pinned mermaid file when a
// diagram is there. writePage never throws: an error becomes { pageWarning }, so the caller's work goes on.
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);

// One pinned mermaid build with its SRI hash (the same pin as skills/branch-summary/report-template.html).
const MERMAID_SRC = 'https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.min.js';
const MERMAID_SRI = 'sha384-EOXBFmc3gx5mb+vn0vPvvGqACToJD24hhacX5Yx+8NUUQrHIle/Qi5Bg9o3zKwW2';
const CDN = 'https://cdn.jsdelivr.net';

const FENCE = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w+-]*)/;
// Linear: the text is trimmed in code, since a lazy group before [ \t]*#*[ \t]*$ backtracks cubically on long space runs.
const HEADING_START = /^ {0,3}(#{1,6})[ \t]+(.*)$/;
const isBlank = c => c === ' ' || c === '\t';
function trimEndBlank(t) { let e = t.length; while (e && isBlank(t[e - 1])) e--; return t.slice(0, e); }
/** A heading line -> [hashes, text] without the closing hashes, else null. */
function heading(line) {
  const m = HEADING_START.exec(line);
  if (!m) return null;
  let t = trimEndBlank(m[2]), e = t.length;
  while (e && t[e - 1] === '#') e--;
  if (e === 0 || isBlank(t[e - 1])) t = trimEndBlank(t.slice(0, e)); // with no closing hashes this keeps t as it is
  return [m[1], t];
}
const RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const ITEM = /^([ \t]*)([-*+]|\d{1,9}[.)])[ \t]+(.*)$/;
const QUOTE = /^ {0,3}>[ \t]?(.*)$/;
// A line that starts with a Kigou symbol (ADR 0037): one level for each full-width space before it.
const KIGOU = /^([ \t\u3000]*)([■□◆◇→※①-⑳])[ \t\u3000]*(\S.*)$/;
const KIGOU_LEVEL_MAX = 4;
const SEP_CELL = /^:?-+:?$/;

const cells = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
const isSep = line => line.includes('-') && cells(line).every(c => SEP_CELL.test(c));
const startsBlock = (line, next) => FENCE.test(line) || HEADING_START.test(line) || RULE.test(line) || ITEM.test(line) || QUOTE.test(line)
  || (line.includes('|') && next !== undefined && isSep(next));

/** Inline Markdown of one text run: links, bold and emphasis on escaped text. A code span is held aside first, so bold text can hold one and its own text stays as it is. */
export function inline(text) {
  const codes = [];
  const held = esc(String(text).replace(/\0/g, '').replace(/`[^`]+`/g, c => `\0${codes.push(c) - 1}\0`));
  return held
    .replace(/\[([^\]]*)\]\(([^)\s]*)\)/g, (_, label, url) => (/^https?:\/\//i.test(url)
      ? `<a href="${url}" rel="noopener noreferrer">${label}</a>`
      : `${label} (${url})`))
    .replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, '<strong>$1</strong>') // a space inside the stars: two globs, not bold
    .replace(/\*([^*\s][^*\0]*)\*/g, '<em>$1</em>') // not across a code span: the stars of two globs are no emphasis
    .replace(/href="[^"]*"/g, h => h.replace(/\0(\d+)\0/g, (_, n) => esc(codes[n]))) // a URL holds text, never a tag
    .replace(/\0(\d+)\0/g, (_, n) => `<code>${esc(codes[n].slice(1, -1))}</code>`);
}

const slug = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

function listItem(text) {
  const box = /^\[([ xX])\][ \t]+(.*)$/.exec(text);
  if (box) return `<input type="checkbox"${box[1] === ' ' ? '' : ' checked'} disabled> ${inline(box[2])}`;
  const sign = /^([+\-\u2212])[ \t]+(.*)$/.exec(text); // a pro (+) or a con (-) line, as in the DoD questions
  return sign ? `<span class="sign ${sign[1] === '+' ? 'pro' : 'con'}">${sign[1] === '+' ? '+' : '\u2212'}</span> ${inline(sign[2])}` : inline(text);
}

// items: [{ indent, ordered, text }] -> [html, next index]; deeper items nest under the item before them.
function buildList(items, start, indent) {
  const tag = items[start].ordered ? 'ol' : 'ul';
  const out = [];
  let i = start;
  while (i < items.length && items[i].indent >= indent) {
    if (items[i].indent > indent && out.length) {
      const [child, next] = buildList(items, i, items[i].indent);
      out[out.length - 1] += child;
      i = next;
      continue;
    }
    out.push(listItem(items[i].text));
    i++;
  }
  return [`<${tag}>${out.map(li => `<li>${li}</li>`).join('')}</${tag}>`, i];
}

// A status word gets a colored badge in a result or status column and on a `result:` line; a severity word in a
// severity, level or priority column. Classes: bad (red), wait (amber), ok (green), info (gray).
const STATUS = [['ok', /^(?:pass(?:ed)?|ok|met|done|ผ่าน)$/i], ['bad', /^(?:fail(?:ed)?|not met|error|confirmed|ไม่ผ่าน|ยืนยัน)$/i],
  ['wait', /^(?:waiting|pending|not run|skip(?:ped)?|plausible|unverified|disputed|น่าจะจริง|รอ.*)$/i], ['info', /^(?:refuted|ตกไป)$/i]];
const SEVERITY = [['bad', /^(?:critical|blocker|high|วิกฤต|สูง)$/i], ['wait', /^(?:medium|กลาง)$/i], ['info', /^(?:low|minor|nit|info|ต่ำ)$/i]];
const badge = (text, kinds = STATUS) => {
  const s = kinds.find(([, re]) => re.test(text.trim()))?.[0];
  return s ? `<span class="status ${s}">${inline(text.trim())}</span>` : inline(text);
};
const STATUS_HEAD = /^(?:result|status|ผล|สถานะ)$/i, SEVERITY_HEAD = /^(?:severity|level|priority|ระดับ|ความรุนแรง)$/i;
const SHORT_CELL = 24; // a column whose cells all fit this many characters stays on one line, so long columns wrap instead

function table(rows) {
  const align = cells(rows[1]).map(c => (c.endsWith(':') ? (c.startsWith(':') ? 'center' : 'right') : ''));
  const all = [rows[0], ...rows.slice(2)].map(cells);
  const short = align.map((_, k) => all.every(r => [...(r[k] ?? '')].length <= SHORT_CELL));
  // only these columns get badges: an id such as "Fail" in another column stays text
  const kinds = cells(rows[0]).map(h => (STATUS_HEAD.test(h) ? STATUS : SEVERITY_HEAD.test(h) ? SEVERITY : null));
  const cell = (tag, c, k) => `<${tag}${short[k] ? ' class="short"' : ''}${align[k] ? ` style="text-align:${align[k]}"` : ''}>${tag === 'td' && kinds[k] ? badge(c, kinds[k]) : inline(c)}</${tag}>`;
  const head = `<tr>${cells(rows[0]).map((c, k) => cell('th', c, k)).join('')}</tr>`;
  const body = rows.slice(2).map(r => `<tr>${cells(r).map((c, k) => cell('td', c, k)).join('')}</tr>`).join('');
  return `<div class="table-wrap"><table><thead>${head}</thead><tbody>${body}</tbody></table></div>`; // scrolls only when the screen is too narrow
}

/** The first Kigou line, or -1. A symbol inside a code span that wraps over lines starts no row. */
function firstRow(lines) {
  const lastTick = lines.findLastIndex(l => l.includes('`'));
  let open = false; // an odd count of backticks so far
  return lines.findIndex((l, i) => {
    const row = KIGOU.test(l) && !(open && i <= lastTick);
    if (l.split('`').length % 2 === 0) open = !open;
    return row;
  });
}

/** Lines of which the first is a Kigou line -> [{ level, sign, text }]; a plain line belongs to the row above it. */
function rowsOf(lines) {
  const rows = [];
  for (const line of lines) {
    const m = KIGOU.exec(line);
    if (m) rows.push({ level: Math.min(m[1].split('\u3000').length - 1, KIGOU_LEVEL_MAX), sign: m[2], text: m[3].trim() });
    else rows[rows.length - 1].text += ` ${line.trim()}`;
  }
  return rows;
}
const rowsHtml = rows => `<div class="kigou">${rows.map(r => `<p class="k${r.level}"><span>${r.sign}</span><span>${inline(r.text)}</span></p>`).join('')}</div>`;

/** Paragraph lines -> HTML: the plain lines before the first Kigou line as one <p>, then one row for each Kigou line. */
function kigouRows(lines, at) {
  const plain = at ? `<p>${inline(lines.slice(0, at).map(l => l.trim()).join(' '))}</p>\n` : '';
  return plain + rowsHtml(rowsOf(lines.slice(at)));
}

/** A text of a question -> { lead, rows: [{ level, sign, text }] } (pure): the Kigou lines below its first line are its details (ADR 0047). */
export function splitText(text) {
  const [first, ...below] = String(text).split(/\r?\n/), at = below.findIndex(l => KIGOU.test(l)); // String: a board may hold a number
  return at < 0 ? { lead: String(text), rows: [] } : { lead: [first, ...below.slice(0, at)].join('\n'), rows: rowsOf(below.slice(at)) };
}

/** Markdown -> HTML (pure). A subset: headings, paragraphs, emphasis, code, lists, task boxes, tables, quotes, rules, links. */
export function renderMarkdown(md) {
  const lines = String(md).replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const fence = FENCE.exec(line);
    if (fence) {
      const close = new RegExp(`^ {0,3}${fence[1][0] === '`' ? '`' : '~'}{${fence[1].length},}[ \\t]*$`);
      const body = [];
      for (i++; i < lines.length && !close.test(lines[i]); i++) body.push(lines[i]);
      i++;
      const text = esc(body.join('\n'));
      out.push(fence[2] === 'mermaid' ? `<pre class="mermaid">${text}</pre>`
        : `<pre><code${fence[2] ? ` class="lang-${fence[2]}"` : ''}>${text}</code></pre>`);
      continue;
    }
    if (!line.trim()) { i++; continue; }
    const h = heading(line);
    if (h) {
      const n = h[0].length;
      out.push(`<h${n} id="${esc(slug(h[1]))}">${inline(h[1])}</h${n}>`);
      i++;
      continue;
    }
    if (RULE.test(line)) { out.push('<hr>'); i++; continue; }
    if (QUOTE.test(line)) {
      let end = i;
      while (QUOTE.test(lines[end] ?? '')) end++;
      out.push(`<blockquote>${renderMarkdown(lines.slice(i, end).map(l => QUOTE.exec(l)[1]).join('\n'))}</blockquote>`);
      i = end;
      continue;
    }
    if (line.includes('|') && i + 1 < lines.length && isSep(lines[i + 1])) {
      const rows = [line, lines[i + 1]];
      for (i += 2; i < lines.length && lines[i].includes('|') && lines[i].trim(); i++) rows.push(lines[i]);
      out.push(table(rows));
      continue;
    }
    if (ITEM.test(line)) {
      const items = [];
      for (; i < lines.length && lines[i].trim(); i++) {
        const m = ITEM.exec(lines[i]);
        if (!m && startsBlock(lines[i], lines[i + 1])) break; // a heading, fence, quote, rule or table ends the list
        if (m) items.push({ indent: m[1].replace(/\t/g, '    ').length, ordered: /\d/.test(m[2]), text: m[3] });
        else items[items.length - 1].text += ` ${lines[i].trim()}`;
      }
      for (let k = 0; k < items.length;) {
        const [html, next] = buildList(items, k, items[k].indent);
        out.push(html);
        k = next;
      }
      continue;
    }
    const raw = [line];
    for (i++; i < lines.length && lines[i].trim() && !startsBlock(lines[i], lines[i + 1]); i++) raw.push(lines[i]);
    const row = firstRow(raw);
    if (row >= 0) { out.push(kigouRows(raw, row)); continue; }
    const para = raw.map(l => l.trim());
    const FIELD = /^([a-z][\w -]{0,20}):[ \t]+(.*)$/; // env: / run: / result: lines of a docs/verify section
    out.push(para.every(l => FIELD.test(l))
      ? `<p class="fields">${para.map(l => { const [, k, v] = FIELD.exec(l); return `${esc(k)}: ${k === 'result' ? badge(v) : inline(v)}`; }).join('<br>')}</p>`
      : `<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}

/**
 * A question file in Markdown -> { questions: [{ id, title, matters?, source, context, doing, why, gain, options: [{ letter, text, pros, cons }],
 * recommended, reason }], decisions: [{ id, title, source, options, decided, reason }] } (pure). matters: why the user must choose (ADR 0049).
 * A Kigou line below an option, a line of the box or the reason is a detail of it, and stays in that text on a line of its own (ADR 0047).
 */
function parseBlocks(md) {
  const out = { questions: [], decisions: [] };
  let q = null, opt = null;
  let of = null, inDetail; // [object, key] of the text that a detail belongs to; the line above is a detail
  for (const raw of String(md).replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim(), joins = inDetail;
    let m;
    inDetail = false;
    if ((m = /^([QD]\d+):[ \t]*(.*)$/.exec(line))) {
      const decision = m[1].startsWith('D');
      q = decision ? { id: m[1], title: m[2], source: '', decided: '', reason: '', options: [] }
        : { id: m[1], title: m[2], source: '', context: '', doing: '', why: '', gain: '', recommended: '', reason: '', options: [] };
      opt = of = null;
      out[decision ? 'decisions' : 'questions'].push(q);
    } else if (!q) {
      continue;
    } else if ((m = KIGOU.exec(raw))) {
      if (!of) continue;
      of[0][of[1]] += `\n${m[1].replace(/[ \t]/g, '')}${m[2]} ${m[3].trim()}`;
      inDetail = true;
    } else if ((m = /^\(([A-Z])\)[ \t]*(.*)$/.exec(line))) {
      opt = { letter: m[1], text: m[2], pros: [], cons: [] };
      q.options.push(opt);
      of = [opt, 'text'];
    } else if (opt && (m = /^([+-])[ \t]+(.*)$/.exec(line))) {
      of = [opt, 'text'];
      opt[m[1] === '+' ? 'pros' : 'cons'].push(m[2]);
    } else if ((m = /^(source|context|doing|why|gain):[ \t]*(.*)$/.exec(line)) && m[1] in q) {
      q[m[1]] = m[2];
      of = [q, m[1]];
    } else if ((m = /^matters:(.*)$/.exec(line)) && 'recommended' in q) {
      q.matters = m[1].trim();
      of = null;
    } else if ((m = /^(recommended|decided):[ \t]*([A-Z])\b[,:;]?[ \t]*(.*)$/.exec(line)) && m[1] in q) {
      q[m[1]] = m[2];
      q.reason = m[3];
      of = [q, 'reason'];
    } else if (!('recommended' in q) && (m = /^(context|doing|why|gain|matters):/.exec(line))) {
      (q.unknown ??= []).push(m[1]); // the page does not show it, so the check names it
      of = null;
    } else if (line.startsWith('time:')) {
      of = null;
    } else if (joins && line) {
      of[0][of[1]] += ` ${line}`;
      inDetail = true;
    }
  }
  return out;
}
export const parseQuestions = md => parseBlocks(md).questions;
export const parseDecisions = md => parseBlocks(md).decisions;

/**
 * [{ id, pick, note, code? }] -> "Q1 A, Q8 B: note". A note that holds ", Q3" or ", D3", or starts with a quote goes in quotes, so it is not read as another answer; code
 * ties an approval to one exact text ("Ticket A #1a2b3c4d5e6f"). Also runs in the page (its source is put in the inline script).
 */
export function answerLine(items) {
  return items.map(it => {
    const note = String(it.note || '').trim();
    const said = /^"|[,;\r\n][ \t]*[QqDd]\d/.test(note) ? JSON.stringify(note) : note;
    return `${it.id} ${it.pick || '?'}${it.code ? ` #${it.code}` : ''}${said ? `: ${said}` : ''}`;
  }).join(', ');
}

// Icons (24 px outline, drawn here): the buttons show these and carry their words in aria-label and title.
const svg = (cls, d) => `<svg class="icon ${cls}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
const ICON = {
  moon: svg('i-moon', 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'),
  sun: svg('i-sun', 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'),
  copy: svg('i-copy', 'M9 9h11v11H9zM5 15H4V4h11v1'),
  check: svg('i-check', 'M5 12.5l4.5 4.5L19 7.5'),
};
/** The page's words per language; en for a language with no entry. */
export const labels = lang => LABELS[lang] ?? LABELS.en;
const LABELS = {
  // Material writing: sentence case, short common words, a verb on each button, no text cut off
  en: { zoomIn: 'Zoom in', zoomOut: 'Zoom out', zoomReset: 'Actual size', zoomFit: 'Fit to width', recommended: 'Recommended', note: 'Note (optional)', copy: 'Copy answers', copied: 'Copied', select: 'Select the answers and copy them', empty: 'This document has no content.', answers: 'Your answers', dark: 'Dark theme', doing: 'What we will do', why: 'Why decide now', gain: 'What you get', reason: 'Why we recommend', source: 'Where this comes from', brief: 'What this work is', questions: 'Questions', round: 'Round', isNew: 'New', answered: 'Answered', inWords: 'answered in words', was: 'before', allDone: 'All questions are answered.', approve: 'Approve as it is', change: 'Ask for a change (write it in the note)', exact: 'The exact text to post, with the changes marked', added: 'added', dropped: 'removed', board: 'Concept board', choose: 'Which option do you choose?', agree: 'Do you approve this text?',
    ask: 'Asked because', matters: { looks: 'looks', design: 'design', scope: 'scope', money: 'money', undo: 'cannot be undone' }, decided: 'Decided for you: %', keep: 'If you agree, do nothing. To change one, press its row.', because: 'Because', changed: 'You changed this', mine: 'My choice', nothing: 'Nothing to copy: no change',
    mergeTitle: 'May this pull request merge without asking you again? (this one only)', mergeAll: 'Merge when every check is green', mergeAllPro: 'every CI job has a result', mergeAllCon: 'a job that got no machine brings the question back to you',
    mergeSome: 'The same, but a job that got no machine after 2 reruns does not stop it', mergeSomePro: 'no wait for a machine that does not come', mergeSomeCon: 'the code can merge with no result of that job',
    mergeAsk: 'Ask me before the merge', mergeAskPro: 'you see the final result first', mergeAskCon: 'the finished work waits for you' },
  th: { zoomIn: 'ขยาย', zoomOut: 'ย่อ', zoomReset: 'ขนาดจริง', zoomFit: 'พอดีความกว้าง', recommended: 'แนะนำ', note: 'หมายเหตุ (ไม่บังคับ)', copy: 'คัดลอกคำตอบ', copied: 'คัดลอกแล้ว', select: 'เลือกคำตอบแล้วคัดลอกเอง', empty: 'เอกสารนี้ไม่มีเนื้อหา', answers: 'คำตอบของคุณ', dark: 'ธีมมืด', doing: 'จะทำอะไร', why: 'ทำไมต้องตัดสินใจตอนนี้', gain: 'ทำแล้วได้อะไร', reason: 'เหตุผลที่แนะนำ', source: 'ที่มา', brief: 'งานนี้คืออะไร', questions: 'คำถาม', round: 'รอบที่', isNew: 'ใหม่', answered: 'ตอบแล้ว', inWords: 'ตอบเป็นข้อความ', was: 'เดิม', allDone: 'ตอบครบทุกข้อแล้ว', approve: 'อนุมัติตามนี้', change: 'ขอแก้ (เขียนในหมายเหตุ)', exact: 'ข้อความจริงที่จะโพสต์ และจุดที่เปลี่ยน', added: 'เพิ่ม', dropped: 'ลบ', board: 'เลือกแบบ', choose: 'คุณเลือกแบบไหน?', agree: 'คุณอนุมัติข้อความนี้ไหม?',
    ask: 'ถามเพราะ', matters: { looks: 'หน้าตา', design: 'การออกแบบ', scope: 'ขอบเขตงาน', money: 'เงิน', undo: 'ย้อนกลับไม่ได้' }, decided: 'ตัดสินใจแทนแล้ว % ข้อ', keep: 'ถ้าเห็นด้วย ไม่ต้องทำอะไร ถ้าอยากเปลี่ยน ให้กดที่แถวนั้น', because: 'เพราะ', changed: 'คุณเปลี่ยน', mine: 'ผมเลือกข้อนี้', nothing: 'ไม่มีอะไรต้องคัดลอก',
    mergeTitle: 'ให้ merge (รวมโค้ด) PR นี้โดยไม่ถามคุณอีกไหม? (เฉพาะ PR นี้)', mergeAll: 'merge เมื่อ check (การตรวจ) เขียวครบทุกตัว', mergeAllPro: 'มีผลของ CI ครบทุก job (งานตรวจ)', mergeAllCon: 'job ที่ไม่ได้เครื่องรัน จะทำให้ต้องกลับมาถามคุณ',
    mergeSome: 'เหมือน A แต่ job ที่ไม่ได้เครื่องหลังรันซ้ำ 2 ครั้ง ไม่ทำให้หยุด', mergeSomePro: 'ไม่ต้องรอเครื่องที่ไม่มา', mergeSomeCon: 'โค้ดอาจ merge โดยไม่มีผลของ job นั้น',
    mergeAsk: 'ถามฉันก่อน merge', mergeAskPro: 'คุณเห็นผลสุดท้ายก่อน', mergeAskCon: 'งานที่เสร็จแล้วต้องรอคุณ' },
};

// The page's only inline script, constant text so its CSP hash is stable. It wires the answer picker when the page
// has one, and draws mermaid diagrams at their natural size with zoom buttons (-, +, Fit, 100%) when mermaid loaded.
export const SCRIPT = `{
const answerLine = ${answerLine.toString()};
const out = document.getElementById('out'), btn = document.getElementById('copy');
if (out && btn) {
  const all = s => [...document.querySelectorAll(s)];
  const read = (s, id) => ({ id, code: s.dataset.code, pick: (s.querySelector('input[type=radio]:checked') || {}).value || '', note: s.querySelector('[data-note]').value });
  // a decision made for the user is in the line only when it is not what the page came with
  const changed = s => {
    const d = read(s, s.dataset.decision), other = d.pick !== s.dataset.decided, isNew = d.pick !== s.dataset.now || d.note.trim() !== '';
    const mark = other || isNew || s.dataset.changed !== undefined;
    s.classList.toggle('changed', mark);
    s.querySelector('.chg').hidden = !mark;
    s.querySelector('.dr').hidden = other;
    for (const c of s.querySelectorAll('[data-choice]')) c.hidden = c.dataset.choice !== d.pick;
    return isNew ? [d] : [];
  };
  const show = () => {
    const line = answerLine([...all('[data-item]').map(s => read(s, s.dataset.item)), ...all('[data-decision]').flatMap(changed)]);
    out.textContent = line || out.dataset.empty;
    btn.disabled = !line;
  };
  document.addEventListener('change', show);
  document.addEventListener('input', show);
  show();
  btn.addEventListener('click', async () => {
    const say = (state, text) => { btn.dataset.state = state; btn.setAttribute('aria-label', text); btn.title = text; };
    try { await navigator.clipboard.writeText(out.textContent); say('copied', btn.dataset.copied); }
    catch { say('select', btn.dataset.select); const r = document.createRange(); r.selectNodeContents(out); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    setTimeout(() => say('', btn.dataset.copy), 2000);
  });
}
const root = document.documentElement, label = root.dataset, figs = [];
const zoomable = (pre, src) => {
  const svg = pre.querySelector('svg');
  if (!svg) return;
  const w = (svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width) || svg.getBoundingClientRect().width;
  const fig = document.createElement('figure'), bar = document.createElement('div'), canvas = document.createElement('div');
  fig.className = 'diagram'; bar.className = 'zoom'; canvas.className = 'canvas';
  pre.replaceWith(fig); canvas.append(pre); fig.append(bar, canvas);
  figs.push({ fig, src });
  let z; // set(1) below gives the first value
  const pct = document.createElement('button');
  const set = v => { z = Math.min(4, Math.max(0.25, v)); svg.style.maxWidth = 'none'; svg.style.width = Math.round(w * z) + 'px'; svg.style.height = 'auto'; pct.textContent = Math.round(z * 100) + '%'; };
  const add = (text, title, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.title = title; b.setAttribute('aria-label', title); b.addEventListener('click', f); bar.append(b); return b; };
  add('\u2212', label.zoomOut, () => set(z / 1.25));
  pct.type = 'button'; pct.title = label.zoomReset; pct.addEventListener('click', () => set(1)); bar.append(pct);
  add('+', label.zoomIn, () => set(z * 1.25));
  add(label.zoomFit, label.zoomFit, () => set((canvas.clientWidth - 2) / w));
  set(1);
};
// light is the default theme; the theme button switches <html data-theme> and draws the diagrams again in that theme
const draw = pres => {
  if (!window.mermaid || !pres.length) return Promise.resolve();
  const src = pres.map(p => p.textContent);
  mermaid.initialize({ startOnLoad: false, theme: root.dataset.theme === 'dark' ? 'dark' : 'default', securityLevel: 'strict',
    htmlLabels: false, flowchart: { htmlLabels: false, useMaxWidth: false }, class: { htmlLabels: false, useMaxWidth: false },
    state: { htmlLabels: false, useMaxWidth: false }, sequence: { useMaxWidth: false },
    secure: ['secure', 'securityLevel', 'startOnLoad', 'maxTextSize', 'suppressErrorRendering', 'maxEdges', 'htmlLabels', 'flowchart', 'class', 'state'] });
  return mermaid.run({ nodes: pres, suppressErrors: true }).then(() => pres.forEach((p, k) => zoomable(p, src[k])));
};
draw([...document.querySelectorAll('pre.mermaid')]);
const theme = document.getElementById('theme');
if (theme) theme.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
  return draw(figs.splice(0).map(({ fig, src }) => {
    const pre = document.createElement('pre');
    pre.className = 'mermaid'; pre.textContent = src; fig.replaceWith(pre);
    return pre;
  }));
});
}`;
const SCRIPT_HASH = createHash('sha256').update(SCRIPT, 'utf8').digest('base64');

/** A text of a question -> [HTML of its lead, HTML of its details or '']. */
const textHtml = text => {
  const { lead, rows } = splitText(text);
  return [inline(lead), rows.length ? `<div class="details">${rowsHtml(rows)}</div>` : ''];
};
/** A paragraph with a text in it; a <p> cannot hold the details, so it is a <div> when there are some. */
const block = (cls, before, text) => {
  const [lead, details] = textHtml(text), tag = details ? 'div' : 'p';
  return `<${tag} class="${cls}">${before}${lead}${details}</${tag}>`;
};
const whyHtml = (it, L) => {
  const rows = ['source', 'doing', 'why', 'gain'].filter(k => it[k]);
  return (rows.length ? `<dl class="why">${rows.map(k => `<dt>${L[k]}</dt><dd>${textHtml(it[k]).join('')}</dd>`).join('')}</dl>` : '')
    + (it.context ? block('ctx', '', it.context) : '');
};
/** What a reader needs just before the options, such as the diagram of a design choice (ADR 0044 A1). */
const aboveHtml = it => (it.above ? `<div class="prose prose-slate dark:prose-invert max-w-none">${renderMarkdown(it.above)}</div>` : '');
const prosCons = o => `<ul>${(o.pros ?? []).map(p => `<li class="pro">${inline(p)}</li>`).join('')}${(o.cons ?? []).map(c => `<li class="con">${inline(c)}</li>`).join('')}</ul>`;
/** The options, one below the other when one has details: a narrow column would break each detail into many lines. */
const optsHtml = (it, option) => `<div class="opts${it.options.some(o => splitText(o.text).rows.length) ? ' one' : ''}">${it.options.map(o => option(o, ...textHtml(o.text))).join('')}</div>`;

/** An answered question: folded, with the answer in its summary line and no input, so Copy never takes it (A13). */
function doneHtml(it, L) {
  const { pick, note, was = [] } = it.answered;
  return `<details class="item done" data-done="${esc(it.id)}"><summary><span class="id">${esc(it.id)}</span> ${inline(it.title)} <span class="status ok">${L.answered}: ${pick ? esc(pick) : L.inWords}</span></summary>`
    + (note ? `<p class="said">${inline(note)}</p>` : '')
    + was.map(w => `<p class="ctx">${L.was}: ${inline(w.text)}</p>`).join('')
    + whyHtml(it, L) + aboveHtml(it)
    + `${optsHtml(it, (o, lead, details) => `<div class="opt${o.letter === pick ? ' picked' : ''}"><span class="ot"><b>${esc(o.letter)}</b> ${lead}</span>${details}${prosCons(o)}</div>`)}</details>`;
}

function openHtml(it, L, isNew) {
  return `<section class="item" data-item="${esc(it.id)}"${it.code ? ` data-code="${esc(it.code)}"` : ''}><h2><span class="id">${esc(it.id)}</span> ${inline(it.title)}${isNew ? ` <span class="new">${L.isNew}</span>` : ''}${Object.hasOwn(L.matters, it.matters ?? '') ? ` <span class="ask">${L.ask}: ${L.matters[it.matters]}</span>` : ''}</h2>`
    + whyHtml(it, L) + aboveHtml(it)
    + optsHtml(it, (o, lead, details) => `<label class="opt"><input type="radio" name="${esc(it.id)}" value="${esc(o.letter)}"${o.letter === it.recommended ? ' checked' : ''}>`
      + `<span class="ot"><b>${esc(o.letter)}</b> ${lead}${o.letter === it.recommended ? ` <span class="rec">${L.recommended}</span>` : ''}</span>${details}${prosCons(o)}</label>`)
    + (it.recommended && it.reason ? block('reason', `<b>${L.reason} (${esc(it.recommended)}):</b> `, it.reason) : '')
    + `<input class="note" data-note="${esc(it.id)}" placeholder="${L.note}" aria-label="${L.note} ${esc(it.id)}"></section>`;
}

/** A decision made for the user: a folded row with the choice and the reason; open, it shows every option and takes another choice (ADR 0049). */
function decisionHtml(d, L) {
  const said = d.answered, now = said ? said.pick : d.decided, other = now !== d.decided, changed = other || Boolean(said?.note);
  const [reason, reasonDetails] = textHtml(d.reason), hide = on => (on ? ' hidden' : '');
  const choices = d.options.map(o => `<span data-choice="${esc(o.letter)}"${hide(o.letter !== now)}><b>${esc(o.letter)}</b> ${textHtml(o.text)[0]}</span>`).join('') + (now ? '' : `<span data-choice="">${L.inWords}</span>`);
  return `<details class="dec${changed ? ' changed' : ''}" data-decision="${esc(d.id)}" data-decided="${esc(d.decided)}" data-now="${esc(now)}"${changed ? ' data-changed=""' : ''}>`
    + `<summary><span class="dt"><span class="id">${esc(d.id)}</span> ${inline(d.title)}</span><span class="dc">${choices} <span class="chg"${hide(!changed)}>${L.changed}</span></span><span class="dr"${hide(other)}>${L.because}: ${reason}</span></summary>`
    + (said?.note ? `<p class="said">${inline(said.note)}</p>` : '')
    + (said?.was ?? []).map(w => `<p class="ctx">${L.was}: ${inline(w.text)}</p>`).join('')
    + reasonDetails + (d.source ? block('ctx', `${L.source}: `, d.source) : '')
    + optsHtml(d, (o, lead, details) => `<label class="opt"><input type="radio" name="${esc(d.id)}" value="${esc(o.letter)}"${o.letter === now ? ' checked' : ''}>`
      + `<span class="ot"><b>${esc(o.letter)}</b> ${lead}${o.letter === d.decided ? ` <span class="rec">${L.mine}</span>` : ''}</span>${details}${prosCons(o)}</label>`)
    + `<input class="note" data-note="${esc(d.id)}" placeholder="${L.note}" aria-label="${L.note} ${esc(d.id)}"></details>`;
}
const decisionsHtml = (list, L) => `<section class="decs"><h2>${L.decided.replace('%', list.length)}</h2><p class="ctx">${L.keep}</p>${list.map(d => decisionHtml(d, L)).join('\n')}</section>`;

function pickerHtml(items, decisions, L) {
  const done = items.filter(it => it.answered), open = items.filter(it => !it.answered);
  return [...done.map(it => doneHtml(it, L)), ...open.map(it => openHtml(it, L, done.length > 0)),
    ...(done.length && !open.length ? [`<p class="empty">${L.allDone}</p>`] : []), ...(decisions.length ? [decisionsHtml(decisions, L)] : [])].join('\n')
    + (open.length || decisions.length ? `\n<div class="bar"><output id="out" data-empty="${L.nothing}" aria-label="${L.answers}"></output><button id="copy" class="icon-btn" type="button" aria-label="${L.copy}" title="${L.copy}" data-copy="${L.copy}" data-copied="${L.copied}" data-select="${L.select}">${ICON.copy}${ICON.check}</button></div>` : '');
}

/** The approve / change picker of a text the user must agree to; code ties the copied line to that exact text (A23). */
export function approvalItem(id, code, lang) {
  const L = labels(lang);
  return { id, title: L.agree, code, options: [{ letter: 'A', text: L.approve }, { letter: 'B', text: L.change }], recommended: '' };
}

/** The merge choice of one pull request, tied to the plan it goes with (ADR 0044 A4). Nothing is recommended: no choice means "ask me". */
export function mergeItem(code, lang) {
  const L = labels(lang), option = (letter, key) => ({ letter, text: L[key], pros: [L[`${key}Pro`]], cons: [L[`${key}Con`]] });
  return { id: 'Merge', title: L.mergeTitle, code, options: [option('A', 'mergeAll'), option('B', 'mergeSome'), option('C', 'mergeAsk')], recommended: '' };
}

/** lineDiff's result as a block with the added and the removed lines marked. */
function changesHtml(changes, L) {
  const line = ({ kind, text }) => (kind === 'same' ? esc(text) : kind === 'new' ? `<ins title="${L.added}">+ ${esc(text)}</ins>` : `<del title="${L.dropped}">\u2212 ${esc(text)}</del>`);
  return `<section class="changes"><h2>${L.exact}</h2><pre>${changes.map(line).join('\n')}</pre></section>`;
}

// the page's CSS, kept in page.css: plain presentation, checked by eye on the sample pages, not by unit tests
const STYLE = readFileSync(new URL('./page.css', import.meta.url), 'utf8').trim();

/**
 * A whole HTML document (pure). picker = { items: [{ id, title, source?, context?, above?, options: [{ letter, text, pros, cons }], recommended,
 * code?, matters?, answered?: { pick, note, was } }], decisions?: [{ id, title, source, options, decided, reason, answered? }], brief?, round? }; changes: lineDiff's result, shown between the text and the picker.
 */
export function renderPage({ title, markdown = '', lang = 'en', picker, changes } = {}) {
  const L = labels(lang);
  const items = picker?.items ?? [], decisions = picker?.decisions ?? [], asks = items.length + decisions.length > 0;
  const body = renderMarkdown(markdown), brief = picker?.brief ? renderMarkdown(picker.brief) : '';
  const mermaid = [body, brief, ...items.map(aboveHtml)].some(h => h.includes('<pre class="mermaid">'));
  const scripts = [mermaid ? CDN : '', `'sha256-${SCRIPT_HASH}'`].filter(Boolean); // the theme button needs the script on every page
  const csp = `default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; script-src ${scripts.join(' ')}`;
  // the Markdown gets Tailwind typography (page.tw.css); the picker keeps its own classes outside the article
  const main = !body && !asks ? `<p class="empty">${L.empty}</p>` : body ? `<article class="prose prose-slate dark:prose-invert max-w-none">${body}</article>` : '';
  return `<!DOCTYPE html>
<html lang="${esc(lang)}" data-theme="light" data-zoom-in="${L.zoomIn}" data-zoom-out="${L.zoomOut}" data-zoom-reset="${L.zoomReset}" data-zoom-fit="${L.zoomFit}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<title>${esc(title)}</title>
<style>${STYLE}</style></head><body><main>
<div class="tools"><button id="theme" class="icon-btn" type="button" aria-pressed="false" aria-label="${L.dark}" title="${L.dark}">${ICON.moon}${ICON.sun}</button></div>
${main}
${brief ? `<h1 class="top">${esc(title)}${picker.round ? ` <span class="round">${L.round} ${picker.round}</span>` : ''}</h1><section class="brief"><h2>${L.brief}</h2><div class="prose prose-slate dark:prose-invert max-w-none">${brief}</div></section>\n` : ''}${changes ? `${changesHtml(changes, L)}\n` : ''}${asks ? pickerHtml(items, decisions, L) : ''}
</main>${mermaid ? `<script src="${MERMAID_SRC}" integrity="${MERMAID_SRI}" crossorigin="anonymous"></script>` : ''}<script>${SCRIPT}</script></body></html>
`;
}

const LANG = /^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/;

// ADR 0026: the reader's language for every review page. One flag, owned by this module (Nut, A1): the language belongs to
// the reader, not to a skill. Each skill calls pageLanguage(env) when it starts, so a bad value stops it (exit 2) before any work.
export const PAGE_LANGUAGE_ENV = 'REVIEW_PAGE_LANGUAGE';
export const DEFAULT_PAGE_LANGUAGE = 'th';
const CODE = /^[a-z]{2,3}$/;

// ADR 0053: a command that waits for a copy names the small agent of the plugin that writes it, and code checks the ids of the copy.
export const PAGE_TRANSLATOR_ENV = 'REVIEW_PAGE_TRANSLATOR_ENABLED';
const TRANSLATOR = 'pnnutkung-skills:page-translator';

/** REVIEW_PAGE_TRANSLATOR_ENABLED -> true (the default, also when empty) or false. Throws, naming the fix, for any other value. */
function translatorOn(env) {
  const v = (env?.[PAGE_TRANSLATOR_ENV] || 'true').toLowerCase();
  if (v === 'true' || v === 'false') return v === 'true';
  throw new Error(`${PAGE_TRANSLATOR_ENV}=${JSON.stringify(env[PAGE_TRANSLATOR_ENV])} is not valid: use true or false`);
}

/** REVIEW_PAGE_LANGUAGE -> a language code; th when unset. Throws, naming the fix, for anything that is not 2-3 lowercase letters, and for a bad REVIEW_PAGE_TRANSLATOR_ENABLED. */
export function pageLanguage(env) {
  translatorOn(env);
  const v = env?.[PAGE_LANGUAGE_ENV];
  if (v === undefined) return DEFAULT_PAGE_LANGUAGE;
  if (CODE.test(v)) return v;
  throw new Error(`${PAGE_LANGUAGE_ENV}=${JSON.stringify(v)} is not valid: set ${PAGE_LANGUAGE_ENV} to a language code such as th or en`);
}

/**
 * The file to render: <base>.<lang>.md in copyDir (default: next to mdPath) when asked and present, else the only such copy,
 * else mdPath (A17). A document kept in git has its language copy in the run folder (copyDir), never in the repo.
 * Only a copy that uid (default: this process's user) owns counts: a shared folder such as /tmp lets other users add files.
 */
export function pickSource(mdPath, { lang, copyDir, uid = process.getuid?.() } = {}) {
  const ext = /\.json$/i.test(mdPath) ? '.json' : '.md';
  const dir = copyDir ?? dirname(mdPath), base = basename(mdPath, extname(mdPath));
  const mine = f => { try { return uid === undefined || statSync(join(dir, f)).uid === uid; } catch { return false; } };
  if (lang) return mine(`${base}.${lang}${ext}`) ? join(dir, `${base}.${lang}${ext}`) : mdPath;
  const copies = readdirSync(dir).filter(f => f.startsWith(`${base}.`) && f.endsWith(ext) && LANG.test(f.slice(base.length + 1, -ext.length)) && mine(f));
  return copies.length === 1 ? join(dir, copies[0]) : mdPath;
}

const sha = text => createHash('sha256').update(text).digest('hex');

/**
 * Is the copy older than the Markdown? The pair file next to the page keeps the hashes of both at the last render that
 * used the copy: the copy is stale when it is unchanged since then and the Markdown is not. A fresh copy updates the pair.
 */
function staleCopy(dir, src, md, copy) {
  const pairFile = join(dir, `.${basename(src)}.pair.json`);
  let pair = null;
  try { pair = JSON.parse(readFileSync(pairFile, 'utf8')); } catch { /* first render with this copy */ }
  const now = { source: sha(md), copy: sha(copy) };
  const stale = Boolean(pair) && pair.copy === now.copy && pair.source !== now.source;
  if (!stale) writeFileSync(pairFile, `${JSON.stringify(now)}\n`, { mode: 0o600 });
  return stale;
}

/** The git working tree dir is in, or null. */
export function gitTree(dir) {
  for (let p = resolve(dir); ; p = dirname(p)) {
    if (existsSync(join(p, '.git'))) return p;
    if (dirname(p) === p) return null;
  }
}

const ITEM_ROW = /^\|\s*([A-Za-z][A-Za-z0-9]{0,11})\s*\|/, ITEM_LINE = /^- \[[ x]\] (?:\*\*)?([A-Za-z][A-Za-z0-9]{0,11})(?:\*\*)?(?= )( \((?:happy|fail|edge)\b)?/;
const MADE_ID = /\d|[a-z][A-Z]/; // AC1, FixState: an id. `- [ ] Update the docs` is a task, and its first word is translated

/** The ids of DoD items and of decisions in a Markdown text, outside code fences: `- [ ] AC1 ...`, the rows of an `| ID |` table, `**D1**`. */
function idsOf(md) {
  const ids = new Set();
  let fence = null, table = false;
  for (const line of md.split('\n')) {
    const mark = /^\s*(`{3,}(?!.*`)|~{3,})/.exec(line)?.[1];
    if (fence) { if (mark?.startsWith(fence)) fence = null; continue; }
    if (mark) { fence = mark; continue; }
    table = line.startsWith('|') && (table || /^\| ID \|/.test(line));
    const item = ITEM_LINE.exec(line), row = table ? ITEM_ROW.exec(line)?.[1] : null;
    if (item && (item[2] || MADE_ID.test(item[1]))) ids.add(item[1]);
    if (row && row !== 'ID' && (MADE_ID.test(row) || /^[A-Z]/.test(row))) ids.add(row);
    for (const d of line.matchAll(/\*\*(D\d+)\*\*/g)) ids.add(d[1]);
  }
  return [...ids];
}
/**
 * The ids of the source that the copy does not hold in their place: a decision as `**D1**`, an item at the start of a checklist line or a table row. An id named inside
 * another sentence is not enough: each item ends with its source, `(D1)`. Thai or Japanese text may touch an id, so only letters and digits of ASCII make a longer word.
 */
const lostIds = (source, copy) => idsOf(source).filter(id => !(copy.includes(`**${id}**`) || new RegExp(`^\\s*(?:[-*] \\[[ xX]\\]|\\|)\\s*${id}(?![A-Za-z0-9])`, 'm').test(copy)));

/** Who writes the copy: { translator }, or {} when the flag is off. */
function translatorFor(mdPath, target, lang, lost = []) {
  // a line break in a path could add a line of its own to the prompt of an agent that writes files
  if (!translatorOn(process.env) || /[\u0000-\u001f]/.test(resolve(mdPath) + resolve(target))) return {};
  return { translator: {
    agent: TRANSLATOR,
    prompt: `Source: ${resolve(mdPath)}\nTarget: ${resolve(target)}\nLanguage: ${lang}${lost.length ? `\nThe last copy lost these ids, put each one back: ${lost.join(', ')}` : ''}`,
    note: 'Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself.',
  } };
}

/**
 * The text to show for mdPath: { src, md, warning? }. ADR 0026 (amended): with a language asked for (lang), it is the copy in that language, or
 * { translate, pageWarning, translator? } names the copy to write (missing, older than its source, or without an id of it) and the agent that writes it: never an
 * English stand-in. checkIds false: the document has its own check of ids (a question file).
 */
export function copyFor(mdPath, { lang, sourceLang = 'en', dir = dirname(mdPath), checkIds = true } = {}) {
  const ext = /\.json$/i.test(mdPath) ? '.json' : '.md', name = basename(mdPath, extname(mdPath));
  const src = lang === sourceLang ? mdPath : pickSource(mdPath, { lang, copyDir: dir }), md = readFileSync(src, 'utf8');
  const wanted = lang && lang !== sourceLang ? join(dir, `${name}.${lang}${ext}`) : null;
  if (src === mdPath) return wanted ? { translate: wanted, pageWarning: `no page yet: write ${wanted} in ${lang} (${PAGE_LANGUAGE_ENV}), then run the command again`, ...translatorFor(mdPath, wanted, lang) } : { src, md };
  const english = readFileSync(mdPath, 'utf8');
  if (!staleCopy(dir, src, english, md)) {
    const lost = wanted && checkIds && ext === '.md' && translatorOn(process.env) ? lostIds(english, md) : [];
    if (!lost.length) return { src, md };
    return { translate: wanted, pageWarning: `${basename(src)} has no ${lost.join(', ')}: write it again in ${lang} (${PAGE_LANGUAGE_ENV}) with each id of ${basename(mdPath)}, then run the command again`, ...translatorFor(mdPath, wanted, lang, lost) };
  }
  if (wanted) return { translate: wanted, pageWarning: `${basename(src)} is older than ${basename(mdPath)}: write it again in ${lang} (${PAGE_LANGUAGE_ENV}), then run the command again`, ...translatorFor(mdPath, wanted, lang) };
  return { src: mdPath, md: english, warning: `${basename(src)} is older than ${basename(mdPath)}: showing ${basename(mdPath)}; translate it again, then run the command again` };
}

/**
 * Writes <outDir or the Markdown's folder>/<base>.html -> { page }, { pageWarning }, or both when a stale language copy
 * was skipped (never throws).
 * picker: an object as renderPage takes, or 'questions' to build it from the rendered file (then only the picker is shown).
 * lang (ADR 0026): the reader's language; <base>.<lang>.md when it is there, else the Markdown with a warning. sourceLang: the
 * language the Markdown itself is written in (default en); when it equals lang the Markdown is the page, with no warning.
 * name: the page's file name when it is not the document's. compose(text, { lang, source }): renderPage's options built from the text
 * to show and the original (a .json document needs it); { errors } from it means no page.
 */
export function writePage(mdPath, { outDir, title, picker, lang, sourceLang = 'en', name: pageName, compose, checkIds } = {}) {
  let tmp = null;
  try {
    const dir = outDir ?? dirname(mdPath);
    const repo = gitTree(dir);
    if (repo) return { pageWarning: `${dir} is inside a git working tree (${repo}): pass an outDir outside the repo` };
    const ext = /\.json$/i.test(mdPath) ? '.json' : '.md', name = basename(mdPath, extname(mdPath));
    const page = join(dir, `${pageName ?? name}.html`);
    const copy = copyFor(mdPath, { lang, sourceLang, dir, checkIds: checkIds ?? picker !== 'questions' });
    if (copy.translate) { rmSync(page, { force: true }); return copy; }
    const { src, md, warning } = copy;
    const pageLang = src === mdPath ? sourceLang : basename(src).slice(name.length + 1, -ext.length);
    const made = compose?.(md, { lang: pageLang, source: readFileSync(mdPath, 'utf8') });
    if (made?.errors) { rmSync(page, { force: true }); return { errors: made.errors }; }
    const items = picker === 'questions' ? { items: parseQuestions(md) } : picker;
    const firstHeading = md.split('\n').map(heading).find(Boolean);
    const html = renderPage(made ? { lang: pageLang, ...made } : { title: title ?? firstHeading?.[1] ?? name, markdown: picker === 'questions' ? '' : md, lang: pageLang, picker: items });
    tmp = join(dir, `.${name}.html.${process.pid}.${randomBytes(4).toString('hex')}.tmp`);
    writeFileSync(tmp, html, { mode: 0o600 });
    renameSync(tmp, page);
    return warning ? { page, pageWarning: warning } : { page };
  } catch (e) {
    if (tmp) try { unlinkSync(tmp); } catch { /* never written */ }
    return { pageWarning: `cannot render ${mdPath}: ${e.message}` };
  }
}

/**
 * For a skill: the page when its flag is on, {} when off (no field added). Warnings also go to stderr, so a user who reads
 * only the terminal sees why no page came.
 */
export function pageFor(on, mdPath, opts) {
  if (!on) return {};
  const r = writePage(mdPath, opts);
  if (r.pageWarning) process.stderr.write(`warning: ${r.page ? 'HTML page' : 'no HTML page'}: ${r.pageWarning}\n`); // a fallback page still came
  return r;
}
