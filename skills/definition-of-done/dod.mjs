#!/usr/bin/env node
// CLI of the definition-of-done skill. Every command prints one JSON line on stdout.
//   open --repo DIR --slug SLUG          open a DoD session: run folder + marker (hooks/dod-guard.mjs reads it when DOD_GUARD_ENABLED=true)
//   open --repo DIR --slug SLUG --resume [OLD_RUN]
//                                        continue an expired run (ADR 0020): OLD_RUN, or the newest run of this slug and repo; copies its files
//                                        except .ticket-ok and plan.json, and its whyFields and adrFiles ($DOD_RESUME_ENABLED=false: a usage error)
//   questions                            the review-page skill's check of questions.md, then questions.html with the answers so far (ADR 0033; exit 1
//                                        without that skill): a brief, and per question a source, doing, why, gain, two options with pros and cons,
//                                        a reason; every answer has its question ($DOD_QUESTIONS_CHECK_ENABLED=false: only the options). Each open question
//                                        says why the user must choose (matters: looks|design|scope|money|undo); every other point is a decision D<n> with
//                                        decided: <letter>, <reason>, listed below the questions (ADR 0049; $DOD_DECIDED_LIST_ENABLED=false: all are questions)
//   questions --board FILE               the same, and the last question is the design choice of dev-workflow's board.json: the same id, letters and
//                                        recommended option, with the concept and the diagram above it (ADR 0044)
//   plan --dod FILE [--merge] [--not-counted "NAME,..."]
//                                        one page to approve: the DoD and the Interface of the ADR and the rendered ticket (ADR 0044), after adr-check and
//                                        ticket-check; --merge asks how the pull request of this plan may merge; --not-counted: checks that may stay pending
//   check --dod FILE                     the gate: every item and required section quoted, no open question, two options or more with a pro and a
//                                        con per question in questions.md, and every answer's question ($DOD_QUESTIONS_CHECK_ENABLED=false: neither); on pass writes docs/dod/<slug>.md
//                                        an item with a time target needs its measured floor ($DOD_TIME_FLOOR_CHECK_ENABLED=false: no)
//                                        (<slug>.md next to FILE when FILE is in the run folder: the ADR path, nothing of the DoD in the repo)
//                                        why / outcomes / costOfInaction quoted and complete, required in a session this version opened (ADR 0012;
//                                        $DOD_TICKET_WHY_ENABLED=false: not checked, not rendered, as before)
//   render --dod FILE [--lang en|th] [--fallback]
//                                        write <run>/ticket-new.md (the whole new ticket description: Why, Expected outcome, If we do nothing and
//                                        How we know first when the DoD has them); --fallback also writes docs/dod/<slug>.ticket.md
//   render --pr --dod FILE [--lang en|th] [--ticket-url URL]
//                                        write <run>/pr-top.md: the 4 sections for the top of the PR body, with a result column from docs/verify/<slug>.md
//   ticket-check --dod FILE [--posted F] every original sentence kept, every item on the checklist and the 4 sections filled in; --posted: the ticket as
//                                        read back equals the approved text
//   tools --system S                     which tool writes the ticket: official CLI, trusted third-party CLI, ask the user to trust, or MCP / the file
//   export --dod FILE --to ptdd|qa --out DIR
//                                        ptdd: DIR/dod.json (plan.json dod[]) + DIR/dod-source.md (plan.json ticket); qa: DIR/requirements.json, answers.md, ticket.md
//   numbers [--repo DIR]                 the next free ADR number and plugin version, and who holds which: the default branch, the local folder and the
//                                        open pull requests (gh) or merge requests (glab); what it cannot read is in `unread` (no session needed;
//                                        $DOD_FREE_NUMBERS_ENABLED=false: only the local folder, no network)
//   renumber [--repo DIR] [--slug SLUG]  give the ADR and the plugin version of the branch free numbers after another pull request took them, also in a
//                                        merge that stopped on conflicts; changes only what the branch wrote, never commits (no session needed)
//   adr --dod FILE [--number N]          write the ADR draft (English) from the DoD, answers.md, questions.md and ticket.md: the repo's ADR folder,
//                                        the next free number (as `numbers`), or N, or this slug's existing file; write its index row; install the pre-commit hook ($DOD_ADR_PRECOMMIT_HOOK_ENABLED=false: no)
//   adr-check --dod FILE                 after you reorganized the draft: every quote, question, option, pro, con and answer kept; DoD section untouched
//   adrs [--repo DIR] --touches FILE...  the active ADRs whose touches match these files (no session needed)
//   adrs [--repo DIR] --sync [--staged]  follow staged renames in every ADR's touches and the index (--staged: git add them; the pre-commit hook)
//   adrs [--repo DIR] --install-hook     install the pre-commit hook (never over a hook it did not write)
//   approve                              USER ONLY: approve the rendered ticket text as it is now
//   approval --line TEXT|-               the line the user copied from ticket.html or interface.html and sent, word for word: `Ticket A #<code>`
//                                        (- reads stdin) approves that exact ticket text, `Ticket B #<code>: note` takes it back; kept in <run>/approvals.md (ADR 0033)
//                                        `Plan A #<code>, Merge B #<code>` approves the plan page: <run>/plan.json (ADR 0044)
//   trust --cli NAME                     USER ONLY: trust a third-party ticket CLI on this machine
//   close                                end the session (the run folder stays)
// Options for all: --session ID (default $CLAUDE_CODE_SESSION_ID). The run folder holds ticket.md and answers.md (qa-sweep's format).
// Exit: 0 ok; 1 the check failed or an error; 2 usage error, no session id or no open session; 3 the page waits for the copy that `translate` names.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { checkAdrSources, checkAnswersHaveQuestions, checkQuestions, renderAdr } from './adr.mjs';
import { approval, codeOf, interfaceOf } from './approval.mjs';
import { claims } from './claims.mjs';
import { decisionProblems, decisionsOf, quoteProblem } from './decided.mjs';
import { FlagError, enabled } from './flags.mjs';
import { HOOK_ENV, adrTarget, findAdrsFor, installHook, repoFiles, stagedRenames, syncRepo, topLevel, writeIndex } from './adrio.mjs';
import { checkDod, checkTimeFloors, checkWhy, exportPtdd, exportQa, renderMarkdown, renderPrTop, renderTicket, sectionsAvailable, ticketCheck, verifyStates } from './dodcheck.mjs';
import { pick } from './numbers.mjs';
import { PLAN_ASKED, PLAN_MD, planOf } from './plan.mjs';
import { RenumberError, renumber } from './renumber.mjs';
import { ResumeError, listRuns, pickRun, readOld } from './resume.mjs';
import { IDLE_MS, RENDERED_FILE, approve, close, expiredRun, open, readActive, recordAdr, toolFor, touch, trust } from './session.mjs';

