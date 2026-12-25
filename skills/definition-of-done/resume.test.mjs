// Tests for resume.mjs (pickRun, slugOf, listRuns, readOld) and the session.mjs side of `open --resume` (ADR 0020): run.json, the copy,
// the carried whyFields / adrFiles, and expiredRun. Every test points DOD_MARKER_DIR, DOD_RUN_BASE and DOD_CONFIG_DIR at a temp dir.
// Expiry is real: the marker's mtime is set older than IDLE_MS, or `now` is moved past it.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as R from './resume.mjs';
import * as S from './session.mjs';

const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'dod-resume-')));
after(() => rmSync(tmp, { recursive: true, force: true }));
let n = 0;
function fixture() {
  const dir = join(tmp, `f${n++}`);
  const repo = join(dir, 'repo');
  mkdirSync(repo, { recursive: true });
  execFileSync('git', ['-C', repo, 'init', '-q']);
  const env = { DOD_MARKER_DIR: join(dir, 'markers'), DOD_RUN_BASE: join(dir, 'runs'), DOD_CONFIG_DIR: join(dir, 'config') };
  return { repo, top: realpathSync(repo), env, base: env.DOD_RUN_BASE, markers: env.DOD_MARKER_DIR, id: n };
}

const FILES = {
  'questions.md': 'Q1: Which pages?\n(A) both\n  + a\n  - b\n(B) sales\n  + c\n  - d\nrecommended: A\ntime: t\n',
  'answers.md': 'A1: A\ntime: t\n',
  'ticket.md': 'title: Export reports\nผู้ใช้อยาก export รายงานเป็น CSV\n',
  'dod.json': '{"slug":"csv","items":[]}\n',
  'other-name.json': '{"slug":"csv","note":"a DoD JSON with another name"}\n',
  'ticket-new.md': 'the rendered ticket\n',
  'blob.bin': Buffer.from(Array.from({ length: 256 }, (_, i) => i)),
};
const adrOf = fx => join(fx.top, 'docs', 'adr', '0001-csv.md');
const past = () => new Date(Date.now() - S.IDLE_MS - 60e3);
const expire = marker => { const t = past(); utimesSync(marker, t, t); };
const names = dir => (existsSync(dir) ? readdirSync(dir).sort() : []);
const mode = f => lstatSync(f).mode & 0o777;
const json = f => JSON.parse(readFileSync(f, 'utf8'));
const iso = ms => new Date(ms).toISOString();
const folder = (slug, ms, pid = 4242) => `${slug}-${iso(ms).replaceAll(':', '-')}-${pid}`;
function snapshot(dir) {
  return Object.fromEntries(readdirSync(dir).sort().map(name => {
    const st = lstatSync(join(dir, name));
    return [name, { mode: st.mode, data: st.isFile() ? readFileSync(join(dir, name)).toString('base64') : 'dir' }];
  }));
}
const isResumeError = re => e => e instanceof R.ResumeError && re.test(e.message);
const isUnsafe = name => e => !(e instanceof R.ResumeError) && /unsafe/.test(e.message) && e.message.includes(name);

/** An old run opened by a real session, with files, an approval, a recorded ADR and (by default) an expired marker. */
function oldRun(fx, { slug = 'csv', expired = true } = {}) {
  const session = `old-${fx.id}-${n++}`;
  const { run, marker } = S.open({ repo: fx.repo, slug, session, env: fx.env });
  for (const [name, data] of Object.entries(FILES)) writeFileSync(join(run, name), data, { mode: 0o600 });
  mkdirSync(join(run, 'ptdd'), { mode: 0o700 });
  writeFileSync(join(run, 'ptdd', 'dod.json'), '[]\n', { mode: 0o600 });
  S.approve({ session, env: fx.env });
  S.recordAdr({ session, env: fx.env, files: [adrOf(fx)] });
  if (expired) expire(marker);
  return { run, marker, session };
}
const noNewRun = (fx, before, session) => {
  assert.deepEqual(names(fx.base), before, 'no new run folder');
  assert.equal(existsSync(join(fx.markers, `${session}.json`)), false, 'no marker');
};

