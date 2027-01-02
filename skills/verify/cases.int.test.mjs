// Integration (ADR 0052): the Cases section: which real run (item, try or server) reached each case of a condition that the branch adds.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { greet, makeRepo } from './fixtures/realrun.mjs';

const ENV = { VERIFY_PROFILE_ENABLED: 'false' };
const SIGN = "export function sign(n) {\n  return n > 0 ? 'plus' : 'minus';\n}\n";
const FILES = {
  'src/a.mjs': "export function sign() {\n  return 'none';\n}\n",
  'pick.mjs': "import { sign } from './src/a.mjs';\nconsole.log(sign(Number(process.argv[2] ?? 1)));\n",
};
const item = () => greet('AC1', { run: 'node pick.mjs 1', expect: 'plus' });
const tries = (first = 'node pick.mjs -1', other = 'node pick.mjs 1') => [
  { id: 'T1', kind: 'wrong', run: first, want: 'a clear answer' },
  { id: 'T2', kind: 'twice', run: `${other} && ${other}`, want: 'the same answer twice' },
  { id: 'T3', kind: 'stop', run: `${other} & wait $!`, want: 'a complete answer' },
];
const branch = { 'src/a.mjs': SIGN };
const REASON = { at: 'src/a.mjs:2', case: 'false', why: 'no user can give a negative number' };
const UNREACHED = /src\/a\.mjs:2 "n > 0" false: no real run and no reason/;
const lineOf = (c, rest) => new RegExp(`^src/a\\.mjs:2 "n > 0" ${c}: ${rest}$`, 'm');

const freePort = async () => {
  const s = createServer().listen(0, '127.0.0.1');
  await once(s, 'listening');
  const { port } = s.address();
  s.close();
  return String(port);
};
const server = handler => `import { createServer } from 'node:http';
import { sign } from './src/a.mjs';
${handler}
// the ready check asks for "up", which calls no code of the branch, so it counts for no case
createServer((q, res) => {
  const n = new URL(q.url, 'http://x').searchParams.get('n');
  res.end(n === 'up' ? n : sign(Number(n)));
}).listen(Number(process.env.PORT), '127.0.0.1');
`;
const ASK = "const r = await fetch('http://127.0.0.1:' + process.env.PORT + '/?n=' + process.argv[2]);\nconsole.log(await r.text());\n";
const served = () => ({ run: 'node server.mjs', ready: 'node ask.mjs up' });

async function viaService(t, handler) {
  const fx = makeRepo(t, { files: { ...FILES, 'server.mjs': server(handler), 'ask.mjs': ASK }, branch, env: { PORT: await freePort() } }); // the profile part stays on: it starts the service of an item
  const withService = list => list.map(x => ({ ...x, service: served() }));
  const r = await fx.verify({ items: withService([greet('AC1', { run: 'node ask.mjs 1', expect: 'plus' })]), tries: withService(tries('node ask.mjs -1', 'node ask.mjs 1')) });
  return { fx, r };
}

