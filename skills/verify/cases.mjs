// The Cases section (ADR 0052, short since ADR 0054): which real run reached each case of a new condition. The cases and the counts come from the test-quality skill next to this one.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readJson, writePrivateJson } from './io.mjs';
import { markedSections, markerLine } from './marker.mjs';
import { baseRef, noBase } from './perfrun.mjs';
import { sentence } from './real.mjs';

export const CASES_ID = 'Cases:';
const OPEN = 'no real run and no reason', PLAN = 'cases: ', FENCE = '```';
const HASHES = 'files.json', LIST = 'cases.txt';
const NO_SKILL = 'the test-quality skill is not next to verify, so the cases of the new conditions were not checked: npx skills add PNNutkung/skills --skill test-quality';

const oneLine = text => String(text).replace(/\s+/g, ' ').trim();
const end = r => (r.runs.length ? r.runs.join(', ') : !r.told ? 'cannot be told' : r.reason ? `no real run (${oneLine(r.reason)})` : OPEN);
const name = r => `${r.file}:${r.line} "${r.text}" ${r.case}`;
const line = r => `${name(r)}: ${end(r)}`;
const some = n => (n === 1 ? '1 case' : `${n} cases`);

/** Every case, one line each, with the runs that reached it: the text of cases.txt in the run folder. */
export const caseList = rows => rows.map(r => `${line(r)}\n`).join('');

/** What a reader must judge: the open cases, then the ones with no real run under their reason, then the ones that cannot be told (ADR 0054). */
function shortList(rows) {
  const left = rows.filter(r => !r.runs.length), isOpen = r => end(r) === OPEN, groups = Map.groupBy(left.filter(r => !isOpen(r)), r => (r.told ? oneLine(r.reason) : null));
  const unknown = groups.get(null) ?? [];
  groups.delete(null);
  const under = list => list.map(r => `  ${name(r)}`);
  return [
    ...left.filter(isOpen).map(line),
    ...[...groups].flatMap(([why, list]) => [`${some(list.length)}, no real run: ${why}`, ...under(list)]),
    ...(unknown.length ? [`${some(unknown.length)} cannot be told from the run counts`, ...under(unknown)] : []),
    ...(rows.length && !left.length ? ['every case had a real run'] : []),
  ];
}

/** The section. errors: the wrong entries of plan.cases. */
export function casesSection(rows, { commit, notes = [], errors = [], result }) {
  const bad = errors.length || rows.some(r => end(r) === OPEN);
  const text = rows.length || result ? shortList(rows) : ['no new condition on the changed lines'];
  const ran = rows.length ? [`ran: ${rows.filter(r => r.runs.length).length} of ${rows.length} cases had a real run (all cases: ${LIST} in the run folder)`] : [];
  const body = [`result: ${result ?? (bad ? 'fail' : 'pass')}`, ...(commit ? [`commit: ${commit}`] : []), ...ran, ...notes.map(n => `note: ${n}`), ...errors, FENCE, ...text, FENCE, ''].join('\n');
  return `## ${CASES_ID}\n${markerLine(body)}\n${body}\n`;
}

/** What is open in the section, one text per line of it. A reason can end like an open case; the line above its cases is not one. */
export function openCases(md) {
  const m = markedSections(md).get(CASES_ID);
  if (!m) return ['Cases: the cases were not checked: verify.mjs run'];
  if (!m.intact) return ['Cases: the section was edited by hand: run verify again'];
  return m.body.split('\n').filter(l => (l.endsWith(`: ${OPEN}`) && !/^\d+ cases?, no real run: /.test(l)) || l.startsWith(PLAN));
}

/** Which rows an entry names: one line, a range of lines or a whole file. */
function named(at, rows) {
  const whole = rows.filter(r => r.file === at);
  if (whole.length) return whole;
  const [, file, from, to = from] = /^(.*):(\d+)(?:-(\d+))?$/.exec(at) ?? [];
  return rows.filter(r => r.file === file && r.line >= Number(from) && r.line <= Number(to));
}
const WHOLE = n => Number.isInteger(n) && n > 0;
/** The error of a count that is missing or wrong, or null. */
function countError(title, count, n) {
  const write = `then write "count": ${n}`;
  if (!WHOLE(count)) return `${title} covers ${n === 1 ? '1 open case: read it' : `${n} open cases: read them`}, ${write}`;
  return count === n ? null : `${title} says ${some(count)} and covers ${n} now: read the new ones, ${write}`;
}

/** Puts the reasons of plan.cases on the rows that no run reached. An entry of one place and side counts first; then an entry for a file or a range covers
 * the open cases that are left, and its count must be right, so that one more case of a later change is noticed (ADR 0054). A case in place of another one is not. */
