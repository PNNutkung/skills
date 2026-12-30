// The Cases section (ADR 0052): which real run reached each case of a new condition. The cases and the counts come from the test-quality skill next to this one.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { readJson, writePrivateJson } from './io.mjs';
import { markedSections, markerLine } from './marker.mjs';
import { baseRef, noBase } from './perfrun.mjs';
import { sentence } from './real.mjs';

export const CASES_ID = 'Cases:';
const OPEN = 'no real run and no reason', PLAN = 'cases: ', FENCE = '```';
const HASHES = 'files.json';
const NO_SKILL = 'the test-quality skill is not next to verify, so the cases of the new conditions were not checked: npx skills add PNNutkung/skills --skill test-quality';

const end = r => (r.runs.length ? r.runs.join(', ') : !r.told ? 'cannot be told' : r.reason ? `no real run (${r.reason})` : OPEN);
const line = r => `${r.file}:${r.line} "${r.text}" ${r.case}: ${end(r)}`;

/** The section: one line per case. errors: the wrong entries of plan.cases. */
export function casesSection(rows, { commit, notes = [], errors = [], result }) {
  const bad = errors.length || rows.some(r => end(r) === OPEN);
  const text = rows.length || result ? rows.map(line) : ['no new condition on the changed lines'];
  const body = [`result: ${result ?? (bad ? 'fail' : 'pass')}`, ...(commit ? [`commit: ${commit}`] : []), ...notes.map(n => `note: ${n}`), ...errors, FENCE, ...text, FENCE, ''].join('\n');
  return `## ${CASES_ID}\n${markerLine(body)}\n${body}\n`;
}

/** What is open in the section, one text per line of it. */
export function openCases(md) {
  const m = markedSections(md).get(CASES_ID);
  if (!m) return [];
  if (!m.intact) return ['Cases: the section was edited by hand: run verify again'];
  return m.body.split('\n').filter(l => l.endsWith(`: ${OPEN}`) || l.startsWith(PLAN));
}

/** Puts the reasons of plan.cases on the rows that no run reached. */
export function applyReasons(rows, given) {
  const list = Array.isArray(given) ? given : [];
  const errors = [], out = rows.map(r => ({ ...r }));
  for (const c of list) {
    const name = `${PLAN}${c?.at} ${c?.case}`, hit = out.filter(r => `${r.file}:${r.line}` === c?.at && r.case === c.case);
    const ran = [...new Set(hit.flatMap(r => r.runs))], open = hit.filter(r => !r.runs.length);
    if (!hit.length) errors.push(`${name} is not a case of this change`);
    else if (!open.length) errors.push(`${name} did run (${ran.join(', ')}): remove the entry`);
    else if (!sentence(c.why)) errors.push(`${name} needs why (3 words or more)`);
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
    /** The section from the counts of all ids (runs of other code of a file do not count). */
    section({ ids, commit, plan }) {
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
      return casesSection(done.rows, { commit, notes, errors: done.errors, ...(error && !done.errors.length ? { result: 'not checked' } : {}) });
    },
  };
}
