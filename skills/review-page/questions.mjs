// The rules of a question file (ADR 0033): one reader for Markdown and JSON, one check, and the comparison of a translated copy with
// its source. Pure: no file I/O. definition-of-done's `dod.mjs questions` runs the same check (A24).
import { parseQuestions } from './page.mjs';

const isObj = v => typeof v === 'object' && v !== null && !Array.isArray(v);
const TEXT_KEYS = ['title', 'source', 'context', 'doing', 'why', 'gain', 'recommended', 'reason'];
const ID = /^Q\d+$/;

/** Markdown: `brief:` and the lines after it, up to the first question. */
function briefOf(md) {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const end = lines.findIndex(l => /^\s*Q\d+:/.test(l));
  const head = end < 0 ? lines : lines.slice(0, end);
  const at = head.findIndex(l => l.startsWith('brief:'));
  return at < 0 ? '' : [head[at].slice('brief:'.length), ...head.slice(at + 1)].join('\n').trim();
}

function fromJson(text) {
  let raw;
  try { raw = JSON.parse(text); } catch (e) { return { brief: '', questions: [], errors: [`not valid JSON: ${e.message}`] }; }
  if (!isObj(raw)) return { brief: '', questions: [], errors: ['the JSON must be an object with brief and questions'] };
  const errors = [];
  const unknown = (o, keys, at) => errors.push(...Object.keys(o).filter(k => !keys.includes(k)).map(k => `${at}unknown key ${JSON.stringify(k)}`));
  const str = (o, key, at) => {
    if (o[key] === undefined) return '';
    if (typeof o[key] !== 'string') { errors.push(`${at}${key} must be text`); return ''; }
    return o[key];
  };
  const list = (v, message) => {
    if (v === undefined) return [];
    if (!Array.isArray(v)) { errors.push(message); return []; }
    return v;
  };
  const texts = (o, key, at) => {
    const message = `${at}${key} must be a list of texts`, v = list(o[key], message);
    if (v.every(x => typeof x === 'string')) return v;
    errors.push(message);
    return [];
  };
  unknown(raw, ['brief', 'questions'], '');
  const brief = str(raw, 'brief', '').trim();
  const questions = list(raw.questions, 'questions must be a list').flatMap((q, i) => {
    if (!isObj(q)) { errors.push(`question ${i + 1} must be an object`); return []; }
    const at = typeof q.id === 'string' && q.id ? q.id : `question ${i + 1}`;
    unknown(q, ['id', 'options', ...TEXT_KEYS], `${at}: `);
    const out = { id: str(q, 'id', `${at}: `) };
    for (const k of TEXT_KEYS) out[k] = str(q, k, `${at}: `);
    out.options = list(q.options, `${at}: options must be a list`).flatMap((o, k) => {
      if (!isObj(o)) { errors.push(`${at}: option ${k + 1} must be an object`); return []; }
      const oat = `${at} (${typeof o.letter === 'string' ? o.letter : '?'}): `;
      unknown(o, ['letter', 'text', 'pros', 'cons'], oat);
      return [{ letter: str(o, 'letter', oat), text: str(o, 'text', oat), pros: texts(o, 'pros', oat), cons: texts(o, 'cons', oat) }];
    });
    return [out];
  });
  return { brief, questions, errors };
}

/** A question file's text -> { brief, questions, errors }; format 'md' or 'json'. errors: only what the format itself breaks. */
export function readQuestions(text, format) {
  return format === 'json' ? fromJson(text) : { brief: briefOf(text), questions: parseQuestions(text), errors: [] };
}

const NEEDS = { source: 'where the question comes from', doing: 'what we will do', why: 'why this must be decided now', gain: 'what the user gets once it is answered' };

const filled = list => list.filter(s => s.trim()).length;

function questionErrors(q, seen) {
  const errors = [];
  if (!ID.test(q.id)) errors.push(`question id ${JSON.stringify(q.id)} must be Q<number>`);
  if (seen.has(q.id)) errors.push(`${q.id} is there twice`);
  seen.add(q.id);
  if (!q.title.trim()) errors.push(`${q.id} needs a title`);
  for (const [k, what] of Object.entries(NEEDS)) if (!q[k].trim()) errors.push(`${q.id} needs ${k}: ${what}`);
  if (q.options.length < 2) errors.push(`${q.id} needs at least two options`);
  const letters = new Set();
  for (const o of q.options) {
    if (!/^[A-Z]$/.test(o.letter)) errors.push(`${q.id} option letter ${JSON.stringify(o.letter)} must be one letter A to Z`);
    if (letters.has(o.letter)) errors.push(`${q.id} (${o.letter}) is there twice`);
    letters.add(o.letter);
    if (!o.text.trim()) errors.push(`${q.id} (${o.letter}) needs a text`);
    if (!filled(o.pros) || !filled(o.cons)) errors.push(`${q.id} (${o.letter}) needs at least one pro and one con`);
  }
  if (!q.recommended || !q.reason.trim()) errors.push(`${q.id} needs recommended: <letter>, <why this option>`);
  else if (!letters.has(q.recommended)) errors.push(`${q.id} recommends ${q.recommended}, which is not an option`);
  return errors;
}