// ---------- pickRun (pure) ----------
const cand = (run, slug, repo, ms) => ({ run, slug, repo, started: iso(ms) });
const T = Date.parse('2026-12-01T00:00:00.000Z');

// ResumeSearch / happy
test('should pick the newest run of the same slug and repo when several runs exist', () => {
  const list = [cand('/r/a', 'csv', '/repo', T), cand('/r/b', 'csv', '/repo', T + 3e3), cand('/r/c', 'csv', '/repo', T + 1e3)];
  assert.equal(R.pickRun(list, { slug: 'csv', repo: '/repo' }).run, '/r/b');
});

// ResumeSearch / edge
test('should match a run by slug only when it has no repo because it was made before run.json', () => {
  const list = [cand('/r/a', 'csv', '/repo', T), cand('/r/old', 'csv', null, T + 5e3)];
  assert.equal(R.pickRun(list, { slug: 'csv', repo: '/repo' }).run, '/r/old');
  assert.equal(R.pickRun([cand('/r/old', 'csv', null, T)], { slug: 'csv', repo: '/repo' }).run, '/r/old');
});

// ResumeSearch / fail
test('should never pick a run of another repo when it is the newest run of the slug', () => {
  const list = [cand('/r/mine', 'csv', '/repo', T), cand('/r/theirs', 'csv', '/other', T + 9e3)];
  assert.equal(R.pickRun(list, { slug: 'csv', repo: '/repo' }).run, '/r/mine');
  assert.equal(R.pickRun([cand('/r/theirs', 'csv', '/other', T)], { slug: 'csv', repo: '/repo' }), null);
});

// OtherSlug / fail
test('should never pick a run of another slug when it is the newest run under the run base', () => {
  const list = [cand('/r/mine', 'csv', '/repo', T), cand('/r/x', 'report', '/repo', T + 9e3), cand('/r/y', 'report', null, T + 8e3)];
  assert.equal(R.pickRun(list, { slug: 'csv', repo: '/repo' }).run, '/r/mine');
  assert.equal(R.pickRun(list.slice(1), { slug: 'csv', repo: '/repo' }), null);
});

// OtherSlug / edge
test('should tell a slug from a longer slug that starts with it when the folder names are read', () => {
  assert.equal(R.slugOf(folder('csv-export', T)), 'csv-export');
  assert.equal(R.slugOf(folder('csv', T)), 'csv');
  const list = [cand('/r/a', R.slugOf(folder('csv-export', T + 9e3)), null, T + 9e3), cand('/r/b', R.slugOf(folder('csv', T)), null, T)];
  assert.equal(R.pickRun(list, { slug: 'csv', repo: '/repo' }).run, '/r/b');
});

test('should return null when there is no candidate', () => {
  assert.equal(R.pickRun([], { slug: 'csv', repo: '/repo' }), null);
});

// ---------- slugOf (pure) ----------
test('should read the slug when the folder name has a slug, a time and a pid', () => {
  assert.equal(R.slugOf('report-csv-2026-12-03T10-20-30.123Z-4567'), 'report-csv');
  assert.equal(R.slugOf('a-2026-12-03T10-20-30.123Z-1'), 'a');
  assert.equal(R.slugOf('9-lives--2026-12-03T10-20-30.123Z-1'), '9-lives-');
});

test('should return null when the folder name is not a run folder name', () => {
  for (const bad of ['', 'csv', 'csv-4567', 'csv-2026-12-03T10-20-30.123Z', 'CSV-2026-12-03T10-20-30.123Z-1', '-csv-2026-12-03T10-20-30.123Z-1',
    'csv-2026-12-03T10:20:30.123Z-1', 'csv-2026-12-03T10-20-30.123Z-x1', '../csv-2026-12-03T10-20-30.123Z-1', 'csv 2026-12-03T10-20-30.123Z-1']) {
    assert.equal(R.slugOf(bad), null, bad);
  }
});

