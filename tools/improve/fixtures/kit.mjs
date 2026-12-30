// Shared by the tests of tools/improve (ADR 0040): a small repo with a bare origin. The template is made one time for each process, then copied.
// No model, no network and no GitHub.
import { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { hashAt } from '../../exam/change.mjs';
import { parsePage } from '../../../skills/wiki/format.mjs';
import { main as wiki } from '../../../skills/wiki/wiki.mjs';
import { lineOf } from '../format.mjs';
import { main as improve } from '../improve.mjs';
import { main as signals } from '../signals.mjs';

const TMP = realpathSync(mkdtempSync(join(tmpdir(), 'improve test ')));
after(() => rmSync(TMP, { recursive: true, force: true, maxRetries: 5 }));
export const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
export const git = (cwd, ...args) => execFileSync('git', args, { cwd, env: ENV, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
export const put = (root, file, data) => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), typeof data === 'string' ? data : `${JSON.stringify(data, null, 2)}\n`); };
export const get = (root, file) => readFileSync(join(root, file), 'utf8');

export const URL = 'https://github.com/PNNutkung/skills';
export const SIGNALS = 'docs/retro/signals.jsonl', LOG = 'docs/retro/log.md', REFRESH = 'tools/exam/refresh.json', ALPHA = 'skills/alpha/SKILL.md';
export const NOW = new Date('2026-03-04T12:00:00Z');
const LOG_HEAD = '# Retro log\n\n| date | work | sessions | tokens | findings | passed | approved | ratchetRules |\n|---|---|---|---|---|---|---|---|\n';
export const row = (date, work, findings) => `| ${date} | ${work} | 1 | 500 | ${findings} | 1 | 1 | 0 |\n`;
export const signal = over => ({ date: '2026-01-02', work: 'nut/one', finding: 'F1', skill: 'alpha', problem: 'slow-ci', fix: 'text', text: 'the shard is over its cap', proof: `${URL}/pull/1`, ...over });
export const file = (...list) => list.map(lineOf).join('');
/** The problem slow-ci in 2 pull requests. */
export const TWICE = [signal(), signal({ date: '2026-01-05', work: 'nut/two', proof: `${URL}/pull/2` })];

const side = cases => ({ score: Object.values(cases).reduce((a, b) => a + b, 0) / Object.keys(cases).length, runs: 9, cases });
export const table = (commit, cases, { hidden = 1, hash = 'h' } = {}) => ({
  version: 1, commit, model: 'm', claudeVersion: '2', damage: null, complete: true, costUsd: 1,
  skills: { alpha: { hash, caseHash: 'c', noise: 0, practice: side(cases), hidden: { score: hidden, runs: 6, noise: 0 } } },
});
const SETTINGS = {
  model: 'm', runsPerCase: 3, maxTurns: 15, practiceMin: 2, hiddenCount: 1, costMaxUsd: 7, concurrency: 2, examRepo: 'owner/exam', judged: ['skills/**'], locked: ['evals/**'],
  loop: { linesMax: 6, candidatesMax: 3, costMaxUsd: 20 }, textCapBytes: 400, textRoomBytes: 5,
};

let world = null;
function makeWorld() {
  const base = join(TMP, 'world'), repo = join(base, 'repo');
  mkdirSync(repo, { recursive: true });
  git(base, 'init', '-q', '--bare', '-b', 'main', 'origin.git');
  git(repo, 'init', '-q', '-b', 'main');
  for (const [key, value] of [['user.name', 'd'], ['user.email', 'd@example.invalid'], ['commit.gpgsign', 'false'], ['maintenance.auto', 'false']]) git(repo, 'config', key, value);
  for (const name of ['alpha', 'beta']) put(repo, `skills/${name}/SKILL.md`, `---\nname: ${name}\n---\nOne rule.\n`);
  put(repo, 'rules/r.md', 'A rule.\n');
  put(repo, '.claude-plugin/plugin.json', { name: 'tiny', version: '0.0.1' });
  put(repo, 'tools/exam/settings.json', SETTINGS);
  for (const name of ['slow-ci', 'fine']) put(repo, `evals/alpha/${name}/prompt.md`, name);
  git(repo, 'add', '-A');
  git(repo, 'commit', '-qm', 'base');
  put(repo, 'tools/exam/baseline.json', table('b', { 'slow-ci': 0, fine: 1 }, { hash: hashAt(repo, 'HEAD', 'alpha') }));
  put(repo, REFRESH, { version: 1, skills: { alpha: '2026-03-01', beta: '2026-03-01' } }); // done for the month of NOW
  put(repo, LOG, LOG_HEAD + row('2026-01-01', 'nut/zero', 4));
  assert.equal(wiki(['init'], { cwd: repo }).code, 0);
  git(repo, 'add', '-A');
  git(repo, 'commit', '-qm', 'more');
  return base;
}

