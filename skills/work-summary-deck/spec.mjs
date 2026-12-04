#!/usr/bin/env node
// Checks a deck spec (the JSON that build_deck.py turns into slides) before any slide is built.
//   node spec.mjs check --spec <file>   prints one JSON line: { ok, slides, errors }
// Exit 0 ok, 1 the spec failed (errors lists why), 2 usage error.
// The limits keep every table inside its slide at 12 pt; a spec that breaks one gets shorter text, not a smaller font.
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const KINDS = ['metrics', 'flow', 'categories', 'tickets', 'next'];
export const LIMITS = {
  slides: 12,
  notes: 2500,
  notesLine: 220,
  bridge: 80,
  title: 90,
  note: 320,
  rows: { metrics: 5, tickets: 5, next: 6 },
  steps: { min: 2, max: 4 },
  cell: { what: 130, benefit: 170, item: 120, status: 40, metric: 60, value: 20, rowNote: 70 },
  stepBody: 170,
  saving: 60,
  categories: { items: 3, did: 4, name: 50, bullet: 110, result: 150, status: 60, tickets: 70, impacts: 2, value: 18, label: 70 },
};

const text = v => (typeof v === 'string' ? v.trim() : '');
const tooLong = (errors, where, v, max) => {
  if (text(v).length > max) errors.push(`${where} is ${text(v).length} characters; shorten it to ${max} or fewer`);
};
const need = (errors, where, v) => {
  if (!text(v)) errors.push(`${where} is empty`);
};

/** Pure: returns the list of problems in a spec object (empty when it is good). */
export function checkSpec(spec) {
  const errors = [];
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) return ['the spec must be a JSON object'];
  need(errors, 'source', spec.source);
  if (!Array.isArray(spec.slides) || spec.slides.length === 0) return [...errors, 'slides must be a non-empty list'];
  if (spec.slides.length > LIMITS.slides) errors.push(`${spec.slides.length} slides; keep ${LIMITS.slides} or fewer`);
  spec.slides.forEach((s, i) => {
    const at = `slides[${i}]`;
    if (!KINDS.includes(s?.kind)) return errors.push(`${at}.kind must be one of ${KINDS.join(', ')}`);
    need(errors, `${at}.title`, s.title);
    tooLong(errors, `${at}.title`, s.title, LIMITS.title);
    tooLong(errors, `${at}.note`, s.note, LIMITS.note);
    tooLong(errors, `${at}.notes`, s.notes, LIMITS.notes);
    tooLong(errors, `${at}.bridge`, s.bridge, LIMITS.bridge);
    // Speaker notes are read aloud: one sentence a line, so no line runs on.
    text(s.notes).split('\n').forEach((line, k) => {
      if (line.trim().length > LIMITS.notesLine) errors.push(`${at}.notes line ${k + 1} is ${line.trim().length} characters; put one sentence a line, ${LIMITS.notesLine} at most`);
    });
    if (s.kind === 'flow') return checkFlow(errors, at, s);
    if (s.kind === 'categories') return checkCategories(errors, at, s);
    const rows = Array.isArray(s.rows) ? s.rows : [];
    if (rows.length === 0) errors.push(`${at}.rows is empty`);
    if (rows.length > LIMITS.rows[s.kind]) errors.push(`${at} has ${rows.length} rows; split it, ${LIMITS.rows[s.kind]} rows a slide at most`);
    rows.forEach((r, j) => checkRow(errors, `${at}.rows[${j}]`, s.kind, r || {}));
  });
  if (spec.notesNoTickets === true) checkNotesTickets(errors, spec);
  return errors;
}

// notesNoTickets: the speaker notes name no ticket, by key (ABC-123) or by a number the slides use as a ticket.
function checkNotesTickets(errors, spec) {
  const refs = new Set();
  for (const s of spec.slides) {
    const fields = [...(s.rows || []).flatMap(r => [r?.ticket, r?.source]), ...(s.items || []).flatMap(it => [it?.tickets, ...(it?.impact || []).map(m => m?.source)])];
    for (const f of fields) for (const n of text(f).match(/\d{3,6}/g) || []) refs.add(n);
  }
  spec.slides.forEach((s, i) => {
    const notes = text(s.notes);
    const found = [...(notes.match(/\b[A-Z][A-Z0-9]+-\d+\b/g) || []), ...(notes.match(/\b\d{3,6}\b/g) || []).filter(n => refs.has(n))];
    if (found.length) errors.push(`slides[${i}].notes names a ticket (${[...new Set(found)].join(', ')}); notesNoTickets is on`);
  });
}

