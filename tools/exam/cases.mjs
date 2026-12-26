// Finds and checks exam cases (ADR 0035: Cases, Small). The case format is the one of `claude plugin eval`: prompt.md and graders/*.md.
// A message about a hidden case names only its skill: its name and text must not reach the session that improves the skills.
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const TURNS_DEFAULT = 10; // claude plugin eval's own default
const FRONT_RE = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

const folders = dir => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort() : []);

export function listCases(dir) {
  return folders(dir).filter(skill => skill !== 'results').flatMap(skill => folders(join(dir, skill)).map(name => ({ skill, name, dir: join(dir, skill, name) })));
}

export function readCase({ dir }) {
  const file = join(dir, 'prompt.md');
  const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const front = FRONT_RE.exec(text);
  const turns = /^max_turns:[ \t]*(.*?)[ \t]*$/m.exec(front?.[1] ?? '');
  const graderDir = join(dir, 'graders');
  return {
    prompt: text.slice(front?.[0].length ?? 0).trim(),
    maxTurns: turns ? Number(turns[1] || NaN) : TURNS_DEFAULT,
    graders: existsSync(graderDir) ? readdirSync(graderDir).filter(f => f.endsWith('.md')).length : 0,
  };
}

function hasLink(dir) {
  return readdirSync(dir).some(name => {
    const stat = lstatSync(join(dir, name));
    return stat.isSymbolicLink() || (stat.isDirectory() && hasLink(join(dir, name)));
  });
}

function problems(c, { prompt, maxTurns, graders }, settings, skills) {
  const out = [];
  if (!skills.includes(c.skill)) out.push('no such skill');
  if (hasLink(c.dir)) out.push('has a symlink');
  if (!prompt) out.push('no prompt.md, or its text is empty');
  if (!graders) out.push('no grader in graders/*.md');
  if (!Number.isInteger(maxTurns) || maxTurns < 1 || maxTurns > settings.maxTurns) out.push(`max_turns must be 1 to ${settings.maxTurns}`);
  return out;
}

export function checkCases({ root, settings, skills, known, hidden, only = null }) {
  const errors = [], warnings = [], seen = new Set();
  const sides = [{ dir: join(root, 'evals'), min: settings.practiceMin, kind: 'practice', label: c => `${c.skill}/${c.name}` }];
  if (hidden) sides.push({ dir: join(hidden, 'cases'), min: settings.hiddenCount, kind: 'hidden', label: c => (skills.includes(c.skill) ? `hidden case of ${c.skill}` : 'hidden case of an unknown skill') });
  for (const { dir, min, kind, label } of sides) {
    const cases = listCases(dir).filter(c => !only || only.includes(c.skill));
    for (const c of cases) {
      const read = readCase(c);
      for (const p of problems(c, read, settings, skills)) errors.push(`${label(c)}: ${p}`);
      if (read.prompt && seen.has(read.prompt)) errors.push(`${label(c)}: same prompt as another case`);
      seen.add(read.prompt);
    }
    for (const skill of only ?? skills) {
      const n = cases.filter(c => c.skill === skill).length;
      if (n < min) (known && !known.includes(skill) ? warnings : errors).push(`${skill}: ${n} ${kind} cases, needs ${min}`);
    }
  }
  return { errors, warnings };
}