let count = 0;
/** signals: the lines of the signals file on main (a list or text); files: more files of main. HEAD is the branch loop/x at main. */
export function fixture({ signals: given = [], files = {} } = {}) {
  world ??= makeWorld();
  const base = join(TMP, `r ${++count}`), repo = join(base, 'repo'), claude = join(base, 'claude');
  cpSync(world, base, { recursive: true });
  git(repo, 'remote', 'add', 'origin', join(base, 'origin.git'));
  const commit = message => { git(repo, 'add', '-A'); git(repo, 'commit', '-q', '--allow-empty', '-m', message); return git(repo, 'rev-parse', 'HEAD'); };
  put(repo, SIGNALS, typeof given === 'string' ? given : file(...given));
  for (const [path, data] of Object.entries(files)) put(repo, path, data);
  commit('signals');
  git(repo, 'push', '-q', 'origin', 'main');
  git(repo, 'fetch', '-q', 'origin');
  git(repo, 'checkout', '-q', '-b', 'loop/x');
  const options = { cwd: repo, env: { ...ENV, CLAUDE_CONFIG_DIR: claude }, now: NOW };
  const fx = {
    repo, commit, env: options.env,
    improve: (...args) => improve(args, options),
    improveAt: (now, ...args) => improve(args, { ...options, now }),
    signals: (...args) => signals(args, options),
    signalsAt: (now, ...args) => signals(args, { ...options, now }),
    /** A session of this repo folder that used so many tokens at that time. */
    session(name, usage, { at = '2026-03-04T12:30:00Z', cwd = repo } = {}) {
      put(claude, `projects/p/${name}.jsonl`, `${JSON.stringify({ type: 'assistant', sessionId: name, cwd, timestamp: at, message: { id: name, model: 'm', usage, content: [] } })}\n`);
    },
    /** Commits an edit of the skill alpha -> the commit */
    edit(text, path = ALPHA) { put(repo, path, get(repo, path) + text); return commit('edit'); },
    onMain(files2) {
      const branch = git(repo, 'branch', '--show-current');
      git(repo, 'checkout', '-q', 'main');
      for (const [path, data] of Object.entries(files2)) put(repo, path, data);
      commit('main');
      git(repo, 'push', '-q', 'origin', 'main');
      git(repo, 'checkout', '-q', branch);
    },
    /** The baseline gets a row of the text that main has now: the skill fails slow-ci. */
    score(...skills) {
      const row = name => table('b', { 'slow-ci': 0, fine: 1 }, { hash: hashAt(repo, 'origin/main', name) }).skills.alpha;
      fx.onMain({ 'tools/exam/baseline.json': { ...table('b', { fine: 1 }), skills: Object.fromEntries(skills.map(name => [name, row(name)])) } });
    },
    result(data) { put(base, 'result.json', data); return join(base, 'result.json'); },
    /** What `gate.mjs final` and the round file say of a commit that passes slow-ci. */
    whole: (sha, cases = { 'slow-ci': 1, fine: 1 }) => ({
      version: 1, round: 1, commit: sha, candidates: 1, spentUsd: 1.5, cutCase: null,
      before: table('b', { 'slow-ci': 0, fine: 1 }, { hash: hashAt(repo, 'origin/main', 'alpha') }), after: table(sha, cases, { hash: hashAt(repo, sha, 'alpha') }),
    }),
    /** A session record with these lines (objects or text) -> its path */
    record(name, list) {
      put(claude, `projects/p/${name}.jsonl`, list.map(l => `${typeof l === 'string' ? l : JSON.stringify(l)}\n`).join(''));
      return join(claude, `projects/p/${name}.jsonl`);
    },
    /** A retro run folder; commits: of the work, as collect.json has them. */
    run({ id = 1, work = 'nut/new', findings, entries, proposals = [], answers = '', commits }) {
      put(base, 'run/collect.json', { work: { label: work }, collected: id, ...(commits && { git: { commits } }) });
      put(base, 'run/findings.json', findings);
      if (entries) put(base, 'run/signals.json', entries);
      put(base, 'run/proposals.json', proposals);
      put(base, 'run/answers.md', answers);
      return join(base, 'run');
    },
    hasRound: () => existsSync(join(repo, '.git', 'improve-round.json')),
  };
  return fx;
}
export const LATER = new Date('2026-03-04T13:00:00Z');
/** A fixture with an open round for slow-ci and a session of 1,000 tokens. */
export function opened(options) {
  const fx = fixture({ signals: TWICE, ...options });
  passed(fx.improve('start'));
  fx.session('s', { input_tokens: 400, output_tokens: 100, cache_read_input_tokens: 300, cache_creation_input_tokens: 200 });
  return fx;
}
export const passed = r => { assert.equal(r.code, 0, JSON.stringify(r.out)); assert.equal(r.out.ok, true); return r.out; };
/** The reasons of a refusal, one a line. */
export const refused = (r, code = 1) => { assert.equal(r.code, code, JSON.stringify(r.out)); assert.equal(r.out.ok, false); return r.out.reasons.join('\n'); };

