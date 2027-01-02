// Test helper, not part of the skill (ADR 0054): a repo with no origin/HEAD, whose local main is older than origin/main, and a branch that starts at origin/main.
import { join } from 'node:path';
import { makeRepo } from './realrun.mjs';

/** A command that adds the name of its code to the file `log`, and prints hello world. */
const which = name => `import { appendFileSync } from 'node:fs';\nappendFileSync(process.argv[2], '${name}\\n');\nconsole.log('hello world');\n`;
const test = (kind, title) => `import { test } from 'node:test';\n// AC1 / ${kind}\ntest('${title}', () => {});\n`;
export const OLD = { 'which.mjs': which('old') };
/** Merged by other people: origin/main has it, the local main does not. */
export const OTHERS = { 'which.mjs': which('others'), 'src/b.mjs': 'export const b = other => (other ? 1 : 2);\n', 'test/others.test.mjs': test('happy', 'should be of others') };
export const MINE = { 'which.mjs': which('mine'), 'src/c.mjs': 'export const c = full => (full ? 1 : 2);\n', 'test/mine.test.mjs': test('edge', 'should be mine') };
/** What the Cases section says of MINE when no run reaches it. */
export const MY_CASES = ['src/c.mjs:1 "full" true: no real run and no reason', 'src/c.mjs:1 "full" false: no real run and no reason'];
export const casesIn = body => body.split('\n').filter(l => /^\s*src\//.test(l));

/** makeRepo plus { bare, oldSha, othersSha }. */
export function oldMain(t, { env } = {}) {
  const fx = makeRepo(t, { files: OLD, branch: OTHERS, env }), bare = join(fx.base, 'origin.git');
  fx.git('init', '-q', '--bare', '-b', 'main', bare);
  fx.git('remote', 'add', 'origin', bare);
  fx.git('push', '-q', 'origin', 'HEAD:main');
  Object.assign(fx, { bare, oldSha: fx.git('rev-parse', 'main'), othersSha: fx.git('rev-parse', 'HEAD') });
  fx.commit(MINE, 'the work of the branch');
  return fx;
}
