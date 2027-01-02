// Test helper, not part of the skill (ADR 0054): a repo whose branch adds 3 conditions, a plan that reaches some of their cases, and what status and close say.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { splitSections } from '../marker.mjs';
import { goodTries, greet } from './realrun.mjs';

export const ENV = { VERIFY_PROFILE_ENABLED: 'false' };
export const sign = (...more) => ['export function sign(n) {', "  if (n === 1) return 'one';", "  if (n === 2) return 'two';", ...more, "  return n > 0 ? 'plus' : 'minus';", '}', ''].join('\n');
export const SETUP = { files: { 'src/a.mjs': "export const sign = () => 'none';\n", 'pick.mjs': "import { sign } from './src/a.mjs';\nconsole.log(sign(Number(process.argv[2])));\n" }, branch: { 'src/a.mjs': sign() }, env: ENV };
export const WHY = 'the shop never sends these numbers';
export const LINES = { at: 'src/a.mjs:2-3', count: 2, why: WHY };
/** The plan: AC1 runs 5 and T1 runs `first`, so the cases 1, 2 and (with no -1) "minus" stay open. */
export const plan = (cases, first = '-1') => {
  const tries = goodTries();
  tries[0].run = `node pick.mjs ${first}`;
  return { items: [greet('AC1', { run: 'node pick.mjs 5', expect: 'plus' })], tries, cases };
};
export const NOT_CHECKED = 'Cases: the cases were not checked: verify.mjs run';
export const ALL = [
  'src/a.mjs:2 "n === 1" true: no real run (the shop never sends these numbers)', 'src/a.mjs:2 "n === 1" false: AC1, T1',
  'src/a.mjs:3 "n === 2" true: no real run (the shop never sends these numbers)', 'src/a.mjs:3 "n === 2" false: AC1, T1',
  'src/a.mjs:4 "n > 0" true: AC1', 'src/a.mjs:4 "n > 0" false: T1', '',
].join('\n');
const mdFile = fx => join(fx.repo, 'docs', 'verify', 'demo.md');
/** Writes the verify file again with another text (or none) for the Cases section. */
export const putCases = (fx, text = '') => writeFileSync(mdFile(fx), splitSections(fx.md()).map(p => (p.id === 'Cases:' ? text : p.text)).join(''));
export const shut = async (fx, errors) => {
  for (const cmd of ['status', 'close']) { const r = await fx[cmd](); assert.deepEqual([cmd, r.code, r.out.errors], [cmd, 1, errors]); }
};
export const closes = async fx => {
  for (const cmd of ['status', 'close']) { const r = await fx[cmd](); assert.deepEqual([cmd, r.code, r.out.errors ?? []], [cmd, 0, []]); }
};
