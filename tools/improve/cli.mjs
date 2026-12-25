// Shared by the commands of tools/improve: the flags, the exit codes and the files of main (ADR 0040).
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { UsageError, git, gitTry } from '../exam/git.mjs';
import { MAIN } from '../exam/change.mjs';
import { Refused } from '../exam/rounds.mjs';
import { findPrivate } from '../../skills/wiki/private.mjs';

/** commands: { name: { run, needs: [flag], takes: [flag] } }; every flag has a value. */
function parse(argv, commands) {
  const [name, ...rest] = argv, command = Object.hasOwn(commands, name ?? '') ? commands[name] : null;
  if (!command) throw new UsageError(`usage: ${Object.keys(commands).join(' | ')}`);
  const { needs = [], takes = [] } = command, flags = {};
  for (let i = 0; i < rest.length; i += 2) {
    const flag = rest[i].replace(/^--/, '');
    if (!rest[i].startsWith('--') || ![...needs, ...takes].includes(flag) || flag in flags) throw new UsageError(`${name}: argument ${i + 1} is not a flag of it, or is there two times (put a text in quotes)`); // not the value: it could be private
    if (rest[i + 1] === undefined || rest[i + 1].startsWith('--')) throw new UsageError(`${name}: ${rest[i]} needs a value`);
    flags[flag] = rest[i + 1];
  }
  const missing = needs.filter(f => !(f in flags));
  if (missing.length) throw new UsageError(`${name}: ${missing.map(f => `--${f}`).join(', ')} is missing`);
  return { command, flags };
}

const isPrivate = text => findPrivate(text).length > 0;
/** A message goes to a CI log that everyone can read: each private word in it is left out. */
function publicText(message) {
  const text = message.split(/(\s+)/).map(word => (isPrivate(word) ? '(private text)' : word)).join('');
  return isPrivate(text) ? '(a message with private text)' : text;
}

/** -> { code, out }: 0 ok, 1 refused with the reasons, 2 a usage error or a broken tool. */
export function answer(argv, commands, { cwd = process.cwd(), env = process.env, now = new Date() } = {}) {
  try {
    const { command, flags } = parse(argv, commands), root = git(cwd, 'rev-parse', '--show-toplevel').trim();
    return { code: 0, out: { ok: true, ...command.run({ root, cwd, env, now, flags }) } };
  } catch (e) {
    if (e instanceof Refused) return { code: 1, out: { ok: false, reasons: e.reasons.map(publicText) } };
    return { code: 2, out: { ok: false, reasons: [publicText(e instanceof UsageError ? e.message : `${e.name}: ${e.message}`)] } };
  }
}

/** Runs the commands when the file is the program that was started. */
export function runWhenMain(url, commands) {
  if (!process.argv[1] || realpathSync(process.argv[1]) !== realpathSync(fileURLToPath(url))) return;
  const { code, out } = answer(process.argv.slice(2), commands);
  console.log(JSON.stringify(out));
  if (out.reasons) console.error(out.reasons.join('\n'));
  process.exitCode = code;
}

/** The text of a file at a commit, or null when it is not there. */
export function textAt(root, commit, path) {
  const r = gitTry(root, ['cat-file', 'blob', `${commit}:${path}`]);
  return r.ok ? r.out : null;
}
export const onMain = (root, path) => textAt(root, MAIN, path);

export function wholeNumber(value, flag) {
  if (!/^[1-9]\d*$/.test(value)) throw new UsageError(`--${flag}: give a number`);
  return Number(value);
}
