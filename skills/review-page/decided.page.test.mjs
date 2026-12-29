// The list of decisions on the question page and its script (docs/adr/0049-decided-list.md).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { SCRIPT, renderPage } from './page.mjs';
import { questionPage } from './review-page.mjs';

const question = (over = {}) => ({ id: 'Q1', title: 'Which look?', matters: 'looks', options: [{ letter: 'A', text: 'rows', pros: ['p'], cons: ['c'] }, { letter: 'B', text: 'table', pros: ['p'], cons: ['c'] }], recommended: 'A', reason: 'r', ...over });
const decision = (over = {}) => ({ id: 'D3', title: 'Where?', source: '', options: [{ letter: 'A', text: 'own **file**\n◆ a detail', pros: ['safe'], cons: ['one more'] }, { letter: 'B', text: 'answers.md', pros: [], cons: [] }], decided: 'A', reason: 'older <readers>', ...over });
const html = (picker, lang = 'en') => renderPage({ title: 'Questions', lang, picker: { items: [question()], decisions: [decision()], ...picker } });
const row = (page, id = 'D3') => page.slice(page.indexOf(`data-decision="${id}"`), page.indexOf('</details>', page.indexOf(`data-decision="${id}"`)));
const summary = r => r.slice(0, r.indexOf('</summary>'));

describe('the list of decisions on the page', () => {
  // List / happy
  it('should show the title, the choice and the reason in a closed row below the questions when a decision is there', () => {
    const page = html(), r = row(page);
    assert.ok(page.indexOf('data-item="Q1"') < page.indexOf('data-decision="D3"') && page.indexOf('data-decision="D3"') < page.indexOf('id="out"'));
    assert.match(page, /<h2>Decided for you: 1<\/h2><p class="ctx">If you agree, do nothing\. To change one, press its row\.<\/p>/);
    assert.match(page, /<details class="dec" data-decision="D3" data-decided="A" data-now="A">/);
    assert.match(summary(r), /<span class="id">D3<\/span> Where\?/);
    assert.match(summary(r), /<span data-choice="A"><b>A<\/b> own <strong>file<\/strong><\/span><span data-choice="B" hidden><b>B<\/b> answers\.md<\/span>/);
    assert.match(summary(r), /<span class="chg" hidden>You changed this<\/span>/);
    assert.match(summary(r), /<span class="dr">Because: older &lt;readers&gt;<\/span>/);
  });

  // List / happy
  it('should show every option with its details, pros and cons when the row is open', () => {
    const r = row(html({ decisions: [decision({ source: 'rules/flags.md' })] })), body = r.slice(r.indexOf('</summary>'));
    assert.match(body, /Where this comes from: rules\/flags\.md/);
    assert.match(body, /<input type="radio" name="D3" value="A" checked>.*<span class="rec">My choice<\/span>.*a detail.*<li class="pro">safe<\/li><li class="con">one more<\/li>/s);
    assert.match(body, /<input type="radio" name="D3" value="B"><span class="ot"><b>B<\/b> answers\.md<\/span>/);
    assert.match(body, /<input class="note" data-note="D3" placeholder="Note \(optional\)" aria-label="Note \(optional\) D3">/);
    assert.equal(body.split('My choice').length, 2);
  });

  // List / edge
  it('should show the choice of the user when the decision was changed before', () => {
    const r = row(html({ decisions: [decision({ answered: { pick: 'B', note: 'one <place>', was: [{ text: 'A: x', time: '' }] } })] }));
    assert.match(r, /^data-decision="D3" data-decided="A" data-now="B" data-changed="">/);
    assert.match(summary(r), /<span data-choice="A" hidden>.*<span data-choice="B"><b>B/);
    assert.match(summary(r), /<span class="chg">You changed this<\/span>/);
    assert.match(summary(r), /<span class="dr" hidden>/);
    assert.match(r, /<p class="said">one &lt;place&gt;<\/p><p class="ctx">before: A: x<\/p>/);
    assert.match(r, /value="B" checked/);
  });

  // List / edge
  it('should show that the user answered in words when the change has no letter', () => {
    const r = row(html({ decisions: [decision({ answered: { pick: '', note: 'ask me', was: [] } })] }));
    assert.match(summary(r), /<span data-choice="">answered in words<\/span>/);
    assert.equal(/ checked/.test(r), false);
    assert.match(summary(r), /<span class="chg">/);
    assert.match(summary(r), /<span class="dr" hidden>/);
  });

  // List / edge
  it('should show no change when the user only confirmed the choice', () => {
    const r = row(html({ decisions: [decision({ answered: { pick: 'A', note: '', was: [] } })] }));
    assert.match(r, /data-now="A">/);
    assert.match(summary(r), /<span class="chg" hidden>/);
    assert.match(summary(r), /<span class="dr">/);
    const noted = row(html({ decisions: [decision({ answered: { pick: 'A', note: 'but small', was: [] } })] }));
    assert.match(noted, /data-now="A" data-changed="">/);
    assert.match(summary(noted), /<span class="chg">.*<span class="dr">/);
  });

  // List / fail
  // it fails when the list is always written, a change that no mutation operator makes
  // allow: Kill List
  it('should show no list when there is no decision', () => {
    for (const decisions of [undefined, []]) {
      const page = html({ decisions });
      assert.equal(page.includes('class="decs"'), false);
      assert.equal(page.includes('data-decision="'), false);
    }
  });

  // List / edge
  it('should keep the answer bar when no question is open but a decision can change', () => {
    const done = { ...question(), answered: { pick: 'A', note: '', was: [] } };
    const page = html({ items: [done] });
    assert.match(page, /All questions are answered\./);
    assert.match(page, /<output id="out" data-empty="Nothing to copy: no change"/);
    const only = html({ items: [] });
    assert.equal(only.includes('All questions are answered.') || only.includes('This document has no content.'), false);
    assert.match(only, /id="out"/);
    assert.equal(html({ items: [done], decisions: [] }).includes('id="out"'), false);
  });

  // List / happy
  it('should use the Thai words when the page is in Thai', () => {
    const page = html({}, 'th');
    for (const s of ['ตัดสินใจแทนแล้ว 1 ข้อ', 'ถ้าเห็นด้วย ไม่ต้องทำอะไร', 'เพราะ: older', 'คุณเปลี่ยน', 'ผมเลือกข้อนี้', 'ถามเพราะ: หน้าตา']) assert.ok(page.includes(s), s);
  });
});

