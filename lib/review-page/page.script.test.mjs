// The page's inline SCRIPT, run in a vm with a small fake DOM: the zoom buttons (A22), the mermaid settings and the
// answer picker. No browser is needed; the sample pages were also checked by eye in Chromium and in the Claude app.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { SCRIPT, answerLine } from './page.mjs';

function el(tag, props = {}) {
  const e = { tag, children: [], style: {}, dataset: {}, attrs: {}, listeners: {}, textContent: '', className: '', ...props };
  e.append = (...k) => { e.children.push(...k); };
  e.setAttribute = (k, v) => { e.attrs[k] = v; };
  e.addEventListener = (type, f) => { (e.listeners[type] ??= []).push(f); };
  e.click = () => Promise.all((e.listeners.click ?? []).map(f => f()));
  e.replaceWith = n => { e.replacedBy = n; };
  return e;
}

/** Runs SCRIPT once. pres: [{ svg }] mermaid blocks; picker: { items, out, btn } or none. -> what the script touched. */
async function run({ pres = [], picker, theme, clipboard } = {}) {
  const seen = { init: null, inits: [], run: null, runs: [], timers: [], replaced: [] };
  const docListeners = {};
  const blocks = pres.map(p => {
    const pre = el('pre', { textContent: p.src ?? '', querySelector: s => (s === 'svg' ? p.svg ?? null : null) });
    pre.replaceWith = fig => seen.replaced.push(fig);
    return pre;
  });
  const document = {
    documentElement: { dataset: { theme: 'light', zoomIn: 'Zoom in', zoomOut: 'Zoom out', zoomReset: 'Actual size', zoomFit: 'Fit' } },
    getElementById: id => (id === 'out' ? picker?.out ?? null : id === 'copy' ? picker?.btn ?? null : id === 'theme' ? theme ?? null : null),
    querySelectorAll: s => (s === '[data-item]' ? picker?.items ?? [] : s === 'pre.mermaid' ? blocks : []),
    addEventListener: (type, f) => { (docListeners[type] ??= []).push(f); },
    createElement: tag => el(tag, tag === 'pre' ? { querySelector: q => (q === 'svg' ? svg(50) : null) } : {}), // mermaid draws into a new pre
    createRange: () => ({ selectNodeContents() {} }),
  };
  const mermaid = { initialize: c => { seen.init = c; seen.inits.push(c.theme); }, run: o => { seen.run = o; seen.runs.push(o.nodes); return Promise.resolve(); } };
  const ctx = {
    document, mermaid, window: { mermaid },
    navigator: { clipboard: clipboard ?? { writeText: async () => {} } },
    getSelection: () => ({ removeAllRanges() {}, addRange() {} }),
    setTimeout: (f, ms) => { seen.timers.push({ f, ms }); },
  };
  runInNewContext(SCRIPT, ctx);
  await new Promise(r => setImmediate(r));
  return { seen, docListeners, document };
}

const svg = (viewBoxWidth, rectWidth = 999) => ({ style: {}, viewBox: viewBoxWidth === undefined ? undefined : { baseVal: { width: viewBoxWidth } }, getBoundingClientRect: () => ({ width: rectWidth }) });
const parts = fig => { const [bar, canvas] = fig.children; const [out, pct, inn, fit] = bar.children; return { bar, canvas, out, pct, inn, fit }; };

