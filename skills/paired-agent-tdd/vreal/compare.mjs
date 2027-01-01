#!/usr/bin/env node
// Old runs of a skill against new ones: the middle cost and minutes, and a pass or fail for each limit (ADR 0053 D14).
//   record  --skill NAME --log FILE... [--verify FILE] [--by-hand N] [--findings N]     one record of one run, as JSON
//   compare --old FILE... --new FILE... [--usd-max N] [--minutes-max N]                 the two sides and the checks, as JSON
// A log is the output of `claude -p --output-format stream-json --verbose`; --verify is the output of `tdd.mjs verify`.
// Exit 0 ok or pass, 1 fail, 2 usage error. Node 22+, no dependencies.
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

class Usage extends Error {}
const RUNS_MIN = 3, PTDD = 'paired-agent-tdd';
const json = text => { try { return JSON.parse(text); } catch { return null; } };

/** The middle value of a list; the mean of the two middle ones when its length is even. */
export function middle(list) {
  const s = [...list].sort((a, b) => a - b), half = s.length >> 1;
  return s.length % 2 ? s[half] : (s[half - 1] + s[half]) / 2;
}

/** The milliseconds from the first to the last time stamp of a log; 0 with fewer than 2. */
function spanOf(lines) {
  const at = lines.map(l => Date.parse(l?.timestamp ?? l?.written_at)).filter(Number.isFinite);
  return at.length ? at.reduce((a, b) => Math.max(a, b)) - at.reduce((a, b) => Math.min(a, b)) : 0;
}

/** One record of one run. logs: the text of each log, in any order; verify: the parsed output of `tdd.mjs verify`, or null. */
export function recordOf({ skill, logs, verify = null, byHand = 0, findings = null }) {
  const sessions = new Map();
  let ms = 0;
  logs.forEach((text, i) => {
    const lines = text.split('\n').map(json), last = lines.findLast(r => r?.type === 'result');
    if (!last) throw new Usage(`log ${i + 1} has no result line`);
    for (const k of ['total_cost_usd', 'duration_ms']) if (!Number.isFinite(last[k])) throw new Usage(`log ${i + 1}: its last result line has no ${k}`);
    ms += Math.max(last.duration_ms, spanOf(lines)); // a process that waits for a background Workflow prints a result for each turn, and no turn counts the wait
    const id = last.session_id ?? i; // total_cost_usd grows over a session, also after --resume: the highest one is the cost
    sessions.set(id, Math.max(sessions.get(id) ?? 0, last.total_cost_usd));
  });
  return {
    skill, usd: [...sessions.values()].reduce((a, b) => a + b, 0), minutes: ms / 60000,
    dod: verify?.dod ? [verify.dod.covered, verify.dod.total] : null,
    mutants: verify?.mutants ? [verify.mutants.killed, verify.mutants.total] : null,
    final: verify?.final ?? null, findings, byHand,
  };
}

/** -> { pass, skill, old: {runs, usd, minutes}, new: {...}, checks: [{name, pass, why}], records } */
export function compareRuns({ old, new: neu, usdMax, minutesMax }) {
  const skills = [...new Set([...old, ...neu].map(r => r.skill))], ptdd = skills.includes(PTDD);
  const side = rs => ({ runs: rs.length, usd: rs.length ? middle(rs.map(r => r.usd)) : null, minutes: rs.length ? middle(rs.map(r => r.minutes)) : null });
  for (const r of [...old, ...neu]) if (!Number.isFinite(r?.usd) || !Number.isFinite(r?.minutes)) throw new Usage('a record has no number for usd or minutes');
  const a = side(old), b = side(neu);
  const checks = [
    { name: 'skill', pass: skills.length === 1, why: `the records are of ${skills.join(', ')}` },
    { name: 'runs', pass: a.runs >= RUNS_MIN && b.runs >= RUNS_MIN, why: `${a.runs} old and ${b.runs} new, ${RUNS_MIN} of each are needed` },
  ];
  const limit = (name, value, max) => { if (max !== undefined) checks.push({ name, pass: value !== null && value <= max, why: `the middle one is ${value}, the limit is ${max}` }); };
  limit('usd', b.usd, usdMax);
  limit('minutes', b.minutes, minutesMax);
  const every = (name, ok, show) => {
    const bad = neu.flatMap((r, i) => (ok(r) ? [] : [`new run ${i + 1}: ${show(r)}`]));
    checks.push({ name, pass: !bad.length, why: bad.join('; ') || 'ok in each new run' });
  };
  const full = (pair, r) => (pair ? pair[1] > 0 && pair[0] === pair[1] : r.skill !== PTDD);
  const shown = pair => (pair ? pair.join(' of ') : 'not measured');
  every('dod', r => full(r.dod, r), r => shown(r.dod));
  every('mutants', r => full(r.mutants, r), r => shown(r.mutants));
  every('final', r => r.final === true || (r.final === null && r.skill !== PTDD), r => String(r.final ?? 'not measured'));
  every('by hand', r => r.byHand === 0, r => `${r.byHand} repair(s) by hand`);
  return { pass: checks.every(c => c.pass), skill: skills.join(', '), old: a, new: b, checks, records: { old, new: neu } };
}

const read = f => { try { return readFileSync(f, 'utf8'); } catch (e) { throw new Usage(`cannot read ${f}: ${e.code}`); } };
const readJson = f => json(read(f)) ?? (() => { throw new Usage(`${f} is not JSON`); })();
const OPTIONS = { record: ['skill', 'log', 'verify', 'by-hand', 'findings'], compare: ['old', 'new', 'usd-max', 'minutes-max'] };
/** `--log a b --skill x` -> { log: ['a', 'b'], skill: ['x'] } */
function optionsOf(argv, known) {
  const o = {};
  let k = null;
  for (const a of argv) {
    if (a.startsWith('--')) { k = a.slice(2); if (!known.includes(k)) throw new Usage(`unknown option ${a}`); o[k] ??= []; } else if (k) o[k].push(a); else throw new Usage(`unexpected ${a}`);
  }
  const empty = Object.keys(o).find(x => !o[x].length);
  if (empty) throw new Usage(`--${empty} has no value`);
  return o;
}
function main([command, ...rest]) {
  if (!Object.hasOwn(OPTIONS, command ?? '')) throw new Usage('usage: compare.mjs record|compare; see the header of compare.mjs');
  const o = optionsOf(rest, OPTIONS[command]);
  const need = k => o[k] ?? (() => { throw new Usage(`--${k} is missing`); })();
  const number = (k, unset) => {
    if (!o[k]) return unset;
    if (!/^\d+(\.\d+)?$/.test(o[k][0])) throw new Usage(`--${k} ${o[k][0]} is not a number`);
    return Number(o[k][0]);
  };
  if (command === 'record') return recordOf({ skill: need('skill')[0], logs: need('log').map(read), verify: o.verify ? readJson(o.verify[0]) : null, byHand: number('by-hand', 0), findings: number('findings', null) });
  return compareRuns({ old: need('old').map(readJson), new: need('new').map(readJson), usdMax: number('usd-max'), minutesMax: number('minutes-max') });
}

const isMain = () => { try { return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url); } catch { return false; } };
if (isMain()) {
  try {
    const out = main(process.argv.slice(2));
    console.log(JSON.stringify(out));
    process.exitCode = out.pass === false ? 1 : 0;
  } catch (e) {
    if (!(e instanceof Usage)) throw e;
    console.log(JSON.stringify({ ok: false, error: e.message }));
    process.exitCode = 2;
  }
}
