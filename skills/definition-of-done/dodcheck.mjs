// Pure checks for the definition-of-done skill: no I/O, no model. checkDod is the gate, exportPtdd/exportQa feed the next skills, and
// renderTicket/ticketCheck keep a rewritten ticket description honest (every original sentence kept, every DoD item on its checklist).
// ctx = { answers: answers.md text, ticket: ticket.md text, show(path) -> file text at HEAD or null,
//   decided(ref, quote) -> why the quote is not in the choice of decision D<n> that is in force, or null (decided.mjs, ADR 0049) }.
// checkWhy gates the why / outcomes / costOfInaction fields (ADR 0012); the 4 ticket sections come from skills/ticket-writer/why.mjs.
// ticket-writer is a sibling skill (ADR 0012). Installed alone (npx skills add), this skill still runs, without the 4 ticket sections.
/** The module at spec (relative to this file), or null when it is not installed (or does not load). */
export async function loadOptional(spec) {
  try { return await import(spec); } catch { return null; }
}
const tw = await loadOptional('../ticket-writer/why.mjs');
/** True when the ticket-writer sections are available. */
export const sectionsAvailable = () => tw !== null;
export const outcomeResults = (outcomes, results) => (tw ? tw.outcomeResults(outcomes, results) : {});
// The shared item states (ADR 0029), at the plugin root; ticket-writer needs it too, so render --pr has it whenever it can run.
// Installed alone (no lib/outcome), this skill still loads and verifyStates gives {}.
const oc = await loadOptional('../../lib/outcome/outcome.mjs');

export const REQUIRED = ['featureFlag', 'backwardCompat', 'nonGoals', 'verifyEnv', 'testTiers'];
export const KINDS = ['happy', 'fail', 'edge'];
const DOD_ID = /^[A-Za-z][A-Za-z0-9]{0,11}$/; // the id rule of paired-agent-tdd gates.mjs: it goes into test names
const SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/;
const SPEC_REF = /^(.+):(\d+)$/;
// "(A1)" or "(A1, T2)" at the end of an item text: adr.mjs writes the source ref there itself, so the ADR would show it twice
const TRAILING_REF = /\([ADTS]\d+(?:, [ADTS]\d+)*\)$/;
const SPEC_TOLERANCE = 2; // lines of slack around a spec ref, as in qa-sweep findings.mjs
const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const has = (hay, quote) => norm(quote) !== '' && norm(hay).includes(norm(quote));
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The text of answer A<n> in answers.md, or of D<n> in answers.decided.md with kind 'D' (without the "A<n>: " prefix and its time line), or null. */
export function answerText(answers, ref, kind = 'A') {
  const id = String(ref ?? '');
  if (!(kind === 'D' ? /^D\d+$/ : /^A\d+$/).test(id) || typeof answers !== 'string') return null;
  const block = answers.split(kind === 'D' ? /^(?=D\d+: )/m : /^(?=A\d+: )/m).find(b => b.startsWith(`${id}: `));
  return block ? block.slice(id.length + 2).replace(/^time:.*$/m, '').replace(/^was: .*$/gm, '') : null; // was: an answer the user changed (ADR 0033)
}

/** -> null when the source checks out, else the reason. */
function sourceProblem(source, ctx) {
  if (!isObj(source)) return 'source is required ({kind, ref, quote})';
  const { kind, ref, quote } = source;
  if (norm(quote) === '') return 'source quote is empty';
  if (kind === 'ticket') return has(ctx.ticket, quote) ? null : 'quote not found in ticket.md';
  if (kind === 'user') {
    if (norm(source.question) === '') return 'question is required for a user source (a short answer means nothing without it)';
    return has(answerText(ctx.answers, ref), quote) ? null : `quote not found in answer ${ref}`;
  }
  if (kind === 'spec') {
    const m = SPEC_REF.exec(String(ref ?? ''));
    if (!m) return `bad spec ref ${ref} (file:line)`;
    const text = typeof ctx.show === 'function' ? ctx.show(m[1]) : null;
    if (typeof text !== 'string') return `cannot read ${m[1]} at HEAD`;
    const line = Number(m[2]);
    const window = text.split('\n').slice(Math.max(1, line - SPEC_TOLERANCE) - 1, line + SPEC_TOLERANCE).join(' ');
    return has(window, quote) ? null : `quote not found within ${SPEC_TOLERANCE} lines of ${ref}`;
  }
  if (kind === 'decided') return ctx.decided ? ctx.decided(ref, quote) : `${ref} is not a decision in questions.md`;
  return `unknown source kind ${JSON.stringify(kind)} (spec, ticket, user, decided, or assumed with accepted)`;
}

