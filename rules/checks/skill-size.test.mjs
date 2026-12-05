// Tests for skill-size.mjs: measure and checkSkill (unit and fuzz), checkRepo on this repo (integration) and the CLI on fixture repos (e2e). ADR 0022.
// Run: node --test rules/checks/skill-size.test.mjs
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CAPS, DEFAULT_CAP, WARN_ROOM_BYTES, checkRepo, checkSkill, main, measure } from './skill-size.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const CHECK = join(HERE, 'skill-size.mjs');
const ROOT = join(HERE, '..', '..');
const CAP = Object.freeze({ bytesMax: 100, moveTo: 'refs.md' });
const LINE_CAP = Object.freeze({ bytesMax: 100000, linesMax: 149, moveTo: 'refs.md' });

const TEMP = [];
/** A new temp folder, removed after the file's tests. */
const tmp = prefix => { const d = mkdtempSync(join(tmpdir(), prefix)); TEMP.push(d); return d; };
after(() => { for (const d of TEMP) rmSync(d, { recursive: true, force: true }); });

const overMsg = (name, bytes, cap) => `skills/${name}/SKILL.md is ${bytes} bytes, over its ${cap.bytesMax} cap: move long text into ${cap.moveTo}`;
const roomMsg = (name, room, cap) => `skills/${name}/SKILL.md has ${room} bytes of room under its ${cap.bytesMax} cap: move the next long text into ${cap.moveTo}`;
const staleMsg = name => `skill-size.mjs: CAPS has ${name}, but skills/${name} does not exist`;

/** A fixture repo with a small SKILL.md in every CAPS folder; skills maps a folder name to SKILL.md text (null: no folder, false: folder with no SKILL.md). */
function fixture(skills = {}) {
  const root = tmp('skill-size-');
  const all = { ...Object.fromEntries(Object.keys(CAPS).map(n => [n, `# ${n}\n`])), ...skills };
  for (const [name, text] of Object.entries(all)) {
    if (text === null) continue;
    mkdirSync(join(root, 'skills', name), { recursive: true });
    if (text !== false) writeFileSync(join(root, 'skills', name, 'SKILL.md'), text);
  }
  return root;
}
const cli = (args, opts = {}) => {
  const r = spawnSync(process.execPath, [CHECK, ...args], { encoding: 'utf8', ...opts });
  const lines = r.stdout.trim().split('\n');
  return { code: r.status, lines, out: JSON.parse(lines.at(-1) || 'null'), err: r.stderr };
};

// unit: measure

test('should count UTF-8 bytes and newline-split lines when the text mixes 1-, 2-, 3- and 4-byte chars', () => {
  assert.deepEqual(measure(''), { bytes: 0, lines: 1 });
  assert.deepEqual(measure('a'), { bytes: 1, lines: 1 });
  assert.deepEqual(measure('é'), { bytes: 2, lines: 1 });
  assert.deepEqual(measure('€'), { bytes: 3, lines: 1 });
  assert.deepEqual(measure('😀'), { bytes: 4, lines: 1 });
  assert.deepEqual(measure('a\né\n€\n😀'), { bytes: 13, lines: 4 });
  assert.deepEqual(measure('a\n'), { bytes: 2, lines: 2 });
});

// unit: checkSkill

test('should pass with no error and a warning when the SKILL.md is exactly at its byte cap', () => {
  const { errors, warnings } = checkSkill('s', 'x'.repeat(100), CAP);
  assert.deepEqual(errors, []);
  assert.deepEqual(warnings, [roomMsg('s', 0, CAP)]);
});

test('should fail with the exact message and no warning when the SKILL.md is one byte over its cap', () => {
  assert.deepEqual(checkSkill('s', 'x'.repeat(101), CAP), { errors: [overMsg('s', 101, CAP)], warnings: [] });
});

test('should count bytes not characters when the SKILL.md holds multi-byte text', () => {
  assert.deepEqual(checkSkill('s', 'é'.repeat(51), CAP).errors, [overMsg('s', 102, CAP)]);
  assert.deepEqual(checkSkill('s', '€'.repeat(34), CAP).errors, [overMsg('s', 102, CAP)]);
  assert.deepEqual(checkSkill('s', '😀'.repeat(25), CAP).errors, []);
  assert.deepEqual(checkSkill('s', '😀'.repeat(26), CAP).errors, [overMsg('s', 104, CAP)]);
});

