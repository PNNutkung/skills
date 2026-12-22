// Pure rules of the numeric expect (ADR 0032): read the last number `from` captures, check it against inclusive bounds and a baseline, lint the plan field.
const REGEX_FORM_RE = /^\/(.*)\/([a-z]*)$/s;
// optional sign; digits with `,` or `_` between groups of three (one kind per number), or plain digits; optional decimals and exponent (A4)
const NUMBER_RE = /^[+-]?(?:\d{1,3}(?:(?<sep>[,_])\d{3})(?:\k<sep>\d{3})*|\d+)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
const PERCENT = 100;
const PCT_DIGITS = 2;
const NUM_DIGITS = 6;
const LIMITS = { dropMaxPercent: 'drop', riseMaxPercent: 'rise' };
const WHY_HINT = 'say where the expected size comes from (one sentence)';
const ALLOWED = new Set(['run', 'remote']);
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const finite = v => typeof v === 'number' && Number.isFinite(v);
const show = v => JSON.stringify(v) ?? String(v);
const nonEmpty = v => typeof v === 'string' && v.trim() !== '';
const has = (o, k) => o?.[k] !== undefined;

/** A number as the verify file shows it: en-US groups, up to 6 decimals. */
export const fmt = v => (typeof v === 'number' ? v.toLocaleString('en-US', { maximumFractionDigits: NUM_DIGITS }) : show(v));
const pct = v => Number(v.toFixed(PCT_DIGITS));

/** -> { value } | { error: '"<text>" is not a number' } (A4). */
export function parseNumber(text) {
  const t = String(text).trim();
  const value = NUMBER_RE.test(t) ? Number(t.replace(/[,_]/g, '')) : NaN;
  return Number.isFinite(value) ? { value } : { error: `"${t}" is not a number` };
}

function regexOf(from) {
  const m = REGEX_FORM_RE.exec(String(from ?? ''));
  if (!m) return null;
  try { return new RegExp(m[1], `${m[2].replace(/[gy]/g, '')}g`); } catch { return null; }
}

/** -> { text } of group 1 of the last match of `from` (a /regex/flags string) whose group took part, or null (A3). */
export function lastCapture(from, output) {
  const re = regexOf(from);
  if (!re) return null;
  let last = null;
  for (const m of String(output ?? '').matchAll(re)) if (m[1] !== undefined) last = m[1];
  return last === null ? null : { text: last };
}

const rangeText = s => {
  if (has(s, 'min') && has(s, 'max')) return `[${fmt(s.min)}, ${fmt(s.max)}]`;
  if (has(s, 'min')) return `>= ${fmt(s.min)}`;
  return has(s, 'max') ? `<= ${fmt(s.max)}` : '';
};
const limited = s => Object.keys(LIMITS).some(k => has(s, k));

/** The baseline value: the one passed in, else a plan number; -> { value } | { error }. */
function baseOf(spec, baseline) {
  if (baseline) return baseline;
  if (finite(spec?.baseline)) return { value: spec.baseline };
  return { error: 'not read' };
}

/** -> { value, why[], line } for one output; line is the number: line of the section. Never throws. */
export function checkNumber(spec, output, { baseline } = {}) {
  const cap = lastCapture(spec?.from, output);
  if (!cap) {
    const what = `no match for ${spec?.from}`;
    return { value: null, why: [`number: ${what}`], line: `number: ${what}` };
  }
  const p = parseNumber(cap.text);
  if (p.error) return { value: null, why: [`number: ${p.error}`], line: `number: ${p.error}` };
  const value = p.value, why = [];
  if ((has(spec, 'min') && value < spec.min) || (has(spec, 'max') && value > spec.max)) why.push(`number ${fmt(value)} is outside ${rangeText(spec)}`);
  let line = `number: ${fmt(value)}`;
  if (limited(spec)) {
    const b = baseOf(spec, baseline);
    if (b.error) { why.push(`baseline: ${b.error}`); line += `; baseline: ${b.error}`; }
    else if (b.value === 0) { why.push('baseline is 0: percent not defined'); line += `; baseline ${fmt(0)}`; }
    else {
      const change = ((value - b.value) / Math.abs(b.value)) * PERCENT;
      line += `; baseline ${fmt(b.value)}; change ${pct(change)}%`;
      if (has(spec, 'dropMaxPercent') && -change > spec.dropMaxPercent) why.push(`number ${fmt(value)} is ${pct(-change)}% below baseline ${fmt(b.value)} (drop limit ${spec.dropMaxPercent}%)`);
      if (has(spec, 'riseMaxPercent') && change > spec.riseMaxPercent) why.push(`number ${fmt(value)} is ${pct(change)}% above baseline ${fmt(b.value)} (rise limit ${spec.riseMaxPercent}%)`);
    }
  }
  return { value, why, line };
}