/** One line of a session record, so many minutes after 10:00. */
export const said = (minute, usage, id = `m${minute}`) => ({ type: 'assistant', timestamp: new Date(Date.UTC(2026, 1, 1, 10) + minute * 60_000).toISOString(), message: { id, model: 'm', ...(usage && { usage }), content: [] } });
/** The page of a round on main. */
export const pageText = (problem, over) => `---\n${Object.entries({ type: 'experiment', id: `${problem}-1`, date: '2026-02-01', skill: 'alpha', kind: 'add', case: problem, commit: 'none', pr: `${URL}/pull/7`, verdict: 'pass', reasons: 'x', practice: 'x', hidden: 'x', costUsd: 0, ...over }).map(([k, v]) => `${k}: ${v}`).join('\n')}\n---\nText.\n`;

const CODE = [signal({ finding: 'F7', problem: 'bad-tool', skill: 'none', fix: 'code' })];
/** An open round with one candidate, and a problem that needs code -> { fx, commit, report(result, ...more) } */
export function examined() {
  const fx = opened({ signals: [...TWICE, ...CODE] }), commit = fx.edit('Two.\n');
  passed(fx.improveAt(LATER, 'candidate', '--commit', commit));
  return { fx, commit, report: (data, ...more) => fx.improveAt(LATER, 'report', '--result', fx.result(data), ...more) };
}
/** Main is over the text cap, and its skill alpha has 10 rules of 20 bytes and a baseline row of that text; signals: as in fixture() */
export const RULES = Array.from({ length: 10 }, (_, i) => `Rule ${i} is a sentence.\n`);
const HEAD = '---\nname: alpha\n---\n';
export function overCap(options) {
  const fx = fixture({ signals: TWICE, ...options });
  fx.onMain({ [ALPHA]: HEAD + RULES.join('') });
  fx.onMain({ 'tools/exam/baseline.json': table('b', { 'slow-ci': 1, fine: 1 }, { hash: hashAt(fx.repo, 'origin/main', 'alpha') }), 'tools/exam/settings.json': { ...SETTINGS, textCapBytes: 100 } });
  git(fx.repo, 'reset', '-q', '--hard', 'origin/main');
  /** Commits the skill alpha with only its first rules -> the commit */
  fx.keep = n => { put(fx.repo, ALPHA, HEAD + RULES.slice(0, n).join('')); return fx.commit('cut'); };
  return fx;
}
export const takeBack = fx => { git(fx.repo, 'checkout', '-q', '-B', 'report/x', 'origin/main'); };
/** The page of a round -> { data, body } */
export const readPage = (fx, name) => parsePage(get(fx.repo, `docs/wiki/experiments/${name}.md`));

const FIX_PAGE = 'docs/wiki/experiments/slow-ci-1.md';
export const CAP_RULE = 'Give each shard a cap.\n', BACK = `${URL}/pull/8`;
const rows = (from, n) => Array.from({ length: n }, (_, i) => row(`${from}-${String(i + 1).padStart(2, '0')}`, `nut/${from}-${i}`, 1)).join('');
/** Main with a merged fix of slow-ci that added CAP_RULE; more: later works with the problem, quiet: later works without it; files: of main before the fix; isRebase: the page came in a commit after the rule. */
export function merged({ again = false, quiet = 0, rule = CAP_RULE, extra = {}, files = {}, isRebase = false } = {}) {
  const fx = fixture({ signals: TWICE, files });
  const head = get(fx.repo, LOG) + row('2026-01-02', 'nut/one', 1) + row('2026-01-05', 'nut/two', 1);
  if (isRebase) fx.onMain({ [ALPHA]: get(fx.repo, ALPHA) + rule });
  fx.onMain({ [FIX_PAGE]: pageText('slow-ci'), ...(!isRebase && { [ALPHA]: get(fx.repo, ALPHA) + rule }) });
  const fix = git(fx.repo, 'rev-parse', 'origin/main');
  const back = signal({ date: '2099-01-01', work: 'nut/back', proof: BACK, base: fix });
  const changed = { [LOG]: head + rows('2099-02', quiet) + (again ? row('2099-01-01', 'nut/back', 1) : ''), [SIGNALS]: file(...TWICE, ...(again ? [back] : [])), ...extra };
  if (extra[ALPHA]) fx.onMain({ [ALPHA]: extra[ALPHA] });
  fx.onMain(changed);
  fx.score('alpha');
  git(fx.repo, 'reset', '-q', '--hard', 'origin/main');
  return Object.assign(fx, { fix, back });
}