function checkRow(errors, at, kind, r) {
  const c = LIMITS.cell;
  if (kind === 'tickets') {
    for (const k of ['ticket', 'what', 'benefit']) need(errors, `${at}.${k}`, r[k]);
    tooLong(errors, `${at}.what`, r.what, c.what);
    tooLong(errors, `${at}.benefit`, r.benefit, c.benefit);
  } else if (kind === 'next') {
    for (const k of ['ticket', 'item', 'status']) need(errors, `${at}.${k}`, r[k]);
    tooLong(errors, `${at}.item`, r.item, c.item);
    tooLong(errors, `${at}.status`, r.status, c.status);
  } else {
    for (const k of ['metric', 'before', 'after', 'source']) need(errors, `${at}.${k}`, r[k]);
    tooLong(errors, `${at}.metric`, r.metric, c.metric);
    tooLong(errors, `${at}.before`, r.before, c.value);
    tooLong(errors, `${at}.after`, r.after, c.value);
    tooLong(errors, `${at}.note`, r.note, c.rowNote);
  }
}

// One card a category: what we did as bullets, the result, the tickets behind it. Up to 3 cards fit a slide at 12 pt.
function checkCategories(errors, at, s) {
  const L = LIMITS.categories;
  const items = Array.isArray(s.items) ? s.items : [];
  if (items.length === 0) errors.push(`${at}.items is empty`);
  if (items.length > L.items) errors.push(`${at} has ${items.length} categories; split it, ${L.items} a slide at most`);
  items.forEach((it, j) => {
    const w = `${at}.items[${j}]`;
    for (const k of ['name', 'result', 'tickets']) need(errors, `${w}.${k}`, it?.[k]);
    tooLong(errors, `${w}.name`, it?.name, L.name);
    tooLong(errors, `${w}.result`, it?.result, L.result);
    tooLong(errors, `${w}.status`, it?.status, L.status);
    tooLong(errors, `${w}.tickets`, it?.tickets, L.tickets);
    const did = Array.isArray(it?.did) ? it.did : [];
    if (did.length === 0 || did.length > L.did) errors.push(`${w}.did has ${did.length} bullets; use 1 to ${L.did}`);
    did.forEach((d, k) => { need(errors, `${w}.did[${k}]`, d); tooLong(errors, `${w}.did[${k}]`, d, L.bullet); });
    // impact: a measured change (a %, a time, a count) with its source; it is drawn in big type.
    const impact = it?.impact === undefined ? [] : it.impact;
    if (!Array.isArray(impact) || impact.length > L.impacts) errors.push(`${w}.impact must be a list of ${L.impacts} items at most`);
    else impact.forEach((m, k) => {
      for (const f of ['value', 'label', 'source']) need(errors, `${w}.impact[${k}].${f}`, m?.[f]);
      tooLong(errors, `${w}.impact[${k}].value`, m?.value, L.value);
      tooLong(errors, `${w}.impact[${k}].label`, m?.label, L.label);
    });
  });
}

function checkFlow(errors, at, s) {
  const steps = Array.isArray(s.steps) ? s.steps : [];
  const { min, max } = LIMITS.steps;
  if (steps.length < min || steps.length > max) errors.push(`${at}.steps has ${steps.length} steps; use ${min} to ${max}`);
  steps.forEach((st, j) => {
    for (const side of ['before', 'after']) {
      need(errors, `${at}.steps[${j}].${side}.title`, st?.[side]?.title);
      tooLong(errors, `${at}.steps[${j}].${side}.body`, st?.[side]?.body, LIMITS.stepBody);
    }
    need(errors, `${at}.steps[${j}].saving`, st?.saving);
    tooLong(errors, `${at}.steps[${j}].saving`, st?.saving, LIMITS.saving);
  });
  const t = s.total;
  if (t) {
    for (const k of ['label', 'before', 'after', 'source']) need(errors, `${at}.total.${k}`, t[k]);
    if (!(t.beforeValue > 0 && t.afterValue >= 0)) errors.push(`${at}.total needs beforeValue above 0 and afterValue 0 or more (the bar lengths)`);
  }
  // Savings per step come from different tickets and runs; the slide must say they do not add up to the total.
  need(errors, `${at}.note (say the per-step savings are not additive and where the total comes from)`, s.note);
}

function main(argv) {
  const [cmd, flag, file] = argv;
  if (cmd !== 'check' || flag !== '--spec' || !file) {
    console.log(JSON.stringify({ ok: false, errors: ['usage: node spec.mjs check --spec <file>'] }));
    return 2;
  }
  let spec;
  try {
    spec = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    console.log(JSON.stringify({ ok: false, errors: [`cannot read ${file} as JSON: ${e.message}`] }));
    return 2;
  }
  const errors = checkSpec(spec);
  console.log(JSON.stringify({ ok: errors.length === 0, slides: Array.isArray(spec.slides) ? spec.slides.length : 0, errors }));
  return errors.length ? 1 : 0;
}

const self = (() => { try { return realpathSync(fileURLToPath(import.meta.url)); } catch { return ''; } })();
const started = (() => { try { return realpathSync(process.argv[1] || ''); } catch { return ''; } })();
if (self && self === started) process.exitCode = main(process.argv.slice(2));
