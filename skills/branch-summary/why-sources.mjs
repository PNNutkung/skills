// Where the 4 sections of a branch-summary report come from (ADR 0015): Why, Expected outcome, If we do nothing, How we know.
// Pure: no file, network or process IO. `build-report.mjs sources` gathers the inputs and prints what these functions return; the agent
// does the MCP reads, asks the user about conflicts and writes the report.
// ticket-writer/why.mjs (ADR 0012) parses and renders the sections when it is installed next to this skill; without it the English and
// Thai heading words below still find the sections, and renderWhy writes English or Thai headings from the same list.
let twDefault = null;
try { twDefault = await import('../ticket-writer/why.mjs'); } catch { twDefault = null; }
// dodcheck.mjs exports the docs/verify item-result parser (ADR 0012 PrBody); used when definition-of-done is installed.
let dodDefault = null;
try { dodDefault = await import('../definition-of-done/dodcheck.mjs'); } catch { dodDefault = null; }

/** The ticket-writer module this skill found, or null. */
export const whyModule = () => twDefault;
const pickTw = opts => (opts && 'tw' in opts ? opts.tw : twDefault);

export const SECTIONS = ['why', 'outcome', 'cost', 'how'];
// Used only when ticket-writer is not installed (headings-only mode); the same words as why.mjs.
const FALLBACK_HEADINGS = {
  en: { why: 'Why', outcome: 'Expected outcome', cost: 'If we do nothing', how: 'How we know' },
  th: { why: 'ทำไม (Why)', outcome: 'ผลที่คาดหวัง (Expected outcome)', cost: 'ถ้าไม่ทำจะเสียอะไร (If we do nothing)', how: 'รู้ได้อย่างไรว่าสำเร็จ (How we know)' },
};
const FALLBACK_WORDS = {
  why: ['why', 'ทำไม'], outcome: ['expected outcome', 'ผลที่คาดหวัง'], cost: ['if we do nothing', 'ถ้าไม่ทำจะเสียอะไร'], how: ['how we know', 'รู้ได้อย่างไรว่าสำเร็จ'],
};
// What to tell the reader when no source has a section: where to look. Never a guessed value.
const UNKNOWN_HINT = {
  why: 'no PR body, issue, docs/verify or ADR states it; ask the author or read the linked ticket',
  outcome: 'no source states a target; ask the author for the metric, today and target',
  cost: 'no source states it; ask the author what happens if the branch is not merged',
  how: 'no DoD or verify file names the proof; ask the author which test or check proves it',
};

const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const str = v => (typeof v === 'string' ? v : '');
const lower = s => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const visible = s => str(s).replace(/<!--[\s\S]*?-->/g, '').trim();
/** Text compared for a conflict: no HTML comments, whitespace collapsed, lower case. */
export const normalize = s => visible(s).replace(/\s+/g, ' ').toLowerCase();

/** Headings per language: ticket-writer's when installed, else the same words kept here. */
export function headingsOf(lang, opts) {
  const tw = pickTw(opts);
  const all = tw?.HEADINGS ?? FALLBACK_HEADINGS;
  return all[lang] ?? all.en;
}

