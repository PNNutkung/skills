// Tries outside the DoD (ADR 0052): the section of one try, its verdict, and what is still open. A heading with a colon can never be a DoD item id.
import { markedSections } from './marker.mjs';
import { fieldOf, oneLine, rebuild, renderSection } from './section.mjs';

export const VERDICT = { none: 'nothing found', bug: 'bug', useCase: 'use case' };
const WAITING = 'waiting';
export const tryId = id => `Try:${id}`;

/** The section of one try, waiting for its verdict. */
export function trySection(t, { env, run, commit, output, code }) {
  return renderSection({ id: tryId(t.id), env, run, result: WAITING, commit, extra: [`kind: ${t.kind}`, `want: ${t.want}`, `exit: ${code ?? 'none'}`], output });
}

/** The section with a verdict, or null when it is not one intact section. A second verdict replaces the first. */
export function withVerdict(text, { verdict, text: found, issue }) {
  const more = verdict === VERDICT.none ? [] : [`found: ${oneLine(found)}`, ...(issue ? [`issue: ${oneLine(issue)}`] : [])];
  return rebuild(text, head => head.filter(l => !/^(?:found|issue): /.test(l)).flatMap(l => (l.startsWith('result: ') ? [`result: ${verdict}`, ...more] : [l])));
}

/** What is open in the tries of the plan: [{ id, why }]. */
export function openTries(md, ids) {
  const marked = markedSections(md);
  return ids.flatMap(id => {
    const m = marked.get(tryId(id));
    const open = why => [{ id, why: `${id}: ${why}` }];
    if (!m) return open('no run in the verify file');
    if (!m.intact) return open(`the section was edited by hand: run --only ${id} again`);
    const result = fieldOf(m.body, 'result'), issue = fieldOf(m.body, 'issue');
    if (!Object.values(VERDICT).includes(result)) return open(`no verdict yet: verify.mjs find --id ${id} --none, --bug or --use-case`);
    return result === VERDICT.none || issue ? [] : open(`the ${result} has no issue: give --issue <url>`);
  });
}
