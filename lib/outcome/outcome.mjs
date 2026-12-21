// The item states and the 4-label outcome rule (ADR 0029), shared by verify (Outcomes table) and ticket-writer (the PR body table).
// Pure: no I/O. Node 22+, no dependencies.

export const LABEL = Object.freeze({ met: 'met', notMet: 'not met', notMetAccepted: 'not met (accepted)', notRun: 'not run' });
export const MISSED_NOTE = '(target missed)';

/** The result line of an accepted item: `accepted A6`, or `accepted A6 (target missed)` when missed is true (A3). */
export const acceptedLine = (answerId, missed) => `accepted ${answerId}${missed === true ? ` ${MISSED_NOTE}` : ''}`;

const MISSED_RE = /^accepted\b.*\(\s*target\s+missed\s*\)$/;

/** 'pass' | 'fail' | 'accepted' | 'missed' | null from the text after `result:` or a bare state word (so a state maps to itself); any case, extra spaces. Never throws. */
export function itemState(result) {
  if (typeof result !== 'string') return null;
  const r = result.trim().toLowerCase();
  if (r === 'pass' || r === 'fail' || r === 'missed') return r;
  if (MISSED_RE.test(r)) return 'missed';
  return /^accepted\b/.test(r) ? 'accepted' : null;
}

/** One outcome's label from its items' states (A5): any fail -> not met; else any missed -> not met (accepted); else all pass/accepted -> met; else not run. */
export function outcomeLabel(states) {
  if (!Array.isArray(states)) return LABEL.notRun;
  if (states.includes('fail')) return LABEL.notMet;
  if (states.includes('missed')) return LABEL.notMetAccepted;
  return states.length && states.every(s => s === 'pass' || s === 'accepted') ? LABEL.met : LABEL.notRun;
}
