// E2E for `dod.mjs open --resume` (ADR 0020) through the real CLI on a throwaway git repo, with a really expired marker (mtime older than 8 h).
// Each test uses its own run base and marker folder under one temp dir, so tests never see each other's runs and never touch ~/.cache.
// flags: defaults, except the FlagOff tests, which set DOD_RESUME_ENABLED themselves (rules/flag-defaults-e2e.md).
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const CLI = join(HERE, 'dod.mjs');
const IDLE_MS = 8 * 3600e3;
const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'dod-resume-e2e-')));
after(() => rmSync(tmp, { recursive: true, force: true }));
const repo = join(tmp, 'repo');
mkdirSync(repo);
writeFileSync(join(repo, 'README.md'), 'fixture\n');
const git = (...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', ...a], { encoding: 'utf8' });
git('init', '-q'); git('add', '.'); git('commit', '-qm', 'base');
const TOP = realpathSync(repo);

// the outer shell's DoD flags and session never leak into a test
const CLEAN = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('DOD_') && k !== 'CLAUDE_CODE_SESSION_ID'));
CLEAN.REVIEW_PAGE_LANGUAGE = 'en'; // pages in English: this file is not about the page language (ADR 0026)
let spaces = 0;
function space() {
  const d = join(tmp, `space-${spaces++}`);
  mkdirSync(d, { mode: 0o700 });
  return { DOD_MARKER_DIR: join(d, 'm'), DOD_RUN_BASE: join(d, 'r'), DOD_CONFIG_DIR: join(d, 'c') };
}
function cli(sp, extra, ...args) {
  const r = spawnSync(process.execPath, [CLI, ...args], { cwd: repo, env: { ...CLEAN, ...sp, ...extra }, encoding: 'utf8' });
  return { code: r.status, out: r.stdout, err: r.stderr, json: (() => { try { return JSON.parse(r.stdout); } catch { return null; } })() };
}
const open = (sp, session, slug, extra = {}, ...more) => cli(sp, extra, 'open', '--repo', repo, '--slug', slug, ...more, '--session', session);
const runs = sp => (existsSync(sp.DOD_RUN_BASE) ? readdirSync(sp.DOD_RUN_BASE).sort() : []);
const markerOf = (sp, session) => join(sp.DOD_MARKER_DIR, `${session}.json`);
const expire = f => { const t = new Date(Date.now() - IDLE_MS - 60e3); utimesSync(f, t, t); };
const json = f => JSON.parse(readFileSync(f, 'utf8'));
const iso = ms => new Date(ms).toISOString();
function assertNoRun(sp, before, session) {
  assert.deepEqual(runs(sp), before, 'no new run folder');
  assert.equal(existsSync(markerOf(sp, session)), false, 'no marker');
}

// A DoD that passes check (the same shape as e2e.test.mjs), kept in the run folder as <run>/dod.json.
const SLUG = 'resume-csv';
const TICKET = 'title: Export reports\nผู้ใช้อยาก export รายงานเป็น CSV\nเพื่อเอาไปเปิดใน Excel\n';
const ANSWERS = 'A1: A\ntime: t\nA2: REPORT_CSV_EXPORT\ntime: t\nA3: no API change\ntime: t\nA4: xlsx\ntime: t\nA5: staging\ntime: t\nA6: unit, e2e\ntime: t\n';
const Q = k => `Q${k}: question ${k}?\n(A) yes\n  + a\n  - b\n(B) no\n  + c\n  - d\nrecommended: A\ntime: t\n\n`;
const QUESTIONS = [1, 2, 3, 4, 5, 6].map(Q).join('');
const u = (ref, quote, question) => ({ kind: 'user', ref, quote, question });
function dodJson({ slug = SLUG, unconfirmed = [] } = {}) {
  return JSON.stringify({
    slug,
    ticket: { system: 'github', ref: 'acme/web#42' },
    items: [
      { id: 'AC1', text: 'Export button on sales and stock', source: u('A1', 'A', 'Q1 Which pages? (A) both (B) sales') },
      { id: 'AC2', text: 'CSV opens in Excel', source: { kind: 'ticket', ref: 'acme/web#42', quote: 'เพื่อเอาไปเปิดใน Excel' } },
    ],
    required: {
      featureFlag: { value: 'REPORT_CSV_EXPORT, default off', source: u('A2', 'REPORT_CSV_EXPORT', 'Q2 flag?') },
      backwardCompat: { value: 'no API change', source: u('A3', 'no API change', 'Q3 compat?') },
      nonGoals: { value: ['xlsx'], source: u('A4', 'xlsx', 'Q4 out of scope?') },
      verifyEnv: { value: 'staging', source: u('A5', 'staging', 'Q5 where to verify?') },
      testTiers: { value: ['unit', 'e2e'], source: u('A6', 'unit, e2e', 'Q6 tiers?') },
    },
    why: { text: 'users cannot get reports out as CSV', source: { kind: 'ticket', ref: 'acme/web#42', quote: 'ผู้ใช้อยาก export รายงานเป็น CSV' } },
    outcomes: [{ id: 'O1', metric: 'reports users can open in Excel', baseline: '0', target: 'sales and stock', provenBy: ['AC2'], source: { kind: 'ticket', ref: 'acme/web#42', quote: 'เพื่อเอาไปเปิดใน Excel' } }],
    costOfInaction: { text: 'users keep copying reports by hand', source: u('A1', 'A', 'Q1 Which pages? (A) both (B) sales') },
    unconfirmed,
  }, null, 2) + '\n';
}
const GRILL = { 'ticket.md': TICKET, 'answers.md': ANSWERS, 'questions.md': QUESTIONS, 'dod.json': dodJson() };
const KEY_FILES = ['questions.md', 'answers.md', 'ticket.md', 'dod.json'];