const COMMANDS = ['open', 'questions', 'check', 'render', 'ticket-check', 'tools', 'export', 'adr', 'adr-check', 'plan', 'adrs', 'numbers', 'renumber', 'approve', 'approval', 'trust', 'close'];
const NEEDS_RUN = new Set(['questions', 'check', 'render', 'ticket-check', 'export', 'adr', 'adr-check', 'plan', 'approve', 'approval']);
const DOD_MJS = fileURLToPath(import.meta.url);
const QUESTIONS_ENV = 'DOD_QUESTIONS_CHECK_ENABLED';
const TIME_FLOOR_ENV = 'DOD_TIME_FLOOR_CHECK_ENABLED';
export const TICKET_WHY_ENV = 'DOD_TICKET_WHY_ENABLED';
const FREE_NUMBERS_ENV = 'DOD_FREE_NUMBERS_ENABLED';
const DECIDED_ENV = 'DOD_DECIDED_LIST_ENABLED';
export const RESUME_ENV = 'DOD_RESUME_ENABLED';
export const REVIEW_HTML_ENV = 'DOD_REVIEW_HTML_ENABLED';
// The shared page renderer at the plugin root (ADR 0025); installed alone, this skill writes no page and says so.
/** The module at href, or null when it is not there (this skill installed without the review-page skill). */
export async function optionalModule(href) {
  try { return await import(href); } catch { return null; }
}
const reviewPage = await optionalModule(new URL('../review-page/page.mjs', import.meta.url).href);
const reviewLoop = await optionalModule(new URL('../review-page/review-page.mjs', import.meta.url).href);
const INSTALL = 'npx skills add PNNutkung/skills --skill review-page';
/** The review page of mdPath as output fields: { page } or { pageWarning }; {} when DOD_REVIEW_HTML_ENABLED is false. */
function page(env, mdPath, opts = {}) {
  if (!enabled(env, REVIEW_HTML_ENV, true)) return {};
  if (!reviewPage) {
    process.stderr.write('warning: no HTML page: review-page skill not installed: npx skills add PNNutkung/skills --skill review-page\n');
    return { pageWarning: 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page' };
  }
  return reviewPage.pageFor(true, mdPath, { lang: pageLang(env), ...opts });
}
/** REVIEW_PAGE_LANGUAGE through the page lib (ADR 0026), as this skill's flag error; null when no page is written. */
function pageLang(env) {
  if (!reviewPage || !enabled(env, REVIEW_HTML_ENV, true)) return null;
  try { return reviewPage.pageLanguage(env); } catch (e) { throw new FlagError(e.message); }
}
const PR_TOP_FILE = 'pr-top.md';
const TICKET_LANG_FILE = 'ticket-lang.txt';
const INTERFACE_SLUG_FILE = 'interface-slug.txt'; // the DoD's slug, which may differ from the session's
const USAGE = `usage: dod.mjs ${COMMANDS.join(' | ')} [--session ID]; see the header of dod.mjs`;
const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim();

class Usage extends Error {}
const readOr = (f, fallback = '') => (existsSync(f) ? readFileSync(f, 'utf8') : fallback);

const CHANGES = 'answers.decided.md'; // the decisions the user changed; the review-page skill writes it

function context(active) {
  const show = path => {
    if (path.startsWith('/') || path.split('/').includes('..')) return null;
    try { return execFileSync('git', ['-C', active.repo, 'show', `HEAD:${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 16 << 20 }); } catch { return null; }
  };
  const questions = readOr(join(active.run, 'questions.md')), changes = readOr(join(active.run, CHANGES)), decisions = decisionsOf(questions, changes);
  return { answers: readOr(join(active.run, 'answers.md')), ticket: readOr(join(active.run, 'ticket.md')), questions, changes, decisions, decided: (ref, quote) => quoteProblem(decisions, ref, quote), show };
}

function loadDod(file) {
  if (!file) throw new Usage('--dod FILE is required');
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch (e) { throw new Error(`cannot read ${file}: ${e.message}`); }
}

export function run(cmd, v, env = process.env) {
  const session = v.session ?? env.CLAUDE_CODE_SESSION_ID;
  if (!COMMANDS.includes(cmd)) throw new Usage(USAGE);
  pageLang(env); // a bad REVIEW_PAGE_LANGUAGE stops every command before it writes anything
  enabled(env, DECIDED_ENV); // so does a bad value of this flag
  if (cmd === 'tools') { if (!v.system) throw new Usage('tools needs --system'); return toolFor({ system: v.system, env }); }
  if (cmd === 'trust') { if (!v.cli) throw new Usage('trust needs --cli NAME'); return trust({ cli: v.cli, env }); }
  if (cmd === 'adrs') return adrs(v, env);
  if (cmd === 'numbers' || cmd === 'renumber') return numbersCmd(cmd, v, env);
  if (!session) throw new Usage('no session id: pass --session, or ask the user for it');
  if (cmd === 'open') return openCmd(v, session, env);
  if (cmd === 'close') return close({ session, env });
  if (cmd === 'export' && (!['ptdd', 'qa'].includes(v.to) || !v.out)) throw new Usage('export needs --to ptdd|qa and --out DIR');
  if (cmd === 'questions') {
    const active = readActive({ session, env });
    if (!active) throw noRun(session, env);
    return questionsCmd(active, env, reviewLoop, v.board);
  }
  if (cmd === 'approval' && !v.line) throw new Usage('approval needs --line TEXT: the line the user copied from the page');
  if (!['approve', 'approval'].includes(cmd) && !v.dod) throw new Usage(`${cmd} needs --dod FILE`);
  const active = NEEDS_RUN.has(cmd) ? readActive({ session, env }) : null;
  if (!active) throw noRun(session, env);
  touch({ session, env });
  if (cmd === 'approve') return approve({ session, env });
  if (cmd === 'approval') {
    const adr = adrText(active.repo, readOr(join(active.run, INTERFACE_SLUG_FILE), active.slug));
    return approval({ session, env, run: active.run, line: v.line === '-' ? readFileSync(0, 'utf8') : v.line, adr, plan: planNow(active) });
  }

  const dod = loadDod(v.dod), ctx = context(active);
  const why = enabled(env, TICKET_WHY_ENV, true); // false: every command as before ADR 0012
  const errors = checkDod(dod, ctx);
  if (why) errors.push(...checkWhy(dod, ctx, { required: active.whyFields }));
  if (cmd === 'check' && enabled(env, QUESTIONS_ENV, true)) errors.push(...checkQuestions(ctx.questions), ...checkAnswersHaveQuestions(ctx.answers, ctx.questions), ...decisionProblems(ctx.questions, ctx.changes));
  if (cmd === 'check' && enabled(env, TIME_FLOOR_ENV, true)) errors.push(...checkTimeFloors(dod));
  if (cmd === 'check') {
    if (errors.length) return { ok: false, errors };
    // a DoD JSON kept in the run folder (the ADR path) keeps its .md there; otherwise docs/dod/<slug>.md in the repo, as before
    const inRun = resolve(v.dod).startsWith(realpathSync(active.run) + '/') || resolve(v.dod).startsWith(resolve(active.run) + '/');
    const md = inRun ? join(dirname(resolve(v.dod)), `${dod.slug}.md`) : join(active.repo, 'docs', 'dod', `${dod.slug}.md`);
    mkdirSync(dirname(md), { recursive: true });
    writeFileSync(md, renderMarkdown(dod), inRun ? { mode: 0o600 } : undefined); // private in the run folder: open --resume refuses a file others can write
    return { ok: true, items: dod.items.length, markdown: md, ...page(env, md, inRun ? {} : { outDir: active.run }) };
  }
  if (errors.length) return { ok: false, errors: ['the DoD does not pass check; fix it first', ...errors] };

  const rendered = join(active.run, RENDERED_FILE);
  if (cmd === 'render' && v.pr) {
    if (!why) return { ok: false, errors: [`render --pr needs ${TICKET_WHY_ENV} on (it is false)`] };
    if (!dod.why) return { ok: false, errors: ['render --pr needs why, outcomes and costOfInaction in the DoD'] };
    if (!sectionsAvailable()) return { ok: false, errors: ['render --pr needs the ticket-writer skill next to definition-of-done and lib/outcome at the plugin root (ADR 0029): install them'] };
    const vf = join(active.repo, 'docs', 'verify', `${dod.slug}.md`);
    const text = renderPrTop(dod, { lang: v.lang, ticketUrl: v['ticket-url'], results: existsSync(vf) ? verifyStates(readFileSync(vf, 'utf8')) : undefined });
    const file = join(active.run, PR_TOP_FILE);
    writeFileSync(file, text, { mode: 0o600 });
    return { ok: true, prTop: file, verify: existsSync(vf) ? vf : null };
  }
  if (cmd === 'render') {
    const text = renderTicket(dod, ctx.ticket, { lang: v.lang, sections: why });
    writeFileSync(rendered, text, { mode: 0o600 });
    writeFileSync(join(active.run, TICKET_LANG_FILE), v.lang ?? 'en', { mode: 0o600 }); // ticket-check needs no copy when the ticket is in the page's language
    const out = { ok: true, rendered, ...page(env, rendered, { sourceLang: v.lang ?? 'en' }) };
    if (v.fallback) { out.fallback = join(active.repo, 'docs', 'dod', `${dod.slug}.ticket.md`); mkdirSync(dirname(out.fallback), { recursive: true }); writeFileSync(out.fallback, text); }
    return out;
  }
  if (cmd === 'ticket-check') {
    if (!existsSync(rendered)) return { ok: false, errors: ['nothing rendered: run render first'] };
    const text = readFileSync(rendered, 'utf8');
    const errs = ticketErrors(ctx.ticket, text, dod, why);
    if (v.posted && norm(readFileSync(v.posted, 'utf8')) !== norm(text)) errs.push('the posted ticket differs from the approved text (someone edited it, or the post changed it); show the user the difference');
    if (errs.length) return { ok: false, errors: errs };
    return { ok: true, ...(v.posted ? {} : ticketPage(env, rendered, ctx.ticket, readOr(join(active.run, TICKET_LANG_FILE), 'en'))) };
  }
  if (cmd === 'plan') return planCmd(v, { dod, ctx, active, env, why });
  if (cmd === 'adr') return writeAdr(dod, ctx, active, session, env, { why, number: v.number });
  if (cmd === 'adr-check') {
    const target = adrTarget(active.repo, dod.slug);
    if (!target.existing) return { ok: false, errors: ['no ADR for this DoD yet: run adr first'] };
    const adr = readFileSync(join(active.repo, target.file), 'utf8');
    const errs = checkAdrSources(adr, { dod, ...ctx });
    if (errs.length) return { ok: false, errors: errs };
    writeFileSync(join(active.run, INTERFACE_SLUG_FILE), dod.slug, { mode: 0o600 });
    return { ok: true, adr: join(active.repo, target.file), ...interfacePage(env, active.run, dod.slug, interfaceOf(adr)) };
  }
  // export
  const out = resolve(v.out);
  mkdirSync(out, { recursive: true });
  if (v.to === 'ptdd') {
    const { dod: items, sourceText } = exportPtdd(dod, ctx);
    writeFileSync(join(out, 'dod.json'), JSON.stringify(items, null, 2) + '\n');
    writeFileSync(join(out, 'dod-source.md'), sourceText);
    return { ok: true, dod: join(out, 'dod.json'), ticket: join(out, 'dod-source.md') };
  }
  const { requirements, answers } = exportQa(dod, ctx);
  writeFileSync(join(out, 'requirements.json'), JSON.stringify(requirements, null, 2) + '\n');
  writeFileSync(join(out, 'answers.md'), answers);
  writeFileSync(join(out, 'ticket.md'), ctx.ticket);
  return { ok: true, requirements: join(out, 'requirements.json'), answers: join(out, 'answers.md'), ticket: join(out, 'ticket.md') };
}

/** The review-page skill's limit of words in a line is on (ADR 0047), as this skill's flag error. */
function lineLimit(env, loop) {
  try { return loop.kigouLimit(env); } catch (e) { throw new FlagError(e.message); }
}

/** questions: the review-page skill owns the rules and the page (ADR 0033, A24), so without it there is no way to ask (A19). */
export function questionsCmd(active, env, loop = reviewLoop, boardFile = undefined) {
  if (!loop) return { ok: false, errors: [`questions needs the review-page skill: ${INSTALL}`] };
  const full = enabled(env, QUESTIONS_ENV, true);
  if (full && !loop.kigouLimit) return { ok: false, errors: [`questions needs a newer review-page skill: ${INSTALL}`] }; // skills install one by one
  const file = join(active.run, 'questions.md'), text = readOr(file);
  const listOn = enabled(env, DECIDED_ENV, true), listed = [...decisionsOf(text, '').keys()];
  if (listed.length && !listOn) return { ok: false, errors: [`questions.md lists ${listed.join(', ')}, but ${DECIDED_ENV} is false: ask each one as a question Q<n>`] };
  if ((listed.length || (full && listOn)) && !loop.MATTERS) return { ok: false, errors: [`questions needs a newer review-page skill: ${INSTALL}`] };
  const errors = [], answers = readOr(join(active.run, 'answers.md')), limit = full && lineLimit(env, loop);
  if (!full) errors.push(...checkQuestions(text), ...decisionProblems(text, readOr(join(active.run, CHANGES))));
  else if (text) errors.push(...loop.checkText(text, { answers, limit, needMatters: listOn }), ...checkAnswersHaveQuestions(answers, text));
  const html = enabled(env, REVIEW_HTML_ENV, true);
  const board = boardFile === undefined ? {} : readBoard(resolve(boardFile), text, loop, html ? pageLang(env) : null);
  errors.push(...(board.errors ?? []));
  if (board.errors?.length || board.translate) rmSync(join(active.run, 'questions.html'), { force: true }); // an older page would ask an older question
  if (errors.length) return { ok: false, errors };
  if (board.translate) return { ok: true, questions: file, ...board };
  const shown = text && html ? loop.questionPage(file, { lang: pageLang(env), above: board.above, limit }) : {};
  return shown.errors ? { ok: false, errors: shown.errors } : { ok: true, questions: file, ...shown };
}

/**
 * dev-workflow's board.json for the question page (ADR 0044 A1): { above } is the concept and the diagram in the page's language, { translate } names the copy
 * to write first, { errors } say why the last question is not the board question. lang null: no page is written.
 */
function readBoard(file, questions, loop, lang) {
  const parse = (text, name) => { try { return { board: JSON.parse(text) }; } catch (e) { return { errors: [`${name}: ${e.message}`] }; } };
  if (!existsSync(file)) return { errors: [`${file} does not exist: write the board first`] };
  const { board, errors } = parse(readFileSync(file, 'utf8'), 'board.json');
  if (errors) return { errors };
  const differs = loop.checkBoardQuestion(questions, board);
  if (differs.length || !lang) return { errors: differs };
  const copy = reviewPage.copyFor(file, { lang });
  if (copy.translate) return copy;
  const shown = parse(copy.md, 'the board copy');
  if (shown.errors) return shown;
  const { concept, diagram } = shown.board ?? {};
  if (typeof concept !== 'string' || !concept.trim()) return { errors: ['the board has no concept: say what the work is in a sentence or two'] };
  return { above: [concept, ...(diagram ? [`\`\`\`mermaid\n${diagram}\n\`\`\``] : [])].join('\n\n') };
}

/** The text of this slug's ADR as it is now, '' when there is none. */
function adrText(repo, slug) {
  const target = adrTarget(repo, slug);
  return target.existing ? readFileSync(join(repo, target.file), 'utf8') : '';
}
function ticketErrors(before, text, dod, why) {
  const r = ticketCheck(before, text, dod, { sections: why });
  return [...r.missing.map(s => `original sentence dropped: ${s}`), ...r.missingItems.map(id => `${id} has no checklist line`), ...r.sections];
}

/** The plan of this run as it is now, made again from what the last `plan` command was asked for; null when there was none. */
function planNow(active) {
  let asked;
  try { asked = JSON.parse(readFileSync(join(active.run, PLAN_ASKED), 'utf8')); } catch { return null; }
  return { ...planOf({ ...asked, adr: adrText(active.repo, asked.slug), ticket: readOr(join(active.run, RENDERED_FILE)), decisions: context(active).decisions }), merge: asked.merge, notCounted: asked.notCounted };
}

/** plan: the DoD, the Interface and the ticket on one page, with one approval and the merge choice of this pull request (ADR 0044 A2, A4). */
function planCmd(v, { dod, ctx, active, env, why }) {
  const adr = adrText(active.repo, dod.slug), ticket = readOr(join(active.run, RENDERED_FILE));
  if (!adr) return { ok: false, errors: ['no ADR for this DoD yet: run adr first'] };
  const errors = [
    ...checkAdrSources(adr, { dod, ...ctx }),
    ...(interfaceOf(adr) ? [] : ['the ## Interface section is empty: write it before the plan page']),
    ...(ticket ? ticketErrors(ctx.ticket, ticket, dod, why) : []),
  ];
  if (errors.length) return { ok: false, errors };
  const notCounted = String(v['not-counted'] ?? '').split(',').map(s => s.trim()).filter(Boolean);
  writeFileSync(join(active.run, PLAN_ASKED), `${JSON.stringify({ slug: dod.slug, merge: Boolean(v.merge), notCounted })}\n`, { mode: 0o600 });
  const { text, code } = planNow(active), plan = join(active.run, PLAN_MD);
  writeFileSync(plan, text, { mode: 0o600 });
  const compose = (markdown, { lang }) => ({
    title: 'Plan', markdown, picker: { items: [reviewPage.approvalItem('Plan', code, lang), ...(v.merge ? [reviewPage.mergeItem(code, lang)] : [])] },
    ...(ticket ? { changes: reviewLoop.lineDiff(ctx.ticket.trimEnd(), ticket.trimEnd()) } : {}),
  });
  return { ok: true, plan, code, ...page(env, plan, { compose }) };
}

/** <run>/interface.html: the Interface section with its diagram, and an approve or change picker bound to that text (ADR 0033). */
function interfacePage(env, run, slug, text) {
  if (!enabled(env, REVIEW_HTML_ENV, true)) return {};
  if (!text) return { pageWarning: 'the ## Interface section is empty: no page to approve yet' };
  const file = join(run, 'interface.md');
  writeFileSync(file, `# Interface: ${slug}\n\n${text}\n`, { mode: 0o600 });
  return page(env, file, { compose: (md, { lang }) => approvePage(md, 'Interface', codeOf(text), lang) });
}

/** <run>/ticket.html: the new ticket to read, the exact text to post with its changes marked, and the same picker (ADR 0033). */
function ticketPage(env, rendered, before, lang) {
  return page(env, rendered, { name: 'ticket', sourceLang: lang, compose: (md, { lang: shown, source }) => (
    { ...approvePage(md, 'Ticket', codeOf(readFileSync(rendered)), shown), changes: reviewLoop.lineDiff(before.trimEnd(), source.trimEnd()) }) });
}
const approvePage = (markdown, id, code, lang) => ({ title: id, markdown, picker: { items: [reviewPage.approvalItem(id, code, lang)] } });

function openCmd(v, session, env) {
  if (!v.repo || !v.slug) throw new Usage('open needs --repo DIR --slug SLUG');
  const resumeOn = enabled(env, RESUME_ENV, true); // checked on every open: an invalid value stops here
  if (!v.resume) {
    return open({ repo: v.repo, slug: v.slug, session, env });
  }
  if (!resumeOn) throw new Usage(`--resume is off (${RESUME_ENV}=false): unset it, or open without --resume`);
  if (v.files.length > 1) throw new Usage('open --resume takes one old run folder');
  const active = readActive({ session, env });
  if (active) throw new Error(`a run is active: ${active.run}`);
  let from = v.files[0];
  if (!from) {
    const repo = topLevel(resolve(v.repo));
    const picked = pickRun(listRuns({ env }).filter(c => c.copyable > 0), { slug: v.slug, repo });
    if (!picked) return { ...open({ repo: v.repo, slug: v.slug, session, env }), resumed: null, copied: [] };
    from = picked.run;
  }
  return open({ repo: v.repo, slug: v.slug, session, env, resume: readOld({ run: from, env }) });
}

/** The error when no run is active: after an expiry it names the resume command (ADR 0020). */
function noRun(session, env) {
  const old = expiredRun({ session, env });
  if (!old) return new Usage('no active run: dod.mjs open first');
  let resumeOn = true;
  try { resumeOn = enabled(env, RESUME_ENV, true); } catch { /* the open will name the bad value */ }
  const q = p => JSON.stringify(String(p));
  if (!resumeOn) return new Usage(`run expired (idle over ${IDLE_MS / 3600e3} h): ${RESUME_ENV}=false, so dod.mjs open a new run; the old one is ${q(old.run)}`);
  return new Usage(`run expired (idle over ${IDLE_MS / 3600e3} h): dod.mjs open --repo ${q(old.repo)} --slug ${old.slug} --resume ${q(old.run)}`);
}

const held = (repo, env) => claims({ repo, env, online: enabled(env, FREE_NUMBERS_ENV, true) });
const unreadOf = c => (c.unread ? { unread: c.unread } : {});

function numbersCmd(cmd, v, env) {
  const repo = topLevel(resolve(v.repo ?? '.'));
  if (!repo) throw new Usage('numbers and renumber need a git repository (--repo DIR)');
  const c = held(repo, env);
  if (cmd === 'renumber') return renumber({ repo, slug: v.slug, claims: c });
  return { ok: true, ...pick(c), held: { adr: c.adr.map(({ n, by }) => ({ n, by })), version: c.version }, ...unreadOf(c) };
}

/** The file and number of this DoD's ADR: its own ones, the number the user gave, or the next free one. -> adrTarget's result with unread, or { errors } */
function freeTarget(repo, slug, given, env) {
  if (given !== undefined && !/^0*[1-9]\d{0,3}$/.test(given)) throw new Usage(`--number takes a whole number from 1 to 9999, not ${JSON.stringify(given)}`);
  const online = enabled(env, FREE_NUMBERS_ENV, true), number = given && Number(given), own = adrTarget(repo, slug);
  if (own.existing && (!number || number === own.n)) return own;
  if (own.existing) return { errors: [`the ADR of ${slug} has the number ${own.n} already (${own.file}): leave --number out, or run renumber`] };
  const c = claims({ repo, env, online }), free = pick(c).adr;
  const taken = c.adr.find(h => h.n === number);
  if (taken) return { errors: [`ADR number ${number} is taken by ${taken.by} (${taken.file}): take ${free}, or leave --number out`] };
  return { ...adrTarget(repo, slug, { number: number ?? free }), ...unreadOf(c) };
}

function writeAdr(dod, ctx, active, session, env, { why = true, number } = {}) {
  const problems = decisionProblems(ctx.questions, ctx.changes);
  if (problems.length) return { ok: false, errors: problems };
  const target = freeTarget(active.repo, dod.slug, number, env);
  if (target.errors) return { ok: false, errors: target.errors };
  const file = join(active.repo, target.file);
  // ADR 0023: a rewrite keeps the filled Interface and extra sections of this slug's ADR
  const previous = target.existing ? readOr(file) : undefined;
  const r = renderAdr({ dod, answers: ctx.answers, questions: ctx.questions, ticket: ctx.ticket, decisions: ctx.decisions, number: target.n, date: new Date().toISOString().slice(0, 10), sections: why, previous });
  if (r.errors.length) return { ok: false, errors: r.errors };
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, r.text);
  const index = join(active.repo, writeIndex(active.repo, { only: [target.file] }).file);
  recordAdr({ session, env, files: [file, index] }); // DOD_GUARD_ENABLED lets the agent edit these two files, no other ADR
  const hook = !enabled(env, HOOK_ENV, true) ? { skipped: `${HOOK_ENV}=false` } : installHook({ repo: active.repo, dodMjs: DOD_MJS });
  return { ok: true, adr: file, number: target.n, ...unreadOf(target), index, rewritten: target.existing, kept: r.kept, hook, ...page(env, file, { outDir: active.run }) };
}