describe('the reason to ask on the page', () => {
  // Matters / happy
  it('should show the reason next to the title when an open question has one', () => {
    const words = { looks: 'looks', design: 'design', scope: 'scope', money: 'money', undo: 'cannot be undone' };
    for (const [matters, word] of Object.entries(words)) assert.ok(html({ items: [question({ matters })] }).includes(`Which look? <span class="ask">Asked because: ${word}</span></h2>`), matters);
  });

  // Matters / edge
  // it fails when the reason is always written, a change that no mutation operator makes
  // allow: Kill Matters
  it('should show no reason when the question has none', () => {
    assert.equal(html({ items: [question({ matters: undefined })] }).includes('class="ask"'), false);
  });

  // Matters / edge
  // it fails when the reason is always written, a change that no mutation operator makes
  // allow: Kill Matters
  it('should show no reason when the word is not one of the list', () => {
    for (const matters of ['cost', 'constructor']) assert.equal(html({ items: [question({ matters })] }).includes('class="ask"'), false, matters);
  });

  // Matters / edge
  it('should show the reason of the source when the translated copy has none', () => {
    const dir = mkdtempSync(join(tmpdir(), 'decided-page-')), file = join(dir, 'q.md');
    const text = 'brief: b\nQ1: t\nmatters: money\nsource: s\ndoing: d\nwhy: w\ngain: g\n(A) a\n  + p\n  - c\n(B) b\n  + p\n  - c\nrecommended: A, r\nD1: dt\n(A) x\n(B) y\ndecided: A, r\n';
    writeFileSync(file, text);
    writeFileSync(join(dir, 'q.th.md'), text.replace('matters: money', 'matters: เงิน').replace('D1: dt', 'D1: เรื่อง'));
    const r = questionPage(file, { lang: 'th' }), page = readFileSync(r.page, 'utf8');
    assert.deepEqual([r.open, r.answered], [['Q1'], []]);
    assert.match(page, /ถามเพราะ: เงิน/);
    assert.match(page, /เรื่อง/);
  });

  // List / edge
  it('should show the text and no answer bar when nothing is asked', () => {
    const page = renderPage({ title: 'x', lang: 'en', markdown: 'just text' });
    assert.match(page, /just text/);
    assert.doesNotMatch(page, /data-decision="/);
    assert.match(renderPage({ title: 'x', lang: 'en', markdown: '' }), /class="empty"/);
  });

  // Parse / fail
  it('should refuse the page when the translated copy has a long line in a decision', () => {
    const dir = mkdtempSync(join(tmpdir(), 'decided-page-')), file = join(dir, 'q.md');
    const text = 'brief: b\nD1: dt\n(A) x\n(B) y\ndecided: A, r\n';
    writeFileSync(file, text);
    writeFileSync(join(dir, 'q.th.md'), text.replace('decided: A, r', `decided: A, ${'word '.repeat(26)}`));
    const { errors } = questionPage(file, { lang: 'th', limit: true });
    assert.deepEqual(errors, ['the copy: D1 reason: 26 words, the limit is 25. Split it, one idea a line']);
  });
});

/** A fake row of the list: state { pick, note } can change; what the script did is in classes and in hidden. */
function fakeRow(state, dataset, letters = ['A', 'B']) {
  const chip = { hidden: null }, reason = { hidden: null }, choices = letters.map(l => ({ dataset: { choice: l }, hidden: null }));
  const classes = {};
  return {
    chip, reason, choices, classes, state, dataset: { decision: 'D3', decided: 'A', now: 'A', ...dataset },
    classList: { toggle: (name, on) => { classes[name] = on; } },
    querySelector: s => ({ 'input[type=radio]:checked': state.pick ? { value: state.pick } : null, '[data-note]': { value: state.note ?? '' }, '.chg': chip, '.dr': reason })[s],
    querySelectorAll: s => (s === '[data-choice]' ? choices : []),
  };
}
/** Runs SCRIPT on a page with these items and rows -> { out, btn, change() }. */
function run(items, rows) {
  const out = { textContent: '', dataset: { empty: 'nothing' } }, listeners = {};
  const btn = { dataset: {}, addEventListener() {}, disabled: null };
  const document = {
    documentElement: { dataset: {} }, getElementById: id => ({ out, copy: btn })[id] ?? null, addEventListener: (type, f) => { listeners[type] = f; },
    querySelectorAll: s => ({ '[data-item]': items, '[data-decision]': rows })[s] ?? [],
  };
  runInNewContext(SCRIPT, { document, window: {} });
  return { out, btn, change: () => listeners.change() };
}
const item = (id, pick) => ({ dataset: { item: id }, querySelector: s => (s === '[data-note]' ? { value: '' } : { value: pick }) });
const look = r => [r.classes.changed, r.chip.hidden, r.reason.hidden, r.choices.filter(c => !c.hidden).map(c => c.dataset.choice).join()];

describe('the copied line with decisions', () => {
  // Copy / happy
  it('should hold only the changed decisions when the user picks another option', () => {
    const r = fakeRow({ pick: 'A' }), page = run([item('Q1', 'A')], [r]);
    assert.equal(page.out.textContent, 'Q1 A');
    assert.equal(page.btn.disabled, false);
    assert.deepEqual(look(r), [false, true, false, 'A']);
    r.state.pick = 'B';
    page.change();
    assert.equal(page.out.textContent, 'Q1 A, D3 B');
    assert.deepEqual(look(r), [true, false, true, 'B']);
    r.state.pick = 'A';
    page.change();
    assert.equal(page.out.textContent, 'Q1 A');
    assert.deepEqual(look(r), [false, true, false, 'A']);
  });

  // Copy / happy
  it('should hold the decision with its note when the user only writes a note', () => {
    const r = fakeRow({ pick: 'A', note: ' keep it small ' }), page = run([item('Q1', 'A')], [r]);
    assert.equal(page.out.textContent, 'Q1 A, D3 A: keep it small');
    assert.deepEqual(look(r), [true, false, false, 'A']);
  });

  // Copy / edge
  it('should leave out a decision when it was changed and sent before', () => {
    const r = fakeRow({ pick: 'B' }, { now: 'B', changed: '' }), page = run([item('Q1', 'A')], [r]);
    assert.equal(page.out.textContent, 'Q1 A');
    assert.deepEqual(look(r), [true, false, true, 'B']);
    r.state.pick = 'A';
    page.change();
    assert.equal(page.out.textContent, 'Q1 A, D3 A');
    assert.deepEqual(look(r), [true, false, false, 'A']);
    const noted = fakeRow({ pick: 'A' }, { changed: '' });
    assert.equal(run([item('Q1', 'A')], [noted]).out.textContent, 'Q1 A');
    assert.deepEqual(look(noted), [true, false, false, 'A']);
  });

  // Copy / edge
  it('should show that nothing changed when there is no open question and no change', () => {
    const r = fakeRow({ pick: 'A' }), page = run([], [r]);
    assert.equal(page.out.textContent, 'nothing');
    assert.equal(page.btn.disabled, true);
    r.state.pick = 'B';
    page.change();
    assert.equal(page.out.textContent, 'D3 B');
    assert.equal(page.btn.disabled, false);
  });

  // Copy / fail
  it('should leave out a decision when the user answered it in words before and picks nothing', () => {
    const r = fakeRow({ pick: '' }, { now: '', changed: '' }, ['A', 'B', '']), page = run([], [r]);
    assert.equal(page.out.textContent, 'nothing');
    assert.deepEqual(look(r), [true, false, true, '']);
  });
});