// ---------- listRuns ----------
test('should read repo, slug and started from run.json when the run has one, and the folder name and mtime when it has none', () => {
  const fx = fixture();
  const { run } = S.open({ repo: fx.repo, slug: 'csv', session: `s-${fx.id}`, env: fx.env });
  const legacy = join(fx.base, folder('legacy', T));
  mkdirSync(legacy, { mode: 0o700 });
  utimesSync(legacy, new Date(T), new Date(T));
  const list = R.listRuns({ env: fx.env });
  const mine = list.find(c => c.run === run), old = list.find(c => c.run === legacy);
  assert.equal(mine.repo, fx.top);
  assert.equal(mine.slug, 'csv');
  assert.equal(mine.started, json(join(run, R.RUN_META)).started);
  assert.equal(old.repo, null);
  assert.equal(old.slug, 'legacy');
  assert.equal(new Date(old.started).getTime(), T);
});

test('should skip a folder when others can write it, and a plain file, when runs are listed', () => {
  const fx = fixture();
  mkdirSync(fx.base, { recursive: true, mode: 0o700 });
  const open = join(fx.base, folder('csv', T));
  mkdirSync(open, { mode: 0o700 });
  chmodSync(open, 0o777);
  writeFileSync(join(fx.base, folder('csv', T + 1e3)), 'x', { mode: 0o600 });
  assert.deepEqual(R.listRuns({ env: fx.env }), []);
});

test('should return no candidates when the run base does not exist yet', () => {
  const fx = fixture();
  assert.deepEqual(R.listRuns({ env: fx.env }), []);
});

// ---------- readOld ----------
// CopySet / happy
test('should read every private top-level file except the approvals byte for byte when the old run expired', () => {
  const fx = fixture();
  const old = oldRun(fx);
  writeFileSync(join(old.run, 'plan.json'), '{"merge":"A"}\n', { mode: 0o600 });
  const r = R.readOld({ run: old.run, env: fx.env });
  assert.equal(r.run, old.run);
  const got = Object.fromEntries(r.files.filter(f => f.name !== R.RUN_META).map(f => [f.name, Buffer.from(f.data)]));
  assert.deepEqual(Object.keys(got).sort(), Object.keys(FILES).sort());
  for (const [name, data] of Object.entries(FILES)) assert.ok(got[name].equals(Buffer.from(data)), name);
  for (const name of ['.ticket-ok', 'plan.json']) assert.ok(existsSync(join(old.run, name)) && !(name in got), name);
});

// CopySet / fail
test('should skip folders and change nothing in the old run when its files are read', () => {
  const fx = fixture();
  const old = oldRun(fx);
  const before = snapshot(old.run);
  const r = R.readOld({ run: old.run, env: fx.env });
  assert.ok(!r.files.some(f => f.name === 'ptdd' || f.name.includes('/')));
  assert.deepEqual(snapshot(old.run), before);
});

// MissingPath / fail
test('should throw a ResumeError when the old run path does not exist', () => {
  const fx = fixture();
  oldRun(fx);
  assert.throws(() => R.readOld({ run: join(fx.base, folder('csv', T)), env: fx.env }), R.ResumeError);
});

// MissingPath / edge
test('should throw a ResumeError when the path is not a run folder directly under the run base', () => {
  const fx = fixture();
  const old = oldRun(fx);
  const outside = join(tmp, `outside-${fx.id}`);
  mkdirSync(outside, { mode: 0o700 });
  writeFileSync(join(fx.base, 'plain-file'), 'x', { mode: 0o600 });
  for (const p of [outside, join(old.run, 'ptdd'), fx.base, join(fx.base, 'plain-file'), fx.repo]) {
    assert.throws(() => R.readOld({ run: p, env: fx.env }), e => e instanceof R.ResumeError, p);
  }
});

// NotExpired / fail
test('should throw a ResumeError naming the session when its fresh marker still points to the old run', () => {
  const fx = fixture();
  const old = oldRun(fx, { expired: false });
  const before = names(fx.base);
  assert.throws(() => R.readOld({ run: old.run, env: fx.env }), isResumeError(new RegExp(`held by session ${old.session}`)));
  noNewRun(fx, before, 'new');
});

