// Turns a review document (Markdown) into one static HTML page for the user (ADR 0025). No npm dependencies.
// The Markdown is untrusted (PR comments, commit messages, ticket text): every raw HTML tag shows as text, only
// http and https links are live, and the page's CSP allows no network except one pinned mermaid file when a
// diagram is there. writePage never throws: an error becomes { pageWarning }, so the caller's work goes on.
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);

// One pinned mermaid build with its SRI hash (the same pin as skills/branch-summary/report-template.html).
const MERMAID_SRC = 'https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.min.js';
const MERMAID_SRI = 'sha384-EOXBFmc3gx5mb+vn0vPvvGqACToJD24hhacX5Yx+8NUUQrHIle/Qi5Bg9o3zKwW2';
const CDN = 'https://cdn.jsdelivr.net';

const FENCE = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w+-]*)/;
const HEADING = /^ {0,3}(#{1,6})[ \t]+(.*?)[ \t]*#*[ \t]*$/;
const RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const ITEM = /^([ \t]*)([-*+]|\d{1,9}[.)])[ \t]+(.*)$/;
const QUOTE = /^ {0,3}>[ \t]?(.*)$/;
const SEP_CELL = /^:?-+:?$/;

const cells = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
const isSep = line => line.includes('-') && cells(line).every(c => SEP_CELL.test(c));
const startsBlock = (line, next) => FENCE.test(line) || HEADING.test(line) || RULE.test(line) || ITEM.test(line) || QUOTE.test(line)
  || (line.includes('|') && next !== undefined && isSep(next));