/** A run folder as an older session left it: name <slug>-<time>-<pid>, mode 0700, private files, run.json unless meta is false. */
function fakeRun(sp, slug, { at, repoOf = TOP, meta = true, files = {} } = {}) {
  mkdirSync(sp.DOD_RUN_BASE, { recursive: true, mode: 0o700 });
  const run = join(sp.DOD_RUN_BASE, `${slug}-${iso(at).replaceAll(':', '-')}-1`);
  mkdirSync(run, { mode: 0o700 });
  if (meta) writeFileSync(join(run, 'run.json'), JSON.stringify({ repo: repoOf, slug, started: iso(at), whyFields: true, adrFiles: [] }) + '\n', { mode: 0o600 });
  for (const [name, data] of Object.entries(files)) writeFileSync(join(run, name), data, { mode: 0o600 });
  utimesSync(run, new Date(at), new Date(at));
  return run;
}
const H = 3600e3;

// ---------- one real expired run, resumed by path ----------
const A = space();
let oldRun, oldBytes, resumed;
before(() => {
  const opened = open(A, 'old', SLUG);
  assert.equal(opened.code, 0, opened.err);
  oldRun = opened.json.run;
  for (const [name, data] of Object.entries(GRILL)) writeFileSync(join(oldRun, name), data, { mode: 0o600 });
  writeFileSync(join(oldRun, 'ticket-new.md'), 'the rendered ticket\n', { mode: 0o600 });
  const passed = cli(A, {}, 'check', '--dod', join(oldRun, 'dod.json'), '--session', 'old');
  assert.equal(passed.code, 0, passed.out + passed.err);
  const approved = cli(A, {}, 'approve', '--session', 'old');
  assert.equal(approved.code, 0, approved.err);
  expire(markerOf(A, 'old'));
  oldBytes = Object.fromEntries(readdirSync(oldRun).map(f => [f, readFileSync(join(oldRun, f))]));
  resumed = open(A, 'new', SLUG, {}, '--resume', oldRun);
});

// ResumePath / happy
test('should open a new run and print the old run and the copied names when open --resume names an expired run', () => {
  assert.equal(resumed.code, 0, resumed.err);
  const r = resumed.json;
  assert.notEqual(r.run, oldRun);
  assert.equal(dirname(r.run), dirname(oldRun));
  assert.equal(r.marker, markerOf(A, 'new'));
  assert.equal(r.resumed, oldRun);
  for (const f of [...KEY_FILES, 'ticket-new.md', `${SLUG}.md`]) assert.ok(r.copied.includes(f), f);
  assert.ok(!r.copied.includes('.ticket-ok'));
  assert.ok(r.copied.every(f => !f.includes('/')), 'names, not paths');
  assert.equal(existsSync(join(r.run, '.ticket-ok')), false, 'the approval stays with the user');
  const meta = json(join(r.run, 'run.json'));
  assert.equal(meta.resumedFrom, oldRun);
  assert.equal(meta.repo, TOP);
  assert.equal(json(markerOf(A, 'new')).whyFields, true);
});

