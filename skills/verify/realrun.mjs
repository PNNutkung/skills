// The new kind of verify run (ADR 0052), called by verify.mjs: what happens around the runs of the items. Profiles, many users, tries, the CI jobs, the cases of new
// conditions, and what an earlier failure of an item leaves behind.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { openBugs } from './bugs.mjs';
import { CASES_ID, caseRuns, openCases } from './cases.mjs';
import { TESTS_ID, ciAll, testsSection } from './ci.mjs';
import { git, readJson, writePrivateJson } from './io.mjs';
import { markedSections, splitSections } from './marker.mjs';
import { KIND } from './plan.mjs';
import { runProfile } from './profile.mjs';
import { runCommand } from './runner.mjs';
import { fieldOf } from './section.mjs';
import { VERDICT, openTries, tryId, trySection, withVerdict } from './tries.mjs';
import { runUsers, withService } from './users.mjs';

const HISTORY = 'history.json';
const BUG_LINE = /^(?:bug|plan-mistake): /;
const triesOf = plan => (Array.isArray(plan?.tries) ? plan.tries : []);
/** Every id that writes run counts: the items and the tries. */
export const countedIds = (entries, plan) => [...entries.filter(e => e.kind === KIND.run).map(e => e.id), ...triesOf(plan).map(t => t.id)];

/** The modules of test-quality that count cases, or null when that skill is not there. load: optionalModule of verify.mjs. */
export async function caseTools(load) {
  const all = await Promise.all(['select', 'conditions', 'branch'].map(n => load(new URL(`../test-quality/${n}.mjs`, import.meta.url).href)));
  return all.every(Boolean) ? Object.assign({}, ...all) : null;
}
export { caseRuns };

/** The profile and the users of the items that passed, one item at a time so that no other work is in the times. results: [{ e, pass, why, extra }], changed in place. */
export async function measure(results, { repo, runDir, env, timeoutSec, runsMin, pMax, cov, titlesOf = () => undefined }) {
  const mine = results.filter(x => x?.pass && x.e.kind === KIND.run && !x.e.flag && !x.e.perf);
  const add = (x, r) => { x.pass = x.pass && r.pass; x.why = [...x.why, ...r.why]; x.extra = [...(x.extra ?? []), ...r.extra]; };
  for (const x of mine) add(x, await runProfile(x.e, { repo, runDir, env, timeoutSec, runsMin, pMax, titles: titlesOf(x.e) }));
  for (const x of mine.filter(y => y.e.users)) add(x, await runUsers(x.e, { cwd: repo, env: cov ? cov.more(env, x.e.id) : env, timeoutSec, titles: titlesOf(x.e) }));
}

/** Runs the tries one after the other; -> their sections. A verdict stays when the try gives the same result again. */
export async function runTries(plan, only, { md, repo, env, timeoutSec, cov, commit, envName }) {
  const out = [], parts = new Map(splitSections(md).map(p => [p.id, p.text]));
  for (const t of triesOf(plan).filter(x => !only || only.includes(x.id))) {
    const env2 = cov ? cov.env(env, t.id) : env;
    let r;
    try { r = await withService(t.service, { cwd: repo, env: env2 }, () => runCommand(t.run, { cwd: repo, env: env2, timeoutSec })); } catch (e) { r = { code: null, output: e.message }; }
    const fresh = trySection(t, { env: envName, run: t.run, commit, output: r.output, code: r.timedOut ? 'timeout' : r.code });
    out.push(keepVerdict(parts.get(tryId(t.id)), fresh));
  }
  return out;
}

/** A section without its marker and the lines of its verdict; the output block stays as it is. */
function bare(text) {
  const lines = text.split('\n'), fence = lines.findIndex(l => l.startsWith('```'));
  return lines.filter((l, i) => i !== 1 && (i >= fence || !/^(?:result|found|issue|commit): /.test(l))).join('\n').trim();
}
function keepVerdict(old, fresh) {
  const verdict = old && fieldOf(old, 'result');
  if (!Object.values(VERDICT).includes(verdict) || bare(old) !== bare(fresh) || ![...markedSections(old).values()][0]?.intact) return fresh;
  return withVerdict(fresh, { verdict, text: fieldOf(old, 'found'), issue: fieldOf(old, 'issue') });
}