function itemProblems(item, ctx) {
  const out = [];
  const id = item.id;
  if (norm(item.text) === '') out.push(`${id}: text is required`);
  const tail = TRAILING_REF.exec(norm(item.text));
  if (tail) out.push(`${id}: text ends with a source ref "${tail[0]}": remove it, the ADR adds the source ref itself`);
  if (item.kinds !== undefined) {
    if (!Array.isArray(item.kinds) || !item.kinds.length || item.kinds.some(k => !KINDS.includes(k))) out.push(`${id}: kinds must be a non-empty subset of ${KINDS}`);
    else if (item.kinds.length < KINDS.length && norm(item.kindsReason) === '') out.push(`${id}: kinds narrowed without kindsReason`);
  }
  if (isObj(item.source) && item.source.kind === 'assumed') {
    if (item.accepted === undefined) out.push(`${id}: assumed and not accepted; ask the user, or record their acceptance as an answer and set accepted: "A<n>"`);
    else {
      const text = answerText(ctx.answers, item.accepted);
      if (text === null) out.push(`${id}: accepted answer ${item.accepted} not found in answers.md`);
      else if (!new RegExp(`(^|[^A-Za-z0-9])${escapeRe(id)}([^A-Za-z0-9]|$)`).test(text)) out.push(`${id}: answer ${item.accepted} does not accept ${id} (it must name the item)`);
    }
    return out;
  }
  const why = sourceProblem(item.source, ctx);
  if (why) out.push(`${id}: ${why}`);
  return out;
}

/** -> list of error strings; empty means the DoD may be exported. Never throws. */
// `plugin X.Y.Z` in an item's text must be the version backwardCompat names (the base's plugin.json), so a stale number written while
// drafting cannot reach the ADR (retro P4). An older version on purpose is fine when the item's own source quotes it.
const PLUGIN_VERSION = /\bplugin\s+v?(\d+\.\d+\.\d+)\b/gi;
function pluginVersionProblems(items, compat) {
  const values = isObj(compat) ? (Array.isArray(compat.value) ? compat.value : [compat.value]) : [];
  const want = [...new Set(values.flatMap(v => [...String(v ?? '').matchAll(PLUGIN_VERSION)].map(m => m[1])))];
  if (want.length !== 1) return [];
  const errors = [];
  for (const item of items) {
    if (!isObj(item) || typeof item.text !== 'string') continue;
    const quote = String(isObj(item.source) ? item.source.quote ?? '' : '');
    for (const v of new Set([...item.text.matchAll(PLUGIN_VERSION)].map(m => m[1]))) {
      if (v !== want[0] && !quote.includes(v)) errors.push(`${item.id}: names plugin ${v} but backwardCompat says plugin ${want[0]}: write plugin ${want[0]}, or quote the source that names ${v}`);
    }
  }
  return errors;
}

