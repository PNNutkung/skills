// The mutation skill on small projects of other kinds (the "Other projects" limit of ADR 0042): Jest and Vitest with TypeScript, and pytest.
//   node projects.mjs <new empty dir> [jest|vitest|pytest]     installs the tools there: npm packages, and a Python virtual environment with pytest and coverage.py
// Four functions in one source file, one test file for each, and a line that no test checks. Pass: the coverage choice and the rule of before give each mutant the same result.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const skills = resolve(fileURLToPath(new URL('../../../skills', import.meta.url))), top = resolve(process.argv[2]), names = ['a', 'b', 'c', 'd'];
const kinds = {
  jest: { src: 'src/calc.ts', ts: true, cmd: 'npx jest {file}', test: n => `import { ${n} } from '../src/calc';\n` },
  vitest: { src: 'src/calc.ts', ts: true, cmd: 'npx vitest run {file}', test: n => `import { expect, test } from 'vitest';\nimport { ${n} } from '../src/calc';\n` },
  pytest: { src: 'calc.py', cmd: 'python3 -m pytest -q {file}' },
};
const tsBody = (n, op) => `// ${n}\nexport function ${n}(x: number): boolean {\n  return x ${op} 10;\n}\nexport const free_${n} = (x: number) => x ${op} 4;\n`;
const pyBody = (n, op) => `def ${n}(x):\n    return x ${op} 10\n\n\ndef free_${n}(x):\n    return x ${op} 4\n\n\n`;
if (process.argv[3] && !kinds[process.argv[3]]) throw new Error(`no project ${process.argv[3]}: use ${Object.keys(kinds).join(', ')}`);
let ok = true;

for (const [kind, k] of Object.entries(kinds)) {
  if (process.argv[3] && process.argv[3] !== kind) continue;
  const dir = join(top, kind), git = (...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], { stdio: 'pipe' });
  const put = (f, text) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), text); };
  const source = op => put(k.src, names.map(n => (k.ts ? tsBody : pyBody)(n, op)).join(''));
  const tests = names.map(n => (k.ts ? `test/${n}.test.ts` : `test_${n}.py`));
  names.forEach((n, i) => put(tests[i], k.ts ? `${k.test(n)}test('should compare when ${n} gets a number', () => { expect(${n}(10)).toBe(true); expect(${n}(9)).toBe(false); });\n`
    : `from calc import ${n}\n\n\ndef test_should_compare_when_a_number_comes():\n    assert ${n}(10) is True\n    assert ${n}(9) is False\n`));
  put('.gitignore', 'node_modules\n__pycache__\n.pytest_cache\n');
  if (!k.ts) {
    const venv = join(top, 'venv');
    execFileSync('python3', ['-m', 'venv', venv], { stdio: 'inherit' });
    execFileSync(join(venv, 'bin/python3'), ['-m', 'pip', 'install', '-q', 'pytest', 'coverage'], { stdio: ['ignore', 'ignore', 'inherit'] });
    process.env.PATH = `${join(venv, 'bin')}:${process.env.PATH}`;
  } else {
    put('package.json', JSON.stringify({ name: kind, private: true }));
    put('tsconfig.json', JSON.stringify({ compilerOptions: { module: 'commonjs', target: 'es2022', strict: true } }));
    if (kind === 'jest') put('jest.config.cjs', "module.exports = { transform: { '^.+\\\\.ts$': ['ts-jest', { diagnostics: false }] } };\n");
    execFileSync('npm', ['install', '--no-audit', '--no-fund', '--silent', ...(kind === 'jest' ? ['jest@30.5.2', 'ts-jest@29.4.15', 'typescript@5.9.3'] : ['vitest@5.1.2'])], { cwd: dir, stdio: ['ignore', 'ignore', 'inherit'] });
  }
  source('>'); git('init', '-q'); git('add', '-A'); git('commit', '-qm', 'base');
  source('>='); git('commit', '-qam', 'change');
  const run = select => {
    const t0 = performance.now();
    const r = JSON.parse(execFileSync('node', [join(skills, 'mutation/cli.mjs'), '--repo', dir, '--base', 'HEAD~1', '--head', 'HEAD', '--cmd', k.cmd, '--runner', join(skills, 'paired-agent-tdd/direct-run.mjs'),
      '--tests', tests.join(','), '--select', select, '--jobs', '4', ...(k.ts ? ['--link', 'node_modules'] : [])], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }));
    return { r, seconds: Math.round((performance.now() - t0) / 1000), results: r.mutants.map(m => `${m.id} ${m.result}`).sort() };
  };
  const now = run('coverage'), before = run('imports'), same = now.results.length > 0 && now.results.join() === before.results.join();
  const n = v => now.r.mutants.filter(m => m.result === v).length;
  ok &&= same && n('killed') > 0 && n('survived') > 0;
  console.log(`${kind}: ${now.results.length} mutants, ${n('killed')} killed, ${n('survived')} survived; ${now.seconds} s by coverage, ${before.seconds} s by imports`);
  console.log(`${kind}: test files with a record ${JSON.stringify(now.r.coverage)}, sweep ${JSON.stringify(now.r.sweep ?? null)}; same results: ${same ? 'yes' : 'no'}`);
}
console.log(`verdict: ${ok ? 'pass' : 'fail'}`);
process.exitCode = ok ? 0 : 1;