/** The section key a heading text names ('why' | 'outcome' | 'cost' | 'how'), or null. */
export function keyOf(headingText, opts) {
  const tw = pickTw(opts);
  if (tw?.sectionKey) return tw.sectionKey(headingText);
  const t = lower(headingText);
  for (const k of SECTIONS) if (FALLBACK_WORDS[k].some(w => t === w || (t.startsWith(w) && /^[\s(:\-–]/.test(t.slice(w.length))))) return k;
  return null;
}

const HEADING_RE = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
const FENCE_RE = /^ {0,3}(```|~~~)/;
function sectionsFallback(text) {
  const out = [];
  let cur = null, fence = null;
  for (const line of str(text).split('\n')) {
    const f = FENCE_RE.exec(line);
    if (f) { fence = fence ? (line.trim().startsWith(fence) ? null : fence) : f[1]; if (cur) cur.lines.push(line); continue; }
    const h = fence ? null : HEADING_RE.exec(line);
    if (h) { cur = { key: keyOf(h[2], { tw: null }), heading: h[2], lines: [] }; out.push(cur); continue; }
    if (cur) cur.lines.push(line);
  }
  return out.map(s => ({ key: s.key, heading: s.heading, text: s.lines.join('\n') }));
}

/** [{key, heading, text}] of a markdown body: ticket-writer's sectionsOf when installed. */
export function sectionsIn(text, opts) {
  const tw = pickTw(opts);
  return tw?.sectionsOf ? tw.sectionsOf(str(text)) : sectionsFallback(text);
}

// ---------------------------------------------------------------- host and linked refs
/** 'github' | 'gitlab' | 'other' from a git remote url (https, ssh://, scp-style git@host:path). */
export function providerOf(remoteUrl) {
  const url = str(remoteUrl).trim();
  let host = '';
  const scheme = /^[a-z][a-z0-9+.-]*:\/\/(?:[^@/]*@)?([^/:?#]+)/i.exec(url);
  const scp = /^(?:[^@/\s]+@)?([^/:\s]+):(?!\/)/.exec(url);
  if (scheme && !/^file:/i.test(url)) host = scheme[1];
  else if (scp && !/^[a-z]:$/i.test(scp[1] + ':')) host = scp[1];
  host = host.toLowerCase();
  if (host.includes('github')) return 'github';
  if (host.includes('gitlab')) return 'gitlab';
  return 'other';
}

const CLOSING = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\b\s*:?\s+([\w.-]+\/[\w.-]+)?#(\d+)\b/gi;
const MR = /(?:^|[\s(,;])!(\d+)\b/g;
const JIRA = /\b([A-Z][A-Z0-9]+-\d+)\b/g;
// Upper-case words with a number that are standards, not ticket ids.
const NOT_JIRA = /^(?:UTF|ISO|SHA|RFC|CVE|ADR|AES|TLS|SSL|HTTP|IPV|X)-/;

/** [{kind: 'issue'|'mr'|'jira', id, repo?, from: 'pr-body'|'branch'}] linked from the PR/MR body and the branch name, each once. */
export function linkedRefs({ prBody, branch } = {}) {
  const out = [];
  const seen = new Set();
  const add = (ref) => {
    const k = `${ref.kind} ${ref.repo ?? ''} ${ref.id}`;
    if (seen.has(k)) return;
    seen.add(k);
    out.push(ref);
  };
  const text = str(prBody);
  for (const m of text.matchAll(CLOSING)) add(m[1] ? { kind: 'issue', id: m[2], repo: m[1], from: 'pr-body' } : { kind: 'issue', id: m[2], from: 'pr-body' });
  for (const m of text.matchAll(MR)) add({ kind: 'mr', id: m[1], from: 'pr-body' });
  for (const m of text.matchAll(JIRA)) if (!NOT_JIRA.test(m[1])) add({ kind: 'jira', id: m[1], from: 'pr-body' });
  let b = str(branch);
  for (const m of b.matchAll(JIRA)) if (!NOT_JIRA.test(m[1])) add({ kind: 'jira', id: m[1], from: 'branch' });
  b = b.replace(JIRA, ' ');
  // a number standing alone between separators (issue-20, 20-foo, feat/20-x); a dotted version (release-2.14) is not one
  for (const t of b.split(/[/_\s-]+/)) if (/^\d+$/.test(t)) add({ kind: 'issue', id: String(Number(t)), from: 'branch' });
  return out;
}

// ---------------------------------------------------------------- merge and conflicts
// Only the PR/MR body and the issue hold decisions that can disagree (ADR 0015 Conflict); docs/verify, ADRs and commits fill gaps.
const DECIDES = new Set(['pr', 'mr', 'issue']);
const decides = s => s.kind === undefined || DECIDES.has(s.kind);

// Git trailers that are never a reason: Co-Authored-By, Signed-off-by, Claude-Session and the like.
const TRAILER_KEYS = /^(?:[\w-]+-by|claude-session|change-id|cc|reviewed-on|git-svn-id)[ \t]*:/i;
const TRAILER_LINE = /^[A-Za-z][\w-]*[ \t]*:[ \t]*\S/;

/** The plain body of a commit message: no subject line, no trailers, nothing from the first heading on. '' when none. */
export function commitWhy(message) {
  const lines = str(message).replace(/\r\n/g, '\n').split('\n').slice(1);
  const head = lines.findIndex(l => HEADING_RE.test(l));
  const body = (head < 0 ? lines : lines.slice(0, head)).filter(l => !TRAILER_KEYS.test(l.trim()));
  const paras = body.join('\n').trim().split(/\n[ \t]*\n/);
  // git's rule: a last paragraph made only of "Key: value" lines is the trailer block.
  if (paras.length && paras[paras.length - 1].split('\n').every(l => TRAILER_LINE.test(l.trim()))) paras.pop();
  return visible(paras.join('\n\n'));
}

/**
 * sources = [{name, kind?, updatedAt|null, body}] in priority order (PR/MR body, issue, docs/verify + ADR, commits, oldest first).
 * A commit (kind 'commit') fills a section through a heading like any source; with no Why anywhere, its plain body fills Why.
 * -> {sections: {why|outcome|cost|how: {text, source}|null}, conflicts: [{key, values: [{source, updatedAt, text}]}], missing: [key]}
 */
export function mergeSources(sources, opts) {
  const list = (Array.isArray(sources) ? sources : []).filter(isObj);
  const filled = Object.fromEntries(SECTIONS.map(k => [k, []]));
  for (const s of list) {
    const secs = sectionsIn(s.body, opts);
    for (const k of SECTIONS) {
      const sec = secs.find(x => x.key === k);
      const text = sec ? visible(sec.text) : '';
      if (text) filled[k].push({ source: String(s.name ?? ''), updatedAt: s.updatedAt ?? null, text, decides: decides(s) });
    }
  }
  // Commits are the last source: with no Why from any heading, the oldest commit's plain body fills Why (only Why; RealRun run 3).
  if (!filled.why.length) {
    for (const s of list.filter(x => x.kind === 'commit')) {
      const text = commitWhy(s.body);
      if (text) { filled.why.push({ source: String(s.name ?? ''), updatedAt: s.updatedAt ?? null, text, decides: false }); break; }
    }
  }
  const sections = {}, conflicts = [], missing = [];
  for (const k of SECTIONS) {
    const vals = filled[k];
    sections[k] = vals.length ? { text: vals[0].text, source: vals[0].source } : null;
    if (!vals.length) missing.push(k);
    const deciding = vals.filter(v => v.decides);
    if (new Set(deciding.map(v => normalize(v.text))).size > 1) conflicts.push({ key: k, values: deciding.map(({ source, updatedAt, text }) => ({ source, updatedAt, text })) });
  }
  return { sections, conflicts, missing };
}

const time = v => { const t = Date.parse(v ?? ''); return Number.isNaN(t) ? -Infinity : t; };

/**
 * Settle each conflict: choices[key] is a source name or {text} (the user's own words). With no choice: interactive leaves it open
 * (the agent asks); not interactive takes the newest updatedAt (ties keep the priority order) and notes "conflict: <other> says ...".
 */
export function resolveConflicts(merged, { choices = {}, interactive = false } = {}) {
  const m = isObj(merged) ? merged : { sections: {}, conflicts: [], missing: [] };
  const sections = { ...(m.sections ?? {}) };
  const open = [];
  for (const c of Array.isArray(m.conflicts) ? m.conflicts : []) {
    const pick = isObj(choices) ? choices[c.key] : undefined;
    if (isObj(pick) && typeof pick.text === 'string') { sections[c.key] = { text: pick.text, source: 'user' }; continue; }
    const named = typeof pick === 'string' ? c.values.find(v => v.source === pick) : undefined;
    if (named) { sections[c.key] = { text: named.text, source: named.source }; continue; }
    if (interactive) { open.push(c); continue; }
    let best = c.values[0];
    for (const v of c.values) if (time(v.updatedAt) > time(best.updatedAt)) best = v;
    const notes = c.values.filter(v => v !== best).map(v => `conflict: ${v.source} says "${v.text.replace(/\s+/g, ' ').trim()}"`);
    sections[c.key] = { text: [best.text, ...notes].join('\n\n'), source: best.source };
  }
  return { ...m, sections, conflicts: open };
}

// ---------------------------------------------------------------- render
const cell = s => String(s ?? '').replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();
const OUTCOME_COLS = [['metric', 'Metric'], ['today', 'Today'], ['target', 'Target'], ['provenBy', 'Proven by'], ['result', 'Result']];

/**
 * Markdown for the 4 sections in order. Each value ends with "_(source: ...)_"; a missing one is "unknown: <how to find it>".
 * results = {file, outcomes: rows from parseVerify} puts the verify Outcomes table (with Proven by and Result) under Expected outcome.
 */
export function renderWhy(merged, { lang = 'en', results, ...opts } = {}) {
  const h = headingsOf(lang, opts);
  const sections = isObj(merged?.sections) ? merged.sections : {};
  const out = [];
  for (const k of SECTIONS) {
    out.push(`## ${h[k]}`, '');
    const v = isObj(sections[k]) ? sections[k] : null;
    const rows = k === 'outcome' && isObj(results) && Array.isArray(results.outcomes) ? results.outcomes.filter(isObj) : [];
    if (rows.length) {
      out.push(`| ${OUTCOME_COLS.map(c => c[1]).join(' | ')} |`, `|${OUTCOME_COLS.map(() => '---').join('|')}|`);
      for (const r of rows) out.push(`| ${OUTCOME_COLS.map(c => cell(r[c[0]])).join(' | ')} |`);
      out.push('', `_(${v ? `source: ${v.source}; ` : ''}results: ${results.file ?? 'docs/verify'})_`, '');
      continue;
    }
    if (v && str(v.text).trim()) out.push(`${v.text.trim()} _(source: ${v.source})_`, '');
    else out.push(`unknown: ${UNKNOWN_HINT[k]}`, '');
  }
  return out.join('\n');
}