export function checkDod(dod, ctx = {}) {
  try {
    const errors = [];
    if (!isObj(dod)) return ['the DoD must be a JSON object'];
    if (typeof dod.slug !== 'string' || !SLUG.test(dod.slug)) errors.push(`slug ${JSON.stringify(dod.slug)} must match ${SLUG} (it names docs/dod/<slug>.json)`);
    if (dod.ticket !== undefined && dod.ticket !== null && !isObj(dod.ticket)) errors.push('ticket must be an object: {"system": "github", "ref": "acme/web#42"}');
    if (dod.touches !== undefined && !(Array.isArray(dod.touches) && dod.touches.every(t => typeof t === 'string' && t.trim() !== ''))) errors.push('touches must be a list of globs: ["src/reports/**"]');
    const items = Array.isArray(dod.items) ? dod.items : [];
    if (!items.length) errors.push('items must be a list: at least one item is required');
    const seen = new Set();
    for (const item of items) {
      if (!isObj(item) || typeof item.id !== 'string' || !DOD_ID.test(item.id)) { errors.push(`item id ${JSON.stringify(isObj(item) ? item.id : item)} must match ${DOD_ID}`); continue; }
      if (seen.has(item.id)) errors.push(`${item.id} is repeated`);
      seen.add(item.id);
      errors.push(...itemProblems(item, ctx));
    }
    const required = isObj(dod.required) ? dod.required : {};
    if (!isObj(dod.required)) errors.push(`required must be an object with ${REQUIRED.join(', ')}`);
    for (const k of REQUIRED) {
      const r = required[k];
      if (!isObj(r) || (Array.isArray(r.value) ? !r.value.length : norm(r.value) === '')) { errors.push(`${k}: missing (write "not relevant" with the user's answer as source if it does not apply)`); continue; }
      const why = sourceProblem(r.source, ctx);
      if (why) errors.push(`${k}: ${why.startsWith('source') ? why : `source ${why}`}`);
    }
    errors.push(...pluginVersionProblems(items, required.backwardCompat));
    if (dod.unconfirmed !== undefined && !Array.isArray(dod.unconfirmed)) errors.push('unconfirmed must be a list');
    for (const u of Array.isArray(dod.unconfirmed) ? dod.unconfirmed : []) errors.push(`unconfirmed: ${norm(isObj(u) ? u.question : u) || '(empty question)'}`);
    return errors;
  } catch (e) {
    return [`check crashed: ${String(e?.message ?? e)}`];
  }
}

const NO_CLEAR_COST = /^\s*(?:no clear cost|ไม่มีผลเสียชัด)/i;
const OUTCOME_FIELDS = ['metric', 'baseline', 'target'];

/** An accepted user answer A<n> that names `name`, else the reason it does not. */
function acceptProblem(accepted, name, ctx) {
  if (accepted === undefined) return `needs the user's accepted answer: record it as an answer that names ${name} and set accepted: "A<n>"`;
  const text = answerText(ctx.answers, accepted);
  if (text === null) return `accepted answer ${accepted} not found in answers.md`;
  if (!new RegExp(`(^|[^A-Za-z0-9])${escapeRe(name)}([^A-Za-z0-9]|$)`).test(text)) return `answer ${accepted} does not accept ${name} (it must name it)`;
  return null;
}

/**
 * -> list of error strings for why {text, source}, outcomes[] {id, metric, baseline, target | notMeasurable + accepted, provenBy[], source}
 * and costOfInaction {text, source, accepted when it says there is no clear cost}. required: every field must be there (a DoD session opened
 * by this version); otherwise only the fields present are checked. Never throws.
 */
