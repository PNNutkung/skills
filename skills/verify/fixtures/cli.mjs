// Test helper, not part of the skill: one call of verify.mjs as a child process -> { code, out }.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('../verify.mjs', import.meta.url));
export const cliIn = (cwd, env) => (...argv) => {
  const r = spawnSync(process.execPath, [CLI, ...argv], { cwd, env, encoding: 'utf8' });
  try { return { code: r.status, out: JSON.parse(r.stdout.trim().split('\n').at(-1)) }; } catch { throw new Error(`${argv.join(' ')}: ${r.stdout}${r.stderr}`); }
};
