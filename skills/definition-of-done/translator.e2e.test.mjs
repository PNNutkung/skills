// E2E, ADR 0053: dod.mjs questions, check and plan through the real CLI on a throwaway git repo: exit 3 names the translator,
// and a plan copy that lost an id gives no page.
// flags: defaults (REVIEW_PAGE_TRANSLATOR_ENABLED is unset unless a test sets it); REVIEW_PAGE_LANGUAGE is ja.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'dod.mjs');
const AGENT = 'pnnutkung-skills:page-translator';
const FLAG = 'REVIEW_PAGE_TRANSLATOR_ENABLED';
const Q1 = 'Q1 Which pages? (B) sales';
const u = { kind: 'user', ref: 'A1', quote: 'B', question: Q1 };
const DOD = {
  slug: 'csv', ticket: { system: 'github', ref: 'acme/web#1' }, touches: ['a.js'],
  items: [{ id: 'AC1', text: 'the sales page has an export button', source: u }],
  why: { text: 'sales staff retype reports', source: u },
  outcomes: [{ id: 'O1', metric: 'reports retyped', baseline: '20', target: '0', provenBy: ['AC1'], source: u }],
  costOfInaction: { text: 'two hours a week', source: u },
  required: Object.fromEntries(['featureFlag', 'backwardCompat', 'nonGoals', 'verifyEnv', 'testTiers'].map(k => [k, { value: k === 'nonGoals' || k === 'testTiers' ? ['x'] : 'x', source: u }])),
  unconfirmed: [],
};
const QUESTIONS = 'brief: export reports\n\nQ1: Which pages?\nmatters: scope\nsource: the ticket\n(A) both\n  + a\n  - b\n(B) sales\n  + c\n  - d\ndoing: d\nwhy: w\ngain: g\nrecommended: B, r\ntime: t\n';

/** An open DoD session -> { cli(args, extra) -> { code, out, err }, run, at(name), dod }. */
function setup(t) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'dod-tr-')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const repo = join(base, 'repo');
  mkdirSync(repo);
  const git = (...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', ...a], { encoding: 'utf8' });
  writeFileSync(join(repo, 'a.js'), 'export const a = 1;\n');
  git('init', '-q'); git('add', '.'); git('commit', '-qm', 'base');
  const env = { PATH: process.env.PATH, HOME: base, CLAUDE_CODE_SESSION_ID: 'tr-e2e', DOD_MARKER_DIR: join(base, 'm'), DOD_RUN_BASE: join(base, 'r'), DOD_CONFIG_DIR: join(base, 'c'), DOD_ADR_PRECOMMIT_HOOK_ENABLED: 'false', DOD_FREE_NUMBERS_ENABLED: 'false', REVIEW_PAGE_LANGUAGE: 'ja' };
  const cli = (args, extra = {}) => {
    const r = spawnSync(process.execPath, [CLI, ...args], { cwd: repo, env: { ...env, ...extra }, encoding: 'utf8' });
    return { code: r.status, out: r.stdout ? JSON.parse(r.stdout) : null, err: r.stderr };
  };
  const { run } = cli(['open', '--repo', repo, '--slug', 'csv']).out;
  const at = name => join(run, name);
  writeFileSync(at('questions.md'), QUESTIONS);
  writeFileSync(at('answers.md'), 'A1: B\ntime: t\n');
  writeFileSync(at('ticket.md'), 'Export the sales report.\n');
  writeFileSync(at('dod.json'), JSON.stringify(DOD));
  return { cli, run, at, dod: at('dod.json') };
}
/** A session with an ADR whose Interface is filled, so that `plan` can make its page. */
function withAdr(t) {
  const s = setup(t), made = s.cli(['adr', '--dod', s.dod]);
  assert.ok(made.out?.adr, made.err + JSON.stringify(made.out));
  writeFileSync(made.out.adr, readFileSync(made.out.adr, 'utf8').replace('## Interface\n', '## Interface\n\nCommand `export`.\n'));
  return s;
}
const assertAsks = (r, source, target) => {
  assert.equal(r.code, 3, r.err + JSON.stringify(r.out));
  assert.equal(r.out.translate, target);
  assert.equal(r.out.translator?.agent, AGENT);
  assert.ok(r.out.translator.prompt.includes(source) && r.out.translator.prompt.includes(target), r.out.translator.prompt);
};

describe('dod pages with a translator', () => {
  // Translator / happy
  // allow: Blank Translator
  it('should name the translator when questions waits for the copy', t => {
    const s = setup(t);
    assertAsks(s.cli(['questions']), s.at('questions.md'), s.at('questions.ja.md'));
  });

  // Translator / happy
  // allow: Blank Translator
  it('should name the translator when check waits for the copy', t => {
    const s = setup(t);
    assertAsks(s.cli(['check', '--dod', s.dod]), s.at('csv.md'), s.at('csv.ja.md'));
  });

  // Translator / happy
  // allow: Blank Translator
  it('should name the translator when plan waits for the copy', t => {
    const s = withAdr(t);
    assertAsks(s.cli(['plan', '--dod', s.dod]), s.at('plan.md'), s.at('plan.ja.md'));
  });

  // FlagOff / happy
  // allow: Blank FlagOff
  it('should print no translator when the flag is false and questions waits for the copy', t => {
    const s = setup(t), r = s.cli(['questions'], { [FLAG]: 'false' });
    assert.equal(r.code, 3, r.err);
    assert.deepEqual(r.out, { ok: true, questions: s.at('questions.md'), translate: s.at('questions.ja.md'),
      pageWarning: `no page yet: write ${s.at('questions.ja.md')} in ja (REVIEW_PAGE_LANGUAGE), then run the command again` });
  });

  // FlagOff / fail
  // allow: Blank FlagOff
  it('should exit 2 with the fix and write no page when questions, check or plan get a bad flag value', t => {
    const s = withAdr(t);
    for (const args of [['questions'], ['check', '--dod', s.dod], ['plan', '--dod', s.dod]]) {
      const r = s.cli(args, { [FLAG]: '1' });
      assert.equal(r.code, 2, args[0]);
      assert.match(r.err, /REVIEW_PAGE_TRANSLATOR_ENABLED.*1.*true or false/, args[0]);
    }
    assert.ok(!existsSync(s.at('plan.html')) && !existsSync(s.at('questions.html')));
  });

  // CopyCheck / fail
  // allow: Blank CopyCheck
  it('should exit 3 with no plan page and the lost id when the plan copy lost a DoD item', t => {
    const s = withAdr(t);
    s.cli(['plan', '--dod', s.dod]);
    writeFileSync(s.at('plan.ja.md'), '# 計画\n\n- [ ] 書き出しボタン\n');
    const r = s.cli(['plan', '--dod', s.dod]);
    assertAsks(r, s.at('plan.md'), s.at('plan.ja.md'));
    assert.match(r.out.pageWarning.split(s.run).join(''), /\bAC1\b/);
    assert.ok(r.out.translator.prompt.split(s.run).join('').match(/\bAC1\b/), r.out.translator.prompt);
    assert.equal(r.out.page, undefined);
    assert.ok(!existsSync(s.at('plan.html')));
  });

  // CopyCheck / happy
  // allow: Blank CopyCheck
  it('should write the plan page when the plan copy keeps the DoD item', t => {
    const s = withAdr(t);
    writeFileSync(s.at('plan.ja.md'), '# 計画\n\n- [ ] AC1 書き出しボタン\n');
    const r = s.cli(['plan', '--dod', s.dod]);
    assert.deepEqual([r.code, r.out.page], [0, s.at('plan.html')], r.err + JSON.stringify(r.out));
  });
});
