#!/usr/bin/env node
// The facts of a branch, gathered before the work (ADR 0041). Each command prints one JSON line.
//   status                                         what is there, what is missing, and what the default branch made old
//   template --part P                              an empty body of a part (common, bug, security, verify), its rules and its rev
//   save --part P --body FILE --rev N              checks the body and each file:line in it, then writes facts.json and facts.md
//   recheck --part P --rev N                       the stale facts are read again and still right: checks their references, then takes the new base
//   skip --words "<words of the user>" --reason R  no facts for this branch, because the user said so
//   use --from BRANCH                              takes the facts of another branch of this repo
// Exit 0 ok, 1 a finding or a refusal, 2 a usage or flag error. Node 22+, no dependencies.
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FlagError, guardEnabled } from './flags.mjs';
import { NOTES, PARTS, TEMPLATES, refsOf, validate } from './format.mjs';
import { fileOf, refProblems } from './refs.mjs';
import { commands } from './shell.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ME = join(HERE, 'facts.mjs');
export const PROBE_SECONDS_MAX = 30;
/** A module of another skill; a usage error with the install line when that skill is not there. */
export async function sibling(spec, skill) {
  try { return await import(spec); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; throw new Usage(install(skill)); }
}
const install = skill => `the ${skill} skill is not installed next to gather-facts: npx skills add PNNutkung/skills --skill ${skill}`;

class Usage extends Error {}
class Refused extends Error { constructor(errors) { super(); this.errors = [errors].flat(); } }

const OPTIONS = { status: [], template: ['part'], save: ['part', 'body', 'rev'], recheck: ['part', 'rev'], skip: ['words', 'reason'], use: ['from'] };
function parse([cmd, ...rest]) {
  if (!Object.hasOwn(OPTIONS, cmd ?? '')) throw new Usage(`usage: facts.mjs ${Object.keys(OPTIONS).join('|')} [options]`);
  const v = {};
  for (let i = 0; i < rest.length; i += 2) {
    const name = rest[i].replace(/^--/, '');
    if (!rest[i].startsWith('--') || !OPTIONS[cmd].includes(name) || rest[i + 1] === undefined) throw new Usage(`unknown or incomplete option ${rest[i]}`);
    v[name] = rest[i + 1];
  }
  const missing = OPTIONS[cmd].filter(o => v[o] === undefined);
  if (missing.length) throw new Usage(`${cmd} needs ${missing.map(o => `--${o}`).join(' and ')}`);
  if (v.part !== undefined && !PARTS.includes(v.part)) throw new Usage(`--part must be ${PARTS.join(', ')}`);
  if (v.rev !== undefined && !/^\d+$/.test(v.rev)) throw new Usage('--rev must be the number that template or status prints');
  return { cmd, v };
}

