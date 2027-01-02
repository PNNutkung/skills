#!/usr/bin/env node
// Asks questions on a page and saves the answers, with this skill alone (ADR 0033). Every command prints one JSON line.
//   check FILE                                       the question file (.md or .json) has all a reader needs: a brief, and per question a
//                                                    source, doing, why, gain, two options or more with a pro and a con each, and a reason; no
//                                                    line of an open question has more than 25 words (REPLY_STYLE_KIGOU_ENABLED=false: no limit).
//                                                    A question may say why the user must choose: matters: looks|design|scope|money|undo. A decision made
//                                                    for the user is a D<n> block: a title, two options or more, and decided: <letter>, <reason> (ADR 0049)
//   page FILE [--answers FILE] [--out DIR]           write <name>.html: answered questions folded, new ones open, Copy takes only the open ones
//                                                    and the decisions that the user changed in the list below them
//   answers FILE --line TEXT [--answers FILE] [--out DIR]
//                                                    save the line the user copied ("Q1 A, Q2 B: note"; - reads stdin), then write the page again;
//                                                    "D3 B" changes a decision and goes to answers.decided.md, in the output `decided`;
//                                                    any unknown question, decision or letter saves nothing; `saved` in the output means the answers are
//                                                    in the file, whatever the exit code says about the page. Tell the user how you read each id in `confirm`
// answers default to answers.md next to FILE. The page is in REVIEW_PAGE_LANGUAGE (default th).
// Exit: 0 ok; 1 the check failed; 2 usage or flag error; 3 the page waits for the translated copy that `translate` names.
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { decidedFile, parseLine, readAnswers, saveAnswers } from './answers.mjs';
import { gitTree, labels, pageLanguage, writePage } from './page.mjs';
import { MATTERS, boardErrors, checkAnswerable, checkQuestions, kigouLimit, layoutErrors, mattersErrors, readQuestions, sameShape } from './questions.mjs';

const USAGE = 'usage: review-page.mjs check FILE | page FILE [--answers FILE] [--out DIR] | answers FILE --line TEXT [--answers FILE] [--out DIR]';
const COMMANDS = ['check', 'page', 'answers'];
class Usage extends Error {}

const formatOf = file => /\.(md|json)$/i.exec(file)?.[1].toLowerCase();

/** The errors of a question file that the user must read next: an answered question was sent already, so its lines have no limit (ADR 0047). */
function checkOpen(doc, answers, limit, needMatters = false) {
  const errors = checkQuestions(doc);
  if (doc.errors.length) return errors;
  const saved = readAnswers(answers, doc.questions), open = doc.questions.filter(q => !saved.has(q.id));
  return [...errors, ...(needMatters ? mattersErrors(open) : []), ...(limit ? layoutErrors([...open, ...(doc.decisions ?? [])]) : [])];
}
/** checkOpen of a Markdown text; for `dod.mjs questions`, which has both texts already. limit: kigouLimit(env); needMatters: each open question must say why the user must choose. */
export const checkText = (text, { answers = '', limit = true, needMatters = false } = {}) => checkOpen(readQuestions(text, 'md'), answers, limit, needMatters);
export { MATTERS, kigouLimit }; // MATTERS also tells `dod.mjs questions` that this version knows decisions
export { lineDiff } from './diff.mjs';

/** A round is one time the user sent answers: the different first-answer times, plus the round that is open now. */
function roundOf(answered, open) {
  const first = new Set(answered.map(a => a.was.at(-1)?.time || a.time));
  return Math.max(1, first.size + (open.length ? 1 : 0));
}

/** The errors of a board question that differs from board.json; for `dod.mjs questions --board`. */
export const checkBoardQuestion = (text, board) => boardErrors(readQuestions(text, 'md').questions, board, { last: true });

/** The question page of file, with the saved answers in it. above: Markdown shown in the last question, before its options (a design choice). limit: also refuse a translated copy with a line over the limit. -> { page, round, answered, open }, { translate, pageWarning } or { errors } */
export function questionPage(file, { answersFile = join(dirname(file), 'answers.md'), outDir, lang, above, limit = false } = {}) {
  const format = formatOf(file);
  const doc = readQuestions(readFileSync(file, 'utf8'), format);
  const textOf = f => (existsSync(f) ? readFileSync(f, 'utf8') : '');
  const saved = readAnswers(textOf(answersFile), doc.questions), changed = readAnswers(textOf(decidedFile(answersFile)), doc.decisions ?? [], 'D');
  const has = q => saved.has(q.id);
  const answered = doc.questions.filter(has).map(q => q.id), open = doc.questions.filter(q => !has(q)).map(q => q.id);
  const round = roundOf(answered.map(id => saved.get(id)), open);
  const r = writePage(file, { outDir, lang, checkIds: false, compose: (text, { lang: pageLang }) => {
    const copy = readQuestions(text, format);
    const errors = copy.errors.length ? copy.errors : sameShape(doc, copy);
    if (limit && !errors.length) errors.push(...layoutErrors([...copy.questions.filter(q => !has(q)), ...(copy.decisions ?? [])]).map(e => `the copy: ${e}`));
    if (errors.length) return { errors };
    return { title: labels(pageLang).questions, picker: { brief: copy.brief, round,
      items: copy.questions.map((q, i) => ({ ...q, matters: doc.questions[i].matters, answered: saved.get(q.id), ...(above && i === copy.questions.length - 1 ? { above } : {}) })),
      decisions: copy.decisions?.map(d => ({ ...d, answered: changed.get(d.id) })) } };
  } });
  return r.page ? { ...r, round, answered, open } : r;
}

