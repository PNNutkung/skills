// Pure rules of the gate (ADR 0036): the limits of a loop change, the verdict, the size cap, and the result comment. No I/O.
import { PROPOSER, isTopicPage, isWikiFile, skillAt, wikiReasons } from './places.mjs';
import { compareTables } from './table.mjs';

export const RESULT_VERSION = 1;
export const MARK = '<!-- exam-gate -->';
const MANIFEST = '.claude-plugin/plugin.json';

const isSkillFile = f => skillAt(f.path) !== null;
const usd = n => `$${Math.round(n * 100) / 100}`;

/** The one skill that a change edits, or null when it is not exactly one existing SKILL.md. */
export function skillOf(files) {
  const found = files.filter(isSkillFile);
  return found.length === 1 && found[0].status === 'M' ? skillAt(found[0].path) : null;
}

function fileReason(f, skill) {
  if (f.path === MANIFEST && skill === PROPOSER) return `users do not get the proposer: leave ${MANIFEST} as it is`;
  if (f.path === MANIFEST) return f.status === 'M' && f.versionOnly ? null : `only the version of ${MANIFEST} may change`;
  if (f.status === 'M' && isTopicPage(f.path)) return `${f.path} is not part of a loop change: only wiki.mjs confirm may change it`;
  return /^(skills|rules)\//.test(f.path) ? `the exam cannot see ${f.path}` : `${f.path} is not part of a loop change`;
}

/** Every broken limit of a loop change, each with the limit and the real number. */
export function limitReasons({ files, textBytes, isSmaller, candidates, spentUsd }, limits, cap) {
  const reasons = [];
  const main = files.filter(isSkillFile), skill = skillOf(files), others = files.filter(f => !isSkillFile(f));
  if (!skill) reasons.push(`a loop change edits exactly one SKILL.md that is on main; this one has ${main.map(f => `${f.status} ${f.path}`).join(', ') || 'none'}`);
  reasons.push(...others.filter(f => !isWikiFile(f.path) && !f.confirmed).map(f => fileReason(f, skill)).filter(Boolean), ...wikiReasons(others));
  const lines = main.reduce((n, f) => n + f.added + f.removed, 0);
  if (lines > limits.linesMax) reasons.push(`${lines} changed lines, the limit is ${limits.linesMax}`);
  if (candidates > limits.candidatesMax) reasons.push(`${candidates} candidates, the limit is ${limits.candidatesMax}`);
  if (spentUsd > limits.costMaxUsd) reasons.push(`${usd(spentUsd)} of exam cost, the limit is ${usd(limits.costMaxUsd)}`);
  if (textBytes > cap && !isSmaller) reasons.push(`the text would have ${textBytes} bytes, the cap is ${cap}`);
  return reasons;
}

function cutReason({ cutCase, isCutCaseOnMain }, skill) {
  if (!cutCase) return 'a cut must name the practice case that tests the cut text';
  if (!cutCase.startsWith(`${skill}/`)) return `${cutCase} is not a practice case of ${skill}`;
  return isCutCaseOnMain ? null : `${cutCase} is not a practice case on main`;
}

/** The score side of the verdict -> { kind, reasons }. */
function scoreVerdict({ change, before, after, practiceOnly }) {
  const refuse = (...reasons) => ({ kind: null, reasons });
  const { errors, skills } = compareTables(after, before, { practiceOnly });
  if (errors.length) return refuse(...errors);
  const skill = skillOf(change.files), row = skills[skill];
  if (!row || Object.keys(skills).length !== 1) return refuse(`the exam result is not the one of ${skill}`);
  if (row.result === 'lower') return refuse(`${skill} scores lower${row.dropped.length ? ` (failed: ${row.dropped.join(', ')})` : ''}`);
  if (row.result === 'higher') return { kind: 'add', reasons: [] };
  if (!change.isSmaller) return refuse('no score is higher and the text is not shorter');
  const reason = cutReason(change, skill);
  return reason ? refuse(reason) : { kind: 'cut', reasons: [] };
}

/** -> { ok, kind: 'add' | 'cut' | null, reasons }. A change passes only when it has no reason against it. */
export function judge({ change, before, after, limits, cap, practiceOnly = false }) {
  const broken = limitReasons(change, limits, cap);
  const score = skillOf(change.files) ? scoreVerdict({ change, before, after, practiceOnly }) : { kind: null, reasons: [] };
  const reasons = [...broken, ...score.reasons];
  return { ok: reasons.length === 0, kind: reasons.length ? null : score.kind, reasons };
}

