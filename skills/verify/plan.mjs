// Pure check of plan.json against the items, the booked envs, the new flags and answers.md (ADR 0009 A1, A3, A5, A6, A8, A14), the perf entries (ADR 0014)
// and, while imageSeen is true, the image entries (want, run kind only: ADR 0027); an accepted entry says missed: true or false (ADR 0029); the number check (ADR 0032);
// real runs, tries, users and profiles (ADR 0052).
import { isAbsolute, normalize } from 'node:path';
import { describeExpect, lintExpect } from './expect.mjs';
import { FLAG, PERF_DEFAULT } from './flags.mjs';
import { checkPerfEntry, timeTargets } from './perf.mjs';
import { lintNumber } from './number.mjs';
import { checkReal, checkTries, nonEmpty } from './real.mjs';
import { checkImageEntry } from './seen.mjs';
import { checkService, checkUse } from './users.mjs';

export const KIND = { run: 'run', ci: 'ci', remote: 'remote', accept: 'accept' };
const FLAG_RE = /^[A-Z][A-Z0-9]*_[A-Z0-9_]*(ENABLED|MODE|MAX|MIN)$/;
const ANSWER_ID_RE = /^A\d+$/;
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

/** The value of the flipped run: true <-> false, or the plan's own flag.flipped for a non-boolean flag. */
export function flipped(flag) {
  const d = String(flag?.default ?? '').trim().toLowerCase();
  if (d === 'true') return 'false';
  if (d === 'false') return 'true';
  return nonEmpty(flag?.flipped) ? flag.flipped : null;
}

const kindOf = e => (e.accepted !== undefined ? KIND.accept : e.ci !== undefined ? KIND.ci : e.remote === true ? KIND.remote : nonEmpty(e.run) ? KIND.run : null);
const answerOk = (a, answers) => typeof a === 'string' && ANSWER_ID_RE.test(a) && nonEmpty(answers?.[a]);