// ---- the CI jobs
const hasFiles = dir => { try { return readdirSync(dir).length > 0; } catch { return false; } };
/** The Tests section from the CI jobs of a commit. */
export function ciSection(plan, { repo, gh, sha = headOf(repo) }) {
  const github = hasFiles(join(repo, '.github', 'workflows')), gitlab = existsSync(join(repo, '.gitlab-ci.yml')), notCounted = plan?.ci?.notCounted ?? {};
  const lab = gitlab && !github;
  return testsSection(ciAll({ sha, cwd: repo, gh, gitlab: lab, notCounted, hasCi: github || gitlab }), { sha, notCounted, gitlab: lab });
}
const headOf = repo => git(repo, ['rev-parse', 'HEAD']).trim();
/** The section read again while it is not a pass of this commit: a job can end after the run, and an older pass says nothing about new code. null: nothing to read. */
export function freshCi(md, plan, { repo, gh }) {
  const m = markedSections(md).get(TESTS_ID);
  if (m?.intact && fieldOf(m.body, 'result') === 'pass' && fieldOf(m.body, 'commit') === headOf(repo)) return null;
  return ciSection(plan, { repo, gh });
}

// ---- items that failed before they passed: <run folder>/history.json { id: { commit, why, lines } }
export const readHistory = runDir => readJson(join(runDir, HISTORY)) ?? {};
const saveHistory = (runDir, h) => writePrivateJson(join(runDir, HISTORY), h);
/** Keeps the commit and the reason of each item that failed in a real run; a slower time alone is not a bug of this kind. */
export function noteFailures(runDir, failed, commit) {
  const real = failed.filter(x => !x.e.perf && [KIND.run, KIND.remote].includes(x.e.kind) && x.why.some(w => !w.startsWith('slower: ')));
  if (!commit || !real.length) return;
  const h = readHistory(runDir);
  for (const x of real) h[x.e.id] = { commit: commit.split(' ')[0], why: x.why.find(w => !w.startsWith('slower: ')), lines: [] };
  saveHistory(runDir, h);
}
/** The lines that the section of a passing item carries about its earlier failure. */
export function historyLines(runDir, id) {
  const h = readHistory(runDir)[id];
  return h ? [`failed-before: ${h.commit} ${h.why}`, ...h.lines] : [];
}
/** Saves the verdict of an item, so that a later run writes it again. */
export function saveVerdict(runDir, id, lines) {
  const h = readHistory(runDir);
  saveHistory(runDir, { ...h, [id]: { ...h[id], lines } });
}
export const isVerdictLine = l => BUG_LINE.test(l) || l.startsWith('test: ');

/** Everything that keeps the run open: a try, a CI job, a case or a bug. on: the flags { real, cases, bugs }; casesOptional: the plan was made with no cases check, so its file may have no Cases section. */
export function openThings(md, plan, on, repo) {
  const marked = markedSections(md), tests = on.real ? marked.get(TESTS_ID) : null, planned = triesOf(plan).map(t => t.id);
  const at = tests && fieldOf(tests.body, 'commit'), head = tests && headOf(repo);
  // a try that left the plan still waits for its verdict
  const left = on.real ? openTries(md, [...marked.keys()].filter(id => id.startsWith(tryId(''))).map(id => id.slice(tryId('').length)).filter(id => !planned.includes(id))) : [];
  return [
    ...(on.real ? openTries(md, planned).map(o => o.why) : []),
    ...left.map(o => `${o.id}: it has no verdict and is not in the plan: put it back in tries, or take its section out of the verify file`),
    ...(on.real && !tests ? ['Tests: the CI jobs were not read: verify.mjs run'] : []),
    ...(tests && !tests.intact ? ['Tests: the section was edited by hand: run verify again'] : []),
    ...(tests && fieldOf(tests.body, 'result') !== 'pass' ? [`Tests: ${fieldOf(tests.body, 'why')}`] : []),
    ...(tests && at !== head ? [`Tests: the CI jobs are those of ${at?.slice(0, 7)}, and the code is at ${head.slice(0, 7)}: verify.mjs status reads them again`] : []),
    ...(on.cases && !(on.casesOptional && !marked.has(CASES_ID)) ? openCases(md) : []),
    ...(on.bugs ? openBugs(md).map(o => o.why) : []),
  ];
}