export function checkWhy(dod, ctx = {}, { required = true } = {}) {
  try {
    if (!isObj(dod)) return required ? ['the DoD must be a JSON object'] : [];
    const errors = [];
    const ids = new Set((Array.isArray(dod.items) ? dod.items : []).filter(isObj).map(i => i.id));
    const textField = (key, what) => {
      const f = dod[key];
      if (f === undefined) { if (required) errors.push(`${key}: missing (${what}, with a quoted source)`); return null; }
      if (!isObj(f) || norm(f.text) === '') { errors.push(`${key}: text is required (${what})`); return null; }
      return f;
    };
    const why = textField('why', 'the problem today, with evidence');
    if (why) { const p = sourceProblem(why.source, ctx); if (p) errors.push(`why: ${p}`); }
    if (dod.outcomes === undefined) { if (required) errors.push('outcomes: missing (each: id, metric, baseline, target, provenBy, source; or notMeasurable with an accepted answer)'); }
    else if (!Array.isArray(dod.outcomes) || !dod.outcomes.length) errors.push('outcomes: must be a non-empty list');
    else {
      const seen = new Set();
      for (const o of dod.outcomes) {
        if (!isObj(o) || typeof o.id !== 'string' || !DOD_ID.test(o.id)) { errors.push(`outcome id ${JSON.stringify(isObj(o) ? o.id : o)} must match ${DOD_ID}`); continue; }
        if (seen.has(o.id)) errors.push(`${o.id} is repeated`);
        seen.add(o.id);
        if (norm(o.metric) === '') errors.push(`${o.id}: metric is required`);
        if (o.notMeasurable !== undefined) {
          if (norm(o.notMeasurable) === '') errors.push(`${o.id}: notMeasurable needs a reason`);
          const p = acceptProblem(o.accepted, o.id, ctx);
          if (p) errors.push(`${o.id}: not measurable ${p}`);
        } else {
          for (const k of OUTCOME_FIELDS.slice(1)) if (norm(o[k]) === '') errors.push(`${o.id}: ${k} is required (metric + baseline + target, or notMeasurable with the user's accepted answer)`);
          const p = sourceProblem(o.source, ctx);
          if (p) errors.push(`${o.id}: ${p}`);
        }
        const proof = Array.isArray(o.provenBy) ? o.provenBy : [];
        if (!proof.length) errors.push(`${o.id}: provenBy must name at least one DoD item that proves it`);
        for (const id of proof) if (!ids.has(id)) errors.push(`${o.id}: provenBy names DoD id ${JSON.stringify(id)} that does not exist`);
      }
    }
    const cost = textField('costOfInaction', 'what it costs to leave it');
    if (cost) {
      const p = sourceProblem(cost.source, ctx);
      if (p) errors.push(`costOfInaction: ${p}`);
      if (NO_CLEAR_COST.test(cost.text)) { const a = acceptProblem(cost.accepted, 'costOfInaction', ctx); if (a) errors.push(`costOfInaction: "no clear cost" ${a}`); }
    }
    return errors;
  } catch (e) {
    return [`checkWhy crashed: ${String(e?.message ?? e)}`];
  }
}

/** The 4 section fields of a DoD for renderSections; null when it has no why. */
export function sectionFields(dod, { verifyFile } = {}) {
  if (!isObj(dod) || !isObj(dod.why)) return null;
  const outcomes = (Array.isArray(dod.outcomes) ? dod.outcomes : []).filter(isObj);
  const file = verifyFile ?? `docs/verify/${dod.slug}.md`;
  return {
    why: norm(dod.why.text), outcomes, cost: norm(dod.costOfInaction?.text),
    how: outcomes.map(o => `${o.id} (${norm(o.metric)}): ${(o.provenBy ?? []).join(', ')} in ${file}`),
  };
}

// A wall-time target in an item's text: "<= 80 s", "under 2 min", "ไม่เกิน 60 วิ". Its floor is the CPU the work needs spread over every core
// (user+sys CPU-seconds / cores, from one measured run): a target below it cannot be met by running more in parallel (rules/performance.md).
const TIME_TARGET = /(?:<=|≤|<|\bunder|\bwithin|\bat most|ไม่เกิน|ภายใน)\s*(\d+(?:\.\d+)?)\s*(s|secs?|seconds?|min|mins|minutes?|วิ|วินาที|นาที)(?![A-Za-z\u0E00-\u0E7F])/gi;
const UNIT_SECONDS = u => (/^(min|mins|minutes?|นาที)$/i.test(u) ? 60 : 1);

/** The wall-time targets in a text, in seconds. */
export function timeTargets(text) {
  return [...String(text ?? '').matchAll(TIME_TARGET)].map(m => Number(m[1]) * UNIT_SECONDS(m[2]));
}

/**
 * -> list of error strings. An item whose text sets a wall-time target needs timeFloor: {cpuSeconds, cores} measured before the target was
 * set, and its largest target must be at least cpuSeconds / cores; or timeFloor: {none: "<why>"} when the time is a limit, not a speed target
 * (a timeout). dod.mjs check runs it unless DOD_TIME_FLOOR_CHECK_ENABLED=false. Never throws.
 */
