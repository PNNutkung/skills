// The rules of a question file (ADR 0033): one reader for Markdown and JSON, one check, and the comparison of a translated copy with
// its source. Pure: no file I/O. definition-of-done's `dod.mjs questions` runs the same check (A24).
import { parseDecisions, parseQuestions, splitText } from './page.mjs';
import { countWords } from './words.mjs';

const isObj = v => typeof v === 'object' && v !== null && !Array.isArray(v);
const TEXT_KEYS = ['title', 'source', 'context', 'doing', 'why', 'gain', 'recommended', 'reason'];
const DECISION_KEYS = ['title', 'source', 'decided', 'reason'];
const ID = /^Q\d+$/, DECISION_ID = /^D\d+$/;
/** The only reasons to ask the user (ADR 0049); every other point is a decision D<n>. */
export const MATTERS = ['looks', 'design', 'scope', 'money', 'undo'];
const MATTERS_TEXT = 'looks, design, scope, money or undo (a step that cannot be undone)';

/** Markdown: `brief:` and the lines after it, up to the first question or decision. */
function briefOf(md) {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const end = lines.findIndex(l => /^\s*[QD]\d+:/.test(l));
  const head = end < 0 ? lines : lines.slice(0, end);
  const at = head.findIndex(l => l.startsWith('brief:'));
  return at < 0 ? '' : [head[at].slice('brief:'.length), ...head.slice(at + 1)].join('\n').trim();
}

/** The document; a file with no decision has no `decisions` field, as before ADR 0049. */
const docOf = (brief, questions, decisions, errors) => ({ brief, questions, ...(decisions.length ? { decisions } : {}), errors });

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
  const options = (o, at) => list(o.options, `${at}: options must be a list`).flatMap((x, k) => {
    if (!isObj(x)) { errors.push(`${at}: option ${k + 1} must be an object`); return []; }
    const oat = `${at} (${typeof x.letter === 'string' ? x.letter : '?'}): `;
    unknown(x, ['letter', 'text', 'pros', 'cons'], oat);
    return [{ letter: str(x, 'letter', oat), text: str(x, 'text', oat), pros: texts(x, 'pros', oat), cons: texts(x, 'cons', oat) }];
  });
  /** One list of the file (questions or decisions) with the text fields of each entry. */
  const entries = (key, what, keys) => list(raw[key], `${key} must be a list`).flatMap((q, i) => {
    if (!isObj(q)) { errors.push(`${what} ${i + 1} must be an object`); return []; }
    const at = typeof q.id === 'string' && q.id ? q.id : `${what} ${i + 1}`;
    const known = key === 'questions' && q.matters !== undefined ? [...keys, 'matters'] : keys;
    unknown(q, ['id', 'options', ...known], `${at}: `);
    const out = { id: str(q, 'id', `${at}: `) };
    for (const k of known) out[k] = str(q, k, `${at}: `);
    out.options = options(q, at);
    return [out];
  });
  unknown(raw, ['brief', 'questions', 'decisions'], '');
  const brief = str(raw, 'brief', '').trim();
  const questions = entries('questions', 'question', TEXT_KEYS), decisions = entries('decisions', 'decision', DECISION_KEYS);
  return docOf(brief, questions, decisions, errors);
}

/** A question file's text -> { brief, questions, decisions (only when there are some), errors }; format 'md' or 'json'. errors: only what the format itself breaks. */
export function readQuestions(text, format) {
  if (format === 'json') return fromJson(text);
  const all = parseDecisions(text), decisions = all.map(({ unknown: _, ...d }) => d);
  return docOf(briefOf(text), parseQuestions(text), decisions, all.flatMap(d => (d.unknown ?? []).map(k => `${d.id}: unknown key ${JSON.stringify(k)}`)));
}

const NEEDS = { source: 'where the question comes from', doing: 'what we will do', why: 'why this must be decided now', gain: 'what the user gets once it is answered' };

const filled = list => list.filter(s => s.trim()).length;

/** The id and the title of a question or a decision. */
function headErrors(q, seen, id, what) {
  const errors = [];
  if (!id.test(q.id)) errors.push(`${what} id ${JSON.stringify(q.id)} must be ${what[0] === 'q' ? 'Q' : 'D'}<number>`);
  if (seen.has(q.id)) errors.push(`${q.id} is there twice`);
  seen.add(q.id);
  if (!q.title.trim()) errors.push(`${q.id} needs a title`);
  return errors;
}