describe('review page script: diagram zoom', () => {
  // Zoom / happy
  it('should draw the diagram at its natural width with a 100% label when the page loads', async () => {
    const s = svg(800);
    const { seen } = await run({ pres: [{ svg: s }] });
    assert.equal(seen.replaced.length, 1);
    const { pct, bar, canvas } = parts(seen.replaced[0]);
    assert.deepEqual([s.style.width, s.style.maxWidth, s.style.height, pct.textContent], ['800px', 'none', 'auto', '100%']);
    assert.deepEqual([seen.replaced[0].className, bar.className, canvas.className], ['diagram', 'zoom', 'canvas']);
    assert.deepEqual(bar.children.map(b => b.title), ['Zoom out', 'Actual size', 'Zoom in', 'Fit']);
  });

  // Zoom / happy
  it('should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons', async () => {
    const s = svg(800);
    const { seen } = await run({ pres: [{ svg: s }] });
    const { out, pct, inn } = parts(seen.replaced[0]);
    await inn.click();
    assert.deepEqual([s.style.width, pct.textContent], ['1000px', '125%']);
    await out.click(); await out.click();
    assert.deepEqual([s.style.width, pct.textContent], ['640px', '80%']);
    await pct.click();
    assert.deepEqual([s.style.width, pct.textContent], ['800px', '100%']);
  });

  // Zoom / edge
  it('should stop at 25% and at 400% when the user keeps clicking one zoom button', async () => {
    const s = svg(800);
    const { seen } = await run({ pres: [{ svg: s }] });
    const { out, pct, inn } = parts(seen.replaced[0]);
    for (let k = 0; k < 20; k++) await inn.click();
    assert.deepEqual([s.style.width, pct.textContent], ['3200px', '400%']);
    for (let k = 0; k < 40; k++) await out.click();
    assert.deepEqual([s.style.width, pct.textContent], ['200px', '25%']);
  });

  // Zoom / happy
  it('should fit the diagram into the box width less its 2 px border when the user clicks Fit', async () => {
    const s = svg(800);
    const { seen } = await run({ pres: [{ svg: s }] });
    const { canvas, fit } = parts(seen.replaced[0]);
    canvas.clientWidth = 402;
    await fit.click();
    assert.deepEqual([s.style.width, fit.textContent], ['400px', 'Fit']);
    assert.equal(parts(seen.replaced[0]).pct.textContent, '50%');
  });

  // Zoom / edge
  it('should take the drawn width when the svg has no viewBox', async () => {
    const s = svg(undefined, 300);
    await run({ pres: [{ svg: s }] });
    assert.equal(s.style.width, '300px');
  });

  // Zoom / edge
  it('should use the viewBox width over the drawn width when the svg has both', async () => {
    const s = svg(640, 320);
    await run({ pres: [{ svg: s }] });
    assert.equal(s.style.width, '640px');
  });

  // Zoom / fail
  it('should leave the block alone when mermaid drew no svg', async () => {
    const { seen } = await run({ pres: [{ svg: null }] });
    assert.equal(seen.replaced.length, 0);
  });
});

describe('review page script: mermaid settings', () => {
  // Mermaid / happy
  it('should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram', async () => {
    const { seen } = await run({ pres: [{ svg: svg(100) }] });
    const c = seen.init;
    assert.equal(c.startOnLoad, false);
    assert.equal(c.securityLevel, 'strict');
    assert.equal(c.theme, 'default');
    assert.equal(c.htmlLabels, false);
    for (const k of ['flowchart', 'class', 'state']) assert.deepEqual({ ...c[k] }, { htmlLabels: false, useMaxWidth: false }, k);
    assert.deepEqual({ ...c.sequence }, { useMaxWidth: false });
    assert.ok(c.secure.includes('htmlLabels') && c.secure.includes('securityLevel'));
    assert.equal(seen.run.suppressErrors, true);
    assert.equal(seen.run.nodes.length, 1);
  });

  // Mermaid / edge
  it('should not start mermaid when the page has no diagram', async () => {
    const { seen } = await run();
    assert.deepEqual([seen.init, seen.run], [null, null]);
  });
});