test('should pass at 149 lines and fail with the line message at 150 lines when the cap has linesMax 149', () => {
  assert.deepEqual(checkSkill('s', '\n'.repeat(148), LINE_CAP).errors, []);
  assert.deepEqual(checkSkill('s', '\n'.repeat(149), LINE_CAP).errors,
    ['skills/s/SKILL.md is 150 lines, over its 149 cap: move long text into refs.md']);
});

test('should give both errors when the SKILL.md is over its byte and line caps', () => {
  const cap = { bytesMax: 10, linesMax: 2, moveTo: 'm.md' };
  assert.deepEqual(checkSkill('s', 'a\nb\nc\nddddddddd', cap).errors, [
    'skills/s/SKILL.md is 15 bytes, over its 10 cap: move long text into m.md',
    'skills/s/SKILL.md is 4 lines, over its 2 cap: move long text into m.md',
  ]);
});

test('should ignore lines when the cap has no linesMax', () => {
  assert.deepEqual(checkSkill('s', '\n'.repeat(99), CAP).errors, []);
});

test('should warn at 1499 bytes of room and not at 1500 when the SKILL.md is near its cap', () => {
  const cap = { bytesMax: 16000, moveTo: 'x.md' };
  assert.deepEqual(checkSkill('s', 'x'.repeat(16000 - 1499), cap), { errors: [], warnings: [roomMsg('s', 1499, cap)] });
  assert.deepEqual(checkSkill('s', 'x'.repeat(16000 - 1500), cap), { errors: [], warnings: [] });
  assert.equal(WARN_ROOM_BYTES, 1500);
});

// unit: the table

test('should keep the ADR caps and freeze every entry when the module loads', () => {
  const want = {
    'paired-agent-tdd': 14000, 'zero-trust-review': 16000, 'branch-summary': 16000, 'ticket-writer': 8000,
    'definition-of-done': 16000, 'dev-workflow': 16000, retro: 16000, verify: 16000, 'work-summary-deck': 16000, 'qa-sweep': 16000,
  };
  assert.deepEqual(Object.keys(CAPS).sort(), Object.keys(want).sort());
  for (const [name, bytes] of Object.entries(want)) assert.equal(CAPS[name].bytesMax, bytes, name);
  for (const name of ['definition-of-done', 'dev-workflow', 'retro']) assert.equal(CAPS[name].linesMax, 149, name);
  for (const name of ['paired-agent-tdd', 'zero-trust-review', 'branch-summary', 'ticket-writer', 'verify', 'work-summary-deck']) {
    assert.equal(CAPS[name].linesMax, undefined, name);
  }
  assert.equal(CAPS['qa-sweep'].linesMax, 99, 'qa-sweep: the old < 100 lines');
  assert.equal(CAPS['qa-sweep'].moveTo, 'requirements.md, code.md or running-app.md');
  assert.equal(CAPS['paired-agent-tdd'].moveTo, 'plan-json.md or probes.md');
  assert.equal(CAPS['zero-trust-review'].moveTo, 'report.md or checklist.md');
  assert.equal(CAPS['branch-summary'].moveTo, 'report-format.md');
  for (const [name, cap] of Object.entries(CAPS)) {
    assert.ok(Object.isFrozen(cap), name);
    assert.equal(typeof cap.moveTo, 'string', name);
    assert.ok(cap.moveTo.length > 0, name);
    assert.equal(typeof cap.why, 'string', name);
    assert.ok(cap.why.length > 0, name);
  }
  assert.ok(Object.isFrozen(CAPS));
  assert.ok(Object.isFrozen(DEFAULT_CAP));
  assert.deepEqual({ ...DEFAULT_CAP }, { bytesMax: 16000, moveTo: 'a reference file linked from SKILL.md' });
});

// fuzz

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const POOLS = ['a', 'Z', '\n', ' ', 'é', 'ß', 'Ω', '€', '中', '✓', '😀', '𝄞', '🧪'];

test('should match the encoded length and error only over the cap when the text is random UTF-8', () => {
  const rand = mulberry32(22);
  for (let i = 0; i < 300; i++) {
    const len = Math.floor(rand() * 60);
    let text = '';
    for (let j = 0; j < len; j++) text += POOLS[Math.floor(rand() * POOLS.length)];
    const { bytes, lines } = measure(text);
    assert.equal(bytes, Buffer.from(text, 'utf8').length, JSON.stringify(text));
    assert.equal(lines, text.split('\n').length);
    const cap = { bytesMax: Math.floor(rand() * 200), moveTo: 'r.md' };
    const { errors, warnings } = checkSkill('f', text, cap);
    assert.equal(errors.length > 0, bytes > cap.bytesMax, `${bytes} vs ${cap.bytesMax}`);
    assert.equal(warnings.length > 0, bytes <= cap.bytesMax && cap.bytesMax - bytes < WARN_ROOM_BYTES);
  }
});

