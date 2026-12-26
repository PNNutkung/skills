// The texts the user approves on a page (ADR 0033): the ADR's Interface section, the new ticket, or both with the DoD as one plan (ADR 0044).
// The line the page copies, `Ticket A #1a2b3c4d5e6f`, names the exact text it approves, so it never approves another version of it (A23).
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { splitSections } from './adr.mjs';
import { APPROVAL_FILE, RUN_META, approve } from './session.mjs';

export const APPROVALS_LOG = 'approvals.md';
const CODE_LEN = 12;
const PLAN_FILE = 'plan.json';
const PLAN_LINE_RE = /^Plan ([AB]) #([0-9a-f]{12})(?:: *(\S.*?))?(?:, Merge ([ABC?]) #([0-9a-f]{12})(?:: *(\S.*))?)?$/;
const LINE_RE = /^(Interface|Ticket) ([AB]) #([0-9a-f]{12})(?:: *(\S.*))?$/;

/** The code of one exact text. */
export const codeOf = text => createHash('sha256').update(text).digest('hex').slice(0, CODE_LEN);

/** The text of the ADR's first filled `## Interface` section, '' when there is none. */
export const interfaceOf = adr => splitSections(adr).sections.find(s => s.name === 'Interface' && s.text.trim())?.text.trim() ?? '';

/**
 * The user's pasted line, checked against the text as it is now, and kept word for word in <run>/approvals.md. `Ticket A` opens the
 * ticket for that text only; `Ticket B` takes an earlier approval back. adr: the ADR's text now ('' when there is none).
 * plan: the plan as it is now, for a `Plan` line (null when `dod.mjs plan` made none).
 */
export function approval({ session, env, run, line, adr, plan = null, now = new Date() }) {
  const said = String(line).trim(), m = LINE_RE.exec(said);
  if (/^(Plan|Merge)\b/.test(said)) return planApproval({ session, env, run, said, plan, now });
  if (!m) return { ok: false, errors: ['not an approval line: copy it from the page, as in Ticket A #1a2b3c4d5e6f, or Ticket B #1a2b3c4d5e6f: what to change'] };
  const [, what, pick, code, note = ''] = m;
  if (pick === 'B' && !note) return { ok: false, errors: [`${what} B needs a note: say what to change after a colon`] };
  if (pick === 'A' && note) return { ok: false, errors: [`${what} A has a note, so it is not a plain approval: read the note, then change the text and send the new page, or ask the user for the line without the note`] };
  if (pick === 'A') {
    const same = what === 'Ticket' ? approve({ session, env, code }).approved : interfaceOf(adr) !== '' && codeOf(interfaceOf(adr)) === code;
    if (!same) return { ok: false, errors: [`#${code} is not the ${what} text as it is now: send the user the new page, they approve that one`] };
  } else if (what === 'Ticket') rmSync(join(run, APPROVAL_FILE), { force: true });
  log(run, said, now);
  return { ok: true, what: what.toLowerCase(), approved: pick === 'A', note };
}
const log = (run, said, now) => appendFileSync(join(run, APPROVALS_LOG), `${said}\ntime: ${now.toISOString()}\n\n`, { mode: 0o600 });

/** Why a `Plan` line is no answer to the plan as it is now: [reason]. */
function planErrors([, pick, code, note, merge, mergeCode, mergeNote], plan) {
  if (!plan) return ['no plan was made yet: run dod.mjs plan, and send the user its page'];
  if ([code, mergeCode].some(c => c !== undefined && c !== plan.code)) return [`#${code === plan.code ? mergeCode : code} is not the plan as it is now: send the user the new page, they approve that one`];
  const early = merge === 'A' || merge === 'B';
  if (pick === 'B') return [...(note ? [] : ['Plan B needs a note: say what to change after a colon']), ...(early ? [`Merge ${merge} needs Plan A in the same line`] : [])];
  if (note) return ['Plan A has a note, so it is not a plain approval: read the note, then change the text and send the new page, or ask the user for the line without the note'];
  if (early && mergeNote) return [`Merge ${merge} has a note, so it is not a plain approval: read the note, then ask the user for the line without it, or for Merge C`];
  if (early && !plan.merge) return ['the page of this plan did not offer the merge choice: run dod.mjs plan with --merge, and send the user the new page'];
  return [];
}

/** The run and the runs it was resumed from, the newest first: dev-workflow still reads the plan next to the DoD of an older one. */
function withOlderRuns(run) {
  const all = [run];
  for (;;) {
    let from;
    try { from = JSON.parse(readFileSync(join(all.at(-1), RUN_META), 'utf8')).resumedFrom; } catch { return all; }
    // the agent may write run.json: only a run folder beside this one counts
    if (typeof from !== 'string' || dirname(from) !== dirname(run) || all.includes(from) || !existsSync(from)) return all;
    all.push(from);
  }
}

/** The line of the plan page: `Plan A #<code>, Merge B #<code>`. Approved, plan.json of the run (and of the runs it was resumed from) holds what it covers; `Plan B` takes it all back. */
function planApproval({ session, env, run, said, plan, now }) {
  const m = PLAN_LINE_RE.exec(said);
  if (!m) return { ok: false, errors: ['not a line of the plan page: copy it from the page, as in Plan A #1a2b3c4d5e6f, Merge C #1a2b3c4d5e6f, or Plan B #1a2b3c4d5e6f: what to change'] };
  const errors = planErrors(m, plan);
  if (errors.length) return { ok: false, errors };
  const approved = m[1] === 'A', merge = approved ? (m[4] ?? 'C').replace('?', 'C') : null, time = now.toISOString();
  if (!approved) rmSync(join(run, APPROVAL_FILE), { force: true });
  else if (plan.ticket) approve({ session, env });
  const saved = approved ? { code: plan.code, dod: plan.dod, interface: plan.interface, ticket: plan.ticket, merge, notCounted: plan.notCounted, line: said, time } : { takenBack: true, line: said, time };
  for (const folder of withOlderRuns(run)) {
    rmSync(join(folder, PLAN_FILE), { force: true });
    writeFileSync(join(folder, PLAN_FILE), `${JSON.stringify(saved, null, 2)}\n`, { mode: 0o600, flag: 'wx' });
  }
  log(run, said, now);
  return { ok: true, what: 'plan', approved, merge, note: m[3] ?? m[6] ?? '' };
}