export function checkTimeFloors(dod) {
  const errors = [];
  for (const item of isObj(dod) && Array.isArray(dod.items) ? dod.items : []) {
    if (!isObj(item)) continue;
    const targets = timeTargets(item.text);
    if (!targets.length) continue;
    const f = item.timeFloor, id = item.id;
    if (isObj(f) && norm(f.none) !== '') continue;
    const cpu = isObj(f) ? Number(f.cpuSeconds) : NaN, cores = isObj(f) ? Number(f.cores) : NaN;
    if (!(cpu > 0) || !Number.isInteger(cores) || cores < 1) {
      errors.push(`${id}: sets a time target (${targets.map(t => `${t} s`).join(', ')}) without timeFloor: measure one run first (user+sys CPU-seconds and cores) and add timeFloor: {cpuSeconds, cores}, or timeFloor: {none: "<why>"} when it is a limit, not a speed target`);
      continue;
    }
    const floor = Math.round((cpu / cores) * 10) / 10, top = Math.max(...targets);
    if (top < floor) errors.push(`${id}: target ${top} s is below its floor ${floor} s (${cpu} CPU-seconds / ${cores} cores); only less work can meet it, not more parallelism`);
  }
  return errors;
}

const mustPass = (dod, ctx) => {
  const errors = checkDod(dod, ctx);
  if (errors.length) throw new Error(`check failed: ${errors.join('; ')}`);
};

/** One line that proves the item, as it appears in the source text written next to the plan. */
function provenance(item, ctx) {
  const s = item.source;
  if (s.kind === 'assumed') return `accepted ${item.accepted}: ${norm(answerText(ctx.answers, item.accepted))}`;
  if (s.kind === 'user' || s.kind === 'decided') return `${s.ref}: ${norm(s.quote)}`;
  return norm(s.quote);
}

/**
 * paired-agent-tdd: plan.json dod[] plus the text its `ticket` file must hold, since validatePlan finds every source quote in ONE file.
 * -> { dod: [{id, text, source, kinds}], sourceText }
 */
export function exportPtdd(dod, ctx) {
  mustPass(dod, ctx);
  const items = dod.items.map(i => ({ id: i.id, text: norm(i.text), source: provenance(i, ctx), kinds: i.kinds ?? KINDS }));
  const parts = ['# DoD sources', '', '## ticket.md', '', ctx.ticket ?? '', '', '## answers (question, then answer)', ''];
  for (const i of dod.items) {
    if (i.source.kind === 'user') parts.push(`${norm(i.source.question)}`, `${i.source.ref}: ${norm(i.source.quote)}`, '');
    if (i.source.kind === 'assumed' || i.source.kind === 'decided') parts.push(provenance(i, ctx), '');
  }
  parts.push('## spec quotes', '', ...dod.items.filter(i => i.source.kind === 'spec').map(i => `${i.source.ref}: ${norm(i.source.quote)}`), '');
  return { dod: items, sourceText: parts.join('\n') };
}

/** qa-sweep: findings.json requirements[] (kinds spec, ticket, user) and answers.md as is. An accepted assumption becomes a user requirement.
 * So does a decision made for the user, which gets an answer of its own that says so: qa-sweep looks each user quote up in answers.md. */
export function exportQa(dod, ctx) {
  mustPass(dod, ctx);
  const used = [...String(ctx.answers ?? '').matchAll(/^A(\d+): /gm)].map(m => Number(m[1]));
  let next = Math.max(0, ...used), answers = ctx.answers ?? '';
  const fromDecision = ({ ref, quote }) => {
    answers += `\nA${++next}: (${ref}, decided for the user) ${norm(quote)}\n`;
    return { kind: 'user', ref: `A${next}`, quote: norm(quote) };
  };
  const requirements = dod.items.map(i => {
    const s = i.source.kind === 'decided' ? fromDecision(i.source) : i.source.kind === 'assumed'
      ? { kind: 'user', ref: i.accepted, quote: norm(answerText(ctx.answers, i.accepted)) }
      : { kind: i.source.kind, ref: i.source.ref, quote: i.source.quote };
    return { id: i.id, text: norm(i.text), source: s };
  });
  return { requirements, answers };
}