// NotExpired / edge
test('should name another session when its fresh private marker points to the old run, and ignore a marker others can write', () => {
  const fx = fixture();
  const old = oldRun(fx);
  const other = join(fx.markers, 'other-session.json');
  writeFileSync(other, JSON.stringify({ run: old.run, repo: fx.top, slug: 'csv', session: 'other-session', started: iso(Date.now()) }) + '\n', { mode: 0o600 });
  assert.throws(() => R.readOld({ run: old.run, env: fx.env }), isResumeError(/held by session other-session/));
  chmodSync(other, 0o666);
  assert.equal(R.readOld({ run: old.run, env: fx.env }).run, old.run);
});

// NotExpired / happy
test('should read the old run when its marker is older than IDLE_MS, by mtime or by now', () => {
  const fx = fixture();
  const old = oldRun(fx);
  assert.equal(R.readOld({ run: old.run, env: fx.env }).run, old.run);
  const fresh = oldRun(fx, { expired: false });
  assert.equal(R.readOld({ run: fresh.run, env: fx.env, now: Date.now() + S.IDLE_MS + 60e3 }).run, fresh.run);
});

// UnsafeFile / fail
test('should throw an unsafe error naming the file when a top-level entry is a symlink', () => {
  const fx = fixture();
  const old = oldRun(fx);
  const target = join(tmp, `target-${fx.id}.md`);
  writeFileSync(target, 'A1: planted\n', { mode: 0o600 });
  rmSync(join(old.run, 'answers.md'));
  symlinkSync(target, join(old.run, 'answers.md'));
  const before = names(fx.base);
  assert.throws(() => R.readOld({ run: old.run, env: fx.env }), isUnsafe('answers.md'));
  noNewRun(fx, before, 'new');
});

// UnsafeFile / edge
test('should copy a file others could write when the run folder is 0700, and refuse a run folder others or the group can reach', () => {
  const fx = fixture();
  const old = oldRun(fx);
  chmodSync(join(old.run, 'ticket.md'), 0o666);
  chmodSync(join(old.run, 'answers.md'), 0o664);
  const names = R.readOld({ run: old.run, env: fx.env }).files.map(f => f.name);
  assert.ok(names.includes('ticket.md') && names.includes('answers.md'), 'umask 000 / 002 files inside a private run are copied');
  const old2 = oldRun(fx);
  chmodSync(old2.run, 0o777);
  assert.throws(() => R.readOld({ run: old2.run, env: fx.env }), e => !(e instanceof R.ResumeError) && /unsafe/.test(e.message));
  const old3 = oldRun(fx);
  chmodSync(old3.run, 0o750);
  assert.throws(() => R.readOld({ run: old3.run, env: fx.env }), e => !(e instanceof R.ResumeError) && /must be 0700/.test(e.message));
});

test('should refuse a run folder when it is a symlink under the run base', () => {
  const fx = fixture();
  const old = oldRun(fx);
  const link = join(fx.base, folder('csv', T));
  symlinkSync(old.run, link);
  assert.throws(() => R.readOld({ run: link, env: fx.env }));
});

// ---------- session.open with resume, run.json, recordAdr ----------
test('should write a private run.json with repo, slug, started, whyFields and adrFiles when a run opens', () => {
  const fx = fixture();
  const { run } = S.open({ repo: fx.repo, slug: 'csv', session: `s-${fx.id}`, env: fx.env });
  const f = join(run, R.RUN_META);
  assert.equal(mode(f), 0o600);
  const meta = json(f);
  assert.equal(meta.repo, fx.top);
  assert.equal(meta.slug, 'csv');
  assert.ok(!Number.isNaN(Date.parse(meta.started)));
  assert.equal(meta.whyFields, true);
  assert.deepEqual(meta.adrFiles, []);
  assert.equal('resumedFrom' in meta, false);
});

test('should keep whyFields in the marker and add adrFiles to run.json when recordAdr runs', () => {
  const fx = fixture();
  const session = `s-${fx.id}`;
  const { run } = S.open({ repo: fx.repo, slug: 'csv', session, env: fx.env });
  S.recordAdr({ session, env: fx.env, files: [adrOf(fx)] });
  assert.equal(S.readActive({ session, env: fx.env }).whyFields, true);
  assert.deepEqual(json(join(run, R.RUN_META)).adrFiles, [adrOf(fx)]);
});

