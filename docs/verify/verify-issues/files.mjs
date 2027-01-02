// Reads real files with the condition check, as a person does on a big repo: every script of this repo and up to 3,000 of the packages that npm has installed on this machine.
//   node docs/verify/verify-issues/files.mjs
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { conditionsOf } from '../../../skills/test-quality/conditions.mjs';

const list = cmd => execSync(cmd, { encoding: 'utf8', maxBuffer: 1e8 }).trim().split('\n').filter(Boolean);
const files = [...list("git ls-files '*.mjs' '*.js' '*.ts'"), ...list("find -L \"$(npm root -g)\" -name '*.js' -size -200k | sort | head -3000")];
let cases = 0, slowest = 0;
for (const f of files) {
  const start = performance.now();
  cases += conditionsOf(readFileSync(f, 'utf8'), null).length;
  slowest = Math.max(slowest, performance.now() - start);
}
console.log(`files read: ${files.length}\ncases: ${cases}\nslowest file: ${slowest.toFixed(0)} ms`);