// ---------- the ticket rewrite ----------
const BULLET = /^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/;

/** Sentences of a text: one per line, a line split after . ! ? followed by a space; list markers and empty lines dropped. */
export function sentences(text) {
  return String(text ?? '').split(/\r?\n|\r/)
    .flatMap(line => line.replace(BULLET, '').split(/(?<=[.!?])\s+/))
    .map(s => s.trim()).filter(Boolean);
}

const HEADINGS = {
  en: { goal: 'Goal', dod: 'Definition of Done', flag: 'Feature flag', compat: 'Backward compatibility', nonGoals: 'Out of scope', env: 'Verify environment', tiers: 'Test tiers', notes: 'Previous notes', file: 'DoD file' },
  th: { goal: 'เป้าหมาย', dod: 'Definition of Done', flag: 'Feature flag', compat: 'Backward compatibility', nonGoals: 'ไม่อยู่ในขอบเขต', env: 'Environment ที่ใช้ verify', tiers: 'Test tiers', notes: 'บันทึกเดิม', file: 'ไฟล์ DoD' },
};
const valueLines = v => (Array.isArray(v) ? v.map(x => `- ${norm(x)}`) : [norm(v)]);
const checklistLine = i => `${i.id} ${norm(i.text)}`;

/**
 * A full ticket description: the DoD as a checklist, the required sections, and every original sentence under "previous notes".
 * The agent may then move original sentences into the goal section; ticketCheck says whether the result still holds everything.
 */
export function renderTicket(dod, original, { lang = 'en', file, sections = false } = {}) {
  const h = HEADINGS[lang] ?? HEADINGS.en;
  const ticked = new Set(String(original ?? '').split('\n').map(l => /^\s*[-*+]\s+\[[xX]\]\s+([A-Za-z][A-Za-z0-9]*)\b/.exec(l)?.[1]).filter(Boolean));
  const r = dod.required ?? {};
  const fields = sections && tw ? sectionFields(dod) : null;
  const out = [...(fields ? [tw.renderSections(fields, { lang })] : []), `## ${h.dod}`, '', ...dod.items.map(i => `- [${ticked.has(i.id) ? 'x' : ' '}] ${checklistLine(i)}`), ''];
  const section = (title, req) => { if (req) out.push(`## ${title}`, '', ...valueLines(req.value), ''); };
  section(h.flag, r.featureFlag); section(h.compat, r.backwardCompat); section(h.nonGoals, r.nonGoals); section(h.env, r.verifyEnv); section(h.tiers, r.testTiers);
  const notes = sentences(original);
  if (notes.length) out.push(`## ${h.notes}`, '', ...notes, '');
  out.push(`${h.file}: ${file ?? `docs/dod/${dod.slug}.md`}`, '');
  return out.join('\n');
}

/** -> { ok, missing: original sentences not found in the rewrite, missingItems: DoD ids with no checklist line, sections: 4-section errors } */
export function ticketCheck(original, rewritten, dod, { sections = false } = {}) {
  const flat = norm(rewritten);
  const sectionErrors = sections && tw && isObj(dod?.why) ? tw.checkBody(String(rewritten ?? '')) : [];
  const missing = [...new Set(sentences(original))].filter(s => !flat.includes(norm(s)));
  const lines = String(rewritten ?? '').split('\n').map(l => norm(l));
  const missingItems = (Array.isArray(dod?.items) ? dod.items : [])
    .filter(i => !lines.some(l => /^[-*+] \[[ xX]\] /.test(l) && l.replace(/^[-*+] \[[ xX]\] /, '') === checklistLine(i)))
    .map(i => i.id);
  return { ok: missing.length === 0 && missingItems.length === 0 && sectionErrors.length === 0, missing, missingItems, sections: sectionErrors };
}