export function applyReasons(rows, given) {
  const list = Array.isArray(given) ? given : [], errors = [], out = rows.map(r => ({ ...r }));
  const isPlace = c => typeof c?.at !== 'string' || (c.case !== undefined && /:\d+$/.test(c.at));
  for (const c of [...list.filter(isPlace), ...list.filter(c => !isPlace(c))]) {
    const title = `${PLAN}${c?.at}${c?.case === undefined && !isPlace(c) ? '' : ` ${c?.case}`}`, place = isPlace(c);
    const hit = named(String(c?.at), out).filter(r => c?.case === undefined || r.case === c.case);
    const open = hit.filter(r => !r.runs.length && (place || (r.told && !r.reason)));
    const wrong = place && !hit.length ? `${title} is not a case of this change`
      : place && !open.length ? `${title} did run (${[...new Set(hit.flatMap(r => r.runs))].join(', ')}): remove the entry`
      : !open.length ? `${title} covers no open case: remove the entry`
      : !sentence(c.why) ? `${title} needs why (3 words or more)`
      : place && c.count === undefined ? null : countError(title, c.count, open.length);
    if (wrong) errors.push(wrong);
    else for (const r of open) r.reason = c.why;
  }
  return { rows: list.length ? out : rows, errors };
}

// ---- the counts of the real runs: <run folder>/cov/<id>, one folder of V8 files per item or try, with the hashes of the changed files at that time
const covDir = (runDir, id) => join(runDir, 'cov', id);
const hash = p => createHash('sha256').update(readFileSync(p)).digest('hex');
/** The changed source files of the branch: Map(file -> lines); { error } when there is no base to compare with. */
function changes(tq, repo) {
  try { return { sources: tq.selectChanges({ repo, base: baseRef(repo, {}) }).sources }; } catch (e) { return { sources: new Map(), error: noBase(e) }; }
}

/** Counters for one verify run. tq: { selectChanges, langOf, conditionsOf, caseCounts, readReports, parseLcovBranches }, or null when that skill is missing. */
export function caseRuns({ repo, runDir, tq }) {
  const { sources, error } = tq ? changes(tq, repo) : { sources: new Map() };
  const isJs = f => !['py', null].includes(tq.langOf(f));
  const read = f => readFileSync(join(repo, f), 'utf8');
  const listFile = join(runDir, LIST);
  return {
    /** The environment that makes the Node processes of one run write their counts; an earlier run of the same id is dropped. */
    env(env, id) {
      const dir = covDir(runDir, id);
      rmSync(dir, { recursive: true, force: true });
      if (!sources.size) return env;
      mkdirSync(dir, { recursive: true });
      writePrivateJson(join(dir, HASHES), Object.fromEntries([...sources.keys()].map(f => [f, hash(join(repo, f))])));
      return { ...env, NODE_V8_COVERAGE: dir };
    },
    /** More runs of the same id, such as many users: their counts are added. */
    more: (env, id) => (sources.size ? { ...env, NODE_V8_COVERAGE: covDir(runDir, id) } : env),
    /** Items that shared one run share its counts. */
    copy(from, to) {
      if (!existsSync(covDir(runDir, from))) return;
      rmSync(covDir(runDir, to), { recursive: true, force: true });
      cpSync(covDir(runDir, from), covDir(runDir, to), { recursive: true });
    },
    /** The file with every case, or undefined when there is none. */
    listFile: () => (existsSync(listFile) ? listFile : undefined),
    /** The section from the counts of all ids (runs of other code of a file do not count); every case goes to listFile. */
    section({ ids, commit, plan }) {
      rmSync(listFile, { force: true }); // an old one has cases of an older run, and its mode would stay
      if (!tq) return casesSection([], { commit, notes: [NO_SKILL], result: 'not checked' });
      const notes = error ? [`no code to compare with: ${error}`] : [], rows = [];
      const js = [...sources.keys()].filter(isJs), abs = f => join(repo, f);
      const cases = new Map(js.map(f => [f, tq.conditionsOf(read(f), sources.get(f), tq.langOf(f))]));
      const list = js.flatMap(file => cases.get(file).map(c => ({ file, line: c.line, text: c.text, case: c.case, runs: [], told: true })));
      for (const id of ids) {
        const dir = covDir(runDir, id), at = readJson(join(dir, HASHES)) ?? {};
        const same = js.filter(f => at[f] === hash(abs(f)));
        const reports = tq.readReports(dir, same.map(abs));
        for (const f of same) {
          if (reports.get(abs(f)).includes(null)) notes.push(`${f}: a tool changed the code before it ran in ${id}, so these counts do not fit the file`);
          const mine = list.filter(r => r.file === f);
          tq.caseCounts(cases.get(f), reports.get(abs(f))).forEach((n, i) => { if (n === null) mine[i].told = false; else if (n > 0) mine[i].runs.push(id); });
        }
      }
      rows.push(...list);
      const other = [...sources.keys()].filter(f => !isJs(f));
      const lcov = plan.cover ? tq.parseLcovBranches(existsSync(join(repo, plan.cover)) ? read(plan.cover) : '') : null;
      for (const f of other) {
        notes.push(`${f}: single conditions were not counted${lcov ? `; the branch records of ${plan.cover} are used` : ': give "cover": "<lcov file>" in the plan'}`);
        for (const r of lcov?.get(f) ?? []) if (sources.get(f).has(r.line)) rows.push({ file: f, line: r.line, text: `branch ${r.branch}`, case: 'ran', runs: r.taken > 0 ? [plan.cover] : [], told: true });
      }
      const done = applyReasons(rows, plan.cases);
      if (rows.length) writeFileSync(listFile, caseList(done.rows), { mode: 0o600 });
      return casesSection(done.rows, { commit, notes, errors: done.errors, ...(error && !done.errors.length ? { result: 'not checked' } : {}) });
    },
  };
}