describe('review page script: theme', () => {
  // Pages / happy
  it('should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button', async () => {
    const theme = el('button');
    const { seen, document } = await run({ pres: [{ svg: svg(100), src: 'flowchart LR\n a-->b' }], theme });
    assert.deepEqual(seen.inits, ['default']);
    const fig = seen.replaced[0];
    await theme.click();
    assert.equal(document.documentElement.dataset.theme, 'dark');
    assert.equal(theme.attrs['aria-pressed'], 'true');
    assert.deepEqual(seen.inits, ['default', 'dark']);
    const pre = fig.replacedBy;
    assert.deepEqual([pre.tag, pre.className, pre.textContent], ['pre', 'mermaid', 'flowchart LR\n a-->b']);
    assert.deepEqual([seen.runs[1].length, seen.runs[1][0]], [1, pre]);
    assert.equal(pre.replacedBy.className, 'diagram', 'the new drawing gets the zoom buttons again');
  });

  // Pages / edge
  it('should go back to the light theme when the user clicks the theme button again', async () => {
    const theme = el('button');
    const { seen, document } = await run({ pres: [{ svg: svg(100), src: 'x' }], theme });
    await theme.click(); await theme.click();
    assert.equal(document.documentElement.dataset.theme, 'light');
    assert.equal(theme.attrs['aria-pressed'], 'false');
    assert.deepEqual(seen.inits, ['default', 'dark', 'default']);
  });

  // Pages / fail
  it('should switch the theme and draw nothing when the page has no diagram', async () => {
    const theme = el('button');
    const { seen, document } = await run({ theme });
    await theme.click();
    assert.equal(document.documentElement.dataset.theme, 'dark');
    assert.deepEqual([seen.init, seen.run], [null, null]);
  });
});

function item(id, pick, note = '') {
  const radio = pick === undefined ? null : { value: pick };
  return { dataset: { item: id }, querySelector: s => (s === 'input[type=radio]:checked' ? radio : s === '[data-note]' ? { value: note } : null) };
}

describe('review page script: answer picker', () => {
  // Picker / happy
  it('should show the answer line of the picked options and notes when the page loads', async () => {
    const out = el('output'), btn = el('button', { dataset: { copy: 'Copy', copied: 'Copied', select: 'Select' } });
    const items = [item('Q1', 'A'), item('Q2', 'B', 'log the path'), item('Q3')];
    await run({ picker: { items, out, btn } });
    assert.equal(out.textContent, answerLine([{ id: 'Q1', pick: 'A', note: '' }, { id: 'Q2', pick: 'B', note: 'log the path' }, { id: 'Q3', pick: '', note: '' }]));
    assert.match(out.textContent, /Q1 A/);
  });

  // Picker / happy
  it('should copy the line, say so, and put the label back after 2 s when the user clicks Copy', async () => {
    const out = el('output'), btn = el('button', { dataset: { copy: 'Copy', copied: 'Copied', select: 'Select' } });
    const copied = [];
    const { seen } = await run({ picker: { items: [item('Q1', 'A')], out, btn }, clipboard: { writeText: async t => { copied.push(t); } } });
    await btn.click();
    assert.deepEqual([copied, btn.dataset.state, btn.attrs['aria-label'], btn.title], [[out.textContent], 'copied', 'Copied', 'Copied']);
    assert.equal(seen.timers.at(-1).ms, 2000);
    seen.timers.at(-1).f();
    assert.deepEqual([btn.dataset.state, btn.attrs['aria-label'], btn.title], ['', 'Copy', 'Copy']);
  });

  // Picker / fail
  it('should ask the user to copy by hand when the clipboard refuses', async () => {
    const out = el('output'), btn = el('button', { dataset: { copy: 'Copy', copied: 'Copied', select: 'Select' } });
    await run({ picker: { items: [item('Q1', 'A')], out, btn }, clipboard: { writeText: async () => { throw new Error('denied'); } } });
    await btn.click();
    assert.deepEqual([btn.dataset.state, btn.attrs['aria-label']], ['select', 'Select']);
  });

  // Picker / edge
  it('should wire nothing and throw nothing when the page has an output but no Copy button', async () => {
    const out = el('output');
    const { docListeners } = await run({ picker: { items: [item('Q1', 'A')], out, btn: null } });
    assert.equal(out.textContent, '');
    assert.deepEqual(Object.keys(docListeners), []);
  });

  // Picker / happy
  it('should update the line when the user picks another option or types a note', async () => {
    const out = el('output'), btn = el('button', { dataset: {} });
    let pick = 'A';
    const it1 = { dataset: { item: 'Q1' }, querySelector: s => (s === '[data-note]' ? { value: '' } : { value: pick }) };
    const { docListeners } = await run({ picker: { items: [it1], out, btn } });
    pick = 'C';
    docListeners.change[0]();
    assert.match(out.textContent, /Q1 C/);
    assert.equal(docListeners.input.length, 1);
  });
});