/** Inline Markdown of one text run: code spans, then (on escaped text) links, bold and emphasis. */
export function inline(text) {
  return String(text).split(/(`[^`]+`)/).map((part, i) => {
    if (i % 2) return `<code>${esc(part.slice(1, -1))}</code>`;
    return esc(part)
      .replace(/\[([^\]]*)\]\(([^)\s]*)\)/g, (_, label, url) => (/^https?:\/\//i.test(url)
        ? `<a href="${url}" rel="noopener noreferrer">${label}</a>`
        : `${label} (${url})`))
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\s][^*]*)\*/g, '<em>$1</em>');
  }).join('');
}

const slug = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

function listItem(text) {
  const box = /^\[([ xX])\][ \t]+(.*)$/.exec(text);
  return box ? `<input type="checkbox"${box[1] === ' ' ? '' : ' checked'} disabled> ${inline(box[2])}` : inline(text);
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

function table(rows) {
  const align = cells(rows[1]).map(c => (c.endsWith(':') ? (c.startsWith(':') ? 'center' : 'right') : ''));
  const cell = (tag, c, k) => `<${tag}${align[k] ? ` style="text-align:${align[k]}"` : ''}>${inline(c)}</${tag}>`;
  const head = `<tr>${cells(rows[0]).map((c, k) => cell('th', c, k)).join('')}</tr>`;
  const body = rows.slice(2).map(r => `<tr>${cells(r).map((c, k) => cell('td', c, k)).join('')}</tr>`).join('');
  return `<table><thead>${head}</thead><tbody>${body}</tbody></table>`;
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
    const heading = HEADING.exec(line);
    if (heading) {
      const n = heading[1].length;
      out.push(`<h${n} id="${esc(slug(heading[2]))}">${inline(heading[2])}</h${n}>`);
      i++;
      continue;
    }
    if (RULE.test(line)) { out.push('<hr>'); i++; continue; }
    if (QUOTE.test(line)) {
      const body = [];
      for (; i < lines.length && QUOTE.test(lines[i]); i++) body.push(QUOTE.exec(lines[i])[1]);
      out.push(`<blockquote>${renderMarkdown(body.join('\n'))}</blockquote>`);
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
    const para = [line.trim()];
    for (i++; i < lines.length && lines[i].trim() && !startsBlock(lines[i], lines[i + 1]); i++) para.push(lines[i].trim());
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}

/** definition-of-done questions.md -> [{ id, title, context, options: [{ letter, text, pros, cons }], recommended }] (pure). */
export function parseQuestions(md) {
  const out = [];
  let q = null, opt = null;
  for (const raw of String(md).replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    let m;
    if ((m = /^(Q\d+):[ \t]*(.*)$/.exec(line))) {
      q = { id: m[1], title: m[2], context: '', recommended: '', options: [] };
      opt = null;
      out.push(q);
    } else if (!q) {
      continue;
    } else if ((m = /^\(([A-Z])\)[ \t]*(.*)$/.exec(line))) {
      opt = { letter: m[1], text: m[2], pros: [], cons: [] };
      q.options.push(opt);
    } else if (opt && (m = /^([+-])[ \t]+(.*)$/.exec(line))) {
      opt[m[1] === '+' ? 'pros' : 'cons'].push(m[2]);
    } else if ((m = /^context:[ \t]*(.*)$/.exec(line))) {
      q.context = m[1];
    } else if ((m = /^recommended:[ \t]*([A-Z])\b/.exec(line))) {
      q.recommended = m[1];
    }
  }
  return out;
}

/** [{ id, pick, note }] -> "Q1 A, Q8 B: note". Also runs in the page (its source is put in the inline script). */
export function answerLine(items) {
  return items.map(it => {
    const note = String(it.note || '').trim();
    return `${it.id} ${it.pick || '?'}${note ? `: ${note}` : ''}`;
  }).join(', ');
}

const LABELS = {
  en: { zoomIn: 'Zoom in', zoomOut: 'Zoom out', zoomReset: 'Actual size', zoomFit: 'Fit', recommended: 'recommended', note: 'Note (optional)', copy: 'Copy', copied: 'Copied', select: 'Select the line and copy it', empty: 'This document is empty.', answers: 'Your answers' },
  th: { zoomIn: 'ขยาย', zoomOut: 'ย่อ', zoomReset: 'ขนาดจริง', zoomFit: 'พอดีจอ', recommended: 'แนะนำ', note: 'หมายเหตุ (ถ้ามี)', copy: 'Copy', copied: 'คัดลอกแล้ว', select: 'เลือกข้อความแล้ว copy เอง', empty: 'เอกสารนี้ว่าง', answers: 'คำตอบ' },
};

// The page's only inline script, constant text so its CSP hash is stable. It wires the answer picker when the page
// has one, and draws mermaid diagrams at their natural size with zoom buttons (-, +, Fit, 100%) when mermaid loaded.
export const SCRIPT = `{
const answerLine = ${answerLine.toString()};
const out = document.getElementById('out'), btn = document.getElementById('copy');
if (out && btn) {
  const items = () => [...document.querySelectorAll('[data-item]')].map(s => ({ id: s.dataset.item,
    pick: (s.querySelector('input[type=radio]:checked') || {}).value || '', note: s.querySelector('[data-note]').value }));
  const show = () => { out.textContent = answerLine(items()); };
  document.addEventListener('change', show);
  document.addEventListener('input', show);
  show();
  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(out.textContent); btn.textContent = btn.dataset.copied; }
    catch { btn.textContent = btn.dataset.select; const r = document.createRange(); r.selectNodeContents(out); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    setTimeout(() => { btn.textContent = btn.dataset.copy; }, 2000);
  });
}
const zoomable = pre => {
  const svg = pre.querySelector('svg');
  if (!svg) return;
  const w = (svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width) || svg.getBoundingClientRect().width;
  const fig = document.createElement('figure'), bar = document.createElement('div'), canvas = document.createElement('div');
  fig.className = 'diagram'; bar.className = 'zoom'; canvas.className = 'canvas';
  pre.replaceWith(fig); canvas.append(pre); fig.append(bar, canvas);
  const label = document.documentElement.dataset;
  let z = 1;
  const pct = document.createElement('button');
  const set = v => { z = Math.min(4, Math.max(0.25, v)); svg.style.maxWidth = 'none'; svg.style.width = Math.round(w * z) + 'px'; svg.style.height = 'auto'; pct.textContent = Math.round(z * 100) + '%'; };
  const add = (text, title, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.title = title; b.setAttribute('aria-label', title); b.addEventListener('click', f); bar.append(b); return b; };
  add('\u2212', label.zoomOut, () => set(z / 1.25));
  pct.type = 'button'; pct.title = label.zoomReset; pct.addEventListener('click', () => set(1)); bar.append(pct);
  add('+', label.zoomIn, () => set(z * 1.25));
  add(label.zoomFit, label.zoomFit, () => set((canvas.clientWidth - 2) / w));
  set(1);
};
if (window.mermaid) {
  mermaid.initialize({ startOnLoad: false, theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'default', securityLevel: 'strict',
    htmlLabels: false, flowchart: { htmlLabels: false, useMaxWidth: false }, class: { htmlLabels: false, useMaxWidth: false },
    state: { htmlLabels: false, useMaxWidth: false }, sequence: { useMaxWidth: false },
    secure: ['secure', 'securityLevel', 'startOnLoad', 'maxTextSize', 'suppressErrorRendering', 'maxEdges', 'htmlLabels', 'flowchart', 'class', 'state'] });
  mermaid.run({ querySelector: 'pre.mermaid', suppressErrors: true }).then(() => document.querySelectorAll('pre.mermaid').forEach(zoomable));
}
}`;
const SCRIPT_HASH = createHash('sha256').update(SCRIPT, 'utf8').digest('base64');

function pickerHtml(items, L) {
  return items.map(it => `<section class="item" data-item="${esc(it.id)}"><h2><span class="id">${esc(it.id)}</span> ${inline(it.title)}</h2>`
    + (it.context ? `<p class="ctx">${inline(it.context)}</p>` : '')
    + `<div class="opts">${it.options.map(o => `<label class="opt"><input type="radio" name="${esc(it.id)}" value="${esc(o.letter)}"${o.letter === it.recommended ? ' checked' : ''}>`
      + `<span class="ot"><b>${esc(o.letter)}</b> ${inline(o.text)}${o.letter === it.recommended ? ` <span class="rec">${L.recommended}</span>` : ''}</span>`
      + `<ul>${o.pros.map(p => `<li class="pro">${inline(p)}</li>`).join('')}${o.cons.map(c => `<li class="con">${inline(c)}</li>`).join('')}</ul></label>`).join('')}</div>`
    + `<input class="note" data-note="${esc(it.id)}" placeholder="${L.note}" aria-label="${L.note} ${esc(it.id)}"></section>`).join('\n')
    + `\n<div class="bar"><output id="out" aria-label="${L.answers}"></output><button id="copy" type="button" data-copy="${L.copy}" data-copied="${L.copied}" data-select="${L.select}">${L.copy}</button></div>`;
}

const STYLE = `:root{color-scheme:light dark;--bg:light-dark(#fff,#111);--ink:light-dark(#151515,#ececec);--mut:light-dark(#5c5c5c,#a3a3a3);--line:light-dark(#dcdcdc,#333);--card:light-dark(#f5f5f5,#1b1b1b);--acc:#d4002a}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Sarabun,sans-serif;overflow-x:clip}
main{max-width:980px;margin:0 auto;padding:clamp(20px,4vw,48px) max(4vw,16px) 120px}h1{font-size:clamp(26px,4vw,38px);line-height:1.15;border-top:6px solid var(--ink);padding-top:16px}
h2{font-size:21px;margin-top:2em}pre,table{overflow-x:auto;display:block}pre{background:var(--card);padding:12px}code{font-size:.9em;overflow-wrap:anywhere}
th,td{border:1px solid var(--line);padding:6px 10px;vertical-align:top}th{background:var(--card)}blockquote{margin:0;padding-left:14px;border-left:4px solid var(--line);color:var(--mut)}
.empty{color:var(--mut);font-style:italic}.item{border-top:2px solid var(--ink);padding:16px 0}.item h2{margin:0 0 4px}.id{font-weight:800}.ctx{color:var(--mut);font-size:14px;margin:0 0 10px}
.opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}.opt{display:block;border:1px solid var(--line);background:var(--card);padding:12px;cursor:pointer}
.opt input{position:absolute;opacity:0}.opt:has(input:checked){outline:2px solid var(--acc)}.opt:has(input:focus-visible){outline:3px solid var(--acc);outline-offset:2px}
.ot{display:block;font-weight:600;margin-bottom:6px}.rec{color:var(--acc);font-size:12px}.opt ul{list-style:none;margin:0;padding:0;font-size:14px}
.pro::before{content:"+ ";color:#1a7f37;font-weight:700}.con::before{content:"\\2212  ";color:var(--acc);font-weight:700}
.note{display:block;width:100%;margin-top:10px;font-size:16px;padding:10px;min-height:44px;border:1px solid var(--line);background:var(--bg);color:var(--ink)}
.bar{position:fixed;left:0;right:0;bottom:0;background:var(--ink);color:var(--bg);padding:12px max(4vw,16px);display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.diagram{margin:1em 0;border:1px solid var(--line)}.zoom{display:flex;gap:6px;padding:6px;background:var(--card);border-bottom:1px solid var(--line)}
.zoom button{min-width:44px;min-height:36px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:600 15px system-ui,sans-serif;cursor:pointer}
.canvas{overflow:auto;max-height:80vh;padding:8px}.canvas pre.mermaid{background:none;padding:0;margin:0;display:block}
.bar output{flex:1 1 300px;font-weight:600;overflow-wrap:anywhere}.bar button{min-height:44px;padding:0 20px;border:0;background:var(--acc);color:#fff;font:600 16px system-ui,sans-serif;cursor:pointer}`;

/** A whole HTML document (pure). picker = { items: [{ id, title, context?, options: [{ letter, text, pros, cons }], recommended }] }. */
export function renderPage({ title, markdown = '', lang = 'en', picker } = {}) {
  const L = LABELS[lang] ?? LABELS.en;
  const items = picker?.items ?? [];
  const body = renderMarkdown(markdown);
  const mermaid = body.includes('<pre class="mermaid">');
  const scripts = mermaid || items.length ? [mermaid ? CDN : '', `'sha256-${SCRIPT_HASH}'`].filter(Boolean) : [];
  const csp = `default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'${scripts.length ? `; script-src ${scripts.join(' ')}` : ''}`;
  const main = !body && !items.length ? `<p class="empty">${L.empty}</p>` : body;
  return `<!DOCTYPE html>
<html lang="${esc(lang)}" data-zoom-in="${L.zoomIn}" data-zoom-out="${L.zoomOut}" data-zoom-reset="${L.zoomReset}" data-zoom-fit="${L.zoomFit}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<title>${esc(title)}</title>
<style>${STYLE}</style></head><body><main>
${main}
${items.length ? pickerHtml(items, L) : ''}
</main>${mermaid ? `<script src="${MERMAID_SRC}" integrity="${MERMAID_SRI}" crossorigin="anonymous"></script>` : ''}${mermaid || items.length ? `<script>${SCRIPT}</script>` : ''}</body></html>
`;
}

const LANG = /^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/;

/**
 * The file to render: <base>.<lang>.md in copyDir (default: next to mdPath) when asked and present, else the only such copy,
 * else mdPath (A17). A document kept in git has its language copy in the run folder (copyDir), never in the repo.
 */
export function pickSource(mdPath, { lang, copyDir } = {}) {
  const dir = copyDir ?? dirname(mdPath), base = basename(mdPath).replace(/\.md$/i, '');
  if (lang) return existsSync(join(dir, `${base}.${lang}.md`)) ? join(dir, `${base}.${lang}.md`) : mdPath;
  const copies = readdirSync(dir).filter(f => f.startsWith(`${base}.`) && f.endsWith('.md') && LANG.test(f.slice(base.length + 1, -3)));
  return copies.length === 1 ? join(dir, copies[0]) : mdPath;
}

function gitTree(dir) {
  for (let p = resolve(dir); ; p = dirname(p)) {
    if (existsSync(join(p, '.git'))) return p;
    if (dirname(p) === p) return null;
  }
}

/**
 * Writes <outDir or the Markdown's folder>/<base>.html -> { page } or { pageWarning } (never throws).
 * picker: an object as renderPage takes, or 'questions' to build it from the rendered file (then only the picker is shown).
 */
export function writePage(mdPath, { outDir, title, picker, lang } = {}) {
  let tmp = null;
  try {
    const dir = outDir ?? dirname(mdPath);
    const repo = gitTree(dir);
    if (repo) return { pageWarning: `${dir} is inside a git working tree (${repo}): pass an outDir outside the repo` };
    const src = pickSource(mdPath, { lang, copyDir: dir });
    const md = readFileSync(src, 'utf8');
    const name = basename(mdPath).replace(/\.md$/i, '');
    const pageLang = src === mdPath ? (lang ?? 'en') : basename(src).slice(name.length + 1, -3);
    const items = picker === 'questions' ? { items: parseQuestions(md) } : picker;
    const firstHeading = md.split('\n').map(l => HEADING.exec(l)).find(Boolean);
    const html = renderPage({ title: title ?? firstHeading?.[2] ?? name, markdown: picker === 'questions' ? '' : md, lang: pageLang, picker: items });
    const page = join(dir, `${name}.html`);
    tmp = join(dir, `.${name}.html.${process.pid}.${randomBytes(4).toString('hex')}.tmp`);
    writeFileSync(tmp, html, { mode: 0o600 });
    renameSync(tmp, page);
    return { page };
  } catch (e) {
    if (tmp) rmSync(tmp, { force: true });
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
  if (r.pageWarning) process.stderr.write(`warning: no HTML page: ${r.pageWarning}\n`);
  return r;
}
