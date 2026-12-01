// Pure perf statistics and checks for verify (ADR 0014): median and range, the exact one-sided Mann-Whitney U test, the verdict on a
// claim, the section lines and the plan entry check. No IO: verify.mjs times the runs and writes the lines.
import { BARE_WORDS } from './expect.mjs';
import { FLAG, RUNS_MAX } from './flags.mjs';

export const CLAIM = { faster: 'faster', notSlower: 'notSlower' };
export const DIRECTION = { faster: 'faster', slower: 'slower' };
const RUN_KIND = 'run';
const SMALLEST_RUNS = 3;
const P_FLOOR = 0.001;
const TEST_NAME = 'Mann-Whitney U, one-sided';
const NO_VERDICT = 'perf: not judged: a side has no successful counted run';
const NOTES = { limiter: 'what limits the time', matters: 'why the time matters end to end' };

const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonEmpty = v => typeof v === 'string' && v.trim() !== '';
const show = v => (typeof v === 'string' ? JSON.stringify(v) : String(v));

/** The middle value; the mean of the two middle values when the count is even. NaN for no values. */
export function median(xs) {
  const s = [...xs].sort((a, b) => a - b), mid = Math.floor(s.length / 2);
  if (!s.length) return NaN;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export const spread = xs => ({ min: Math.min(...xs), max: Math.max(...xs) });

/** Ranks of the pooled values, doubled so tied midranks stay whole numbers. */
function doubledRanks(values) {
  const order = values.map((v, i) => i).sort((a, b) => values[a] - values[b]);
  const ranks = new Array(values.length);
  for (let i = 0; i < order.length;) {
    let j = i;
    while (j + 1 < order.length && values[order[j + 1]] === values[order[i]]) j++;
    // ranks i+1 .. j+1 tie: each gets their mean, (i+1 + j+1) / 2, doubled
    for (let k = i; k <= j; k++) ranks[order[k]] = i + j + 2;
    i = j + 1;
  }
  return ranks;
}

/**
 * Exact one-sided Mann-Whitney U. direction faster: H1 after < before; slower: H1 after > before. -> { p, u } with u the after side's U.
 * The null distribution counts every split of the actual (tied) ranks into the two sides, by dynamic programming over (size, rank sum).
 */
export function uTest(before, after, direction) {
  if (direction !== DIRECTION.faster && direction !== DIRECTION.slower) throw new Error(`uTest direction must be faster or slower, not ${direction}`);
  const n1 = before.length, n2 = after.length;
  const ranks = doubledRanks([...before, ...after]);
  const observed = ranks.slice(n1).reduce((s, r) => s + r, 0);
  const maxSum = ranks.reduce((s, r) => s + r, 0);
  // ways[k][s]: subsets of k ranks seen so far whose doubled ranks sum to s
  const ways = Array.from({ length: n2 + 1 }, () => new Float64Array(maxSum + 1));
  ways[0][0] = 1;
  ranks.forEach((r, i) => {
    for (let k = Math.min(i + 1, n2); k >= 1; k--) {
      const into = ways[k], from = ways[k - 1];
      for (let s = maxSum; s >= r; s--) into[s] += from[s - r];
    }
  });
  let hits = 0, total = 0;
  ways[n2].forEach((count, s) => {
    total += count;
    if (direction === DIRECTION.faster ? s <= observed : s >= observed) hits += count;
  });
  // hits sums a subset of the counts total sums, in the same order, so hits <= total even after rounding
  return { p: hits / total, u: observed / 2 - (n2 * (n2 + 1)) / 2 };
}

/** The smallest p the exact test can give for these run counts: 1 / C(n1 + n2, n1). */
export function smallestP(n1, n2) {
  let splits = 1;
  for (let i = 1; i <= n1 && splits !== Infinity; i++) splits = (splits * (n2 + i)) / i;
  return 1 / splits;
}

/** The smallest runs per side (3 or more) whose smallest p is below pMax. */
export function runsNeeded(pMax) {
  if (!(pMax > 0)) return Infinity;
  let n = SMALLEST_RUNS;
  while (smallestP(n, n) >= pMax) n++;
  return n;
}

/** Seconds of the counted successful runs per side -> { p, measurable, direction, gapSec, gapPct, pass }. */
export function verdict({ before, after, claim, pMax }) {
  const pFaster = uTest(before, after, DIRECTION.faster).p;
  const pSlower = uTest(before, after, DIRECTION.slower).p;
  // With VERIFY_PERF_P_MAX at 0.5 or more both one-sided p can be below it: the smaller one names the direction.
  const direction = pFaster < pMax && pFaster < pSlower ? DIRECTION.faster : pSlower < pMax && pSlower < pFaster ? DIRECTION.slower : null;
  const p = direction === DIRECTION.faster ? pFaster : direction === DIRECTION.slower ? pSlower : claim === CLAIM.notSlower ? pSlower : pFaster;
  const gapSec = median(before) - median(after), base = median(before);
  return {
    p, measurable: direction !== null, direction, gapSec, gapPct: base === 0 ? null : (gapSec / base) * 100,
    pass: claim === CLAIM.notSlower ? direction !== DIRECTION.slower : direction === DIRECTION.faster,
  };
}

export const targetMet = (times, target) => median(times) <= target;

export const secs = x => (Math.abs(x) < 1 ? x.toFixed(2) : x.toFixed(1));
export const pText = p => (p < P_FLOOR ? `p < ${P_FLOOR}` : `p = ${p.toFixed(3)}`);
// errors and warm-up may be one number for every side or { before, after }
const perSide = (x, side, fallback) => (isObject(x) ? x[side] ?? fallback : x ?? fallback);

function sideLine(label, times, errors, warmup) {
  const tail = `runs ${times.length}, errors ${errors}, warm-up: ${warmup}`;
  if (!times.length) return `${label}: ${tail}`;
  const { min, max } = spread(times);
  return `${label}: median ${secs(median(times))} s, min ${secs(min)} s, max ${secs(max)} s, ${tail}`;
}

function verdictLine(v, nBefore, nAfter) {
  const how = `${pText(v.p)} (${TEST_NAME}, ${nBefore} + ${nAfter} runs)`;
  if (!v.direction) return `perf: no measurable difference, ${how}`;
  const sign = v.direction === DIRECTION.faster ? 1 : -1;
  const pct = v.gapPct === null ? '' : ` (${(sign * v.gapPct).toFixed(1)} %)`;
  return `perf: ${v.direction} by ${secs(sign * v.gapSec)} s${pct}, ${how}`;
}

/** The perf lines of a section: perf (comparison), target, before, after or runs, limiter, matters. v is verdict() of a comparison, none when not judged. */
export function perfLines({ claim, target, before = [], after = [], v, warmup = 1, errors = 0, limiter, matters }) {
  const comparison = claim !== undefined;
  const lines = [];
  if (comparison) lines.push(v ? verdictLine(v, before.length, after.length) : NO_VERDICT);
  if (target !== undefined) {
    lines.push(after.length
      ? `target: median ${secs(median(after))} s ${targetMet(after, target) ? '<=' : '>'} ${target} s`
      : `target: no counted runs to hold to ${target} s`);
  }
  if (comparison) lines.push(sideLine('before', before, perSide(errors, 'before', 0), perSide(warmup, 'before', 1)));
  lines.push(sideLine(comparison ? 'after' : 'runs', after, perSide(errors, 'after', 0), perSide(warmup, 'after', 1)));
  lines.push(`limiter: ${limiter}`, `matters: ${matters}`);
  return lines;
}

function kindOf(e) {
  if (e.kind) return e.kind;
  if (e.accepted !== undefined) return 'accept';
  if (e.ci !== undefined) return 'ci';
  if (e.remote === true) return 'remote';
  return RUN_KIND;
}

/** -> error strings for a plan entry's perf part; [] when it is fine. Never throws. */
export function checkPerfEntry(entry, { runsMin, pMax }) {
  const id = entry?.id ?? '?', perf = entry?.perf, errors = [];
  if (!isObject(perf)) return [`${id}: perf must be an object: { target, claim, runs, limiter, matters }`];
  const kind = kindOf(entry);
  if (kind !== RUN_KIND) errors.push(`${id}: perf needs a local run (run:), not ${kind}`);
  if (entry.flag !== undefined) errors.push(`${id}: perf and flag cannot share an entry: give the flag runs their own entry`);
  const { claim, target, runs } = perf;
  if (claim === undefined && target === undefined) errors.push(`${id}: perf needs a target (seconds), a claim (faster or notSlower), or both`);
  const claimOk = claim === CLAIM.faster || claim === CLAIM.notSlower;
  if (claim !== undefined && !claimOk) errors.push(`${id}: perf.claim ${show(claim)} is not faster or notSlower`);
  if (target !== undefined && !(typeof target === 'number' && Number.isFinite(target) && target > 0)) errors.push(`${id}: perf.target ${show(target)} is not a number of seconds above 0`);
  const runsOk = runs === undefined || (Number.isInteger(runs) && runs >= 0);
  const runsSane = runsOk && (runs === undefined || runs <= RUNS_MAX);
  if (!runsOk) errors.push(`${id}: perf.runs ${show(runs)} is not a whole number`);
  else if (runs !== undefined && runs > RUNS_MAX) errors.push(`${id}: perf.runs ${show(runs)} is above ${RUNS_MAX}: ask for ${RUNS_MAX} or fewer`);
  else if (runs !== undefined && runs < runsMin) errors.push(`${id}: perf.runs ${runs} is below ${FLAG.runsMin}=${runsMin}: ask for ${runsMin} or more, or leave runs out`);
  for (const [name, hint] of Object.entries(NOTES)) {
    const v = perf[name];
    if (!nonEmpty(v)) errors.push(`${id}: perf.${name} is missing: say ${hint}`);
    else if (BARE_WORDS.has(v.trim().toLowerCase())) errors.push(`${id}: perf.${name} ${show(v)} is a bare word: say ${hint}`);
  }
  if (claim === undefined) for (const name of ['before', 'base']) if (perf[name] !== undefined) errors.push(`${id}: perf.${name} needs a claim: only a comparison runs a before side`);
  if (perf.before !== undefined && perf.base !== undefined) errors.push(`${id}: perf has both before and base: give one`);
  if (perf.before !== undefined && !nonEmpty(perf.before)) errors.push(`${id}: perf.before must be the command for the before side`);
  if (perf.base !== undefined && !nonEmpty(perf.base)) errors.push(`${id}: perf.base must be a git ref`);
  if (claimOk && runsSane) {
    const n = Math.max(runs ?? runsMin, runsMin), least = smallestP(n, n);
    if (least >= pMax) errors.push(`${id}: ${n} + ${n} runs can never give p below ${pMax} (smallest p ${least.toPrecision(3)}): use ${runsNeeded(pMax)} runs or more (perf.runs, or ${FLAG.runsMin})`);
  }
  return errors;
}

// Copied from skills/definition-of-done/dodcheck.mjs (a parity test keeps them equal): "<= 80 s", "under 2 min", "ไม่เกิน 60 วิ".
const TIME_TARGET = /(?:<=|≤|<|\bunder|\bwithin|\bat most|ไม่เกิน|ภายใน)\s*(\d+(?:\.\d+)?)\s*(s|secs?|seconds?|min|mins|minutes?|วิ|วินาที|นาที)(?![A-Za-z฀-๿])/gi;
const UNIT_SECONDS = u => (/^(min|mins|minutes?|นาที)$/i.test(u) ? 60 : 1);

/** The wall-time targets in a text, in seconds. */
export function timeTargets(text) {
  return [...String(text ?? '').matchAll(TIME_TARGET)].map(m => Number(m[1]) * UNIT_SECONDS(m[2]));
}
