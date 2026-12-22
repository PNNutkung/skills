// The two texts the user approves on a page (ADR 0033): the ADR's Interface section and the new ticket. The line the page copies,
// `Ticket A #1a2b3c4d5e6f`, names the exact text it approves, so it never approves another version of it (A23).
import { createHash } from 'node:crypto';
import { appendFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { splitSections } from './adr.mjs';
import { APPROVAL_FILE, approve } from './session.mjs';

export const APPROVALS_LOG = 'approvals.md';
const CODE_LEN = 12;
const LINE_RE = /^(Interface|Ticket) ([AB]) #([0-9a-f]{12})(?:: *(\S.*))?$/;

/** The code of one exact text. */
export const codeOf = text => createHash('sha256').update(text).digest('hex').slice(0, CODE_LEN);

/** The text of the ADR's first filled `## Interface` section, '' when there is none. */
export const interfaceOf = adr => splitSections(adr).sections.find(s => s.name === 'Interface' && s.text.trim())?.text.trim() ?? '';

/**
 * The user's pasted line, checked against the text as it is now, and kept word for word in <run>/approvals.md. `Ticket A` opens the
 * ticket for that text only; `Ticket B` takes an earlier approval back. adr: the ADR's text now ('' when there is none).
 */
export function approval({ session, env, run, line, adr, now = new Date() }) {
  const said = String(line).trim(), m = LINE_RE.exec(said);
  if (!m) return { ok: false, errors: ['not an approval line: copy it from the page, as in Ticket A #1a2b3c4d5e6f, or Ticket B #1a2b3c4d5e6f: what to change'] };
  const [, what, pick, code, note = ''] = m;
  if (pick === 'B' && !note) return { ok: false, errors: [`${what} B needs a note: say what to change after a colon`] };
  if (pick === 'A' && note) return { ok: false, errors: [`${what} A has a note, so it is not a plain approval: read the note, then change the text and send the new page, or ask the user for the line without the note`] };
  if (pick === 'A') {
    const same = what === 'Ticket' ? approve({ session, env, code }).approved : interfaceOf(adr) !== '' && codeOf(interfaceOf(adr)) === code;
    if (!same) return { ok: false, errors: [`#${code} is not the ${what} text as it is now: send the user the new page, they approve that one`] };
  } else if (what === 'Ticket') rmSync(join(run, APPROVAL_FILE), { force: true });
  appendFileSync(join(run, APPROVALS_LOG), `${said}\ntime: ${now.toISOString()}\n\n`, { mode: 0o600 });
  return { ok: true, what: what.toLowerCase(), approved: pick === 'A', note };
}