const INTERPRETER_RE = /^(?:node|python[\d.]*|bash|sh|zsh|ruby|perl|deno|bun)$/;
const INLINE_RE = /^-(?:[A-Za-z]*[cep]|m)$|^--(?:eval|print)/;
const quoted = s => `'${s.replaceAll("'", `'\\''`)}'`;
/** What a command needs: the programs it starts, and the scripts that an interpreter gets. After a `cd` the paths are not readable here. */
function needsOf(command) {
  const programs = [], scripts = [];
  for (const { words: tokens } of commands(command).filter(c => c.words.length)) {
    if (tokens[0] === 'cd') break;
    if (tokens[0].includes('$')) continue;
    programs.push(tokens[0]);
    const script = INTERPRETER_RE.test(tokens[0]) && !tokens.some(t => INLINE_RE.test(t)) ? tokens.slice(1).find(t => !t.startsWith('-')) : null;
    if (script && /^[\w./-]+\.\w+$/.test(script)) scripts.push(script);
  }
  return { programs, scripts };
}

/** The verify part against the real machine: { errors, body }, body with the exit code of each probe. */
async function checkVerify(root, body, env, git) {
  const { runCommand } = await sibling('../verify/runner.mjs', 'verify');
  const run = (cmd, timeoutSec = PROBE_SECONDS_MAX) => runCommand(cmd, { cwd: root, env, timeoutSec });
  const errors = [];
  const envs = await Promise.all(body.envs.map(async e => {
    if (e.remote) return e;
    const r = await run(e.probe);
    if (r.code !== 0) errors.push(`envs: ${e.name} does not answer: ${e.probe} ${r.timedOut ? `took more than ${PROBE_SECONDS_MAX} s` : `gave exit ${r.code}`}. ${r.output.trim().split('\n').at(-1)}`.trim());
    return { ...e, exit: r.code };
  }));
  for (const flag of body.flags) if (git(root, ['grep', '--untracked', '-lwF', '-e', flag, '--', '.', ':!docs', ':!*.md']) === null) errors.push(`flags: ${flag} is not in the code`);
  for (const command of body.commands) {
    const { programs, scripts } = needsOf(command);
    for (const p of programs) if ((await run(`command -v -- ${quoted(p)}`)).code !== 0) errors.push(`commands: ${command}: ${p} is not in the repo or on PATH`);
    for (const s of scripts) if ((await run(`test -e ${quoted(s)}`)).code !== 0) errors.push(`commands: ${command}: there is no file ${s}`);
  }
  return { errors, body: { ...body, envs } };
}

async function command({ cmd, v }, { env, cwd, now }) {
  const repo = await sibling('../wiki/repo.mjs', 'wiki'), store = await import('./store.mjs');
  const root = store.repoRoot(cwd);
  if (!root) throw new Usage('not inside a git repository');
  const branch = store.currentBranch(root);
  if (!branch) throw new Refused('no branch is checked out: facts belong to a branch, so make one first');
  const dir = store.branchDir(root, branch, env), rev = Number(v.rev);
  const status = () => { const { verify, ...s } = store.state(root, branch, env); return { ok: true, branch, ...s, verify }; };
  const written = () => { const s = status(); return { ...s, part: v.part, rev: s.revs[v.part] }; };
  const conflict = () => new Refused(`${v.part} is at rev ${store.state(root, branch, env).revs[v.part]}, not ${rev}: another session saved it. Read ${store.factsFile(dir)} again, then save on top of the new rev`);

  if (cmd === 'status') return status();
  if (cmd === 'template') return { ok: true, part: v.part, rev: status().revs[v.part], body: TEMPLATES[v.part], notes: NOTES[v.part] };

  if (cmd === 'save') {
    let body;
    try { body = JSON.parse(readFileSync(resolve(cwd, v.body), 'utf8')); } catch (e) { throw new Refused(`--body ${v.body}: ${e.message}`); }
    if ((store.readParts(dir)[v.part]?.rev ?? 0) !== rev) throw conflict();
    let errors = validate(v.part, body);
    if (!errors.length) errors = refProblems(root, refsOf(body));
    if (!errors.length && v.part === 'verify') ({ errors, body } = await checkVerify(root, body, env, repo.tryGit));
    if (errors.length) throw new Refused(errors);
    const record = { savedAt: now().toISOString(), ...store.baseOf(root, store.citedFiles(body)), body };
    if (!store.writePart(dir, v.part, rev, record, branch)) throw conflict();
    return written();
  }

  if (cmd === 'recheck') {
    const saved = store.readParts(dir)[v.part];
    if (!saved) throw new Refused(`there is no ${v.part} part yet: node ${ME} template --part ${v.part}`);
    if (saved.rev !== rev) throw conflict();
    const stale = store.staleFiles(root, saved);
    const errors = refProblems(root, refsOf(saved.body).filter(r => stale.includes(fileOf(r.at))));
    if (errors.length) throw new Refused([...errors, `these facts changed: save the ${v.part} part again with the right lines`]);
    const record = { savedAt: now().toISOString(), ...store.baseOf(root, Object.keys(saved.cited)), body: saved.body };
    if (!store.writePart(dir, v.part, rev, record, branch)) throw conflict();
    return { ...written(), rechecked: stale };
  }

  if (cmd === 'skip') {
    if (!v.words.trim() || !v.reason.trim()) throw new Refused('a skip needs the words of the user and a reason');
    if (branch === store.mainBranch(root)) throw new Refused(`${branch} is the default branch: a skip does not open it. Make a new branch first`);
    const last = store.readParts(dir)[store.SKIP]?.rev ?? 0, record = { savedAt: now().toISOString(), cited: {}, body: { words: v.words, reason: v.reason } };
    if (!store.writePart(dir, store.SKIP, last, record, branch)) throw new Refused('another session saved a skip at the same time: run status');
    return status();
  }

  const other = store.readParts(store.branchDir(root, v.from, env));
  if (!PARTS.some(p => other[p])) throw new Refused(`the branch ${v.from} has no facts`);
  const { revs } = status(), mine = PARTS.filter(p => revs[p]);
  if (mine.length) throw new Refused(`this branch has facts already (${mine.join(', ')}): save the parts that you want to change`);
  for (const part of PARTS.filter(p => other[p])) { const { rev: _, ...record } = other[part]; store.writePart(dir, part, 0, record, branch); }
  return { ...status(), from: v.from };
}

// A started process sees its cwd as a real path (macOS /var -> /private/var, rules/paths.md); in-process callers get the same.
const realCwd = p => { try { return realpathSync(p); } catch { return p; } };

/** The CLI as a function: Promise<{ code, out }>. */
export async function main(argv, { env = process.env, cwd = process.cwd(), now = () => new Date() } = {}) {
  try {
    cwd = realCwd(cwd);
    guardEnabled(env); // a bad value stops the command, so the fix is seen before the guard denies an edit
    return { code: 0, out: await command(parse(argv), { env, cwd, now }) };
  } catch (e) {
    if (e instanceof Refused) return { code: 1, out: { ok: false, errors: e.errors } };
    if (e instanceof Usage || e instanceof FlagError) return { code: 2, out: { ok: false, errors: [e.message] } };
    throw e;
  }
}

if (process.argv[1] && realCwd(process.argv[1]) === realCwd(fileURLToPath(import.meta.url))) {
  const { code, out } = await main(process.argv.slice(2));
  process.stdout.write(`${JSON.stringify(out)}\n`);
  process.exitCode = code;
}