const part = v => (isObj(v) ? { text: str(v.text).trim(), source: v.source } : { text: str(v).trim() });

/** The DoD parts that follow the 4 sections: checklist with per-item results, Feature flag, Backward compatibility, Out of scope; each left out when empty. */
export function renderDodParts({ items, flag, compat, outOfScope } = {}) {
  const out = [];
  const list = (Array.isArray(items) ? items : []).filter(isObj);
  if (list.length) {
    out.push('## Definition of Done', '');
    for (const i of list) {
      const r = str(i.result) || 'not run';
      out.push(`- [${r === 'pass' || r === 'accepted' ? 'x' : ' '}] ${i.id}: ${str(i.text).trim()} — ${r}`);
    }
    out.push('');
  }
  for (const [title, v] of [['Feature flag', flag], ['Backward compatibility', compat], ['Out of scope', outOfScope]]) {
    const p = part(v);
    if (!p.text) continue;
    out.push(`## ${title}`, '', p.source ? `${p.text} _(source: ${p.source})_` : p.text, '');
  }
  return out.join('\n');
}

// ---------------------------------------------------------------- docs/verify
const RESULT_RE = /^result:\s*(pass|fail|accepted|open)\b/i;
function itemResultsFallback(md) {
  const out = {};
  let cur = null, fence = false;
  for (const line of str(md).split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) { fence = !fence; continue; }
    if (fence) continue;
    const h = /^##\s+([A-Za-z][A-Za-z0-9]{0,11})\s*$/.exec(line);
    if (h) { cur = h[1]; continue; }
    const r = RESULT_RE.exec(line);
    if (cur && r && out[cur] === undefined) out[cur] = r[1].toLowerCase();
  }
  return out;
}

