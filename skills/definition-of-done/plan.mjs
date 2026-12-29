// The plan page (ADR 0044): the DoD, the Interface and the ticket as one text with one code. The user approves that text once, and may choose
// how its pull request merges. Pure: dod.mjs reads and writes the files, dev-workflow compares the hashes with the ADR later.
import { codeOf, interfaceOf } from './approval.mjs';
import { splitSections } from './adr.mjs';

export const PLAN_MD = 'plan.md', PLAN_JSON = 'plan.json';
/** What the last `plan` command was asked for: { slug, merge, notCounted }. The approval makes the same text again from it. */
export const PLAN_ASKED = 'plan-asked.json';

/** The text of the ADR's `## Definition of done` section, '' when there is none. */
export const dodOf = adr => splitSections(adr).sections.find(s => s.name === 'Definition of done')?.text.trim() ?? '';

/** The hashes of the ADR that an approval holds for. */
export const adrHashes = adr => ({ dod: codeOf(dodOf(adr)), interface: codeOf(interfaceOf(adr)) });

/** The plan of an ADR and a ticket ('' or null: no ticket): { text, code, dod, interface, ticket }; code names the exact text, the others name one part each.
 * decisions: decisionsOf's Map (ADR 0049), from the run folder: a change by the user gives another code at once. */
export function planOf({ adr, ticket, notCounted = [], slug, decisions = new Map() }) {
  const decided = [...decisions.values()].map(d => `- **${d.id}** ${d.title}\n  - ${d.first}${d.changed ? `\n  - Changed by the user: ${d.answer}` : ''}`);
  const text = [
    `# Plan: ${slug}`,
    `## Definition of done\n\n${dodOf(adr)}`,
    `## Interface\n\n${interfaceOf(adr)}`,
    ...(decided.length ? [`## Decided for the user\n\n${decided.join('\n')}`] : []), // the user sees each one, also those made after the question page
    ...(ticket ? [`## Ticket\n\n${ticket.trim()}`] : []),
    ...(notCounted.length ? [`## Checks that may stay pending at the merge\n\n${notCounted.map(n => `- ${n}`).join('\n')}`] : []),
  ].join('\n\n').concat('\n');
  return { text, code: codeOf(text), ...adrHashes(adr), ticket: ticket ? codeOf(ticket) : null };
}