// integration: checkRepo

test('should find no errors and report warnings only as diagnostics when checkRepo runs on this repo', t => {
  const { checked, errors, warnings } = checkRepo(ROOT);
  assert.deepEqual(errors, []);
  for (const w of warnings) t.diagnostic(w); // A6: a warning never fails CI
  const folders = readdirSync(join(ROOT, 'skills'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
  assert.deepEqual(checked, folders);
  assert.ok(checked.includes('work-summary-deck'));
  for (const name of Object.keys(CAPS)) assert.ok(checked.includes(name), name);
});

test('should find nothing when every folder is small and every CAPS folder exists', () => {
  const root = fixture({ extra: '# extra\n' });
  assert.deepEqual(checkRepo(root), { errors: [], warnings: [], checked: [...Object.keys(CAPS), 'extra'].sort() });
});

test('should give the default cap when a folder has no CAPS entry', () => {
  const root = fixture({ extra: 'x'.repeat(16001), near: 'x'.repeat(16000 - 10) });
  const { errors, warnings } = checkRepo(root);
  assert.deepEqual(errors, [overMsg('extra', 16001, DEFAULT_CAP)]);
  assert.deepEqual(warnings, [roomMsg('near', 10, DEFAULT_CAP)]);
});

test('should use the CAPS entry when a folder has one', () => {
  const root = fixture({ 'ticket-writer': 'x'.repeat(8001) });
  assert.deepEqual(checkRepo(root).errors, [overMsg('ticket-writer', 8001, CAPS['ticket-writer'])]);
});

test('should report a stale entry when a CAPS folder is missing', () => {
  const root = fixture({ retro: null });
  const { errors, checked } = checkRepo(root);
  assert.deepEqual(errors, [staleMsg('retro')]);
  assert.ok(!checked.includes('retro'));
});

test('should report the folder when it has no SKILL.md', () => {
  const root = fixture({ empty: false });
  const { errors, checked } = checkRepo(root);
  assert.deepEqual(errors, ['skills/empty has no SKILL.md']);
  assert.ok(checked.includes('empty'));
});

test('should skip plain files and follow symlinked folders when skills holds both', () => {
  const root = fixture({ retro: null });
  writeFileSync(join(root, 'skills', 'notes.md'), '# not a skill\n');
  const elsewhere = tmp('skill-size-link-');
  writeFileSync(join(elsewhere, 'SKILL.md'), 'x'.repeat(16001));
  symlinkSync(elsewhere, join(root, 'skills', 'retro'), 'dir');
  const { errors, checked } = checkRepo(root);
  assert.ok(!checked.includes('notes.md'));
  assert.ok(checked.includes('retro'));
  assert.deepEqual(errors, [overMsg('retro', 16001, CAPS.retro)]);
  rmSync(elsewhere, { recursive: true, force: true });
});

test('should skip a dangling symlink when skills holds one', () => {
  const root = fixture();
  symlinkSync(join(root, 'nowhere'), join(root, 'skills', 'broken'), 'dir');
  const { errors, checked } = checkRepo(root);
  assert.ok(!checked.includes('broken'));
  assert.deepEqual(errors, []);
});

test('should return sorted lists when there are several problems', () => {
  const root = fixture({ zeta: false, alpha: false, 'branch-summary': null, 'ticket-writer': 'x'.repeat(8001) });
  const { errors, checked } = checkRepo(root);
  assert.deepEqual(errors, [...errors].sort());
  assert.equal(errors.length, 4);
  assert.deepEqual(checked, [...checked].sort());
});

test('should check the caps passed in when checkRepo gets its own table', () => {
  const root = fixture({ extra: 'x'.repeat(51) });
  const caps = { extra: { bytesMax: 50, moveTo: 'e.md' }, gone: { bytesMax: 50, moveTo: 'e.md' } };
  const { errors } = checkRepo(root, caps);
  assert.deepEqual(errors, [staleMsg('gone'), overMsg('extra', 51, caps.extra)]);
});

test('should report no checked folders and every entry as stale when the repo has no skills folder', () => {
  const root = tmp('skill-size-bare-');
  const { errors, checked } = checkRepo(root);
  assert.deepEqual(checked, []);
  assert.deepEqual(errors, Object.keys(CAPS).map(staleMsg).sort());
});

// main

test('should return code 0 and the clean result when main runs on a clean fixture', () => {
  const root = fixture();
  assert.deepEqual(main(['--root', root]), { code: 0, out: { ok: true, errors: [], warnings: [], checked: Object.keys(CAPS).sort() } });
});

test('should return code 2 with a usage error when main gets a bad argument', () => {
  for (const argv of [['--bogus'], ['--root'], ['x']]) {
    const { code, out } = main(argv);
    assert.equal(code, 2, JSON.stringify(argv));
    assert.equal(out.ok, false);
    assert.match(out.error, /^usage: skill-size\.mjs \[--root <repo>\]/);
  }
});

// e2e: the CLI

test('should exit 0 with ok true when the CLI runs on a clean fixture', () => {
  const r = cli(['--root', fixture()]);
  assert.equal(r.code, 0);
  assert.equal(r.lines.length, 1);
  assert.equal(r.out.ok, true);
  assert.deepEqual(r.out.errors, []);
  assert.deepEqual(r.out.warnings, []);
  assert.deepEqual(r.out.checked, Object.keys(CAPS).sort());
  assert.equal(r.err, '');
});

test('should exit 1 naming the file to move text into when a SKILL.md is over its cap', () => {
  const r = cli(['--root', fixture({ 'branch-summary': 'x'.repeat(16001) })]);
  assert.equal(r.code, 1);
  assert.equal(r.out.ok, false);
  assert.deepEqual(r.out.errors, ['skills/branch-summary/SKILL.md is 16001 bytes, over its 16000 cap: move long text into report-format.md']);
});

test('should exit 1 with the stale message when skills lacks a CAPS folder', () => {
  const r = cli(['--root', fixture({ verify: null })]);
  assert.equal(r.code, 1);
  assert.deepEqual(r.out.errors, [staleMsg('verify')]);
});

test('should exit 1 when a skill folder has no SKILL.md', () => {
  const r = cli(['--root', fixture({ wip: false })]);
  assert.equal(r.code, 1);
  assert.deepEqual(r.out.errors, ['skills/wip has no SKILL.md']);
});

test('should exit 0 with the warning on stderr when a SKILL.md is near its cap', () => {
  const r = cli(['--root', fixture({ verify: 'x'.repeat(15000), retro: 'x'.repeat(15999) })]);
  assert.equal(r.code, 0);
  assert.equal(r.out.ok, true);
  const want = [roomMsg('retro', 1, CAPS.retro), roomMsg('verify', 1000, CAPS.verify)];
  assert.deepEqual(r.out.warnings, want);
  assert.equal(r.err, want.map(w => `${w}\n`).join(''));
});

test('should exit 2 with a usage error when an argument is unknown or --root has no value', () => {
  for (const args of [['--nope'], ['--root']]) {
    const r = cli(args);
    assert.equal(r.code, 2, args.join(' '));
    assert.equal(r.out.ok, false);
    assert.match(r.out.error, /^usage: skill-size\.mjs/);
  }
});

test('should check the current folder when the CLI runs with no arguments', () => {
  const r = cli([], { cwd: fixture({ wip: false }) });
  assert.equal(r.code, 1);
  assert.deepEqual(r.out.errors, ['skills/wip has no SKILL.md']);
});

test('should print nothing when the module is imported instead of started', () => {
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(pathToFileURL(CHECK).href)});`], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, '');
  assert.equal(r.stderr, '');
  const dir = tmp('skill-size-import-');
  const href = JSON.stringify(pathToFileURL(CHECK).href);
  const scripts = {
    'importer.mjs': `await import(${href});\n`,
    'gone.mjs': `import { unlinkSync } from 'node:fs';\nunlinkSync(process.argv[1]);\nawait import(${href});\n`,
  };
  for (const [file, text] of Object.entries(scripts)) {
    writeFileSync(join(dir, file), text);
    const s = spawnSync(process.execPath, [join(dir, file)], { cwd: fixture({ wip: false }), encoding: 'utf8' });
    assert.equal(s.status, 0, `${file}: ${s.stderr}`);
    assert.equal(s.stdout, '', file);
  }
});
