#!/usr/bin/env node
// No proof, no finding: re-checks every proof the agent wrote against ground truth in plain code, then writes the markdown report.
//   node findings.mjs --run DIR --repo DIR --head REV --findings FILE [--tiers-py PATH] [--out FILE]
// Ground truth: the repo at HEAD (git show, never the working tree), and in the run dir exec.jsonl (runner ledger), answers.md, ticket.md.
// --tiers-py: pr-test-tiers.py, which it runs itself (`--inventory`, in --repo) for the report's inventory and the missing-tier check.
// A finding whose proof fails is listed under Unverified with its reasons, never dropped.
// findings.json "dodFile" (an ADR of the definition-of-done skill) gives the requirements, and without requirements[] the ADR is found by touches: dodfile.mjs.
// Before the report it runs the test-quality check (quality.mjs, ADR 0028) on the tests_written files; QA_TEST_QUALITY_CHECK_ENABLED=false turns it off.
// Prints {report, verified, unverified, unconfirmed, testQuality} (counts). Exit: 0 ok; 1 a test-quality finding (the report lists it) or another error; 2 usage error.
import { execFileSync } from 'node:child_process';
import { closeSync, constants, existsSync, fstatSync, openSync, readFileSync, readSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { requirementsFromDod } from './dodfile.mjs';
import { FlagError, enabled, testQualityFlags } from './flags.mjs';
import { TQ_OFF, sweepQuality } from './quality.mjs';
import { touch } from './run.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ZT = resolve(process.env.ZT_DIR ?? join(HERE, '..', 'zero-trust-review'));
// Resolved once at import, never throws: without zero-trust-review no ledger is trusted and the CLI cannot write.
const zt = existsSync(join(ZT, 'runctx.mjs')) ? await import(pathToFileURL(join(ZT, 'runctx.mjs')).href).catch(() => null) : null;

const TOLERANCE = 2; // lines of slack around a quoted ref, as in zero-trust-review/proofcheck.mjs
const REAL_BACKENDS = new Set(['direct', 'seatbelt', 'bwrap', 'docker']); // passthrough is not a real run
const MUTANT = /^ZT-MUTANT (\S+) \S+:\d+ \S+ exit=(\d+)$/;
const REF_RE = /^(.+):(\d+)$/;
const HEAD_RE = /^[A-Za-z0-9][\w./@^~{}-]*$/;
const NOT_TRUSTED = 'ledger not trusted';
const KILL_EXITS = [1]; // a test failed; pytest exit 2 (collection error) is a mutant that does not even import, not a kill
const TIERS = ['unit', 'integration', 'e2e']; // as in pr-test-tiers.py
const INVENTORY_TIMEOUT_MS = 60e3;
const NO_INVENTORY = 'no inventory: pass --tiers-py';
const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const has = (hay, quote) => norm(quote) !== '' && norm(hay).includes(norm(quote));
const ok = () => ({ ok: true });
const bad = reason => ({ ok: false, reason });

// Same checks as proofcheck.mjs opens its ledgers with: regular file, own uid, not group/world-writable, no symlink.
function readTrusted(runDir, name) {
  let fd;
  try {
    fd = openSync(join(runDir, name), constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
    const st = fstatSync(fd);
    if (!st.isFile() || (typeof process.getuid === 'function' && st.uid !== process.getuid()) || (st.mode & 0o022) !== 0) return { untrusted: true };
    const buf = Buffer.alloc(st.size);
    readSync(fd, buf, 0, st.size, 0);
    return { text: buf.toString('utf8') };
  } catch (e) {
    return e.code === 'ENOENT' ? { text: null } : { untrusted: true };
  } finally { if (fd !== undefined) closeSync(fd); }
}

function gitShow(repo, head, path) {
  if (!HEAD_RE.test(head ?? '') || path.startsWith('/') || path.split('/').includes('..')) return null;
  try { return execFileSync('git', ['-C', repo, 'show', `${head}:${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 16 << 20 }); } catch { return null; }
}

const isCounts = c => !!c && typeof c === 'object' && TIERS.every(t => Number.isInteger(c[t]) && c[t] >= 0);
const isNames = a => Array.isArray(a) && a.every(s => typeof s === 'string');
const isInventory = inv => !!inv?.modules && typeof inv.modules === 'object' && !Array.isArray(inv.modules)
  && Object.values(inv.modules).every(isCounts) && isCounts(inv.unmapped_tiers) && isNames(inv.unmapped) && isNames(inv.untiered);

// The inventory comes from running pr-test-tiers.py, never from a file the agent wrote.
function runInventory(tiersPy, repo) {
  if (!tiersPy) return { inventoryError: NO_INVENTORY };
  try {
    const inv = JSON.parse(execFileSync('python3', [tiersPy, '--inventory'], { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: INVENTORY_TIMEOUT_MS, maxBuffer: 16 << 20 }));
    return isInventory(inv) ? { inventory: inv } : { inventoryError: 'inventory: not the shape pr-test-tiers.py --inventory prints' };
  } catch (e) { return { inventoryError: `inventory: ${String(e.message).split('\n')[0]}` }; }
}

/** The only function that does I/O: everything the checks need, so they stay pure. `requirements` is the input's list, looked up by id. */
export function loadContext({ run, repo, head, requirements = [], tmp, tiersPy }) {
  // resolveRun trusts only a run under the per-user base (or the marker's); a fallback to some other run is refused
  const dir = zt && zt.resolveRun({ run, tmp }) === zt.checkRunDir(run, { tmp }) ? zt.resolveRun({ run, tmp }) : '';
  const read = name => (dir ? readTrusted(dir, name) : { untrusted: true });
  const led = read('exec.jsonl'), ans = read('answers.md'), tkt = read('ticket.md');
  const ledger = led.text == null ? null : new Map();
  for (const l of led.text?.split('\n') ?? []) { try { const e = JSON.parse(l); if (e?.id) ledger.set(e.id, [...(ledger.get(e.id) ?? []), e]); } catch { /* skip a bad line */ } }
  const files = new Map();
  const show = path => { if (!files.has(path)) files.set(path, gitShow(repo, head, path)); return files.get(path); };
  return { run, repo, head, requirements, ledger, ledgerUntrusted: !!led.untrusted, answers: ans.text, ticket: tkt.text, show, ...runInventory(tiersPy, repo) };
}

function checkCode({ ref, quote }, ctx) {
  const m = REF_RE.exec(String(ref ?? ''));
  if (!m) return bad(`bad ref ${ref}`);
  if (norm(quote) === '') return bad('empty quote');
  const text = ctx.show(m[1]);
  if (text == null) return bad(`cannot read ${m[1]} at ${ctx.head}`);
  const lines = text.split('\n'), line = Number(m[2]);
  const window = lines.slice(Math.max(1, line - TOLERANCE) - 1, line + TOLERANCE).join(' ');
  return has(window, quote) ? ok() : bad(`quote not found within ${TOLERANCE} lines of ${ref}`);
}

function checkRun({ ref, exit, quote }, ctx) {
  if (ctx.ledgerUntrusted || ctx.ledger == null) return bad(NOT_TRUSTED);
  const same = ctx.ledger.get(ref) ?? [];
  if (!same.length) return bad(`run ${ref} not in ledger`);
  if (new Set(same.map(x => JSON.stringify(x))).size > 1) return bad('conflicting duplicate run id'); // a forged line cannot shadow a real one
  const [e] = same;
  if (!REAL_BACKENDS.has(e.backend)) return bad(`backend ${e.backend} is not a real run`);
  if (exit !== undefined && e.exit !== exit) return bad(`run ${ref} exit is ${e.exit}, not ${exit}`);
  if (norm(quote) === '') return bad('empty quote');
  return has(e.out, quote) ? ok() : bad(`quote not found in output of run ${ref}`);
}

export function checkProof(proof, ctx) {
  if (proof?.mode === 'code') return checkCode(proof, ctx);
  if (proof?.mode === 'executed') return checkRun(proof, ctx);
  return bad(`unknown proof mode ${proof?.mode}`);
}

export function checkSource({ source }, ctx) {
  const { kind, ref, quote } = source ?? {};
  if (kind === 'spec') return checkCode({ ref, quote }, ctx);
  if (kind === 'ticket') return has(ctx.ticket, quote) ? ok() : bad('quote not found in ticket');
  if (kind === 'user') {
    const m = /^A(\d+)$/.exec(String(ref ?? ''));
    const block = m && ctx.answers?.split(/^(?=A\d+: )/m).find(b => b.startsWith(`A${m[1]}: `));
    return block && has(block.slice(m[0].length + 1).replace(/^was: .*$/gm, ''), quote) ? ok() : bad(`quote not found in answer ${ref}`);
  }
  return bad(`unknown source kind ${kind}`);
}

// a proof of the given mode that checks out, and satisfies `want`
const proven = (proofs, ctx, mode, want = () => true) => (proofs ?? []).some(p => p?.mode === mode && want(p) && checkProof(p, ctx).ok);
const mutant = p => MUTANT.exec(norm(p.quote));
const survivor = p => mutant(p)?.[2] === '0';
const killed = p => { const m = mutant(p); return !!m && KILL_EXITS.includes(Number(m[2])); };
const mutantId = p => mutant(p)?.[1];
const failing = p => typeof p.exit === 'number' && p.exit !== 0;
const passing = p => p.exit === 0;

// A tier is missing only when the inventory has no test of it anywhere, and no untiered test that might be one.
function missingTierReasons({ tier }, ctx) {
  const inv = ctx.inventory;
  if (!inv) return [ctx.inventoryError ?? NO_INVENTORY];
  if (!TIERS.includes(tier)) return [`unknown tier ${tier}`];
  const n = Object.values(inv.modules).reduce((sum, c) => sum + c[tier], inv.unmapped_tiers[tier]);
  return [
    ...(n ? [`the inventory has ${n} ${tier} test file${n === 1 ? '' : 's'}`] : []),
    ...(inv.untiered.length ? ['untiered tests exist: ask the user which tier they are'] : []),
  ];
}

export function checkFinding(finding, ctx) {
  const { proofs, kind, tier } = finding ?? {};
  const reasons = [];
  if (kind === 'missing-tier') reasons.push(...missingTierReasons(finding, ctx));
  else {
    const req = ctx.requirements?.find(r => r.id === finding?.requirement);
    if (!req) reasons.push(`requirement ${finding?.requirement} not found`);
    else { const s = checkSource(req, ctx); if (!s.ok) reasons.push(`source of ${req.id}: ${s.reason}`); }
  }
  // a coverage run counts only when its output names a file a verified code proof points at
  const files = (proofs ?? []).filter(p => p?.mode === 'code' && checkProof(p, ctx).ok).map(p => REF_RE.exec(p.ref)[1]);
  const covers = p => p.coverage === true && files.some(f => norm(p.quote).includes(f));
  const hasCoverage = (proofs ?? []).some(p => p?.mode === 'executed' && p.coverage === true);
  if (kind === 'test-gap') {
    const survives = proven(proofs, ctx, 'executed', survivor) || (tier === 'e2e' && proven(proofs, ctx, 'executed', covers));
    if (!survives) reasons.push(tier === 'e2e' && hasCoverage ? 'coverage proof does not name the implementing file' : 'no surviving mutant proof');
  }
  else if (kind === 'weak-test') {
    if (!proven(proofs, ctx, 'code')) reasons.push('no code proof');
    if (!proven(proofs, ctx, 'executed', survivor)) reasons.push('no surviving mutant proof');
  } else if (kind === 'defect') { if (!proven(proofs, ctx, 'executed', failing)) reasons.push('no failing run proof'); }
  else if (kind !== 'missing-tier') reasons.push(`unknown finding kind ${kind}`);
  for (const p of proofs ?? []) { const v = checkProof(p, ctx); if (!v.ok && !reasons.includes(v.reason)) reasons.push(v.reason); }
  return { ok: reasons.length === 0, reasons };
}

const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// path-boundary match: `a.py` is not in `data.py` or `test_a.py`, nor `tests` in `tests/x.py`
const namesPath = (cmd, path) => new RegExp(`(?:^|[^\\w.-])${escapeRe(path)}(?![\\w./-])`).test(String(cmd ?? ''));

// The passing run and the kill must both be ledger runs whose command runs that test file, and the kill of a mutant its own finding proved survived.
export function checkWritten(entry, ctx) {
  const { proofs, finding: fid, path } = entry ?? {}, reasons = [];
  const valid = (list, want) => (list ?? []).filter(p => p?.mode === 'executed' && want(p) && checkProof(p, ctx).ok);
  const runs = p => typeof path === 'string' && path !== '' && namesPath(ctx.ledger.get(p.ref)[0].cmd, path);
  const passes = valid(proofs, passing);
  if (!passes.length) reasons.push('no passing run proof');
  else if (!passes.some(runs)) reasons.push(`pass run does not run ${path}`);
  const kills = valid(proofs, killed);
  if (!kills.length) return { ok: false, reasons: [...reasons, 'no killed mutant proof'] };
  const survivors = new Set(valid(ctx.findings?.find(f => f?.id === fid)?.proofs, survivor).map(mutantId));
  const own = kills.filter(p => survivors.has(mutantId(p)));
  if (!own.length) reasons.push("killed mutant is not the finding's survivor");
  else if (!own.some(runs)) reasons.push(`kill run does not run ${path}`);
  return { ok: reasons.length === 0, reasons };
}

/** Verdicts aligned by index with the input's requirements, findings and tests_written. */
export function verifyAll(data, ctx) {
  const c = { ...ctx, requirements: data.requirements ?? ctx.requirements, findings: data.findings ?? ctx.findings };
  const one = f => { const v = f(); return v.reasons ? v : { ok: v.ok, reasons: v.reason ? [v.reason] : [] }; };
  return {
    requirements: (data.requirements ?? []).map(r => one(() => checkSource(r, c))),
    findings: (data.findings ?? []).map(f => one(() => checkFinding(f, c))),
    written: (data.tests_written ?? []).map(w => one(() => checkWritten(w, c))),
  };
}

const SECTION_OF_KIND = { defect: 'Defects', 'weak-test': 'Weak tests', 'test-gap': 'Test gaps', 'missing-tier': 'Test gaps' };
const UNTIERED_SHOWN = 10;
// Agent text is data: collapse whitespace (no new lines, so no new headings or list items) and escape markdown metacharacters.
const esc = s => norm(s).replace(/([\\`*_{}[\]<>()#+!|~-])/g, '\\$1');
const proofLine = p => `  - proof: ${esc(p.mode)} ${esc(p.ref)}${p.exit === undefined ? '' : ` exit=${esc(p.exit)}`}${p.coverage ? ' coverage' : ''} "${esc(p.quote)}"`;
const sourceLine = s => `  - source: ${esc(s?.kind)} ${esc(s?.ref)} "${esc(s?.quote)}"`;
const item = (id, text, sub, reasons = []) => [`- **${esc(id)}** ${esc(text)}`, ...sub, ...reasons.map(r => `  - unverified: ${esc(r)}`)].join('\n');

// a table of pr-test-tiers.py --inventory output; the counts were checked to be integers, every name is escaped
function inventoryTable(inv) {
  const row = (name, c) => `| ${name} | ${TIERS.map(t => c[t]).join(' | ')} |`;
  const lines = [`| module | ${TIERS.join(' | ')} |`, `|${TIERS.map(() => '---|').join('')}---|`, ...Object.entries(inv.modules).map(([m, c]) => row(esc(m), c)), row('_unmapped_', inv.unmapped_tiers)];
  const more = inv.untiered.length > UNTIERED_SHOWN ? ', ...' : '';
  if (inv.untiered.length) lines.push('', `Untiered test files (${inv.untiered.length}): ${inv.untiered.slice(0, UNTIERED_SHOWN).map(esc).join(', ')}${more}`);
  return lines.join('\n');
}

// the test-quality section: off, or the stages, the count and one line per finding, skipped file and note
const qualityLines = tq => (tq.off ? [TQ_OFF] : [`stages: ${tq.stages.join(', ')}; ${tq.findings.length} finding(s)`,
  ...tq.findings.map(f => `- TQ ${esc(f.check)} ${esc(f.file)}:${esc(f.line)} ${esc(f.message)}; fix: ${esc(f.fix)}`),
  ...tq.skipped.map(x => `- skipped: ${esc(x.file)} (${esc(x.reason)})`), ...tq.notes.map(n => `- note: ${esc(n)}`)]);

export function renderReport(data, verdicts, inventory, tq) {
  const sections = new Map(['Inventory', 'Requirements', 'Defects', 'Weak tests', 'Test gaps', 'Tests written', 'Test quality', 'Unverified', 'Unconfirmed'].map(n => [n, []]));
  const put = (name, line) => sections.get(name).push(line);
  const route = (v, name) => (v.ok ? name : 'Unverified');
  if (inventory) put('Inventory', inventoryTable(inventory));
  (data.requirements ?? []).forEach((r, i) => { const v = verdicts.requirements[i]; put(route(v, 'Requirements'), item(r.id, `${r.text ?? ''} (${r.dod ? `dod:${r.dod} · ` : `${r.source?.kind}: `}${r.source?.ref})`, [sourceLine(r.source)], v.reasons)); });
  const findings = (data.findings ?? []).map((f, i) => [f, verdicts.findings[i]]);
  const missingFirst = [...findings.filter(([f]) => f?.kind === 'missing-tier'), ...findings.filter(([f]) => f?.kind !== 'missing-tier')]; // the top test gap
  for (const [f, v] of missingFirst) {
    const tags = [f.kind, f.tier, f.requirement].filter(x => x !== undefined).join(', ');
    put(route(v, SECTION_OF_KIND[f.kind]), item(f.id, `${f.title ?? ''} [${tags}]`, (f.proofs ?? []).map(proofLine), v.reasons));
  }
  (data.tests_written ?? []).forEach((w, i) => { const v = verdicts.written[i]; put(route(v, 'Tests written'), item(w.path, `for ${w.finding}`, (w.proofs ?? []).map(proofLine), v.reasons)); });
  if (tq) put('Test quality', qualityLines(tq).join('\n'));
  (data.unconfirmed ?? []).forEach((u, i) => put('Unconfirmed', `- **U${i + 1}** ${esc(u.question)}: ${esc(u.behavior)}`));
  return '# QA sweep report\n\n' + [...sections].filter(([, l]) => l.length).map(([n, l]) => `## ${n}\n\n${l.join('\n')}\n`).join('\n');
}

export const REVIEW_HTML_ENV = 'QA_REVIEW_HTML_ENABLED';
// The shared page renderer at the plugin root (ADR 0025); installed alone, qa-sweep writes no page and says so.
/** The module at href, or null when it is not there (this skill installed without the review-page skill). */
export async function optionalModule(href) {
  try { return await import(href); } catch { return null; }
}
const reviewPage = await optionalModule(new URL('../review-page/page.mjs', import.meta.url).href);
/** report.html for the report (in the run folder when the report is elsewhere): { page } | { pageWarning } | {} when the flag is off. */
function reportPage(on, report, run, lang) {
  if (!on) return {};
  if (!reviewPage) {
    process.stderr.write('qa-findings: warning: no HTML page: review-page skill not installed: npx skills add PNNutkung/skills --skill review-page\n');
    return { pageWarning: 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page' };
  }
  return reviewPage.pageFor(true, report, resolve(dirname(report)) === run ? { lang } : { outDir: run, lang });
}

async function main(argv) {
  const fail = (code, msg) => { process.stderr.write(`qa-findings: ${msg}\n`); process.exit(code); };
  let v;
  try { v = parseArgs({ args: argv, options: { run: { type: 'string' }, repo: { type: 'string' }, head: { type: 'string' }, findings: { type: 'string' }, 'tiers-py': { type: 'string' }, out: { type: 'string' } } }).values; } catch (e) { fail(2, e.message); }
  if (!v.run || !v.repo || !v.head || !v.findings) fail(2, 'usage: findings.mjs --run DIR --repo DIR --head REV --findings FILE [--tiers-py PATH] [--out FILE]');
  let data;
  try { data = JSON.parse(readFileSync(v.findings, 'utf8')); if (!data || typeof data !== 'object') throw new Error('not an object'); } catch (e) { fail(2, `cannot read findings: ${e.message}`); }
  const fromDod = await requirementsFromDod(data, { repo: v.repo, head: v.head, env: process.env, here: HERE }); // findings with requirements[] come back untouched
  if (fromDod.error) fail(2, fromDod.error);
  if (fromDod.warning) process.stderr.write(`qa-findings: ${fromDod.warning}\n`);
  data = fromDod.data;
  let html;
  let lang;
  try {
    html = enabled(process.env, REVIEW_HTML_ENV, true);
    if (html && reviewPage) lang = reviewPage.pageLanguage(process.env); // REVIEW_PAGE_LANGUAGE (ADR 0026): a bad value stops the run too
  } catch (e) { fail(2, e.message); }
  try { testQualityFlags(process.env); } catch (e) { if (e instanceof FlagError) fail(2, e.message); throw e; } // a bad QA_* test-quality flag stops the run before any report
  try {
    const ctx = loadContext({ run: v.run, repo: v.repo, head: v.head, requirements: data.requirements, tiersPy: v['tiers-py'] });
    if (v['tiers-py'] && ctx.inventoryError) process.stderr.write(`qa-findings: ${ctx.inventoryError}\n`);
    const verdicts = verifyAll(data, ctx);
    const report = v.out ? resolve(v.out) : join(v.run, 'report.md');
    if (!zt) throw new Error(`the zero-trust-review skill is not at ${ZT} (set ZT_DIR)`);
    const tq = await sweepQuality({ data, repo: v.repo, head: v.head, run: v.run, env: process.env });
    if (tq.error) throw new Error(tq.error);
    process.stderr.write(tq.off ? `qa-findings: ${TQ_OFF}\n` : tq.findings.map(f => `TQ ${f.check} ${f.file}:${f.line} ${f.message}; fix: ${f.fix}\n`).join(''));
    zt.writeSafe(v.run, report, renderReport(data, verdicts, ctx.inventory, tq));
    const all = [...verdicts.requirements, ...verdicts.findings, ...verdicts.written];
    const testQuality = tq.off ? { off: true } : { ok: tq.ok, findings: tq.findings.length, stages: tq.stages };
    const out = { report, verified: all.filter(x => x.ok).length, unverified: all.filter(x => !x.ok).length, unconfirmed: (data.unconfirmed ?? []).length, testQuality, ...reportPage(html, report, resolve(v.run), lang) };
    process.stdout.write(JSON.stringify(out) + '\n');
    if (out.translate) process.exitCode = 3; // exit 3: the review page waits for its copy in REVIEW_PAGE_LANGUAGE (ADR 0026)
    else if (!tq.off && !tq.ok) process.exitCode = 1; // a test-quality finding fails the run's check (ADR 0028 Fail)
  } catch (e) { fail(1, e.message); }
  try { touch({ session: process.env.CLAUDE_CODE_SESSION_ID }); } catch { /* the run marker is a convenience */ }
}

const direct = (() => { try { return process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })();
if (direct) await main(process.argv.slice(2));