/** The cap only goes down: each size that a merged cut left, plus the room, is a limit. So a cut gives room for a later add. */
export const lowerCap = (cap, sizes, room) => Math.min(cap, ...sizes.map(size => size + room));

// ---- the result comment

export function renderComment(payload) {
  const { commit, candidates, spentUsd, cutCase, before, after } = payload;
  const rows = Object.keys(after.skills).flatMap(skill => {
    const old = before.skills[skill], now = after.skills[skill];
    const cases = Object.keys(now.practice.cases).map(c => `| ${skill}/${c} | ${old.practice.cases[c]} | ${now.practice.cases[c]} |`);
    return [`| **${skill}**, practice | ${old.practice.score} | ${now.practice.score} |`, ...cases, `| **${skill}**, hidden (total) | ${old.hidden.score} | ${now.hidden.score} |`];
  });
  return [MARK, `Exam result of ${commit}`, '', '| Score (0 to 1) | main | this change |', '|---|---|---|', ...rows, '',
    `Candidates: ${candidates}. Exam cost of the round: ${usd(spentUsd)}.${cutCase ? ` The case that tests the cut text: ${cutCase}.` : ''}`,
    'The check `exam-gate` gives the verdict; this comment is only its input.', '', '```json', JSON.stringify(payload), '```', '', '---', '_Generated by [Claude Code](https://claude.ai/code)_', ''].join('\n');
}

const MEAN_SLACK = 2 ** -10; // the scores in a table are rounded
const isScore = v => Number.isFinite(v) && v >= 0 && v <= 1;
const isCount = v => Number.isInteger(v) && v > 0;
const isAmount = v => Number.isFinite(v) && v >= 0;
const isObject = v => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

function isRow(row) {
  if (!isObject(row) || !isObject(row.practice) || !isObject(row.hidden) || !isObject(row.practice.cases)) return false;
  const cases = Object.values(row.practice.cases);
  if (![...cases, row.practice.score, row.hidden.score, row.noise, row.hidden.noise].every(isScore)) return false; // first: the mean needs numbers
  const isMean = Math.abs(cases.reduce((a, b) => a + b, 0) / cases.length - row.practice.score) < MEAN_SLACK; // no case: NaN, so false
  return isMean && [row.hash, row.caseHash].every(h => typeof h === 'string' && h) && [row.practice, row.hidden].every(side => isCount(side.runs));
}

const isWhole = t => isObject(t) && t.complete === true && t.damage === null && !t.practiceOnly
  && [t.commit, t.model, t.claudeVersion].every(v => typeof v === 'string' && v) && isObject(t.skills)
  && Object.keys(t.skills).length === 1 && isRow(Object.values(t.skills)[0]);
const names = t => JSON.stringify(Object.entries(t.skills).map(([skill, row]) => [skill, Object.keys(row.practice.cases).sort()]));

function isResult(p) {
  return isObject(p) && p.version === RESULT_VERSION && typeof p.commit === 'string' && isCount(p.candidates) && isAmount(p.spentUsd)
    && (p.cutCase === null || typeof p.cutCase === 'string') && isWhole(p.before) && isWhole(p.after) && p.after.commit === p.commit && names(p.before) === names(p.after);
}

function payloadOf(body) {
  if (!/^<!-- exam-gate -->\r?\n/.test(body)) return null;
  const blocks = [...body.matchAll(/^```json\r?\n([\s\S]*?)\r?\n```\s*$/gm)];
  if (blocks.length !== 1) return null;
  try { return JSON.parse(blocks[0][1]); } catch { return null; }
}

/** The result that counts for a text, given the commits that hold it: the oldest whole one of the owner -> { payload }, { edited: true } when one was changed later, or null. */
export function pickResult(comments, { owner, commits }) {
  const mine = comments.filter(c => c.user?.login?.toLowerCase() === owner.toLowerCase() && c.body?.startsWith(MARK));
  // an edit that breaks a result could hide that it was one of this text
  if (mine.some(c => c.updated_at !== c.created_at && (commits.some(commit => c.body.includes(commit)) || !isResult(payloadOf(c.body))))) return { edited: true };
  const found = mine.map(c => ({ at: c.created_at, payload: payloadOf(c.body) })).filter(({ payload }) => isResult(payload) && commits.includes(payload.commit));
  found.sort((a, b) => a.at.localeCompare(b.at));
  return found.length ? { payload: found[0].payload } : null;
}
