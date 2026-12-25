// The dev-workflow step table and its gates. Pure: callers gather the evidence (io.mjs) and pass it in.
// evidence = { facts, factsWhy, measure, dod: {ok, errors}, board: {ok, errors, choice, differs}, adr, plan: {errors}, pr, review: {ok, errors} (ok null: not checked), verify: {ok, errors}, retro, wiki: {errors} } (plan, differs, wiki with no errors: not checked)

export const STEPS = ['intake', 'dod', 'board', 'lock', 'tdd', 'review', 'verify', 'retro', 'done'];
/** Steps no answer can skip: what "done" means, the proof it works, and the look back (A5). */
export const NEVER_SKIP = ['dod', 'verify', 'retro'];
/** The only step a user's answer may skip: the concept board, for small work (A5). */
export const SKIPPABLE = ['board'];
const REASON_MIN_WORDS = 2;

const GATES = {
  intake: (ev, measure) => [
    ...(ev.facts ? [] : [ev.factsWhy ?? 'facts.md is missing or cites no file:line: send a low-tier subagent for the facts before the first question']),
    ...(measure && !ev.measure ? ['measure.md is missing: this run was opened with --measure (speed or size work), measure before asking'] : []),
  ],
  dod: ev => (ev.dod?.ok ? [] : ev.dod?.errors?.length ? ev.dod.errors : ['the DoD does not pass: run definition-of-done until dod.mjs check prints ok']),
  board: ev => {
    if (!ev.board?.ok) return ev.board?.errors?.length ? ev.board.errors : ['board.json is missing'];
    const differs = ev.board.differs ?? []; // the question the user answered is not this board (ADR 0044 A1)
    return ev.board.choice ? differs : [...differs, "the user's choice is not in answers.md: save their answer to the board question word for word"];
  },
  lock: ev => (ev.adr ? (ev.plan?.errors ?? []) : ['no ADR for this slug: run dod.mjs adr, adr-check and commit the ADR (and update the ticket) once']),
  tdd: ev => (ev.pr ? (ev.prWhy?.errors ?? []) : ['no pull request yet: open a draft pull request for the branch (next --pr <url>)']),
  // the pull request body again too: a fix of a finding can change it (ADR 0034 A15)
  review: ev => [...GATES.tdd(ev), ...(ev.review?.ok ? [] : ev.review?.errors?.length ? ev.review.errors : ['review: no review yet'])],
  // product code that changed after the review is refused here too (ADR 0034 A6); a run that never was in the step review has no errors here (A9)
  verify: ev => [
    ...(ev.verify?.ok ? [] : ev.verify?.errors?.length ? ev.verify.errors : ['verify.md is missing']),
    ...(ev.review?.errors ?? []),
  ],
  retro: ev => [
    ...(ev.retro ? [] : ['no retro log line for this branch: run the retro skill (retro.mjs log) before merging']),
    ...(ev.wiki?.errors ?? []), // ADR 0038 A6: the lessons are in the wiki before the merge
  ],
};

/** The reasons the gate out of `step` is closed; [] when it is open. */
export function gate(step, evidence, measure) {
  const g = GATES[step];
  if (!g) return [`no gate out of ${step}`];
  return g(evidence ?? {}, measure);
}

const nextOf = step => STEPS[STEPS.indexOf(step) + 1];

/** Move to the next step when the current gate is open. */
export function advance(state, evidence) {
  const errors = gate(state.step, evidence, state.measure);
  if (errors.length) return { ok: false, errors };
  return { ok: true, errors: [], state: { ...state, step: nextOf(state.step), ...(state.step === 'review' ? { reviewed: true } : {}) } };
}

/** Skip the current step on the user's answer (by id) that gives a reason; never DoD, verify or retro. */
export function skip(state, answers, answerId) {
  const step = state.step;
  if (NEVER_SKIP.includes(step)) return { ok: false, errors: [`${step} is never skipped`] };
  if (step === 'review') return { ok: false, errors: ['review is not skipped here: write a round {"commit": "<sha>", "skipped": "A<n>"} in RUN/review.json with the id of the user\'s answer that gives the reason'] };
  if (!SKIPPABLE.includes(step)) return { ok: false, errors: [`${step} cannot be skipped: only the concept board can, on the user's answer`] };
  const text = answers?.[answerId];
  if (typeof text !== 'string' || !text.trim()) return { ok: false, errors: [`${answerId} not in answers.md: save the user's answer word for word first`] };
  if (text.trim().split(/\s+/).length < REASON_MIN_WORDS) return { ok: false, errors: [`${answerId} gives no reason: the user's answer must say why the step is skipped`] };
  return { ok: true, errors: [], state: { ...state, step: nextOf(step), skipped: { ...state.skipped, [step]: answerId } } };
}

/** The step to resume at from what the repo shows (A18): the furthest gate whose evidence is there. */
export function inferStep(ev) {
  // a chain: a later piece of evidence counts only when every earlier one is there too
  if (!ev.adr) return 'intake';
  if (!ev.pr) return 'tdd';
  if (!ev.verify?.ok) return 'review'; // the record was in the run folder: nothing shows that the review was done (ADR 0034 A17)
  if (!ev.retro) return 'retro';
  return 'done';
}