/** The options of a question or a decision -> their letters; bothSides: each one needs a pro and a con. */
function optionErrors(q, errors, bothSides) {
  if (q.options.length < 2) errors.push(`${q.id} needs at least two options`);
  const letters = new Set();
  for (const o of q.options) {
    if (!/^[A-Z]$/.test(o.letter)) errors.push(`${q.id} option letter ${JSON.stringify(o.letter)} must be one letter A to Z`);
    if (letters.has(o.letter)) errors.push(`${q.id} (${o.letter}) is there twice`);
    letters.add(o.letter);
    if (!splitText(o.text).lead.trim()) errors.push(`${q.id} (${o.letter}) needs a text`);
    if (bothSides && (!filled(o.pros) || !filled(o.cons))) errors.push(`${q.id} (${o.letter}) needs at least one pro and one con`);
  }
  return letters;
}

function questionErrors(q, seen) {
  const errors = headErrors(q, seen, ID, 'question');
  if (q.matters && !MATTERS.includes(q.matters)) errors.push(`${q.id} matters ${JSON.stringify(q.matters)} must be ${MATTERS_TEXT}`);
  for (const [k, what] of Object.entries(NEEDS)) if (!q[k].trim()) errors.push(`${q.id} needs ${k}: ${what}`);
  const letters = optionErrors(q, errors, true);
  if (!q.recommended || !q.reason.trim()) errors.push(`${q.id} needs recommended: <letter>, <why this option>`);
  else if (!letters.has(q.recommended)) errors.push(`${q.id} recommends ${q.recommended}, which is not an option`);
  return errors;
}

/** A decision made for the user: a title, two options or more, the choice and why; pros, cons and a source are optional. */
function decisionErrors(d, seen) {
  const errors = headErrors(d, seen, DECISION_ID, 'decision'), letters = optionErrors(d, errors, false);
  if (!d.decided || !d.reason.trim()) errors.push(`${d.id} needs decided: <letter>, <why this option>`);
  else if (!letters.has(d.decided)) errors.push(`${d.id} decides ${d.decided}, which is not an option`);
  return errors;
}

/** The open questions that do not say why the user must choose (ADR 0049). -> errors */
export const mattersErrors = open => open.filter(q => !q.matters)
  .map(q => `${q.id} needs matters: ${MATTERS_TEXT}. When none fits, decide it yourself and list it as D<n> with decided: <letter>, <reason>`);

/** Everything the reader needs is there: a brief, and per question where it comes from, what, why, gain, options and a reason. -> errors */
export function checkQuestions({ brief, questions, decisions = [], errors }) {
  if (errors.length) return errors;
  const seen = new Set();
  return [
    ...(brief ? [] : ['brief is missing: say what the work is, why, and link the ticket or the request']),
    ...(questions.length || decisions.length ? [] : ['no question found: write Q1: <question>']),
    ...questions.flatMap(q => questionErrors(q, seen)),
    ...decisions.flatMap(d => decisionErrors(d, seen)),
  ];
}

export const LINE_WORDS_MAX = 25;
// The flag of the Kigou layout (ADR 0037, ADR 0047): it belongs to the reader, not to a skill, like REVIEW_PAGE_LANGUAGE.
export const KIGOU_FLAG = 'REPLY_STYLE_KIGOU_ENABLED';

/** REPLY_STYLE_KIGOU_ENABLED -> true (also when unset) or false. Throws, naming the fix, for any other value. */
export function kigouLimit(env) {
  const v = String(env?.[KIGOU_FLAG] ?? '').trim().toLowerCase();
  if (v === '' || v === 'true') return true;
  if (v === 'false') return false;
  throw new Error(`${KIGOU_FLAG}=${JSON.stringify(env[KIGOU_FLAG])} is not valid: use true or false`);
}

const BOX = ['source', 'context', 'doing', 'why', 'gain', 'reason'];
const SPLIT = 'Split it, one idea a line';
const SHORT_TITLE = 'Keep a short title and put each detail on its own Kigou line below it (◆ ...)';

/** Each line of an option, of the box above the options and of the reason (of questions or decisions) that has more than LINE_WORDS_MAX words (ADR 0047). -> errors */
export function layoutErrors(questions) {
  const errors = [];
  const check = (text, at, fix = SPLIT) => {
    const words = countWords(text);
    if (words > LINE_WORDS_MAX) errors.push(`${at}: ${words} words, the limit is ${LINE_WORDS_MAX}. ${fix}`);
  };
  const checkText = (text, at, leadAt, fix) => {
    const { lead, rows } = splitText(text);
    check(lead, leadAt, fix);
    rows.forEach((r, i) => check(r.text, `${at} detail ${i + 1}`));
  };
  for (const q of questions) {
    for (const k of BOX.filter(b => q[b] !== undefined)) checkText(q[k], `${q.id} ${k}`, `${q.id} ${k}`);
    for (const o of q.options) {
      const at = `${q.id} (${o.letter})`;
      checkText(o.text, at, `${at} title`, SHORT_TITLE);
      o.pros.forEach((p, i) => check(p, `${at} + line ${i + 1}`));
      o.cons.forEach((c, i) => check(c, `${at} - line ${i + 1}`));
    }
  }
  return errors;
}

