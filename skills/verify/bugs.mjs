// A bug that a real run found needs its tests (ADR 0052): a unit, an integration and an e2e test, red on the code that failed and green now; a UI bug's e2e test uses a UI test tool.
// For a bug outside the DoD the issue names the three tests.
import { copyFileSync, existsSync, mkdirSync, readFileSync, symlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { git } from './io.mjs';
import { markedSections } from './marker.mjs';
import { baseRef, withWorktree } from './perfrun.mjs';
import { nonEmpty, sentence } from './real.mjs';
import { errorLine, runCommand } from './runner.mjs';
import { fieldOf } from './section.mjs';

export const LEVELS = ['unit', 'integration', 'e2e'];
const WHERE = ['ui', 'backend'];
const UI_TOOL = /\b(?:playwright|cypress|puppeteer|selenium|webdriverio|testcafe|detox|appium|maestro)\b|\bcy\.\w/i;
// 20 users: 3 of 20 got an error: ...; the data is wrong: ...
const LEVEL = /^\d+ users: /, KINDS = ['got an error', 'does not answer', 'the data is wrong'];
/** Is the failure one that the user took as it is: the same number of users, and nothing worse. */
function accepted(failed, answer) {
  const was = failed.replace(/^\S+ /, ''), taken = answer.replace(/^\S+ \((.*)\)$/, '$1'), n = LEVEL.exec(was)?.[0], kinds = KINDS.filter(k => was.includes(k));
  return was === taken || Boolean(n && taken.startsWith(n) && kinds.length && kinds.every(k => taken.includes(k)));
}
const TEST_FILE = /(?:^|\/)(?:tests?|__tests__|specs?|e2e|cypress|playwright|fixtures?)\/|(?:^|\/)(?:test_|conftest)[^/]*$|[._-](?:test|spec|fixture)\.\w+$|fixture/i;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const short = sha => sha.slice(0, 7);
const lastLine = text => String(text).trim().split('\n').at(-1);

/** The line of a test run that says what is wrong: not one of a test that passed. */
const failLine = output => errorLine(String(output).split('\n').filter(l => !/^\s*(?:✔|ok\b|# Subtest)/.test(l)).join('\n'), lastLine);

/** Does the test source use a UI test tool: a known one, or the one the plan names. */
export const usesUiTool = (source, extra) => UI_TOOL.test(source) || (nonEmpty(extra) && new RegExp(`\\b${esc(extra)}\\b`, 'i').test(source));

export const CASES_TEMPLATE = `## Test cases\n\n${LEVELS.map(l => `- ${l}: <should ... when ...>`).join('\n')}\n`;

/** The levels that the `Test cases` section of an issue does not name a test for. */
export function issueCases(body) {
  const lines = String(body ?? '').split(/\r?\n/), at = lines.findIndex(l => /^#+\s*test cases\s*$/i.test(l));
  const rest = at < 0 ? [] : lines.slice(at + 1), stop = rest.findIndex(l => /^#+\s/.test(l));
  const mine = stop < 0 ? rest : rest.slice(0, stop);
  const named = l => mine.some(x => { const m = new RegExp(`^\\s*[-*]\\s*${l}:(.*)$`, 'i').exec(x); return m && !/<[^>]*>/.test(m[1]) && sentence(m[1]); });
  return { missing: LEVELS.filter(l => !named(l)) };
}

/** Items that passed after a failed real run and have no verdict: [{ id, why }]. */
export function openBugs(md) {
  return [...markedSections(md)].flatMap(([id, m]) => {
    const f = name => fieldOf(m.body, name), failed = f('failed-before');
    if (!failed || f('result') !== 'pass' || f('bug') || f('plan-mistake') || accepted(failed, f('users accepted') ?? '')) return []; // the user took this failure as it is
    return [{ id, why: `${id}: it failed on ${short(failed)} before it passed: verify.mjs find --id ${id} --bug "<what was wrong>" or --plan-mistake "<what was wrong in the plan>"` }];
  });
}

/** The errors of one bug entry that need no run, and its tests by level. */
function readBug(bug, { repo, changed, answers, uiTool, testCmd, failedAt }) {
  const { id } = bug, errors = [], tests = [], lines = [];
  if (!WHERE.includes(bug.where)) errors.push(`${id}: bugs needs where: "ui" or "backend"`);
  for (const level of LEVELS) {
    const t = bug.tests?.[level], answer = bug.without?.[level];
    if (answer !== undefined) {
      if (nonEmpty(answers[answer])) lines.push(`test: ${level} none (${answer})`); else errors.push(`${id}: without.${level} ${answer} is not in answers.md`);
      continue;
    }
    if (!nonEmpty(t?.file) || !nonEmpty(t.name)) { errors.push(`${id}: this bug has no ${level} test: add one that fails on ${short(failedAt)} and passes now, or without: { "${level}": "A<n>" } with the user's answer`); continue; }
    const cmd = t.cmd ?? testCmd, at = `${id}: ${t.file}`;
    const source = existsSync(join(repo, t.file)) ? readFileSync(join(repo, t.file), 'utf8') : null;
    if (source === null) errors.push(`${at} is not there`);
    else if (!changed.includes(t.file)) errors.push(`${at} is not added or changed on this branch: the ${level} test of a bug is new`);
    else if (!source.includes(t.name)) errors.push(`${at} has no test named "${t.name}"`);
    else if (level === 'e2e' && bug.where === 'ui' && !usesUiTool(source, uiTool)) errors.push(`${at} uses no UI test tool: a UI bug needs an e2e test with Playwright or another one ("uiTool": "<name>" in the plan)`);
    else if (!String(cmd ?? '').includes('{file}')) errors.push(`${at} needs a command: "testCmd": "<command with {file}>" in the plan, or cmd in the test`);
    else tests.push({ level, file: t.file, name: t.name, cmd: cmd.replaceAll('{file}', () => `'${t.file.replaceAll("'", "'\\''")}'`) });
  }
  return { errors, tests, lines };
}

/** The files that the branch adds or changes, committed or not. */
function changedFiles(repo) {
  const list = args => git(repo, args).split('\0').filter(Boolean);
  return [...list(['diff', '--name-only', '-z', '--diff-filter=AMR', baseRef(repo, {})]), ...list(['ls-files', '-z', '--others', '--exclude-standard'])];
}

/** The old code with the new tests: each test must fail there and pass here. -> { errors, lines } (lines: the `test:` lines of the section). */
export async function checkBug(bug, { repo, runDir, failedAt, testCmd, uiTool, answers = {}, env, timeoutSec }) {
  const changed = changedFiles(repo), { errors, tests, lines } = readBug(bug, { repo, changed, answers, uiTool, testCmd, failedAt });
  if (errors.length) return { errors, lines: [] };
  const opts = { env, timeoutSec };
  await withWorktree(repo, join(runDir, `bug-${bug.id}`), failedAt, async old => {
    for (const f of changed.filter(x => TEST_FILE.test(x) || tests.some(t => t.file === x))) {
      mkdirSync(dirname(join(old, f)), { recursive: true });
      copyFileSync(join(repo, f), join(old, f));
    }
    if (existsSync(join(repo, 'node_modules')) && !existsSync(join(old, 'node_modules'))) symlinkSync(join(repo, 'node_modules'), join(old, 'node_modules'));
    for (const t of tests) {
      const now = await runCommand(t.cmd, { cwd: repo, ...opts });
      if (now.code !== 0) { errors.push(`${bug.id}: ${t.file} does not pass now: ${failLine(now.output)}`); continue; }
      const then = await runCommand(t.cmd, { cwd: old, ...opts });
      if (then.code === 0) errors.push(`${bug.id}: ${t.file} passes on ${short(failedAt)}, where the real run failed: the test does not show the bug`);
      else if (!then.output.includes(t.name)) errors.push(`${bug.id}: ${t.file} fails on ${short(failedAt)} before it gets to "${t.name}": ${failLine(then.output)}`);
      else lines.push(`test: ${t.level} ${t.file} "${t.name}" fails on ${short(failedAt)}, passes now`);
    }
  });
  return { errors, lines: errors.length ? [] : lines };
}