const baseText = s => {
  if (finite(s.baseline)) return `baseline ${fmt(s.baseline)}`;
  if (isObject(s.baseline)) return `baseline of ${s.baseline.run}`;
  return 'the before side';
};

/** The number part of the expect: line (A12): regex, range, change limits and the why. */
export function describeNumber(spec) {
  const range = rangeText(spec);
  const parts = [`number ${spec.from}${range ? `${range.startsWith('[') ? ' in ' : ' '}${range}` : ''}`];
  for (const [k, word] of Object.entries(LIMITS)) if (has(spec, k)) parts.push(`${word} <= ${spec[k]}% vs ${baseText(spec)}`);
  parts.push(`why: ${spec.why}`);
  return parts.join('; ');
}

function fromErrors(from) {
  const m = typeof from === 'string' ? REGEX_FORM_RE.exec(from) : null;
  if (!m) return [`number.from ${show(from)} must be a /regex/ with one capture group`];
  let re;
  try { re = new RegExp(m[1], m[2]); } catch (e) { return [`number.from ${from} is not a valid regex: ${e.message}`]; }
  // a regex with an empty alternative matches '', so exec shows how many groups it has
  const groups = new RegExp(`${re.source}|`, re.flags.replace(/[gy]/g, '')).exec('').length - 1;
  return groups < 1 ? [`number.from ${from} has no capture group: wrap the number in ( )`] : [];
}

/** -> [error] for an entry's number field (A13, A11, A26); [] when there is none or it is fine. kind: run, remote, ci or accept. */
export function lintNumber(entry, kind) {
  const s = entry?.number;
  if (s === undefined) return [];
  const id = entry?.id ?? '?';
  const err = msg => `${id}: ${msg}`;
  if (!isObject(s)) return [err('number must be an object: { from, min, max, baseline, dropMaxPercent, riseMaxPercent, why }')];
  if (!ALLOWED.has(kind)) return [err(`number needs a run, remote or perf entry, not ${kind}`)];
  if (entry.flag !== undefined) return [err('number cannot be on a flag entry: give the number check its own entry')];
  const errors = fromErrors(s.from).map(err);
  const bad = k => has(s, k) && !finite(s[k]);
  for (const k of ['min', 'max', ...Object.keys(LIMITS)]) if (bad(k)) errors.push(err(`number.${k} ${show(s[k])} is not a finite number`));
  if (finite(s.min) && finite(s.max) && s.min > s.max) errors.push(err(`number.min ${s.min} is above number.max ${s.max}`));
  for (const k of Object.keys(LIMITS)) if (finite(s[k]) && s[k] < 0) errors.push(err(`number.${k} ${s[k]} is below 0`));
  const baseOk = finite(s.baseline) || (isObject(s.baseline) && nonEmpty(s.baseline.run));
  if (has(s, 'baseline') && !baseOk) errors.push(err('number.baseline must be a finite number or { "run": "<command>" }'));
  if (!has(s, 'min') && !has(s, 'max') && !limited(s)) errors.push(err('number has no bound: give min, max, or a baseline with dropMaxPercent or riseMaxPercent'));
  // a perf claim runs a before side, whose counted runs give the baseline (A22)
  const beforeSide = entry.perf?.claim !== undefined;
  if (!has(s, 'baseline') && !beforeSide) for (const k of Object.keys(LIMITS)) if (has(s, k)) errors.push(err(`number.${k} needs a baseline (a number or { "run": "<command>" })`));
  if (has(s, 'baseline') && !limited(s)) errors.push(err('number.baseline needs dropMaxPercent or riseMaxPercent'));
  if (kind === 'remote' && isObject(s.baseline)) errors.push(err('a remote entry takes a number baseline only: a baseline command would run on this machine, not where the output was made'));
  if (!nonEmpty(s.why)) errors.push(err(`number.why is missing: ${WHY_HINT}`));
  else if (!/\s/.test(s.why.trim())) errors.push(err(`number.why ${show(s.why.trim())} is a bare word: ${WHY_HINT}`));
  return errors;
}

/** -> { value } when every before-side value is the same, else { error } naming the values (A22). */
export function sameValues(values) {
  const list = Array.isArray(values) ? values : [];
  if (!list.length) return { error: 'before side has no counted value' };
  const distinct = [...new Set(list)];
  return distinct.length === 1 ? { value: distinct[0] } : { error: `before side counts differ: ${distinct.map(fmt).join(', ')}` };
}
