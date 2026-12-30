// Real runs instead of test runs (ADR 0052): is a command a test run, does a must-fail check show a message that helps a user, and are the tries outside the DoD
// complete. Pure: verify.mjs runs the commands.
import { presetOf } from './expect.mjs';

export const TRY_KINDS = ['wrong', 'twice', 'stop', 'other'];
const TRIES_MIN = 3, KINDS_MIN = 3, WORDS_MIN = 3;
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
export const nonEmpty = v => typeof v === 'string' && v.trim() !== '';
/** A sentence, not a word: 3 words or more. Thai and other scripts with no spaces count by length. */
export const sentence = v => nonEmpty(v) && (v.trim().split(/\s+/).length >= WORDS_MIN || /[^\x00-\x7f]{12,}/.test(v));

// where a command can start (also after `then`), what may stand before the tool (a wrapper with its options), and a path in front of the tool
// Each text must have one reading only, or a long command takes exponential time: so some options always have a value, some never, and for the others a value is
// no subcommand and no wrapper. What stands after `--` belongs to the program, or is the command that a wrapper starts
const NO_VALUE = String.raw`-(?:hot|watch|smol|silent)\s`, WITH_VALUE = String.raw`(?:[ugC]|-(?:prefix|filter|workspace|dir|cwd|extra|config|package))\s`, WORDS = 'run|start|exec|x|dlx|npx|bunx|env|time|sudo|nice|xvfb-run|timeout|uv|poetry|pipenv|pdm|hatch|rye|bundle|pnpm|yarn|npm|bun';
const OPTS = String.raw`(?:-${NO_VALUE}\s*|-${WITH_VALUE}\s*\S+\s+|-(?!-\s|${NO_VALUE}|${WITH_VALUE})\S+\s+(?:(?!-|[A-Za-z_]\w*=|(?:[\w.@~-]*/)*(?:${WORDS})\s)\S+\s+)??)*?`;
const WRAP = String.raw`${OPTS}(?:--\s+)?`, END = String.raw`(?=\s|$|[;&|)])`, DIR = String.raw`(?:[\w.@~-]*/)*`;
const START = String.raw`(?:^|[;&|(\n]\s*|\bthen\s+|\bdo\s+)(?:[A-Za-z_]\w*=\S*\s+|${DIR}(?:npx|bunx|exec|env|time|sudo|nice|xvfb-run)\s+${WRAP}|timeout\s+${WRAP}[\d.]+\w?\s+|(?:uv|poetry|pipenv|pdm|hatch|rye|bundle|npm|pnpm|yarn|bun)\s+(?:run|exec|dlx|x)\s+${WRAP})*${DIR}`;
const RUNNERS = [
  String.raw`(?:python[\d.]*\s+-m\s+)?(?:pytest|unittest|tox)\b`, String.raw`(?:vitest|jest|mocha|ava|tap|rspec|phpunit)${END}`,
  String.raw`(?:playwright\s+test|cypress\s+run)\b`, String.raw`(?:go|cargo|dotnet|mvn|gradle|gradlew|mvnw|make|deno|bun|swift|flutter|mix)\s+${OPTS}test${END}`,
  String.raw`(?:npm|pnpm|yarn|bun)\s+${OPTS}(?:workspace\s+\S+\s+)?(?:run\s+)?${OPTS}(?:t|test|e2e)(?::\S+)?${END}`,
  String.raw`(?:node|tsx|ts-node|bun|deno\s+run|python[\d.]*|bash|sh)\s+(?:-\S+\s+)*\S*(?:[._](?:test|spec)\.\w+|(?:^|/|\s)test_\w+\.py)${END}`,
].map(r => new RegExp(START + r));

/** true when the command starts a test runner or a test file. A script that hides one inside is not seen. */
export const isTestRun = cmd => presetOf(cmd) === 'node' || RUNNERS.some(re => re.test(String(cmd ?? '')));

const mustFail = e => Number.isInteger(e?.exit) && e.exit > 0;

/** -> errors of one plan entry (with its kind): a test as proof, an item proved by CI with no reason, a must-fail check with no next step. */
export function checkReal(entry) {
  const { id, kind, run, inside, next } = entry ?? {};
  if (kind === 'ci') return sentence(inside) ? [] : [`${id}: an item proved by CI needs inside: "<why no user can see it>" (one sentence)`];
  if (kind !== 'run' && kind !== 'remote') return [];
  const errors = [];
  if (isTestRun(run)) errors.push(`${id}: "${run}" runs tests, and CI runs them already: give the command that a user runs, or ci with inside: "<why no user can see it>"`);
  if (mustFail(entry) && !nonEmpty(next)) errors.push(`${id}: a check that must fail needs next: "<words of the message that tell the user what to do>"`);
  return errors;
}

/** -> errors of plan.tries: 3 or more real runs outside the DoD, of 3 or more kinds. */
export function checkTries(plan) {
  const tries = Array.isArray(plan?.tries) ? plan.tries : [], errors = [], seen = new Set();
  const known = `(${TRY_KINDS.join(', ')})`;
  for (const t of tries) {
    const id = isObject(t) && nonEmpty(t.id) ? t.id : null, at = id ?? 'tries';
    if (!id || !/^T\d+$/.test(id)) errors.push(`${at}: a try needs an id T<n>, such as T1`);
    else if (seen.has(id)) errors.push(`${id}: this id is there twice`);
    seen.add(id);
    if (!TRY_KINDS.includes(t?.kind)) errors.push(`${at}: kind must be one of ${known}`);
    if (!nonEmpty(t?.run)) errors.push(`${at}: run is missing: the command that a user would type`);
    else if (isTestRun(t.run)) errors.push(`${at}: "${t.run}" runs tests: a try uses the product as a user does`);
    if (!nonEmpty(t?.want)) errors.push(`${at}: want is missing: what a user expects here`);
  }
  const kinds = [...new Set(tries.map(t => t?.kind).filter(k => TRY_KINDS.includes(k)))];
  if (tries.length < TRIES_MIN) errors.push(`tries: 3 or more real runs outside the DoD are needed, of 3 or more kinds ${known}; found ${tries.length}`);
  else if (kinds.length < KINDS_MIN) errors.push(`tries: 3 or more kinds are needed ${known}; found ${kinds.join(', ') || 'none'}`);
  return errors;
}

const TRACE = [
  /^\s*at (?:async )?(?:.+ \()?(?:\S+[/\\]\S*|file:\S+|node:\S+|\S+\.[cm]?[jt]sx?|<anonymous>):\d+:\d+\)?\s*$/, // JS
  /^\s*Traceback \(most recent call last\):/, /^\s*at [\w.$<>/]+\((?:[\w$]+\.(?:java|kt|scala|groovy):\d+|Native Method|Unknown Source)\)\s*$/, /^goroutine \d+ \[[^\]]+\]:/,
];
/** The first line of a stack trace in an output, trimmed; null when a user sees none. */
export function stackTrace(output) {
  const line = String(output ?? '').split(/\r?\n/).find(l => TRACE.some(re => re.test(l)));
  return line === undefined ? null : line.trim();
}

/** What is wrong with the message of a check that must fail. */
export function errorWhy(entry, output) {
  if (!mustFail(entry)) return [];
  const why = [], trace = stackTrace(output);
  if (!String(output ?? '').includes(entry.next)) why.push(`the message does not tell the user what to do: "${entry.next}" is not in the output`);
  if (trace) why.push(`the user would see a stack trace: "${trace}"`);
  return why;
}
