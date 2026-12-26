#!/usr/bin/env node
// The retro CLI. Every command prints one JSON line on stdout.
//   collect       [--repo .] [--pr <n> | --base <ref> | --since 7d] [--session <id>...] [--lang th|en]   facts -> <run>/collect.json
//   check         --run <run>        verify each finding's evidence (passed, not-passed, no-evidence), check proposals, write report.md, report.json (the texts to translate) and report.html
//   applied-check --run <run>        every file changed since collect is named by an approved proposal (answers.md: "P1 ok" or "P1 A")
//   log           --run <run>        append one line to docs/retro/log.md, or replace the line this run wrote (approved: `open <n>` while n proposals have no answer)
// Exit: 0 ok, 1 the check did not pass (a bad proposal, an unapproved change, a letter answer no proposal offers), 2 usage error or a flag that is not valid.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_OPTIONS, OPTION, answerErrors, appliedCheck, checkProposals, parseApprovals } from './approvals.mjs';
import { collect } from './collect.mjs';
import { verifyAll } from './evidence.mjs';
import { FlagError, readFlags } from './flags.mjs';
import { readBaseline, topLevel } from './ratchet-io.mjs';
import { LOG_FILE, appendLog, copyErrors, logLine, renderReport, reportLabels, reportTexts, withTexts } from './report.mjs';
import { HITS_FILE, RulesFileError, addHits, isUnenforced, levelErrors, markRepeats, readEnforcers, readHits } from './rules.mjs';

const COMMANDS = ['collect', 'check', 'applied-check', 'log'];
// The shared page renderer at the plugin root (ADR 0025); installed alone, retro writes no page and says so.
/** The module at href, or null when it is not there (this skill installed without the review-page skill). */
export async function optionalModule(href) {
  try { return await import(href); } catch { return null; }
}
const reviewPage = await optionalModule(new URL('../review-page/page.mjs', import.meta.url).href);

/** Picker items for report.html: one per proposal, its options as letters (with labels), the recommended letter preselected (else the first apply) with its reason. */
export function proposalPicker(proposals, lang = 'en') {
  const t = reportLabels(lang);
  return { items: proposals.map(p => {
    const options = p.options ?? DEFAULT_OPTIONS;
    return { id: p.id, title: p.text ?? '', context: p.finding ? `${p.finding}: ${(p.files ?? []).join(', ')}` : '',
      options: Object.entries(options).map(([letter, v]) => ({ letter, text: p.labels?.[letter] ? `${t[v]}: ${p.labels[letter]}` : t[v], pros: [], cons: [] })),
      recommended: p.recommended ?? Object.keys(options).find(k => options[k] === OPTION.apply) ?? '', reason: p.reason ?? '' };
  }) };
}

/** What the page shows: the findings, then each proposal once, as its answer card; every sentence from the copy the reader gets. */
function reportView({ work, findings, proposals }, text, { lang, source }) {
  let texts;
  try { texts = JSON.parse(text); } catch (e) { return { errors: [`the report copy: ${e.message}`] }; }
  const errors = copyErrors(JSON.parse(source), texts);
  if (errors.length) return { errors };
  const shown = withTexts({ findings, proposals }, texts);
  return { title: `Retro: ${work}`, markdown: renderReport({ work, ...shown, lang, listProposals: false }),
    picker: proposals.length ? proposalPicker(shown.proposals, lang) : undefined };
}

function reportPage(flags, run, report) {
  if (!flags.reviewHtml) return {};
  if (!reviewPage) {
    process.stderr.write('warning: no HTML page: review-page skill not installed: npx skills add PNNutkung/skills --skill review-page\n');
    return { pageWarning: 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page' };
  }
  const file = join(run, 'report.json');
  writeFileSync(file, `${JSON.stringify(reportTexts(report.findings, report.proposals), null, 1)}\n`);
  return reviewPage.pageFor(true, file, { lang: flags.pageLang, compose: (text, at) => reportView(report, text, at) });
}
const SELF = realpathSync(fileURLToPath(import.meta.url));
const VALUE_OPTS = ['repo', 'pr', 'base', 'since', 'session', 'lang', 'run'];
class UsageError extends Error {}

function parseArgs(argv) {
  const opts = { session: [] };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i].startsWith('--') ? argv[i].slice(2) : null;
    if (!key || !VALUE_OPTS.includes(key)) throw new UsageError(`unknown option ${argv[i]}`);
    const v = argv[++i];
    if (v === undefined) throw new UsageError(`--${key} needs a value`);
    if (key === 'session') opts.session.push(v); else opts[key] = v;
  }
  return opts;
}