// ResumePath / happy
test('should return the old run and the copied names and write each file 0600 when open gets the result of readOld', () => {
  const fx = fixture();
  const old = oldRun(fx);
  chmodSync(join(old.run, 'answers.md'), 0o644);
  const r = S.open({ repo: fx.repo, slug: 'csv', session: 'new', env: fx.env, resume: R.readOld({ run: old.run, env: fx.env }) });
  assert.notEqual(r.run, old.run);
  assert.equal(r.marker, join(fx.markers, 'new.json'));
  assert.equal(r.resumed, old.run);
  assert.deepEqual(r.copied.filter(c => c !== R.RUN_META).sort(), Object.keys(FILES).sort());
  for (const [name, data] of Object.entries(FILES)) {
    assert.ok(readFileSync(join(r.run, name)).equals(Buffer.from(data)), name);
    assert.equal(mode(join(r.run, name)), 0o600, name);
  }
  assert.equal(existsSync(join(r.run, 'ptdd')), false, 'folders are not copied');
  assert.equal(S.readActive({ session: 'new', env: fx.env }).run, r.run);
});

// ResumePath / fail
test('should make no new run folder when open with resume fails because a run is already active', () => {
  const fx = fixture();
  const old = oldRun(fx);
  const resume = R.readOld({ run: old.run, env: fx.env });
  const { run } = S.open({ repo: fx.repo, slug: 'csv', session: 'busy', env: fx.env });
  const before = names(fx.base), files = names(run);
  assert.throws(() => S.open({ repo: fx.repo, slug: 'csv', session: 'busy', env: fx.env, resume }), /a run is active/);
  assert.deepEqual(names(fx.base), before);
  assert.deepEqual(names(run), files);
});

// ResumePath / edge
test('should carry the files again and point resumedFrom at the last run when a resumed run is resumed', () => {
  const fx = fixture();
  const old = oldRun(fx);
  const first = S.open({ repo: fx.repo, slug: 'csv', session: 'second', env: fx.env, resume: R.readOld({ run: old.run, env: fx.env }) });
  expire(first.marker);
  const next = S.open({ repo: fx.repo, slug: 'csv', session: 'third', env: fx.env, resume: R.readOld({ run: first.run, env: fx.env }) });
  assert.equal(next.resumed, first.run);
  assert.equal(json(join(next.run, R.RUN_META)).resumedFrom, first.run);
  for (const [name, data] of Object.entries(FILES)) assert.ok(readFileSync(join(next.run, name)).equals(Buffer.from(data)), name);
  assert.deepEqual(S.readActive({ session: 'third', env: fx.env }).adrFiles, [adrOf(fx)]);
});

// CarryMeta / happy
test('should carry whyFields and adrFiles into the new marker and run.json and add resumedFrom when a run is resumed', () => {
  const fx = fixture();
  const old = oldRun(fx);
  const resume = R.readOld({ run: old.run, env: fx.env });
  assert.deepEqual(resume.meta, { whyFields: true, adrFiles: [adrOf(fx)] });
  const r = S.open({ repo: fx.repo, slug: 'csv', session: 'new', env: fx.env, resume });
  const active = S.readActive({ session: 'new', env: fx.env });
  assert.equal(active.whyFields, true);
  assert.deepEqual(active.adrFiles, [adrOf(fx)]);
  const meta = json(join(r.run, R.RUN_META));
  assert.equal(mode(join(r.run, R.RUN_META)), 0o600);
  assert.deepEqual({ repo: meta.repo, slug: meta.slug, whyFields: meta.whyFields, adrFiles: meta.adrFiles, resumedFrom: meta.resumedFrom },
    { repo: fx.top, slug: 'csv', whyFields: true, adrFiles: [adrOf(fx)], resumedFrom: old.run });
});

