#!/usr/bin/env node
// Every skills/*/SKILL.md stays under its size cap, from one table (ADR 0022). Sizes are UTF-8 bytes; some skills also cap lines.
// Usage: node rules/checks/skill-size.mjs [--root <repo>]
// Prints one JSON line { ok, errors, warnings, checked }; warnings also go to stderr. Exit 0 clean (warnings allowed), 1 errors, 2 usage error.
// Node 22+, no dependencies.
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REF = 'a reference file linked from SKILL.md';
const cap = entry => Object.freeze(entry);

/** Skill folder name -> { bytesMax, linesMax?, moveTo, why }. */
export const CAPS = Object.freeze({
  'paired-agent-tdd': cap({ bytesMax: 14000, moveTo: 'plan-json.md or probes.md', why: '#43 #69: the lead reads it every run; was SKILL_CAP in graph.mjs' }),
  'zero-trust-review': cap({ bytesMax: 16000, moveTo: 'report.md or checklist.md', why: 'the 16 KB assert in graph.mjs --check' }),
  'branch-summary': cap({ bytesMax: 16000, moveTo: 'report-format.md', why: 'ADR 0006: was capProblem in docs.test.mjs' }),
  'ticket-writer': cap({ bytesMax: 8000, moveTo: REF, why: 'was the 8,000 B assert in docs.test.mjs' }),
  'definition-of-done': cap({ bytesMax: 16000, linesMax: 149, moveTo: REF, why: 'was the < 150 lines assert in docs.test.mjs' }),
  'dev-workflow': cap({ bytesMax: 16000, linesMax: 149, moveTo: REF, why: 'was the < 150 lines assert in docs.test.mjs' }),
  retro: cap({ bytesMax: 16000, linesMax: 149, moveTo: REF, why: 'was the < 150 lines assert in docs.test.mjs' }),
  'qa-sweep': cap({ bytesMax: 16000, linesMax: 99, moveTo: 'requirements.md, code.md or running-app.md', why: 'was the < 100 lines assert in docs.test.mjs: SKILL.md is a short router' }),
  verify: cap({ bytesMax: 16000, moveTo: REF, why: 'was the 16,000 B assert in docs.test.mjs' }),
  'work-summary-deck': cap({ bytesMax: 16000, moveTo: REF, why: 'was the 16,000 B assert in docs.test.mjs' }),
});
export const DEFAULT_CAP = Object.freeze({ bytesMax: 16000, moveTo: REF });
export const WARN_ROOM_BYTES = 1500;

/** -> { bytes, lines }: UTF-8 bytes, and lines as text.split('\n') counts them. */
export function measure(text) {
  return { bytes: Buffer.byteLength(text, 'utf8'), lines: text.split('\n').length };
}

/** -> { errors, warnings } for one SKILL.md text under cap. */
export function checkSkill(name, text, { bytesMax, linesMax, moveTo }) {
  const { bytes, lines } = measure(text);
  const file = `skills/${name}/SKILL.md`;
  const errors = [], warnings = [];
  if (bytes > bytesMax) errors.push(`${file} is ${bytes} bytes, over its ${bytesMax} cap: move long text into ${moveTo}`);
  if (linesMax !== undefined && lines > linesMax) errors.push(`${file} is ${lines} lines, over its ${linesMax} cap: move long text into ${moveTo}`);
  const room = bytesMax - bytes;
  if (room >= 0 && room < WARN_ROOM_BYTES) warnings.push(`${file} has ${room} bytes of room under its ${bytesMax} cap: move the next long text into ${moveTo}`);
  return { errors, warnings };
}

function skillFolders(skillsDir) {
  let entries;
  try { entries = readdirSync(skillsDir); } catch { return []; }
  return entries.filter(name => {
    try { return statSync(join(skillsDir, name)).isDirectory(); } catch { return false; }
  });
}

/** -> { errors, warnings, checked }, each sorted. */
export function checkRepo(root, caps = CAPS) {
  const skillsDir = join(root, 'skills');
  const checked = skillFolders(skillsDir).sort();
  const errors = [], warnings = [];
  for (const name of Object.keys(caps)) if (!checked.includes(name)) errors.push(`skill-size.mjs: CAPS has ${name}, but skills/${name} does not exist`);
  for (const name of checked) {
    const file = join(skillsDir, name, 'SKILL.md');
    if (!existsSync(file)) { errors.push(`skills/${name} has no SKILL.md`); continue; }
    const result = checkSkill(name, readFileSync(file, 'utf8'), Object.hasOwn(caps, name) ? caps[name] : DEFAULT_CAP);
    errors.push(...result.errors);
    warnings.push(...result.warnings);
  }
  return { errors: errors.sort(), warnings: warnings.sort(), checked };
}

/** -> { code, out } */
export function main(argv) {
  let root = '.';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--root' && argv[i + 1] !== undefined) root = argv[++i];
    else return { code: 2, out: { ok: false, error: `usage: skill-size.mjs [--root <repo>] (bad argument ${argv[i]})` } };
  }
  const { errors, warnings, checked } = checkRepo(resolve(root));
  return { code: errors.length ? 1 : 0, out: { ok: !errors.length, errors, warnings, checked } };
}

function startedAsScript() {
  try { return !!process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; }
}
if (startedAsScript()) {
  const { code, out } = main(process.argv.slice(2));
  for (const w of out.warnings ?? []) process.stderr.write(`${w}\n`);
  process.stdout.write(`${JSON.stringify(out)}\n`);
  process.exitCode = code;
}