/** docs/dod/<slug>.md: the human-readable DoD. */
export function renderMarkdown(dod) {
  const src = i => {
    const s = i.source;
    if (s.kind === 'assumed') return `accepted assumption (${i.accepted})`;
    if (s.kind === 'user') return `user ${s.ref}: "${norm(s.quote)}" to "${norm(s.question)}"`;
    return `${s.kind} ${s.ref}: "${norm(s.quote)}"`;
  };
  const cell = s => String(s).replace(/\|/g, '\\|');
  const r = dod.required ?? {};
  const lines = [`# Definition of Done: ${dod.slug}`, ''];
  if (dod.ticket?.ref) lines.push(`Ticket: ${dod.ticket.system ?? ''} ${dod.ticket.ref}`.replace(/\s+/g, ' '), '');
  lines.push('| ID | Behavior | Kinds | Source |', '|---|---|---|---|');
  for (const i of dod.items) lines.push(`| ${i.id} | ${cell(norm(i.text))} | ${(i.kinds ?? KINDS).join(', ')}${i.kindsReason ? ` (${cell(norm(i.kindsReason))})` : ''} | ${cell(src(i))} |`);
  lines.push('');
  for (const [k, title] of [['featureFlag', 'Feature flag'], ['backwardCompat', 'Backward compatibility'], ['nonGoals', 'Non-goals'], ['verifyEnv', 'Verify environment'], ['testTiers', 'Test tiers']]) {
    if (r[k]) lines.push(`## ${title}`, '', ...valueLines(r[k].value), '', `Source: ${src({ source: r[k].source })}`, '');
  }
  return lines.join('\n');
}

// ---------- the PR body (ADR 0012 PrBody) ----------
const RESULT_RE = /^result:\s*(pass|fail|accepted|open)\b/i;

/** {itemId: 'pass'|'fail'|'accepted'|'open'} from docs/verify/<slug>.md: each "## <id>" section's first result line, outside code fences. */
export function verifyResults(md) {
  const out = {};
  let cur = null, fence = false;
  for (const line of String(md ?? '').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) { fence = !fence; continue; }
    if (fence) continue;
    const h = /^##\s+([A-Za-z][A-Za-z0-9]{0,11})\s*$/.exec(line);
    if (h) { cur = h[1]; continue; }
    const r = RESULT_RE.exec(line);
    if (cur && r && out[cur] === undefined) out[cur] = r[1].toLowerCase();
  }
  return out;
}

/**
 * {itemId: 'pass'|'fail'|'accepted'|'missed'} from docs/verify/<slug>.md (ADR 0029): each "## <id>" section's first result line, outside code
 * fences, through the shared itemState; an item whose first result line is no state (open, waiting) is left out. {} without lib/outcome.
 */
export function verifyStates(md) {
  const out = {}, done = new Set();
  let cur = null, fence = false;
  for (const line of String(md ?? '').split(/\r?\n/)) { // CRLF too (a core.autocrlf checkout), as verify's own reader
    if (/^\s*(```|~~~)/.test(line)) { fence = !fence; continue; }
    if (fence) continue;
    const h = /^##\s+([A-Za-z][A-Za-z0-9]{0,11})\s*$/.exec(line);
    if (h) { cur = h[1]; continue; }
    const r = /^result:(.*)$/i.exec(line);
    if (!cur || !r || done.has(cur)) continue;
    done.add(cur);
    const state = oc?.itemState(r[1]) ?? null;
    if (state) out[cur] = state;
  }
  return out;
}

/** The top of a PR body: the 4 sections from the DoD and the ticket link; results ({itemId: result}) add a result column. */
export function renderPrTop(dod, { lang = 'en', ticketUrl, results } = {}) {
  const fields = tw ? sectionFields(dod) : null;
  if (!fields) return '';
  const res = results ? outcomeResults(fields.outcomes, results) : undefined;
  const link = ticketUrl ? [`Ticket: ${ticketUrl}`, ''] : [];
  return [tw.renderSections(fields, { lang, results: res }), ...link].join('\n');
}