test('should carry whyFields false when the old session was opened before the why fields were required', () => {
  const fx = fixture();
  const old = oldRun(fx);
  const f = join(old.run, R.RUN_META);
  const meta = json(f);
  rmSync(f);
  writeFileSync(f, JSON.stringify({ ...meta, whyFields: false }) + '\n', { mode: 0o600 });
  S.open({ repo: fx.repo, slug: 'csv', session: 'new', env: fx.env, resume: R.readOld({ run: old.run, env: fx.env }) });
  assert.equal(S.readActive({ session: 'new', env: fx.env }).whyFields, false);
});

// CarryMeta / edge
test('should resume with whyFields true and no adrFiles when the old run has no run.json', () => {
  const fx = fixture();
  const old = oldRun(fx);
  rmSync(join(old.run, R.RUN_META));
  const resume = R.readOld({ run: old.run, env: fx.env });
  assert.deepEqual(resume.meta, { whyFields: true, adrFiles: [] });
  const r = S.open({ repo: fx.repo, slug: 'csv', session: 'new', env: fx.env, resume });
  const active = S.readActive({ session: 'new', env: fx.env });
  assert.equal(active.whyFields, true);
  assert.deepEqual(active.adrFiles, []);
  assert.equal(json(join(r.run, R.RUN_META)).resumedFrom, old.run);
});

// CarryMeta / fail
test('should use whyFields true and no adrFiles when the old run.json is not valid JSON', () => {
  const fx = fixture();
  const old = oldRun(fx);
  rmSync(join(old.run, R.RUN_META));
  writeFileSync(join(old.run, R.RUN_META), '{not json', { mode: 0o600 });
  assert.deepEqual(R.readOld({ run: old.run, env: fx.env }).meta, { whyFields: true, adrFiles: [] });
});

// ApproveAgain / happy
test('should not approve the new run until the user approves again when the old run was approved', () => {
  const fx = fixture();
  const old = oldRun(fx);
  assert.equal(S.ticketApproved(old.run), true);
  const r = S.open({ repo: fx.repo, slug: 'csv', session: 'new', env: fx.env, resume: R.readOld({ run: old.run, env: fx.env }) });
  assert.equal(S.ticketApproved(r.run), false);
  S.approve({ session: 'new', env: fx.env });
  assert.equal(S.ticketApproved(r.run), true);
});

// ApproveAgain / edge
test('should leave .ticket-ok out of the read files, the copied names and the new run when a run is resumed', () => {
  const fx = fixture();
  const old = oldRun(fx);
  assert.ok(existsSync(join(old.run, '.ticket-ok')));
  const resume = R.readOld({ run: old.run, env: fx.env });
  assert.ok(!resume.files.some(f => f.name === '.ticket-ok'));
  const r = S.open({ repo: fx.repo, slug: 'csv', session: 'new', env: fx.env, resume });
  assert.ok(!r.copied.includes('.ticket-ok'));
  assert.equal(existsSync(join(r.run, '.ticket-ok')), false);
});

// ---------- expiredRun ----------
// ExpiredHint / edge
test('should name the run, repo and slug when this session marker is older than IDLE_MS', () => {
  const fx = fixture();
  const session = `s-${fx.id}`;
  const { run, marker } = S.open({ repo: fx.repo, slug: 'csv', session, env: fx.env });
  assert.equal(S.expiredRun({ session, env: fx.env }), null, 'a fresh marker is not expired');
  assert.deepEqual(S.expiredRun({ session, env: fx.env, now: Date.now() + S.IDLE_MS + 60e3 }), { run, repo: fx.top, slug: 'csv' });
  expire(marker);
  assert.deepEqual(S.expiredRun({ session, env: fx.env }), { run, repo: fx.top, slug: 'csv' });
});

test('should return null and never throw when there is no marker, the marker is not private or the session id is bad', () => {
  const fx = fixture();
  const session = `s-${fx.id}`;
  assert.equal(S.expiredRun({ session, env: fx.env }), null);
  const { marker } = S.open({ repo: fx.repo, slug: 'csv', session, env: fx.env });
  expire(marker);
  chmodSync(marker, 0o666);
  assert.equal(S.expiredRun({ session, env: fx.env }), null);
  assert.equal(S.expiredRun({ session: '../x', env: fx.env }), null);
  assert.equal(S.expiredRun({ env: fx.env }), null);
});