/** Everything the reader needs is there: a brief, and per question where it comes from, what, why, gain, options and a reason. -> errors */
export function checkQuestions({ brief, questions, errors }) {
  if (errors.length) return errors;
  const seen = new Set();
  return [
    ...(brief ? [] : ['brief is missing: say what the work is, why, and link the ticket or the request']),
    ...(questions.length ? [] : ['no question found: write Q1: <question>']),
    ...questions.flatMap(q => questionErrors(q, seen)),
  ];
}

/** What saving an answer needs: questions with one id each, and options with one letter each; the page was sent already. -> errors */
export function checkAnswerable({ questions, errors }) {
  if (errors.length) return errors;
  const twice = list => list.filter((x, i) => list.indexOf(x) !== i);
  return [
    ...(questions.length ? [] : ['no question found: write Q1: <question>']),
    ...twice(questions.map(q => q.id)).map(id => `${id} is there twice`),
    ...questions.flatMap(q => twice(q.options.map(o => o.letter)).map(l => `${q.id} (${l}) is there twice`)),
  ];
}

const ids = doc => doc.questions.map(q => q.id).join(', ');
const letters = q => q.options.map(o => o.letter).join(', ');

const TEXTS = ['title', 'source', 'context', 'doing', 'why', 'gain', 'reason'];

/** What the source tells the reader and the copy leaves out: the reader sees only the copy. */
function leftOut(q, c) {
  return [
    ...TEXTS.filter(k => q[k].trim() && !c[k].trim()).map(k => `${q.id}: the copy has no ${k}`),
    ...q.options.flatMap((o, i) => [
      ...(o.text.trim() && !c.options[i].text.trim() ? [`${q.id} (${o.letter}): the copy has no text`] : []),
      ...['pros', 'cons'].filter(k => filled(o[k]) !== filled(c.options[i][k])).map(k => `${q.id} (${o.letter}): the copy has ${filled(c.options[i][k])} ${k} but the source has ${filled(o[k])}`),
    ]),
  ];
}

/** A translated copy asks the same questions with the same letters as its source, and leaves no part out. -> errors */
export function sameShape(doc, copy) {
  if (doc.brief && !copy.brief) return ['the copy has no brief'];
  if (ids(doc) !== ids(copy)) return [`the copy has questions ${ids(copy)} but the source has ${ids(doc)}`];
  return doc.questions.flatMap((q, i) => {
    const c = copy.questions[i];
    return [
      ...(letters(c) === letters(q) ? leftOut(q, c) : [`${q.id}: the copy has options ${letters(c)} but the source has ${letters(q)}`]),
      ...(c.recommended === q.recommended ? [] : [`${q.id}: the copy recommends ${c.recommended} but the source recommends ${q.recommended}`]),
    ];
  });
}

/** The saved board question is the one of board.json: the same id, letters and recommended option (ADR 0044 A1). last: it is also the last question. -> errors */
export function boardErrors(questions, board, { last = false } = {}) {
  const id = board?.question, variants = Array.isArray(board?.variants) ? board.variants.map(v => String(v?.id)) : [];
  const q = questions.find(x => x.id === id);
  if (!q) return [`board.json asks ${id}, but questions.md has ${ids({ questions }) || 'no question'}: save the board question there with the same id`];
  const errors = [];
  if (last && questions.at(-1) !== q) errors.push(`the board question ${id} must be the last one, but ${questions.at(-1).id} comes after it`);
  if (letters(q) !== variants.join(', ')) errors.push(`${id}: questions.md has options ${letters(q) || '(none)'}, but board.json has ${variants.join(', ') || '(none)'}`);
  if (q.recommended !== board.recommended) errors.push(`${id}: questions.md recommends ${q.recommended || '(none)'}, but board.json recommends ${board.recommended ?? '(none)'}`);
  return errors;
}
