// The retro report (run folder only) and the one-line log that is committed (pure). Headings follow the user's language; ids, categories and
// verify values stay English so scripts and later retros can read them.
import { DEFAULT_OPTIONS } from './approvals.mjs';

export const LOG_FILE = 'docs/retro/log.md';
const LOG_COLUMNS = ['date', 'work', 'sessions', 'tokens', 'findings', 'passed', 'approved', 'ratchetRules'];
const LABELS = {
  en: { findings: 'Findings', proposals: 'Proposals', evidence: 'evidence', why: 'why', none: 'none', apply: 'apply', skip: 'skip' },
  th: { findings: 'สิ่งที่พบ (findings)', proposals: 'ข้อเสนอ', evidence: 'หลักฐาน', why: 'เหตุผล', none: 'ไม่มี', apply: 'apply (ทำ)', skip: 'skip (ข้าม)' },
};
/** The report's own words in lang; English for a language it has no words for. */
export const reportLabels = lang => LABELS[lang] ?? LABELS.en;
const cell = v => String(v ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

/** listProposals false: the heading only, for the page, where each proposal is an answer card below it. */
export function renderReport({ work, findings, proposals, lang = 'en', listProposals = true }) {
  const t = reportLabels(lang);
  const counts = { passed: 0, 'not-passed': 0, 'no-evidence': 0 };
  for (const f of findings) counts[f.verify] = (counts[f.verify] ?? 0) + 1;
  const out = [`# Retro: ${work}`, '', `${counts.passed} passed · ${counts['not-passed']} not-passed · ${counts['no-evidence']} no-evidence`, '', `## ${t.findings}`, ''];
  for (const f of findings) {
    out.push(`### ${f.id} · ${f.verify} · ${f.category ?? ''}`.trimEnd(), '', f.title ?? '', '');
    for (const e of f.evidence ?? []) out.push(`- ${t.evidence}: ${e.kind} ${e.ref}${e.quote ? ` "${e.quote}"` : ''}`);
    if (f.verify !== 'passed') for (const r of f.reasons ?? []) out.push(`- ${t.why}: ${r}`);
    out.push('');
  }
  const repeats = findings.filter(f => f.repeat === true && f.unenforced === true);
  if (repeats.length) {
    out.push('## Repeats of unenforced rules', '');
    for (const f of repeats) {
      const earlier = (f.earlierHits ?? []).map(h => `${h.date} ${h.branch}`).join(', ') || `${(f.evidence ?? []).length} evidence items here`;
      const levels = (proposals ?? []).filter(p => p.finding === f.id).map(p => (p.level ? `level ${p.level}` : p.noLevel ? `noLevel "${p.noLevel}"` : '')).filter(Boolean);
      out.push(`- ${f.id} ${f.rule}: earlier ${earlier}; ${levels.join(', ') || `${t.none} level`}`);
    }
    out.push('');
  }
  out.push(`## ${t.proposals}`, '');
  if (!proposals?.length) out.push(t.none);
  for (const p of listProposals ? proposals ?? [] : []) {
    const options = Object.entries(p.options ?? DEFAULT_OPTIONS).map(([k, v]) => `${k} ${v}`).join(', ');
    out.push(`- ${p.id} (${p.finding}): ${p.text ?? ''} [${(p.files ?? []).join(', ')}] options: ${options}`);
  }
  return `${out.join('\n')}\n`;
}

/** What a reader's copy of the report must translate: the sentences the agent wrote. Ids, evidence, files and options stay in the source. */
export function reportTexts(findings, proposals) {
  const text = (o, keys) => Object.fromEntries([['id', o.id], ...keys.filter(k => o[k]).map(k => [k, o[k]])]);
  const labels = p => Object.fromEntries(Object.entries(p.labels ?? {}).filter(([, v]) => v));
  return { findings: findings.map(f => text(f, ['title'])),
    proposals: proposals.map(p => ({ ...text(p, ['text', 'reason']), ...(Object.keys(labels(p)).length ? { labels: labels(p) } : {}) })) };
}

const flat = texts => ['findings', 'proposals'].flatMap(list => (Array.isArray(texts?.[list]) ? texts[list] : [])
  .flatMap(o => [[`${o?.id}`, true], ...Object.entries(o ?? {}).filter(([k]) => k !== 'id')
    .flatMap(([k, v]) => (v && typeof v === 'object' ? Object.entries(v).map(([l, w]) => [`${o.id} labels ${l}`, w]) : [[`${o.id} ${k}`, v]]))]));

/** [error] when the copy does not hold exactly the texts of the source, each as non-empty text. */
export function copyErrors(source, copy) {
  const want = new Map(flat(source)), have = new Map(flat(copy));
  return [...[...want.keys()].filter(k => !have.has(k)).map(k => `the report copy: ${k} is missing`),
    ...[...have.keys()].filter(k => !want.has(k)).map(k => `the report copy: ${k} is not in report.json`),
    ...[...have].filter(([k, v]) => want.has(k) && v !== true && !(typeof v === 'string' && v.trim())).map(([k]) => `the report copy: ${k} must be text`)];
}

/** The findings and proposals with their sentences from texts (matched by id); everything else stays as it was checked. */
export function withTexts({ findings, proposals }, texts) {
  const put = (list, from) => { const by = new Map(from.map(o => [o.id, o])); return list.map(o => ({ ...o, ...by.get(o.id) })); };
  return { findings: put(findings, texts.findings), proposals: put(proposals, texts.proposals) };
}

/** One row of the log as its line. */
export const logLine = row => `| ${LOG_COLUMNS.map(k => cell(row[k])).join(' | ')} |`;

/** The log with one more row; a new log gets its title and header. old: the line this run wrote before, which the new one replaces (ADR 0044 A6). */
export function appendLog(text, row, old) {
  const lines = (text ?? '').split('\n'), at = old ? lines.lastIndexOf(old) : -1;
  if (at >= 0) return lines.with(at, logLine(row)).join('\n');
  const head = `# Retro log\n\nOne line per retro (the retro skill appends it).\n\n| ${LOG_COLUMNS.join(' | ')} |\n|${LOG_COLUMNS.map(() => '---').join('|')}|\n`;
  const base = text && text.trim() ? (text.endsWith('\n') ? text : `${text}\n`) : head;
  return `${base}${logLine(row)}\n`;
}
