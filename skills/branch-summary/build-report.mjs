#!/usr/bin/env node
// Builds the branch-summary HTML report from a markdown file.
//
// The markdown is embedded as JSON data with every "<" escaped, never as markup, so
// text that came from a branch (a commit message holding "</script>", a comment
// holding "<!--") cannot close or reopen the tag around it. The page parses that
// JSON, renders it with marked, and sanitizes the result (see report-template.html).
//
// Before writing, the CLI checks the report has the parts report-format.md requires (checkReport): a `#` title,
// `## Summary` and `## Test Coverage`, or the small-change fast path (a `#` title, a `**Branch**:` line and no `##` section).
// A report that fails is not built: exit 1, the missing parts on stderr. BRANCH_SUMMARY_FORMAT_CHECK_ENABLED=false
// turns the check off; a value other than true or false exits 2.
// With BRANCH_SUMMARY_WHY_ENABLED true (the default; ADR 0015) the check also needs Why, Expected outcome, If we do nothing and
// How we know: in a full report as `##` sections in this order before `## Summary`, on the fast path as 4 bold lines; each filled
// ("unknown: <reason>" and "not measurable: <reason>" count, as that line alone, with no hedge word such as "likely" or "may" after its
// first clause), each filled one with a `_(source: ...)_` tag; 4 bold lines next to
// `##` sections get a message that the sections turned the fast path off. Without ticket-writer only the headings are checked, with a warning.
//
// The page is in REVIEW_PAGE_LANGUAGE (default th; ADR 0026): it renders <report>.<lang>.md next to the report; with that copy missing or
// older than the report, no HTML is written and the CLI exits 3 naming the copy to write. en renders the report itself.
//
// With ticket-writer next to it (layout.mjs, ADR 0037) the CLI warns on stderr about each text block of more than 60 words and still
// builds the page. REPLY_STYLE_KIGOU_ENABLED=false: no such warnings; a value other than true or false exits 2.
//
// usage: node build-report.mjs <report.md> <report.html>
//        node build-report.mjs sources [--pr-body F] [--issue-body F] [--base B]   (see sources.mjs)
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECTIONS, headingsOf, keyOf, whyModule } from './why-sources.mjs';
import { sources } from './sources.mjs';

// The page language (ADR 0026) comes from the shared lib at the plugin root; installed alone, the report stays English.
/** The module at href, or null when it is not there (this skill installed without the review-page skill). */
export async function optionalModule(href) {
  try { return await import(href); } catch { return null; }
}
const reviewPage = await optionalModule(new URL('../review-page/page.mjs', import.meta.url).href);

const layout = await optionalModule(new URL('../ticket-writer/layout.mjs', import.meta.url).href);