const say = line => process.stderr.write(`dod-adr: ${line}\n`);
function adrs(v, env) {
  const repo = topLevel(resolve(v.repo ?? '.'));
  if (!repo) throw new Usage('adrs needs a git repository (--repo DIR)');
  if (v['install-hook']) return { ok: true, ...installHook({ repo, dodMjs: DOD_MJS }) };
  if (v.sync) {
    if (!enabled(env, HOOK_ENV, true)) return { ok: true, skipped: `${HOOK_ENV}=false` };
    const r = syncRepo({ repo, renames: stagedRenames(repo), files: repoFiles(repo, { staged: true }), stage: !!v.staged });
    for (const c of r.changes) say(`${c.adr}: ${c.from !== undefined ? `${c.from} -> ${c.to}` : `added ${c.added} next to ${c.next}`}`);
    for (const w of r.warnings) say(`warning: ${w}`);
    return { ok: true, ...r };
  }
  if (v.touches) {
    if (!v.files.length) throw new Usage('adrs --touches needs at least one file');
    return { ok: true, adrs: findAdrsFor(repo, v.files) };
  }
  throw new Usage('adrs needs --touches FILE..., --sync or --install-hook');
}

function main(argv) {
  let parsed;
  try {
    parsed = parseArgs({ args: argv, allowPositionals: true, options: Object.fromEntries(['session', 'repo', 'slug', 'dod', 'to', 'out', 'lang', 'posted', 'system', 'cli', 'ticket-url', 'line', 'board', 'not-counted', 'number'].map(k => [k, { type: 'string' }]).concat(['fallback', 'pr', 'touches', 'sync', 'staged', 'install-hook', 'resume', 'merge'].map(k => [k, { type: 'boolean' }]))) });
  } catch (e) { process.stderr.write(`dod: ${e.message}\n${USAGE}\n`); process.exit(2); }
  try {
    const result = run(parsed.positionals[0], { ...parsed.values, files: parsed.positionals.slice(1) });
    process.stdout.write(JSON.stringify(result) + '\n');
    process.exit(result.ok === false ? 1 : result.translate ? 3 : 0); // exit 3: the review page waits for its copy in REVIEW_PAGE_LANGUAGE (ADR 0026)
  } catch (e) {
    process.stderr.write(`dod: ${e.message}\n`);
    process.exit(e instanceof Usage || e instanceof FlagError || e instanceof ResumeError || e instanceof RenumberError || /a run is active|bad session id|bad slug/.test(e.message) ? 2 : 1);
  }
}

const direct = (() => { try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })();
if (direct) main(process.argv.slice(2));