// TestsE2E / happy
test('should copy questions, answers, ticket and dod.json byte for byte and leave the old run unchanged when a run with files is resumed', () => {
  assert.equal(resumed.code, 0, resumed.err);
  for (const f of KEY_FILES) {
    assert.ok(readFileSync(join(resumed.json.run, f)).equals(oldBytes[f]), f);
    assert.equal(lstatSync(join(resumed.json.run, f)).mode & 0o777, 0o600, f);
  }
  assert.deepEqual(readdirSync(oldRun).sort(), Object.keys(oldBytes).sort());
  for (const [f, data] of Object.entries(oldBytes)) assert.ok(readFileSync(join(oldRun, f)).equals(data), f);
});

// CheckPasses / happy
test('should pass check on the resumed run with no other step when check passed on the old run', () => {
  assert.equal(resumed.code, 0, resumed.err);
  const r = cli(A, {}, 'check', '--dod', join(resumed.json.run, 'dod.json'), '--session', 'new');
  assert.equal(r.code, 0, r.out + r.err);
  assert.equal(r.json.ok, true);
  assert.equal(r.json.markdown, join(resumed.json.run, `${SLUG}.md`));
});

// ExpiredHint / happy
test('should say the run expired and name open --resume and the old run when a command runs after the marker expired', () => {
  for (const args of [['questions'], ['check', '--dod', join(oldRun, 'dod.json')]]) {
    const r = cli(A, {}, ...args, '--session', 'old');
    assert.equal(r.code, 2, args[0]);
    assert.match(r.err, /expired/, args[0]);
    assert.match(r.err, /dod\.mjs open\b.*--resume/, args[0]);
    assert.ok(r.err.includes(oldRun), args[0]);
    assert.ok(r.err.includes(`--slug ${SLUG}`), args[0]);
  }
});

// ExpiredHint / fail
test('should keep the plain no active run message when the session never opened a run', () => {
  const r = cli(A, {}, 'questions', '--session', 'never-opened');
  assert.equal(r.code, 2);
  assert.match(r.err, /no active run/);
  assert.doesNotMatch(r.err, /--resume|expired/);
});

// NotExpired / fail
test('should exit 2 naming the session and make no run when a fresh marker of another session holds the old run', () => {
  const held = open(A, 'holder', 'held');
  assert.equal(held.code, 0, held.err);
  const before = runs(A);
  const r = open(A, 'r-held', 'held', {}, '--resume', held.json.run);
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /holder/);
  assertNoRun(A, before, 'r-held');
});

// MissingPath / happy
test('should exit 2 and make no run and no marker when the --resume path does not exist', () => {
  const before = runs(A);
  const r = open(A, 'r-missing', SLUG, {}, '--resume', join(A.DOD_RUN_BASE, `${SLUG}-2026-01-01T00-00-00.000Z-1`));
  assert.equal(r.code, 2, r.err);
  assertNoRun(A, before, 'r-missing');
});

// MissingPath / edge
test('should exit 2 and make no run when the --resume path is a folder outside the run base', () => {
  const before = runs(A);
  const r = open(A, 'r-outside', SLUG, {}, '--resume', repo);
  assert.equal(r.code, 2, r.err);
  assertNoRun(A, before, 'r-outside');
});

// FlagOff / happy
test('should exit 2 naming the flag and make no run when DOD_RESUME_ENABLED is false and open gets --resume', () => {
  const before = runs(A);
  const r = open(A, 'r-flag', SLUG, { DOD_RESUME_ENABLED: 'false' }, '--resume', oldRun);
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /DOD_RESUME_ENABLED/);
  assertNoRun(A, before, 'r-flag');
});

// FlagOff / edge
test('should print only run and marker as before when open has no --resume and the flag is FALSE or unset', () => {
  const sp = space();
  for (const [session, extra] of [['plain-off', { DOD_RESUME_ENABLED: 'FALSE' }], ['plain-default', {}]]) {
    const r = open(sp, session, 'plain', extra);
    assert.equal(r.code, 0, r.err);
    assert.deepEqual(Object.keys(r.json).sort(), ['marker', 'run'], session);
  }
});

// FlagOff / fail
test('should exit 2 naming the flag and make no run when DOD_RESUME_ENABLED is neither true nor false on a plain open', () => {
  const sp = space();
  const r = open(sp, 'maybe', 'plain', { DOD_RESUME_ENABLED: 'maybe' });
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /DOD_RESUME_ENABLED/);
  assertNoRun(sp, [], 'maybe');
});