// ---------- edges found by the mutation gate ----------

// ResumeSearch / edge
test('should keep the first candidate when two runs of the same slug and repo started at the same time', () => {
  const list = [cand('/r/first', 'csv', '/repo', T), cand('/r/second', 'csv', '/repo', T)];
  assert.equal(R.pickRun(list, { slug: 'csv', repo: '/repo' }).run, '/r/first');
});

// ResumeSearch / edge
test('should match a run by slug only when its run.json is a symlink', () => {
  const fx = fixture();
  const old = oldRun(fx);
  const real = join(tmp, `meta-${fx.id}.json`);
  writeFileSync(real, readFileSync(join(old.run, 'run.json')), { mode: 0o600 });
  rmSync(join(old.run, 'run.json'));
  symlinkSync(real, join(old.run, 'run.json'));
  const c = R.listRuns({ env: fx.env }).find(x => x.run === old.run);
  assert.equal(c.repo, null);
  assert.equal(c.slug, 'csv');
});

// NotExpired / edge
test('should still count a marker as fresh when it is exactly IDLE_MS old', () => {
  const fx = fixture();
  const old = oldRun(fx, { expired: false });
  const t = new Date(Date.parse('2026-12-01T00:00:00.000Z'));
  utimesSync(old.marker, t, t);
  const mtime = lstatSync(old.marker).mtimeMs;
  assert.throws(() => R.readOld({ run: old.run, env: fx.env, now: mtime + S.IDLE_MS }), isResumeError(/held by session/));
  assert.equal(R.readOld({ run: old.run, env: fx.env, now: mtime + S.IDLE_MS + 1 }).run, old.run);
});

// NotExpired / edge
test('should read the old run when a fresh marker of another session points to a different run', () => {
  const fx = fixture();
  const old = oldRun(fx);
  oldRun(fx, { slug: 'other', expired: false });
  assert.equal(R.readOld({ run: old.run, env: fx.env }).run, old.run);
});

// MissingPath / fail
test('should throw a ResumeError when readOld gets no run folder', () => {
  const fx = fixture();
  oldRun(fx);
  assert.throws(() => R.readOld({ env: fx.env }), isResumeError(/needs a run folder/));
  assert.throws(() => R.readOld({ run: '', env: fx.env }), isResumeError(/needs a run folder/));
});

// CarryMeta / happy
test('should return every recorded ADR file when recordAdr adds one', () => {
  const fx = fixture();
  const session = `rec-${fx.id}`;
  S.open({ repo: fx.repo, slug: 'csv', session, env: fx.env });
  assert.deepEqual(S.recordAdr({ session, env: fx.env, files: ['/a.md'] }), ['/a.md']);
  assert.deepEqual(S.recordAdr({ session, env: fx.env, files: ['/b.md'] }), ['/a.md', '/b.md']);
});

// CarryMeta / edge
test('should write run.json again when recordAdr runs on a run whose run.json is gone', () => {
  const fx = fixture();
  const session = `gone-${fx.id}`;
  const { run } = S.open({ repo: fx.repo, slug: 'csv', session, env: fx.env });
  rmSync(join(run, 'run.json'));
  S.recordAdr({ session, env: fx.env, files: ['/a.md'] });
  assert.deepEqual(json(join(run, 'run.json')).adrFiles, ['/a.md']);
  assert.equal(mode(join(run, 'run.json')), 0o600);
});

// ExpiredHint / edge
test('should give no expired run when the marker is exactly IDLE_MS old or its run folder is gone', () => {
  const fx = fixture();
  const old = oldRun(fx, { expired: false });
  const t = new Date(Date.parse('2026-12-01T00:00:00.000Z'));
  utimesSync(old.marker, t, t);
  const mtime = lstatSync(old.marker).mtimeMs;
  assert.equal(S.expiredRun({ session: old.session, env: fx.env, now: mtime + S.IDLE_MS }), null);
  assert.equal(S.expiredRun({ session: old.session, env: fx.env, now: mtime + S.IDLE_MS + 1 }).run, old.run);
  rmSync(old.run, { recursive: true });
  assert.equal(S.expiredRun({ session: old.session, env: fx.env, now: mtime + S.IDLE_MS + 1 }), null);
});