/** One line for each text block of more than 60 words (ADR 0037); none when ticket-writer is not installed (tw null). */
export const denseWarnings = (markdown, env = process.env, tw = layout) => (tw ? tw.layoutWarnings(markdown, env) : []);

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function buildReport(markdown, template, { lang = 'en' } = {}) {
  const heading = markdown.match(/^#[ \t]+(.+?)[ \t]*$/m);
  const title = (heading ? heading[1] : 'Branch summary').replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
  const json = JSON.stringify(markdown)
    .replace(/</g, '\\u003c')
    .split(String.fromCharCode(0x2028)).join('\\u2028')
    .split(String.fromCharCode(0x2029)).join('\\u2029');
  // The CSP lets the template's one inline script run, by hash, and no other inline code.
  const inline = [...template.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  if (inline.length !== 1) throw new Error('the template must hold exactly one inline script');
  const scriptHash = createHash('sha256').update(inline[0][1], 'utf8').digest('base64');
  const values = { __TITLE__: title, __MD_JSON__: json, __SCRIPT_HASH__: scriptHash };
  // One pass over the template: replaced text is never scanned for placeholders again.
  return template.replace(/__TITLE__|__MD_JSON__|__SCRIPT_HASH__/g, (m) => values[m]).replace('<html lang="en"', `<html lang="${lang}"`);
}

export const FORMAT_CHECK_FLAG = 'BRANCH_SUMMARY_FORMAT_CHECK_ENABLED';

// The parts every full report needs (report-format.md, Section 5, Template). docs.test.mjs checks each is in report-format.md.
export const REQUIRED_HEADINGS = Object.freeze([
  Object.freeze({ level: 1, text: null, label: '# <title>' }),
  Object.freeze({ level: 2, text: 'Summary', label: '## Summary' }),
  Object.freeze({ level: 2, text: 'Test Coverage', label: '## Test Coverage' }),
]);

const FENCE_OPEN = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const HEADING = /^ {0,3}(#{1,6})[ \t]+(.*?)[ \t]*$/;
const BRANCH_LINE = /^\*\*Branch\*\*:/;

/**
 * -> { ok, missing: [label] }. Pure. Lines inside fenced code blocks do not count; an unclosed fence runs to the end.
 * opts.why: also check the 4 why sections (ADR 0015) and return { ok, missing, problems }; opts.tw overrides the ticket-writer module
 * (null: headings only). Without opts.why the result is the same as before ADR 0015.
 */
export function checkReport(markdown, { why = false, ...opts } = {}) {
  let fence = null;
  let first = null;
  let branch = false;
  const seen = new Set();
  const heads = [];
  const bolds = [];
  // A byte order mark (a file saved on Windows) is not part of the title line.
  const lines = String(markdown ?? '').replace(/^\uFEFF/, '').split(/\r?\n/);
  lines.forEach((line, i) => {
    if (fence) {
      if (fence.test(line)) fence = null;
      return;
    }
    const open = FENCE_OPEN.exec(line);
    // A backtick fence's info string cannot hold a backtick (CommonMark), so ```a``` is inline code, not a fence.
    if (open && !(open[1][0] === '`' && open[2].includes('`'))) {
      fence = new RegExp(`^ {0,3}\\${open[1][0]}{${open[1].length},}[ \\t]*$`);
      return;
    }
    const h = HEADING.exec(line);
    if (h) {
      if (first === null) first = h[1].length;
      const text = h[2].replace(/(^|[ \t]+)#+$/, ''); // drop a closing sequence: ## Summary ##
      seen.add(`${h[1].length} ${text}`);
      heads.push({ level: h[1].length, text, line: i });
    } else if (BRANCH_LINE.test(line)) branch = true;
    else {
      const b = BOLD_LINE.exec(line);
      if (b) bolds.push({ label: b[1], value: b[2], line: i });
    }
  });
  const title = first === 1;
  // The fast path (SKILL.md Section 1, step 9) is a title, a **Branch**: line and no `##` section. A full report that dropped
  // Summary still has its other `##` sections (and its own **Branch**: line), so it is not mistaken for the fast path.
  const fastPath = title && branch && ![...seen].some((k) => k.startsWith('2 '));
  const missing = REQUIRED_HEADINGS.filter((r) => (r.level === 1 ? !title : !fastPath && !seen.has(`${r.level} ${r.text}`))).map((r) => r.label);
  if (!why) return { ok: missing.length === 0, missing };
  let w = fastPath ? fastPathWhy(bolds, opts) : fullWhy(lines, heads, opts);
  // The 4 bold lines with `##` sections next to them: say the sections turned the fast path off, not "missing ## Why" (RealRun).
  if (!fastPath && w.missing.length && SECTIONS.every((k) => bolds.some((b) => keyOf(b.label, { tw: twOf(opts) }) === k))) {
    const l2 = heads.filter((x) => x.level === 2).map((x) => `## ${x.text}`).join(', ');
    w = { missing: [], problems: [`this looks like the fast path (4 bold why lines) but has ## sections (${l2}): remove the ## sections for the fast path, or write a full report with ## Why ... headings`, ...w.problems] };
  }
  missing.push(...w.missing);
  return { ok: missing.length === 0 && w.problems.length === 0, missing, problems: w.problems };
}

const BOLD_LINE = /^\*\*([^*]+?)\*\*[ \t]*:[ \t]*(.*)$/;
const NO_VALUE = /^(?:[-*][ \t]*)?(unknown|not measurable|วัดไม่ได้)[ \t]*:[ \t]*(.*)$/i;
const visible = (text) => String(text).replace(/<!--[\s\S]*?-->/g, '').trim();
const twOf = (opts) => ('tw' in opts ? opts.tw : whyModule());
const ORDER = (h) => SECTIONS.map((k) => h[k]).join(', ');

// A source tag: `_(source: PR #5 body)_`, `_(source: ...; results: docs/verify/x.md)_`, `_(results: docs/verify/x.md)_` (renderWhy), Thai `_(ที่มา: ...)_`.
const SOURCE_TAG = /_\([ \t]*(?:source|results|ที่มา)[ \t]*:[^\n]*?\)_/gi;
const hasSource = (text) => new RegExp(SOURCE_TAG.source, 'i').test(text);
const noTags = (text) => text.replace(SOURCE_TAG, ' ').trim();
const TABLE_ROW = /^\|.*\|$/;
const SOURCE_HINT = 'end it with _(source: <PR #N body | issue #N | docs/verify/<slug>.md | ADR NNNN | commit <sha>>)_, or write "unknown: <how to find it>" (report-format.md, Section 5, "Why sections")';

// Words that make a claim no source holds. A reason may list places with ";" or ",", so only these words after the first clause
// count as a guess (conservative: a hedge word there is refused even when it is part of a question for the author).
const HEDGE = /\b(?:(?:un)?likely|probably|possibly|perhaps|risk is|may|might|could)\b/i;
const CLAUSE_END = /[;,]|[ \t][—–-][ \t]/;

/** True when an unknown / not measurable value says more than its one-sentence reason: another line, a second sentence, or a hedge word after the first clause. */
function addsGuess(reason, rest, table) {
  if (rest.some((l) => !(table && TABLE_ROW.test(l)))) return true;
  const prose = reason.replace(/`[^`]*`/g, 'code').replace(/\b(?:e\.g|i\.e|etc|vs)\./gi, 'x');
  if (/[.!?][ \t]+\S/.test(prose)) return true;
  const end = CLAUSE_END.exec(prose);
  return !!end && HEDGE.test(prose.slice(end.index + 1));
}

/**
 * Problems with one section's text, or []: empty; "unknown:" / "not measurable:" with no reason, or with more than that line (a guess);
 * filled with no source tag; or (outcome, with ticket-writer) a bad table.
 */
function valueProblems(key, text, h, tw) {
  const v = visible(text);
  if (!v) return [`section "${h[key]}" is empty: write it, or "unknown: <how to find it>"`];
  const lines = v.split('\n').map((l) => noTags(l)).filter(Boolean);
  const nv = NO_VALUE.exec(lines[0] ?? '');
  if (nv) {
    if (!nv[2].trim()) return [`section "${h[key]}": "${nv[1]}:" needs a reason after the colon`];
    if (addsGuess(nv[2], lines.slice(1), key === 'outcome')) {
      return [`section "${h[key]}" says ${nv[1].toLowerCase()} but adds a guess: write only the ${nv[1].toLowerCase()} line, or name the source of the text`];
    }
    return [];
  }
  if (!hasSource(v)) return [`section "${h[key]}" names no source: ${SOURCE_HINT}`];
  if (key !== 'outcome' || !tw?.checkBody) return [];
  const body = SECTIONS.map((k) => `## ${h[k]}\n\n${k === 'outcome' ? v : 'x'}\n`).join('\n');
  return tw.checkBody(body).filter((e) => e.startsWith('"Expected outcome"'));
}

function fullWhy(lines, heads, opts) {
  const tw = twOf(opts);
  const h = headingsOf('en', { tw });
  const l2 = heads.filter((x) => x.level === 2).map((x) => ({ ...x, key: keyOf(x.text, { tw }) }));
  const missing = SECTIONS.filter((k) => !l2.some((x) => x.key === k)).map((k) => `## ${h[k]}`);
  const problems = [];
  if (missing.length) return { missing, problems };
  const at = l2.findIndex((x) => x.text === 'Summary');
  const before = at < 0 ? l2 : l2.slice(0, at);
  const late = SECTIONS.filter((k) => !before.some((x) => x.key === k));
  if (late.length) problems.push(`${late.map((k) => `"${h[k]}"`).join(', ')} must come before ## Summary`);
  else if (before.slice(0, SECTIONS.length).map((x) => x.key).join() !== SECTIONS.join()) {
    problems.push(`the first sections after the title must be, in this order: ${ORDER(h)} (found: ${before.slice(0, SECTIONS.length).map((x) => x.text).join(', ')})`);
  }
  if (!tw) return { missing, problems };
  for (const k of SECTIONS) {
    const sec = l2.find((x) => x.key === k);
    const end = heads.find((x) => x.line > sec.line && x.level <= 2)?.line ?? lines.length;
    problems.push(...valueProblems(k, lines.slice(sec.line + 1, end).join('\n'), h, tw));
  }
  return { missing, problems };
}

function fastPathWhy(bolds, opts) {
  const tw = twOf(opts);
  const h = headingsOf('en', { tw });
  const keyed = bolds.map((b) => ({ ...b, key: keyOf(b.label, { tw }) })).filter((b) => b.key);
  const missing = SECTIONS.filter((k) => !keyed.some((b) => b.key === k)).map((k) => `**${h[k]}**:`);
  const problems = [];
  if (missing.length) return { missing, problems };
  if (keyed.slice(0, SECTIONS.length).map((b) => b.key).join() !== SECTIONS.join()) problems.push(`the fast-path lines must be, in this order: ${ORDER(h)}`);
  if (!tw) return { missing, problems };
  for (const k of SECTIONS) {
    const v = keyed.find((b) => b.key === k).value;
    problems.push(...valueProblems(k, v, h, null));
  }
  return { missing, problems };
}

class FlagError extends Error {}

/** NAME_ENABLED: true or false (any case); true when unset or empty. Anything else throws a FlagError naming the valid values. */
export function formatCheckEnabled(env = process.env) {
  const v = String(env?.[FORMAT_CHECK_FLAG] ?? '').trim().toLowerCase();
  if (!v || v === 'true') return true;
  if (v === 'false') return false;
  throw new FlagError(`${FORMAT_CHECK_FLAG}=${env[FORMAT_CHECK_FLAG]} is not valid: use true or false`);
}

export const WHY_FLAG = 'BRANCH_SUMMARY_WHY_ENABLED';

/** BRANCH_SUMMARY_WHY_ENABLED, read like formatCheckEnabled: true or false (any case), true when unset or empty, else a FlagError. */
export function whyEnabled(env = process.env) {
  const v = String(env?.[WHY_FLAG] ?? '').trim().toLowerCase();
  if (!v || v === 'true') return true;
  if (v === 'false') return false;
  throw new FlagError(`${WHY_FLAG}=${env[WHY_FLAG]} is not valid: use true or false`);
}

// argv[1] is the link when the skill is installed as a symlink; import.meta.url is the real path.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === 'sources') {
    const r = sources(process.argv.slice(3));
    if (r.code !== 0) {
      console.error(`build-report sources: ${r.error}`);
      process.exit(r.code);
    }
    process.stdout.write(JSON.stringify(r.out) + '\n');
    process.exit(0);
  }
  const [mdPath, htmlPath] = process.argv.slice(2);
  if (!mdPath || !htmlPath) {
    console.error('usage: node build-report.mjs <report.md> <report.html>');
    process.exit(64);
  }
  let check, why;
  try {
    check = formatCheckEnabled();
    why = whyEnabled();
    denseWarnings(''); // a bad flag value stops here, before any file is read
  } catch (e) {
    console.error(`build-report: ${e.message}`);
    process.exit(2);
  }
  const markdown = readFileSync(mdPath, 'utf8');
  const warnDense = (path, text) => { for (const w of denseWarnings(text)) console.error(`build-report: warning: ${path}: ${w}`); };
  warnDense(mdPath, markdown);
  if (check) {
    if (why && !whyModule()) console.error('build-report: warning: ticket-writer (../ticket-writer/why.mjs) is not installed next to this skill; only the 4 why headings are checked.');
    const { ok, missing, problems = [] } = checkReport(markdown, { why });
    if (!ok) {
      if (missing.length) console.error(`build-report: ${mdPath} is missing ${missing.join(', ')}; no HTML was written.`);
      for (const p of problems) console.error(`build-report: ${mdPath}: ${p}`);
      if (!missing.length) console.error('build-report: no HTML was written.');
      console.error('Read report-format.md (Section 5, Template) and rewrite the report, then run build-report.mjs again.');
      if (why) console.error('The 4 sections (Why, Expected outcome, If we do nothing, How we know) and the fast-path lines are in report-format.md, Section 5, "Why sections".');
      console.error(`report-format.md: ${fileURLToPath(new URL('./report-format.md', import.meta.url))}`);
      process.exit(1);
    }
  }
  // ADR 0026 (amended): the page is in REVIEW_PAGE_LANGUAGE (default th) whatever the chat language; the report stays English.
  let lang = 'en', shown = markdown;
  if (reviewPage) {
    try { lang = reviewPage.pageLanguage(process.env); } catch (e) { console.error(`build-report: ${e.message}`); process.exit(2); }
  }
  if (lang !== 'en') {
    const copy = mdPath.replace(/(\.md)?$/i, `.${lang}.md`);
    const stale = existsSync(copy) && statSync(copy).mtimeMs < statSync(mdPath).mtimeMs;
    if (!existsSync(copy) || stale) {
      rmSync(htmlPath, { force: true });
      console.error(`build-report: no HTML yet: ${stale ? `${basename(copy)} is older than ${basename(mdPath)}: ` : ''}write ${copy} in ${lang} (REVIEW_PAGE_LANGUAGE), then run build-report.mjs again.`);
      process.exit(3);
    }
    shown = readFileSync(copy, 'utf8');
    warnDense(copy, shown); // the text that the user reads
  }
  const template = readFileSync(new URL('./report-template.html', import.meta.url), 'utf8');
  writeFileSync(htmlPath, buildReport(shown, template, { lang }));
  console.log(htmlPath);
}