// UnsafeFile / happy
test('should exit 1 naming the file and make no run and no marker when a top-level entry of the old run is a symlink', () => {
  const sp = space();
  const outside = join(tmp, 'planted-answers.md');
  writeFileSync(outside, 'A1: planted\n', { mode: 0o600 });
  const old = fakeRun(sp, SLUG, { at: Date.now() - 2 * IDLE_MS, files: { 'ticket.md': TICKET } });
  symlinkSync(outside, join(old, 'answers.md'));
  const before = runs(sp);
  const r = open(sp, 'r-unsafe', SLUG, {}, '--resume', old);
  assert.equal(r.code, 1, r.err);
  assert.match(r.err, /answers\.md/);
  assertNoRun(sp, before, 'r-unsafe');
});

// ---------- --resume with no path: the search ----------
// ResumeSearch / happy
test('should resume the newest run of the same slug and repo when open --resume gets no path', () => {
  const sp = space(), now = Date.now();
  fakeRun(sp, 'csv', { at: now - 30 * H, files: { 'answers.md': 'A1: oldest\n' } });
  const want = fakeRun(sp, 'csv', { at: now - 20 * H, files: { 'answers.md': 'A1: newest of mine\n' } });
  fakeRun(sp, 'csv', { at: now - 10 * H, repoOf: '/elsewhere/repo', files: { 'answers.md': 'A1: another repo\n' } });
  fakeRun(sp, 'report', { at: now - 9 * H, files: { 'answers.md': 'A1: another slug\n' } });
  const r = open(sp, 'search', 'csv', {}, '--resume');
  assert.equal(r.code, 0, r.err);
  assert.equal(r.json.resumed, want);
  assert.equal(readFileSync(join(r.json.run, 'answers.md'), 'utf8'), 'A1: newest of mine\n');
});

// OtherSlug / happy
test('should not copy a run of another slug when it is the newest run under the run base', () => {
  const sp = space(), now = Date.now();
  const mine = fakeRun(sp, 'csv', { at: now - 30 * H, files: { 'answers.md': 'A1: mine\n' } });
  fakeRun(sp, 'report', { at: now - 9 * H, files: { 'answers.md': 'A1: theirs\n', 'only-theirs.md': 'x\n' } });
  const r = open(sp, 'other-slug', 'csv', {}, '--resume');
  assert.equal(r.code, 0, r.err);
  assert.equal(r.json.resumed, mine);
  assert.equal(readFileSync(join(r.json.run, 'answers.md'), 'utf8'), 'A1: mine\n');
  assert.equal(existsSync(join(r.json.run, 'only-theirs.md')), false);
});

// TestsE2E / fail
test('should open an empty run and copy nothing when the only old run is of another slug', () => {
  const sp = space();
  fakeRun(sp, 'report', { at: Date.now() - 9 * H, files: { 'answers.md': 'A1: theirs\n' } });
  const r = open(sp, 'only-other', 'csv', {}, '--resume');
  assert.equal(r.code, 0, r.err);
  assert.equal(r.json.resumed, null);
  assert.deepEqual(r.json.copied, []);
  assert.equal(existsSync(join(r.json.run, 'answers.md')), false);
});

// NoMatch / happy
test('should open a new empty run and print resumed null when the run base holds no run', () => {
  const sp = space();
  mkdirSync(sp.DOD_RUN_BASE, { mode: 0o700 });
  const r = open(sp, 'no-match', 'csv', {}, '--resume');
  assert.equal(r.code, 0, r.err);
  assert.equal(r.json.resumed, null);
  assert.deepEqual(r.json.copied, []);
  assert.ok(existsSync(r.json.run));
  assert.equal(json(r.json.marker).run, r.json.run);
});

// NoMatch / fail
test('should print resumed null when the only run of the slug belongs to another repo', () => {
  const sp = space();
  fakeRun(sp, 'csv', { at: Date.now() - 9 * H, repoOf: '/elsewhere/repo', files: { 'answers.md': 'A1: another repo\n' } });
  const r = open(sp, 'other-repo', 'csv', {}, '--resume');
  assert.equal(r.code, 0, r.err);
  assert.equal(r.json.resumed, null);
  assert.equal(existsSync(join(r.json.run, 'answers.md')), false);
});

// NoMatch / edge
test('should open a new run and print resumed null when the run base does not exist yet', () => {
  const sp = space();
  const r = open(sp, 'no-base', 'csv', {}, '--resume');
  assert.equal(r.code, 0, r.err);
  assert.equal(r.json.resumed, null);
  assert.deepEqual(r.json.copied, []);
});