// ---------- trusted (pure, on fake lstat results) ----------
const ME = typeof process.getuid === 'function' ? process.getuid() : 1000;
const fake = ({ file = true, dir = false, link = false, uid = ME, mode = 0o600 } = {}) =>
  ({ isFile: () => file, isDirectory: () => dir, isSymbolicLink: () => link, uid, mode });

// UnsafeFile / happy
test('should trust a private file or folder of mine when it is no symlink and no one else can write it', () => {
  assert.equal(R.trusted(fake(), 'file', ME), true);
  assert.equal(R.trusted(fake({ file: false, dir: true, mode: 0o700 }), 'dir', ME), true);
  assert.equal(R.trusted(fake({ uid: ME + 1 }), 'file', null), true, 'no uid (Windows): owner not checked');
});

// UnsafeFile / fail
test('should not trust an entry when it is a symlink, another user owns it, others can write it or it is the wrong kind', () => {
  assert.equal(R.trusted(fake({ link: true }), 'file', ME), false);
  assert.equal(R.trusted(fake({ uid: ME + 1 }), 'file', ME), false);
  assert.equal(R.trusted(fake({ mode: 0o620 }), 'file', ME), false);
  assert.equal(R.trusted(fake({ mode: 0o602 }), 'file', ME), false);
  assert.equal(R.trusted(fake({ file: false }), 'file', ME), false, 'a FIFO or socket is no regular file');
  assert.equal(R.trusted(fake(), 'dir', ME), false);
});

// UnsafeFile / edge
test('should check the owner against my own uid when no uid is passed on a system with uids', () => {
  assert.equal(R.trusted(fake({ uid: ME + 1 })), false);
  assert.equal(R.trusted(fake({ uid: ME })), true);
});

// ---------- zero-trust review fixes ----------

// NotExpired / fail
test('should throw a ResumeError when a live session already resumed the old run', () => {
  const fx = fixture();
  const old = oldRun(fx);
  S.open({ repo: fx.repo, slug: 'csv', session: `live-${fx.id}`, env: fx.env, resume: R.readOld({ run: old.run, env: fx.env }) });
  assert.throws(() => R.readOld({ run: old.run, env: fx.env }), isResumeError(new RegExp(`held by session live-${fx.id}`)));
});

// ResumeSearch / edge
test('should count the files a search would copy when it lists the runs', () => {
  const fx = fixture();
  const old = oldRun(fx);
  const empty = S.open({ repo: fx.repo, slug: 'csv', session: `empty-${fx.id}`, env: fx.env }).run;
  const list = R.listRuns({ env: fx.env });
  assert.equal(list.find(c => c.run === empty).copyable, 0);
  assert.ok(list.find(c => c.run === old.run).copyable >= 4);
});

// CarryMeta / fail
test('should carry only ADR paths inside the old repo when run.json names others', () => {
  const fx = fixture();
  const old = oldRun(fx);
  const meta = json(join(old.run, R.RUN_META));
  meta.adrFiles = [adrOf(fx), '/etc/passwd', join(fx.top, 'src', 'app.js'), join(fx.top, 'docs', '..', '..', 'x.md')];
  rmSync(join(old.run, R.RUN_META));
  writeFileSync(join(old.run, R.RUN_META), JSON.stringify(meta), { mode: 0o600 });
  assert.deepEqual(R.readOld({ run: old.run, env: fx.env }).meta.adrFiles, [adrOf(fx)]);
});

// UnsafeFile / edge
test('should leave no new run behind when a write fails while the resumed run is made', () => {
  const fx = fixture();
  const before = names(fx.base);
  const bad = { run: '/x', files: [{ name: 'run.json', data: Buffer.from('{}') }], meta: { whyFields: true, adrFiles: [] } };
  assert.throws(() => S.open({ repo: fx.repo, slug: 'csv', session: `half-${fx.id}`, env: fx.env, resume: bad }));
  assert.deepEqual(names(fx.base), before);
});