const readJson = (file, what) => {
  if (!existsSync(file)) throw new UsageError(`${what} not found: ${file}`);
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch (e) { throw new UsageError(`${what} is not JSON: ${e.message}`); }
};
const readText = p => { try { return readFileSync(p, 'utf8'); } catch { return null; } };
const readProposals = run => (existsSync(join(run, 'proposals.json')) ? readJson(join(run, 'proposals.json'), 'proposals.json') : []);
function runFolder(opts) {
  if (!opts.run || !isAbsolute(opts.run)) throw new UsageError('--run needs the absolute run folder that collect printed');
  const collected = readJson(join(opts.run, 'collect.json'), 'collect.json');
  return { run: opts.run, collected };
}
function metricAt(obj, path) {
  let v = obj;
  for (const k of path.split('.')) { if (v === null || typeof v !== 'object' || !Object.hasOwn(v, k)) return undefined; v = v[k]; }
  return v === null || typeof v === 'object' ? undefined : v;
}
const gitOut = (repo, args) => { try { return execFileSync('git', ['-C', repo, '-c', 'core.quotePath=false', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch { return null; } };

function check(opts) {
  const { run, collected } = runFolder(opts);
  const repo = collected.repo;
  const findings = readJson(join(run, 'findings.json'), 'findings.json');
  const proposals = readProposals(run);
  const sessionPaths = new Set((collected.sessions ?? []).map(s => s.path));
  const ctx = {
    readFile: p => readText(join(repo, p)),
    transcriptLine: (p, n) => (sessionPaths.has(p) ? (readText(p) ?? '').split('\n')[n - 1] ?? null : null),
    commit: sha => gitOut(repo, ['show', '--stat', '--format=%H%n%B', sha]),
    runFile: name => readText(join(run, name)),
    metric: key => metricAt(collected, key),
  };
  const { findings: checked, counts } = verifyAll(findings, ctx);
  const errors = checkProposals(proposals, checked);
  let verified = checked;
  if (opts.flags.unenforcedRule) {
    const { entries } = readEnforcers(repo);
    verified = markRepeats(checked, readHits(repo), { branch: collected.work?.label ?? '' })
      .map(f => (f.repeat === true ? { ...f, unenforced: isUnenforced(entries, f.rule) } : f));
    errors.push(...levelErrors(verified, proposals, entries));
  }
  writeFileSync(join(run, 'verified.json'), `${JSON.stringify(verified, null, 1)}\n`);
  const report = { work: collected.work?.label ?? '', findings: verified, proposals: errors.length ? [] : proposals };
  writeFileSync(join(run, 'report.md'), renderReport({ ...report, lang: collected.lang }));
  const out = { ok: !errors.length, counts, errors, report: join(run, 'report.md') };
  if (errors.length) { // nothing to answer yet: no page, and none left from an earlier check
    rmSync(join(run, 'report.html'), { force: true });
    return { code: 1, out };
  }
  const { errors: copy = [], ...page } = reportPage(opts.flags, run, report); // in the reader's language (ADR 0026)
  return { code: copy.length ? 1 : 0, out: { ...out, ok: !copy.length, errors: copy, ...page } };
}

function changedSince(repo, ref) {
  const tracked = (gitOut(repo, ['diff', '--name-only', '-z', ref]) ?? '').split('\0');
  const untracked = (gitOut(repo, ['ls-files', '--others', '--exclude-standard', '-z']) ?? '').split('\0');
  return [...new Set([...tracked, ...untracked].filter(Boolean))].sort();
}

function appliedCheckCmd(opts) {
  const { run, collected } = runFolder(opts);
  if (!collected.startRef) throw new UsageError('collect.json has no startRef (the repo had no commit)');
  const proposals = readProposals(run);
  const answers = readText(join(run, 'answers.md')) ?? '';
  const approvals = parseApprovals(answers, proposals);
  const errors = answerErrors(answers, proposals);
  const r = appliedCheck({ proposals, approvals, changed: changedSince(collected.repo, collected.startRef) });
  const ok = r.ok && !errors.length;
  return { code: ok ? 0 : 1, out: { ok, errors, unapproved: r.unapproved, approved: [...approvals].filter(([, y]) => y).map(([id]) => id) } };
}

const LOGGED = 'logged.json';
function logCmd(opts) {
  const { run, collected } = runFolder(opts);
  const verified = readJson(join(run, 'verified.json'), 'verified.json (run check first)');
  const proposals = readProposals(run);
  const approvals = parseApprovals(readText(join(run, 'answers.md')) ?? '', proposals);
  const before = new Set(collected.ratchet?.rules ?? []);
  const now = Object.keys(readBaseline(collected.repo).baseline?.rules ?? {});
  const wrote = readText(join(run, LOGGED)), old = wrote && JSON.parse(wrote); // the row an earlier `log` of this run wrote
  const open = proposals.filter(p => !approvals.has(p.id)).length; // sent after the merge, or not answered yet (ADR 0044 A6)
  const row = { date: old?.date ?? new Date().toISOString().slice(0, 10), work: collected.work?.label ?? '', sessions: collected.totals?.sessions ?? 0, tokens: collected.totals?.tokens ?? 0,
    findings: verified.length, passed: verified.filter(f => f.verify === 'passed').length, approved: open ? `open ${open}` : [...approvals.values()].filter(Boolean).length, ratchetRules: now.filter(r => !before.has(r)).length };
  const oldHits = readHits(collected.repo); // before any write: a bad hits file stops log with nothing written
  const hits = addHits(oldHits, verified, { date: row.date, branch: row.work });
  const file = join(collected.repo, LOG_FILE);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, appendLog(readText(file), row, old && logLine(old)));
  writeFileSync(join(run, LOGGED), `${JSON.stringify(row)}\n`, { mode: 0o600 });
  if (hits.length !== oldHits.length) writeFileSync(join(collected.repo, HITS_FILE), `${JSON.stringify(hits, null, 1)}\n`);
  return { code: 0, out: { ok: true, log: LOG_FILE, row, hits: hits.length - oldHits.length } };
}

/** -> { code, out } */
export function run(argv, env = process.env, cwd = process.cwd()) {
  try {
    const [cmd, ...rest] = argv;
    if (!COMMANDS.includes(cmd)) throw new UsageError(`usage: retro.mjs ${COMMANDS.join('|')} ...`);
    const flags = readFlags(env);
    if (flags.reviewHtml && reviewPage) { // REVIEW_PAGE_LANGUAGE (ADR 0026): a bad value stops the command like this skill's own flags
      try { flags.pageLang = reviewPage.pageLanguage(env); } catch (e) { throw new FlagError(e.message); }
    }
    const opts = parseArgs(rest);
    if (cmd === 'collect') {
      const repo = topLevel(opts.repo ?? cwd);
      if (!repo) throw new UsageError(`${opts.repo ?? cwd} is not inside a git repo`);
      if (opts.lang && !['th', 'en'].includes(opts.lang)) throw new UsageError('--lang must be th or en');
      if ([opts.pr, opts.base, opts.since].filter(Boolean).length > 1) throw new UsageError('use one of --pr, --base, --since');
      const { run: dir, collect: c } = collect({ repo, base: opts.base, pr: opts.pr, since: opts.since, sessions: opts.session, lang: opts.lang, flags, env });
      return { code: 0, out: { ok: true, run: dir, work: c.work.label, sessions: c.totals.sessions, tokens: c.totals.tokens, guardrail: !c.guardrail.finding, notes: c.notes } };
    }
    if (cmd === 'check') return check({ ...opts, flags });
    if (cmd === 'applied-check') return appliedCheckCmd(opts);
    return logCmd(opts);
  } catch (e) {
    if (e instanceof FlagError || e instanceof UsageError || e instanceof RulesFileError) return { code: 2, out: { ok: false, errors: [e.message] } };
    throw e;
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === SELF) {
  const { code, out } = run(process.argv.slice(2));
  process.stdout.write(`${JSON.stringify(out)}\n`);
  if (code === 2) for (const e of out.errors ?? []) process.stderr.write(`${e}\n`);
  process.exitCode = code === 0 && out.translate ? 3 : code; // exit 3: the review page waits for its copy in REVIEW_PAGE_LANGUAGE (ADR 0026)
}