/** -> { ok, errors, entries, needsAsk }; entries carry kind and expectLine. Never throws. */
export function checkPlan(plan, {
  items = [], booked = [], newFlags = [], answers = {}, perfCheck = true, runsMin = PERF_DEFAULT.runsMin, pMax = PERF_DEFAULT.pMax, tags = false, imageSeen = true, real = false, profile = false,
} = {}) {
  const errors = [], entries = [], needsAsk = [];
  if (!isObject(plan) || !Array.isArray(plan.items)) return { ok: false, errors: ['plan.json must be an object with items: [{ id, env, run, expect }]'], entries, needsAsk };
  if (!items.length) errors.push('no items to verify: no ADR with dod: <slug> and no claims.json');
  const ids = new Set(items.map(i => i.id));
  const seen = new Set();
  for (const raw of plan.items) {
    if (!isObject(raw) || !nonEmpty(raw.id)) { errors.push(`entry ${JSON.stringify(raw)} has no id`); continue; }
    const e = raw, id = e.id;
    if (seen.has(id)) { errors.push(`duplicate entry ${id}: one entry per item`); continue; }
    seen.add(id);
    if (!ids.has(id)) errors.push(`${id} is not a DoD item (${[...ids].join(', ') || 'none'})`);
    if (!nonEmpty(e.env)) errors.push(`${id}: no env (a booked env name)`);
    else if (booked.length && !booked.includes(e.env.trim().toLowerCase())) errors.push(`${id}: env "${e.env}" is not booked (${booked.map(n => `[${n}]`).join(', ')})`);
    const kind = kindOf(e);
    if (!kind) { errors.push(`${id}: no command, no ci, no remote and no accepted answer: a check that is not a command needs the user's answer (accepted: "A<n>")`); continue; }
    if (kind === KIND.accept && !answerOk(e.accepted, answers)) errors.push(`${id}: accepted ${e.accepted} is not in answers.md`);
    // ADR 0029 A2: the agent decides each time; no default can hide a missed target
    if (kind === KIND.accept && typeof e.missed !== 'boolean') errors.push(`${id}: an accepted entry needs missed: true (the target was missed) or missed: false (no command to run)`);
    if (kind === KIND.ci && !nonEmpty(e.ci)) errors.push(`${id}: ci must name the check run`);
    if (kind === KIND.remote) {
      if (!nonEmpty(e.run)) errors.push(`${id}: a remote entry needs run: the command run there`);
      if (e.approved === undefined) { errors.push(`${id}: remote run needs the user's approval: ask before running on their machine or a remote system, save the answer, set approved: "A<n>"`); needsAsk.push(id); }
      else if (!answerOk(e.approved, answers)) { errors.push(`${id}: approved ${e.approved} is not in answers.md`); needsAsk.push(id); }
    }
    if (e.exit !== undefined && !(Number.isInteger(e.exit) && e.exit >= 0 && e.exit <= 255)) errors.push(`${id}: exit must be a whole number from 0 to 255`);
    if (e.image !== undefined && (!nonEmpty(e.image) || isAbsolute(e.image) || normalize(e.image).startsWith('..'))) errors.push(`${id}: image must be a path inside the repo, relative to its root`);
    if (imageSeen) errors.push(...checkImageEntry(e, kind));
    if (real) errors.push(...checkReal({ ...e, kind })); // ADR 0052: a real run is the proof, the tests run on CI
    errors.push(...(profile ? checkUse({ ...e, kind }, { answers }) : checkService(e)));
    if (kind === KIND.run || kind === KIND.remote) errors.push(...lintExpect(e));
    errors.push(...lintNumber(e, kind)); // ADR 0032: run, remote and perf entries only
    if (e.flag !== undefined) {
      if (!isObject(e.flag) || !FLAG_RE.test(String(e.flag.name ?? ''))) errors.push(`${id}: flag name must look like NAME_ENABLED, NAME_MODE, NAME_MAX or NAME_MIN`);
      else if (flipped(e.flag) === null) errors.push(`${id}: flag ${e.flag.name} has default ${e.flag.default ?? '(none)'}: give default true or false, or flag.flipped for the flipped run`);
      if (kind !== KIND.run) errors.push(`${id}: flag runs need a local run (run:), not ${kind}`);
    }
    if (e.perf !== undefined) errors.push(...checkPerfEntry({ ...e, kind }, { runsMin, pMax }));
    entries.push({ ...e, kind, expectLine: describeExpect(e, { tags }) });
  }
  if (real) errors.push(...checkTries(plan), ...Object.entries(plan.ci?.notCounted ?? {}).filter(([, why]) => !nonEmpty(why)).map(([name]) => `ci.notCounted: ${name} needs a reason`));
  if (real) {
    if (plan.bugs !== undefined && !(Array.isArray(plan.bugs) && plan.bugs.every(isObject))) errors.push('bugs must be a list: [{ id, where, tests }]');
    for (const t of (Array.isArray(plan.tries) ? plan.tries : []).filter(isObject)) {
      errors.push(...checkService(t));
      if (ids.has(t.id)) errors.push(`${t.id}: a DoD item has this id too: give the try another number`);
    }
  }
  const envOf = e => String(e.env ?? '').trim().toLowerCase();
  // a local run's env is this session's machine: an entry there is run by verify.mjs, never relayed by hand through record
  for (const e of entries.filter(x => x.kind === KIND.remote)) {
    const local = entries.find(x => x.kind === KIND.run && envOf(x) === envOf(e));
    if (local) errors.push(`${e.id}: env "${e.env}" is where this session runs commands (${local.id} runs there): run it with verify.mjs run, not remote`);
  }
  for (const { id } of items) if (!seen.has(id)) errors.push(`${id}: no plan entry`);
  if (perfCheck) {
    for (const { id, text } of items) {
      const e = entries.find(x => x.id === id);
      const times = timeTargets(text);
      if (!e || !times.length || e.kind === KIND.accept) continue;
      if (e.perf === undefined) errors.push(`${id} sets a wall-time target: add a perf entry, or accepted A<n> for a limit such as a timeout (${FLAG.perfCheck}=false turns this off)`);
      else {
        const limit = Math.min(...times), target = e.perf?.target;
        if (target === undefined) errors.push(`${id} sets a wall-time target of ${limit} s: its perf entry needs a target of ${limit} s or less (perf.target), not only a claim`);
        else if (typeof target === 'number' && target > limit) errors.push(`${id} sets a wall-time target of ${limit} s: perf.target ${target} is above it`);
      }
    }
  }
  for (const n of booked) if (!entries.some(e => envOf(e) === n)) errors.push(`booked env [${n}] has no entry: plan at least one item there`);
  for (const f of newFlags) if (!entries.some(e => e.flag?.name === f)) errors.push(`new flag ${f} has no entry with flag: { name: "${f}", default } (flag runs always happen)`);
  return { ok: errors.length === 0, errors, entries, needsAsk };
}
