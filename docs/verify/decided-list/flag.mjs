// Real run for the item Flag: `dod.mjs questions` in a new repo, with DOD_DECIDED_LIST_ENABLED as this process has it.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), dod = join(here, '../../../skills/definition-of-done/dod.mjs');
const base = mkdtempSync(join(tmpdir(), 'decided-flag-')), repo = join(base, 'repo');
spawnSync('git', ['init', '-q', repo]);
const env = { ...process.env, TMPDIR: base, REVIEW_PAGE_LANGUAGE: 'en', CLAUDE_CODE_SESSION_ID: `flag-run-${process.pid}` };
const run = (...args) => {
  const r = spawnSync(process.execPath, [dod, ...args], { cwd: repo, env, encoding: 'utf8' });
  if (r.status === 2) { console.log(r.stderr.trim()); process.exit(2); }
  return JSON.parse(r.stdout);
};
const { run: folder } = run('open', '--repo', repo, '--slug', 'x');
const file = join(folder, 'questions.md'), page = join(folder, 'questions.html');
copyFileSync(join(here, 'questions.md'), file);
const list = run('questions');
console.log('a file with a list of decisions:', JSON.stringify({ ok: list.ok, page: existsSync(page), errors: list.errors }));
writeFileSync(file, 'brief: b\nQ1: t\nsource: s\ndoing: d\nwhy: w\ngain: g\n(A) a\n  + p\n  - c\n(B) b\n  + p\n  - c\nrecommended: A, r\n');
const old = run('questions');
console.log('a question with no matters:', JSON.stringify({ ok: old.ok, errors: old.errors }));
const on = (process.env.DOD_DECIDED_LIST_ENABLED || 'true') === 'true';
const right = on ? list.ok && !old.ok && /needs matters:/.test(old.errors[0]) : !list.ok && /ask each one as a question/.test(list.errors[0]) && old.ok;
console.log(right ? `flag ${on}: the list is ${on ? 'shown, and matters: is needed' : 'refused, and matters: is not needed'}` : 'WRONG RESULT');
process.exit(right ? 0 : 1);