/** One page result as { code, out }: 3 when a copy must be written first, 1 when there is no page. */
function result(out, page) {
  if (page.errors) return { code: 1, out: { ...out, ok: false, errors: page.errors } };
  if (page.translate) return { code: 3, out: { ...out, ...page } };
  if (!page.page) return { code: 1, out: { ...out, ok: false, errors: [page.pageWarning] } };
  return { code: 0, out: { ...out, ...page } };
}

function parse(argv) {
  let parsed;
  try {
    parsed = parseArgs({ args: argv, allowPositionals: true, options: { line: { type: 'string' }, answers: { type: 'string' }, out: { type: 'string' } } });
  } catch (e) { throw new Usage(`${e.message}\n${USAGE}`); }
  const [cmd, file, ...more] = parsed.positionals, v = parsed.values;
  if (!COMMANDS.includes(cmd) || !file || more.length) throw new Usage(USAGE);
  if (!formatOf(file)) throw new Usage('FILE must end in .md or .json');
  if (cmd === 'answers' && v.line === undefined) throw new Usage(`answers needs --line TEXT\n${USAGE}`);
  return { cmd, file: resolve(file), line: v.line, answersFile: resolve(v.answers ?? join(dirname(file), 'answers.md')), outDir: v.out && resolve(v.out) };
}

/** The CLI as a function: { code, out }, where out is the JSON object printed. stdin: () => text, read only for --line -. */
export function main(argv, { env = process.env, stdin = () => readFileSync(0, 'utf8') } = {}) {
  try {
    const { cmd, file, line, answersFile, outDir } = parse(argv);
    let lang, limit;
    try { lang = pageLanguage(env); limit = kigouLimit(env); } catch (e) { throw new Usage(e.message); }
    let text;
    try { text = readFileSync(file, 'utf8'); } catch (e) { return { code: 1, out: { ok: false, errors: [`cannot read ${file}: ${e.message}`] } }; }
    const doc = readQuestions(text, formatOf(file)), errors = cmd === 'answers' ? checkAnswerable(doc) : checkOpen(doc, existsSync(answersFile) ? readFileSync(answersFile, 'utf8') : '', limit);
    if (errors.length) return { code: 1, out: { ok: false, errors } };
    if (cmd === 'check') return { code: 0, out: { ok: true, questions: doc.questions.length, ...(doc.decisions ? { decisions: doc.decisions.length } : {}) } };
    if (cmd === 'page') return result({ ok: true }, questionPage(file, { answersFile, outDir, lang, limit }));
    const read = parseLine(line === '-' ? stdin() : line, doc.questions, doc.decisions);
    if (read.errors.length) return { code: 1, out: { ok: false, errors: read.errors } };
    const inRepo = [...new Set([dirname(answersFile), outDir ?? dirname(file)])].filter(gitTree);
    if (inRepo.length) return { code: 1, out: { ok: false, errors: inRepo.map(d => `${d} is inside a git working tree (${gitTree(d)}): keep the answers and the page outside the repo`) } };
    const done = saveAnswers(answersFile, read.answers, new Date().toISOString());
    if (done.error) return { code: 1, out: { ok: false, errors: [done.error] } };
    const confirm = read.answers.filter(a => !a.clear).map(a => a.id);
    const kept = () => [answersFile, decidedFile(answersFile)].map(f => (existsSync(f) ? readFileSync(f, 'utf8') : '')).join('\0');
    let page;
    for (let seen; seen !== kept();) { seen = kept(); page = questionPage(file, { answersFile, outDir, lang }); } // another session saved meanwhile: the last page must show every answer
    return result({ ok: true, answers: answersFile, saved: done.saved, ...(done.decided ? { decided: done.decided } : {}), confirm }, page);
  } catch (e) {
    if (e instanceof Usage) return { code: 2, out: { ok: false, errors: [e.message] } };
    return { code: 1, out: { ok: false, errors: [e.message] } };
  }
}

if (existsSync(String(process.argv[1])) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const { code, out } = main(process.argv.slice(2));
  process.stdout.write(`${JSON.stringify(out)}\n`);
  process.exitCode = code;
}