describe('cases of a condition', { concurrency: true }, () => {
  // RealCases / happy
  test('should name the item and the try that reached each case when both sides ran', async t => {
    const fx = makeRepo(t, { files: FILES, branch, env: ENV });
    const r = await fx.verify({ items: [item()], tries: tries() });
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.allCases(), lineOf('true', 'AC1, T2, T3'));
    assert.match(fx.allCases(), lineOf('false', 'T1'));
    await fx.noneFound();
    const status = await fx.status();
    assert.equal(status.code, 0, JSON.stringify(status.out));
  });

  // Langs / fail
  test('should say that the counts do not fit the file when a tool changed the code before it ran', async t => {
    const load = "import { registerHooks } from 'node:module';\nregisterHooks({ load(url, context, next) {\n  const r = next(url, context);\n  return url.endsWith('/src/a.mjs') ? { ...r, source: `// built\\n${r.source}` } : r;\n} });\nconst { sign } = await import('./src/a.mjs');\nconsole.log(sign(Number(process.argv[2])));\n";
    const fx = makeRepo(t, { files: { ...FILES, 'built.mjs': load }, branch, env: ENV });
    await fx.verify({ items: [greet('AC1', { run: 'node built.mjs 1', expect: 'plus' })], tries: tries('node built.mjs -1', 'node built.mjs 1') });
    assert.match(fx.section('Cases:'), /src\/a\.mjs: a tool changed the code before it ran in AC1, so these counts do not fit the file/);
    assert.match(fx.allCases(), /"n > 0" true: cannot be told$/m);
    assert.match(fx.section('Cases:'), /^2 cases cannot be told from the run counts\n {2}src\/a\.mjs:2 "n > 0" true\n {2}src\/a\.mjs:2 "n > 0" false$/m);
  });

  // RealCases / edge
  test('should count the runs of a server when it has no SIGTERM handler', async t => {
    const { fx, r } = await viaService(t, '');
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.allCases(), lineOf('true', 'AC1, T2, T3'));
    assert.match(fx.allCases(), lineOf('false', 'T1'));
  });

  // RealCases / edge
  test('should count the runs of a server when its own SIGTERM handler ends it', async t => {
    const { fx, r } = await viaService(t, "process.on('SIGTERM', () => process.exit(0));");
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.allCases(), lineOf('true', 'AC1, T2, T3'));
    assert.match(fx.allCases(), lineOf('false', 'T1'));
  });

  // RealCases / fail
  test('should exit 1 on run, status and close when no real run reached a case', async t => {
    const fx = makeRepo(t, { files: FILES, branch, env: ENV });
    const r = await fx.verify({ items: [item()], tries: tries('node pick.mjs 2') });
    assert.equal(r.code, 1);
    assert.equal(r.out.open.filter(o => UNREACHED.test(o)).length, 1, JSON.stringify(r.out.open));
    assert.match(fx.section('Cases:'), UNREACHED);
    await fx.noneFound();
    const status = await fx.status();
    assert.equal(status.code, 1);
    assert.match(status.out.errors.join('\n'), UNREACHED);
    const closed = await fx.close();
    assert.equal(closed.code, 1);
    assert.match(closed.out.errors.join('\n'), UNREACHED);
  });

  // Unreached / happy
  test('should write the reason and pass when the plan says why no run can reach the case', async t => {
    const fx = makeRepo(t, { files: FILES, branch, env: ENV });
    await fx.verify({ items: [item()], tries: tries('node pick.mjs 2'), cases: [REASON] });
    assert.match(fx.allCases(), lineOf('false', String.raw`no real run \(no user can give a negative number\)`));
    assert.match(fx.section('Cases:'), /^1 case, no real run: no user can give a negative number\n {2}src\/a\.mjs:2 "n > 0" false$/m);
    await fx.noneFound();
    const status = await fx.status();
    assert.equal(status.code, 0, JSON.stringify(status.out));
  });

  // Unreached / fail
  test('should refuse the reason when the case did run', async t => {
    const fx = makeRepo(t, { files: FILES, branch, env: ENV });
    const r = await fx.verify({ items: [item()], tries: tries(), cases: [{ ...REASON, case: 'true' }] });
    assert.equal(r.code, 1);
    assert.match(JSON.stringify(r.out), /cases: src\/a\.mjs:2 true did run \(AC1, T2, T3\): remove the entry/);
  });

  // Langs / edge
  test('should say that single conditions were not counted when a Python file changed and the plan has no cover', async t => {
    const fx = makeRepo(t, { files: FILES, branch: { 'src/a.py': 'def sign(n):\n    if n > 0:\n        return 1\n    return 0\n' }, env: ENV });
    await fx.verify({ items: [item()], tries: tries() });
    assert.ok(fx.section('Cases:').includes('src/a.py: single conditions were not counted: give "cover": "<lcov file>" in the plan'), fx.section('Cases:'));
  });

  // Langs / happy
  test('should list the branch records of the lcov file when the plan names it as cover', async t => {
    const lcov = 'SF:src/a.py\\nBRDA:3,0,0,1\\nBRDA:3,0,1,1\\nend_of_record\\n';
    const fx = makeRepo(t, {
      files: { ...FILES, '.gitignore': 'out.lcov\n', 'cover.mjs': `import { writeFileSync } from 'node:fs';\nwriteFileSync('out.lcov', '${lcov}');\nconsole.log('covered');\n` },
      branch: { 'src/a.py': 'def sign(n):\n    x = n\n    return 1 if x else 0\n' }, env: ENV,
    });
    const r = await fx.verify({ items: [greet('AC1', { run: 'node cover.mjs', expect: 'covered' })], tries: tries(), cover: 'out.lcov' });
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.allCases(), /^src\/a\.py:3 "branch 1" ran: out\.lcov$/m);
    assert.doesNotMatch(fx.section('Cases:'), /give "cover"/);
  });
});