const COLUMN_OF = { metric: 'metric', 'ตัววัด': 'metric', today: 'today', baseline: 'today', 'วันนี้': 'today', target: 'target', 'เป้า': 'target', 'proven by': 'provenBy', 'พิสูจน์ด้วย': 'provenBy', result: 'result', 'ผลจริง': 'result' };
const cellsOf = line => line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/).map(c => c.trim());

/** {items: {id: 'pass'|'fail'|'accepted'|'open'}, outcomes: [{metric, today, target, provenBy, result}]} from docs/verify/<slug>.md. */
export function parseVerify(markdown, opts = {}) {
  const md = str(markdown);
  const dod = 'dod' in opts ? opts.dod : dodDefault;
  const items = dod?.verifyResults ? dod.verifyResults(md) : itemResultsFallback(md);
  const outcomes = [];
  const lines = md.split('\n');
  const at = lines.findIndex(l => /^##\s+Outcomes\b/i.test(l));
  if (at >= 0) {
    let head = null;
    for (const line of lines.slice(at + 1)) {
      if (/^#{1,2}\s/.test(line)) break;
      if (!/^\s*\|.*\|\s*$/.test(line)) { if (head && outcomes.length) break; continue; }
      const c = cellsOf(line);
      if (!head) { head = c.map(x => COLUMN_OF[lower(x)] ?? null); continue; }
      if (c.every(x => /^:?-+:?$/.test(x))) continue;
      const row = {};
      head.forEach((k, i) => { if (k) row[k] = c[i] ?? ''; });
      outcomes.push(row);
    }
  }
  return { items, outcomes };
}
