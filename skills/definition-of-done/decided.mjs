// The decisions that the agent made for the user (ADR 0049): D<n> blocks in questions.md, and the user's changes in answers.decided.md, which the
// review-page skill writes. Pure. dod.mjs gives the result to the DoD check, the ADR and the plan, so none of them reads these two files again.
import { parseBlocks, picked } from './adr.mjs';
import { answerText } from './dodcheck.mjs';

const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const label = o => `${o.key} (${o.label})`;

/** The lines of one decision in the ADR. A change by the user comes after the choice that was made for them. */
const adrLines = (d, first) => [
  `### ${d.id}: ${d.title}`, '', ...(d.context ? [`Context: ${d.context}`] : []), 'Options considered:',
  ...d.options.flatMap(o => [`- (${o.key}) ${o.label}`, ...o.details.map(x => `${'  '.repeat(x.level + 1)}- detail: ${x.text}`), ...o.pros.map(p => `  - pro: ${p}`), ...o.cons.map(c => `  - con: ${c}`)]),
  `Decided for the user: ${first}`, ...(d.changed ? [`Changed by the user: ${d.answer}`] : []), '',
];

/**
 * questions.md and answers.decided.md -> Map 'D3' -> { id, title, context, options, decided, reason, option, words, changed, first, answer, lines }.
 * option: the one in force now (null when the user answered in words only); words: what the user wrote; first: the choice made for the user;
 * answer: what is in force, as the ADR shows it; lines: its part of the ADR.
 */
export function decisionsOf(questions, decidedText) {
  const out = new Map();
  for (const [id, { text: title, context, options, decided: raw }] of parseBlocks(questions).decisions) {
    const [, decided = '', reason = ''] = /^([A-Z])\b[,:;]?\s*(.*)$/.exec(raw) ?? [], mine = options.find(o => o.key === decided) ?? null;
    const said = norm(answerText(decidedText, id, 'D')), option = said ? picked({ options }, said) : mine;
    const words = option ? said.replace(/^[A-Z]\s*:?\s*/, '') : said.replace(/^\?\s*:\s*/, ''), changed = said !== '' && (option !== mine || words !== '');
    const first = `${mine ? label(mine) : decided}, ${reason}`;
    const answer = !changed ? first : option ? `${label(option)}${words && `: ${words}`}` : words;
    const d = { id, title, context, options, decided, reason, option, words, changed, first, answer };
    out.set(id, { ...d, lines: adrLines(d, first) });
  }
  return out;
}

/** What stops a decision from going into the ADR, and a change by the user whose decision is gone. -> errors */
export function decisionProblems(questions, decidedText) {
  const all = decisionsOf(questions, decidedText);
  const ids = [...String(questions ?? '').matchAll(/^[ \t]*(D\d+):/gm)].map(m => m[1]), twice = new Set(ids.filter((id, i) => ids.indexOf(id) !== i));
  const changed = [...String(decidedText ?? '').matchAll(/^(D\d+): /gm)].map(m => m[1]);
  return [
    ...[...twice].map(id => `${id} is there twice`),
    ...[...all.values()].flatMap(d => [
      ...(d.title ? [] : [`${d.id} needs a title`]),
      ...(d.options.length < 2 ? [`${d.id} needs at least two options`] : []),
      ...(d.reason && d.options.some(o => o.key === d.decided) ? [] : [`${d.id} needs decided: <letter of an option>, <reason>`]),
    ]),
    ...changed.filter(id => !all.has(id)).map(id => `the user changed ${id}, which is not in questions.md: keep each decision that the user saw`),
  ];
}

/**
 * Why a quote does not prove that an item follows the choice in force of a decision, or null. The quote must tell the options apart: words that another
 * option also has would still be there after the user changes the decision.
 */
export function quoteProblem(decisions, ref, quote) {
  const d = decisions.get(ref), q = norm(quote);
  if (!d) return `${ref} is not a decision in questions.md`;
  if (/^[A-Z]$/.test(q)) return `quote the words of the option of ${ref}, not its letter`;
  const holds = o => [o.label, ...o.details.map(x => x.text)].some(t => t.includes(q));
  if (d.option?.label === q) return null;
  if (!d.words.includes(q) && !(d.option && holds(d.option))) return `quote is not in the choice of ${ref} that is in force: ${d.answer}`;
  const other = d.options.find(o => o !== d.option && holds(o));
  return other ? `quote is also in option ${other.key} of ${ref}: quote words that only ${d.option ? `option ${d.option.key}` : 'the answer of the user'} has` : null;
}