// TestsE2E / edge
test('should resume a run by slug with whyFields true and no adrFiles when it was made before run.json existed', () => {
  const sp = space();
  const old = fakeRun(sp, 'csv', { at: Date.now() - 9 * H, meta: false, files: { 'answers.md': 'A1: legacy\n' } });
  const r = open(sp, 'legacy', 'csv', {}, '--resume');
  assert.equal(r.code, 0, r.err);
  assert.equal(r.json.resumed, old);
  assert.equal(readFileSync(join(r.json.run, 'answers.md'), 'utf8'), 'A1: legacy\n');
  const marker = json(r.json.marker);
  assert.equal(marker.whyFields, true);
  assert.deepEqual(marker.adrFiles ?? [], []);
  assert.equal(json(join(r.json.run, 'run.json')).resumedFrom, old);
});

// CheckPasses / fail
test('should still fail check on the resumed run with the same open question when check failed on the old run', () => {
  const sp = space();
  fakeRun(sp, SLUG, { at: Date.now() - 9 * H, files: { ...GRILL, 'dod.json': dodJson({ unconfirmed: [{ question: 'Q7 What about more than 10,000 rows?' }] }) } });
  const r = open(sp, 'still-open', SLUG, {}, '--resume');
  assert.equal(r.code, 0, r.err);
  const gate = cli(sp, {}, 'check', '--dod', join(r.json.run, 'dod.json'), '--session', 'still-open');
  assert.equal(gate.code, 1, gate.out + gate.err);
  assert.match(gate.out, /unconfirmed: Q7/);
});

// ---------- usage edges found by the mutation gate ----------

// MissingPath / fail
test('should exit 2 and make no run when open has a repo but no slug', () => {
  const sp = space();
  const r = cli(sp, {}, 'open', '--repo', repo, '--resume', '--session', 's-noslug');
  assert.equal(r.code, 2);
  assert.match(r.err, /open needs --repo DIR --slug SLUG/);
  assertNoRun(sp, [], 's-noslug');
});

// MissingPath / fail
test('should exit 2 and make no run when open --resume gets two old run folders', () => {
  const sp = space();
  const r = open(sp, 's-two', SLUG, {}, '--resume', '/tmp/a', '/tmp/b');
  assert.equal(r.code, 2);
  assert.match(r.err, /takes one old run folder/);
  assertNoRun(sp, [], 's-two');
});

// ResumePath / edge
test('should resume the named run and not the newest one when open --resume names an older run', () => {
  const sp = space();
  const first = open(sp, 's-older', SLUG).json.run;
  writeFileSync(join(first, 'answers.md'), 'A1: older\ntime: t\n', { mode: 0o600 });
  expire(markerOf(sp, 's-older'));
  cli(sp, {}, 'close', '--session', 's-older');
  const second = open(sp, 's-newer', SLUG).json.run;
  writeFileSync(join(second, 'answers.md'), 'A1: newer\ntime: t\n', { mode: 0o600 });
  cli(sp, {}, 'close', '--session', 's-newer');
  const r = open(sp, 's-pick', SLUG, {}, '--resume', first);
  assert.equal(r.code, 0, r.err);
  assert.equal(r.json.resumed, first);
  assert.equal(readFileSync(join(r.json.run, 'answers.md'), 'utf8'), 'A1: older\ntime: t\n');
});

// ResumeSearch / fail
test('should skip an empty newer run and resume the older run with files when open --resume has no path', () => {
  const sp = space();
  const full = open(sp, 's-full', SLUG).json.run;
  writeFileSync(join(full, 'answers.md'), 'A1: kept\ntime: t\n', { mode: 0o600 });
  expire(markerOf(sp, 's-full'));
  const empty = open(sp, 's-full', SLUG).json.run;
  cli(sp, {}, 'close', '--session', 's-full');
  const r = open(sp, 's-full', SLUG, {}, '--resume');
  assert.equal(r.code, 0, r.err);
  assert.notEqual(r.json.resumed, empty);
  assert.equal(r.json.resumed, full);
  assert.deepEqual(r.json.copied, ['answers.md']);
});

// ExpiredHint / edge
test('should not point to --resume when the run expired and DOD_RESUME_ENABLED is false', () => {
  const sp = space();
  const run = open(sp, 's-off', SLUG).json.run;
  expire(markerOf(sp, 's-off'));
  const r = cli(sp, { DOD_RESUME_ENABLED: 'false' }, 'questions', '--session', 's-off');
  assert.equal(r.code, 2);
  assert.match(r.err, /run expired/);
  assert.doesNotMatch(r.err, /--resume/);
  assert.ok(r.err.includes(run));
});