/** What saving an answer needs: questions with one id each, and options with one letter each; the page was sent already. -> errors */
export function checkAnswerable({ questions, decisions = [], errors }) {
  if (errors.length) return errors;
  const all = [...questions, ...decisions];
  const twice = list => list.filter((x, i) => list.indexOf(x) !== i);
  return [
    ...(questions.length || decisions.length ? [] : ['no question found: write Q1: <question>']),
    ...twice(all.map(q => q.id)).map(id => `${id} is there twice`),
    ...all.flatMap(q => twice(q.options.map(o => o.letter)).map(l => `${q.id} (${l}) is there twice`)),
  ];
}

const ids = list => list.map(q => q.id).join(', ') || '(none)';
const letters = q => q.options.map(o => o.letter).join(', ');

const TEXTS = ['title', 'source', 'context', 'doing', 'why', 'gain', 'reason'];

/** What the source tells the reader and the copy leaves out: the reader sees only the copy. */
function leftOut(q, c) {
  const details = (a, b, at) => {
    const [want, got] = [a, b].map(t => splitText(t).rows.length);
    return want === got ? [] : [`${at}: the copy has ${got} details but the source has ${want}`];
  };
  return [
    ...TEXTS.filter(k => q[k]?.trim() && !c[k].trim()).map(k => `${q.id}: the copy has no ${k}`),
    ...BOX.filter(k => c[k]?.trim()).flatMap(k => details(q[k], c[k], `${q.id} ${k}`)),
    ...q.options.flatMap((o, i) => [
      ...(o.text.trim() && !c.options[i].text.trim() ? [`${q.id} (${o.letter}): the copy has no text`] : details(o.text, c.options[i].text, `${q.id} (${o.letter})`)),
      ...['pros', 'cons'].filter(k => filled(o[k]) !== filled(c.options[i][k])).map(k => `${q.id} (${o.letter}): the copy has ${filled(c.options[i][k])} ${k} but the source has ${filled(o[k])}`),
    ]),
  ];
}

/** One list of the copy against the same list of the source; pick: the field with the letter, says: its verb. */
function sameEntries(list, copies, what, pick, says) {
  if (ids(list) !== ids(copies)) return [`the copy has ${what} ${ids(copies)} but the source has ${ids(list)}`];
  return list.flatMap((q, i) => {
    const c = copies[i];
    return [
      ...(letters(c) === letters(q) ? leftOut(q, c) : [`${q.id}: the copy has options ${letters(c)} but the source has ${letters(q)}`]),
      ...(c[pick] === q[pick] ? [] : [`${q.id}: the copy ${says} ${c[pick]} but the source ${says} ${q[pick]}`]),
    ];
  });
}

/** A translated copy asks the same questions and lists the same decisions, with the same letters as its source, and leaves no part out. -> errors */
export function sameShape(doc, copy) {
  if (doc.brief && !copy.brief) return ['the copy has no brief'];
  return [
    ...sameEntries(doc.questions, copy.questions, 'questions', 'recommended', 'recommends'),
    ...sameEntries(doc.decisions ?? [], copy.decisions ?? [], 'decisions', 'decided', 'decides'),
  ];
}

/** The saved board question is the one of board.json: the same id, letters and recommended option (ADR 0044 A1). last: it is also the last question. -> errors */
export function boardErrors(questions, board, { last = false } = {}) {
  const id = board?.question, variants = Array.isArray(board?.variants) ? board.variants.map(v => String(v?.id)) : [];
  const q = questions.find(x => x.id === id);
  if (!q) return [`board.json asks ${id}, but questions.md has ${questions.length ? ids(questions) : 'no question'}: save the board question there with the same id`];
  const errors = [];
  if (last && questions.at(-1) !== q) errors.push(`the board question ${id} must be the last one, but ${questions.at(-1).id} comes after it`);
  if (letters(q) !== variants.join(', ')) errors.push(`${id}: questions.md has options ${letters(q) || '(none)'}, but board.json has ${variants.join(', ') || '(none)'}`);
  if (q.recommended !== board.recommended) errors.push(`${id}: questions.md recommends ${q.recommended || '(none)'}, but board.json recommends ${board.recommended ?? '(none)'}`);
  return errors;
}
