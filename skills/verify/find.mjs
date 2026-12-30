// verify.mjs find (ADR 0052): the verdict of a try outside the DoD, or of an item that failed before it passed. A bug outside the DoD is an issue that names its three
// tests; a bug of an item has the tests on this branch, red on the code that failed and green now.
import { readFileSync } from 'node:fs';
import { CASES_TEMPLATE, checkBug, issueCases } from './bugs.mjs';
import { defaultGh, defaultGlab } from './ci.mjs';
import { markedSections, splitSections } from './marker.mjs';
import { nonEmpty } from './real.mjs';
import { isVerdictLine, readHistory, saveVerdict } from './realrun.mjs';
import { oneLine, rebuild } from './section.mjs';
import { VERDICT, tryId, withVerdict } from './tries.mjs';

const GITHUB = /^https:\/\/([\w.-]+)\/([\w.-]+)\/([\w.-]+)\/issues\/(\d+)$/, GITLAB = /^https:\/\/([\w.-]+)\/([\w./-]+?)\/-\/(?:issues|work_items)\/(\d+)$/;
const USAGE = 'find needs --id T<n> with --none, --bug TEXT or --use-case TEXT (and --issue URL), or --id <item> with --bug TEXT or --plan-mistake TEXT';

/** The body of an issue; url matches GITHUB or GITLAB. Throws an Error that says what to do. */
function issueBody(url, { cwd, gh }) {
  const hub = GITHUB.exec(url);
  try {
    if (hub) return JSON.parse((gh ?? defaultGh)(['api', '--hostname', hub[1], `repos/${hub[2]}/${hub[3]}/issues/${hub[4]}`], cwd)).body;
    const [, host, project, number] = GITLAB.exec(url);
    return JSON.parse((gh ?? defaultGlab)(['api', '--hostname', host, `projects/${encodeURIComponent(project)}/issues/${number}`], cwd)).description;
  } catch (e) { throw new Error(`the issue ${url} cannot be read (${String(e.stderr || e.message).trim().split('\n').pop()}): give its text with --issue-body FILE`); }
}

/** -> { errors } or { section, open }. v: the options; o: { md, plan, repo, runDir, answers, env, timeoutSec, gh, bugs }. Throws { usage } errors as Error with usage: true. */
export async function find(v, o) {
  const usage = () => { throw Object.assign(new Error(USAGE), { usage: true }); };
  const given = ['none', 'bug', 'use-case', 'plan-mistake'].filter(k => v[k] !== undefined);
  if (!v.id || given.length !== 1 || (given[0] !== 'none' && !nonEmpty(v[given[0]]))) usage();
  const kind = given[0], text = v[kind], isTry = (o.plan?.tries ?? []).some(t => t.id === v.id);
  if (isTry ? kind === 'plan-mistake' : kind === 'none' || kind === 'use-case') usage();
  const id = isTry ? tryId(v.id) : v.id, part = splitSections(o.md).find(p => p.id === id);
  if (!part) return { errors: [`${v.id}: no section in the verify file: run --only ${v.id} first`] };
  if (!markedSections(part.text).get(id)?.intact) return { errors: [`${v.id}: the section was edited by hand: run --only ${v.id} again`] };
  return isTry ? tryVerdict(v, kind, text, part.text, o) : itemVerdict(v, kind, text, part.text, o);
}

function tryVerdict(v, kind, text, section, o) {
  if (kind === 'none') return { section: withVerdict(section, { verdict: VERDICT.none }) };
  if (!v.issue) return { errors: [`${v.id}: the ${kind === 'bug' ? VERDICT.bug : VERDICT.useCase} has no issue: give --issue <url>`] };
  if (!GITHUB.test(v.issue) && !GITLAB.test(v.issue)) return { errors: [`${v.id}: --issue ${v.issue} is not the address of a GitHub or GitLab issue`] };
  if (kind === 'bug' && o.bugs) {
    let body;
    try { body = v['issue-body'] ? readFileSync(v['issue-body'], 'utf8') : issueBody(v.issue, { cwd: o.repo, gh: o.gh }); } catch (e) { return { errors: [`${v.id}: ${e.message}`] }; }
    const { missing } = issueCases(body);
    if (missing.length) return { errors: [`${v.id}: the issue names no ${missing.join(', no ')} test: add this section to it and fill it in\n${CASES_TEMPLATE}`] };
  }
  return { section: withVerdict(section, { verdict: kind === 'bug' ? VERDICT.bug : VERDICT.useCase, text, issue: v.issue }) };
}

async function itemVerdict(v, kind, text, section, o) {
  const before = readHistory(o.runDir)[v.id];
  if (!before) return { errors: [`${v.id}: it did not fail in a real run of this verify run, so there is no verdict to give`] };
  const lines = [`${kind}: ${oneLine(text)}`];
  if (kind === 'bug' && o.bugs) {
    const bug = (o.plan?.bugs ?? []).find(b => b?.id === v.id) ?? { id: v.id, where: 'backend' };
    const r = await checkBug(bug, { repo: o.repo, runDir: o.runDir, failedAt: before.commit, testCmd: o.plan.testCmd, uiTool: o.plan.uiTool, answers: o.answers, env: o.env, timeoutSec: o.timeoutSec });
    if (r.errors.length) return { errors: r.errors };
    lines.push(...r.lines);
  }
  saveVerdict(o.runDir, v.id, lines);
  return { section: rebuild(section, head => [...head.filter(l => !isVerdictLine(l)), ...lines]) };
}
