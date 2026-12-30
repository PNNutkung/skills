// The pure checks of a real run (ADR 0052): is a command a test run, does an entry and do the tries hold what is needed, and does the
// output of a must-fail check tell the user what to do.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkReal, checkTries, errorWhy, isTestRun, sentence, stackTrace } from './real.mjs';

const testRunError = run => `AC1: "${run}" runs tests, and CI runs them already: give the command that a user runs, or ci with inside: "<why no user can see it>"`;
const INSIDE_ERROR = 'AC1: an item proved by CI needs inside: "<why no user can see it>" (one sentence)';
const NEXT_ERROR = 'AC1: a check that must fail needs next: "<words of the message that tell the user what to do>"';
const entry = (more = {}) => ({ id: 'AC1', kind: 'run', run: 'node cli.mjs check', ...more });

// Real / happy
test('should say it is a test run when the command starts a test runner or a test script', () => {
  const runs = ['node --test x', 'pytest', 'python -m pytest', 'vitest', 'jest', 'mocha', 'npx playwright test', 'cypress run', 'go test',
    'cargo test', 'npm test', 'npm run test:unit', 'yarn test', 'pnpm test', 'bun test', 'make test', 'node src/a.test.mjs',
    'python tests/test_a.py', 'cd x && npm test', 'FOO=1 node --test x', 'uv run pytest', 'poetry run pytest -q', 'bundle exec rspec',
    'pnpm --filter web test', 'npm --prefix web test', 'yarn workspace web test', './node_modules/.bin/vitest run', 'cd web\nnpm test', '/usr/bin/env pytest', 'timeout 60 npm t', 'make -C web test',
    'npm exec jest', 'npm x vitest', 'npm exec -- jest', 'bun x vitest', 'npx -p a jest', 'bun --hot test',
    'npx --no -- jest', 'npx --yes -- playwright test', 'sudo -- npm test', 'sudo -u npm npm test', 'uv run --extra dev -- pytest', 'timeout -k 5 60 npm t', 'bun --preload ./setup.ts test', 'npx --config jest.config.js jest', 'make -f build.ts test'];
  for (const cmd of runs) assert.equal(isTestRun(cmd), true, cmd);
});

// Real / fail
test('should say it is no test run when the command only has the word test in a name or a text', () => {
  const runs = ['node cli.mjs check', 'node tools/test-data.mjs', 'curl localhost/test', 'git commit -m "add test"', 'make test-data', 'npm install jest', 'node jest-report.mjs', 'echo npm test',
    'cargo -q run -- test', 'npm -s start -- --env test', 'bun --hot server.ts --env test', 'gradle -q run --args test', 'npm --prefix test run build', 'pnpm --filter test build', 'sudo -u test node cli.mjs',
    ...['yarn run -a npx ', 'npx -y ', 'sudo -u npx ', 'env -- ', 'uv run --extra b -- ', '-a ./npx ', '-a bundle exec ', 'env -i A=1 ', '-a xvfb-run '].map(w => `npx ${w.repeat(200)}z`)]; // a long text must not take long
  for (const cmd of runs) assert.equal(isTestRun(cmd), false, cmd);
});

// Real / fail
test('should refuse the entry and name both ways on when a run or remote entry starts tests', () => {
  for (const kind of ['run', 'remote']) {
    assert.deepEqual(checkReal(entry({ kind, run: 'node --test x.test.mjs' })), [testRunError('node --test x.test.mjs')], kind);
  }
});

// Real / happy
test('should give no error when a run or remote entry holds a command that a user runs', () => {
  for (const kind of ['run', 'remote']) assert.deepEqual(checkReal(entry({ kind })), [], kind);
});

// Real / edge
test('should give no error when an accept entry has no command', () => {
  assert.deepEqual(checkReal({ id: 'AC1', kind: 'accept' }), []);
});

// Inside / happy
test('should give no error when a CI entry says why in 3 words or more', () => {
  for (const inside of ['no user types', 'random input into a parser; no user types it']) {
    assert.deepEqual(checkReal({ id: 'AC1', kind: 'ci', ci: 'node 24', inside }), [], inside);
  }
});

// Inside / fail
test('should ask for inside when a CI entry has none or fewer than 3 words', () => {
  for (const inside of [undefined, '', 'internal only', '   two    words   ', 7]) {
    assert.deepEqual(checkReal({ id: 'AC1', kind: 'ci', ci: 'node 24', inside }), [INSIDE_ERROR], String(inside));
  }
});

// Errors / fail
test('should ask for next when a must-fail run or remote entry has no words of the message', () => {
  for (const kind of ['run', 'remote']) {
    for (const next of [undefined, '', 5]) assert.deepEqual(checkReal(entry({ kind, exit: 1, next })), [NEXT_ERROR], `${kind} ${next}`);
  }
});

// Errors / happy
test('should give no error when a must-fail entry has next or the entry must pass', () => {
  assert.deepEqual(checkReal(entry({ exit: 2, next: 'choose a folder that exists' })), []);
  assert.deepEqual(checkReal(entry({ exit: 0 })), []);
});

// Tries / happy
test('should give no error when 3 tries have 3 kinds', () => {
  const tries = [['T1', 'wrong'], ['T2', 'twice'], ['T3', 'stop']].map(([id, kind]) => ({ id, kind, run: 'node cli.mjs export', want: 'a clear message' }));
  assert.deepEqual(checkTries({ tries }, ['AC1']), []);
  assert.deepEqual(checkTries({ tries: [...tries, { id: 'T12', kind: 'other', run: 'node cli.mjs', want: 'no change' }] }, ['AC1']), []);
});

const tryOf = (id, kind, more = {}) => ({ id, kind, run: 'node cli.mjs export', want: 'a clear message', ...more });
const three = first => [first, tryOf('T2', 'twice'), tryOf('T3', 'stop')];

// Tries / fail
test('should say how many tries were found when the plan has fewer than 3', () => {
  const count = n => `tries: 3 or more real runs outside the DoD are needed, of 3 or more kinds (wrong, twice, stop, other); found ${n}`;
  assert.ok(checkTries({ tries: [tryOf('T1', 'wrong')] }, ['AC1']).includes(count(1)));
  assert.ok(checkTries({}, ['AC1']).includes(count(0)));
  assert.ok(checkTries({ tries: [tryOf('T1', 'wrong'), tryOf('T2', 'twice')] }, ['AC1']).includes(count(2)));
});

// Tries / fail
test('should ask for 3 kinds when 3 tries have fewer kinds', () => {
  const one = [tryOf('T1', 'wrong'), tryOf('T2', 'wrong'), tryOf('T3', 'wrong')];
  assert.deepEqual(checkTries({ tries: one }, ['AC1']), ['tries: 3 or more kinds are needed (wrong, twice, stop, other); found wrong']);
  const two = checkTries({ tries: [tryOf('T1', 'wrong'), tryOf('T2', 'wrong'), tryOf('T3', 'stop')] }, ['AC1']);
  assert.equal(two.length, 1);
  assert.match(two[0], /^tries: 3 or more kinds are needed \(wrong, twice, stop, other\); found /);
});

// Tries / fail
test('should name the try when its id, kind, command or wanted result is wrong', () => {
  const cases = [
    ['id not T<n>', three(tryOf('X1', 'wrong')), 'X1'],
    ['id twice', [...three(tryOf('T1', 'wrong')), tryOf('T1', 'other')], 'T1'],
    ['unknown kind', [...three(tryOf('T1', 'wrong')), tryOf('T4', 'later')], 'T4'],
    ['no run', three(tryOf('T1', 'wrong', { run: undefined })), 'T1'],
    ['run is a test run', three(tryOf('T1', 'wrong', { run: 'npm test' })), 'T1'],
    ['no want', three(tryOf('T1', 'wrong', { want: '' })), 'T1'],
    ['no id', three(tryOf(undefined, 'wrong')), 'tries'],
  ];
  for (const [name, tries, start] of cases) {
    const errors = checkTries({ tries }, ['AC1']);
    assert.ok(errors.some(e => e.startsWith(`${start}:`)), `${name}: ${JSON.stringify(errors)}`);
  }
});

// Errors / happy
test('should give the first trace line trimmed when the output holds a stack trace', () => {
  const cases = [
    ['Error: x\n    at main (/x/cli.mjs:12:3)\n    at run (/x/cli.mjs:20:1)\n', 'at main (/x/cli.mjs:12:3)'],
    ['boom\nat file:///x/a.mjs:1:2\n', 'at file:///x/a.mjs:1:2'],
    ['Traceback (most recent call last):\n  File "a.py", line 1, in <module>\n', 'Traceback (most recent call last):'],
    ['Exception in thread "main" java.lang.Error\n\tat com.x.Main.run(Main.java:12)\n', 'at com.x.Main.run(Main.java:12)'],
    ['panic: x\n\ngoroutine 1 [running]:\nmain.main()\n', 'goroutine 1 [running]:'],
  ];
  for (const [output, line] of cases) assert.equal(stackTrace(output), line);
});

// Errors / edge
test('should give null when the output is prose that only looks like a trace', () => {
  for (const output of ['', 'meet at 10:30:15', 'at main street', 'cannot write /nope: choose a folder that exists']) {
    assert.equal(stackTrace(output), null, output);
  }
});

const NO_WORDS = 'the message does not tell the user what to do: "choose a folder that exists" is not in the output';
const TRACE = 'the user would see a stack trace: "at main (/x/cli.mjs:12:3)"';
const mustFail = { id: 'AC2', kind: 'run', run: 'node cli.mjs', exit: 1, next: 'choose a folder that exists' };

// Errors / happy
test('should give no reason when the output of a must-fail check has the next words and no trace', () => {
  assert.deepEqual(errorWhy(mustFail, 'cannot write /nope: choose a folder that exists\n'), []);
});

// Errors / fail
test('should give each reason when the words are missing or a trace is shown', () => {
  assert.deepEqual(errorWhy(mustFail, 'cannot write /nope'), [NO_WORDS]);
  assert.deepEqual(errorWhy(mustFail, 'choose a folder that exists\n    at main (/x/cli.mjs:12:3)'), [TRACE]);
  const both = errorWhy(mustFail, 'Error\n    at main (/x/cli.mjs:12:3)');
  assert.equal(both.length, 2);
  assert.ok(both.includes(NO_WORDS) && both.includes(TRACE), both.join('; '));
});

// Errors / edge
test('should give no reason when the check must pass, even with a trace in the output', () => {
  for (const exit of [undefined, 0]) assert.deepEqual(errorWhy({ ...mustFail, exit }, '    at main (/x/cli.mjs:12:3)'), [], String(exit));
});

// Inside / edge
test('should count a text with no spaces as a sentence when it has 12 characters or more', () => {
  assert.equal(sentence('ก'.repeat(12)), true);
  assert.equal(sentence('ก'.repeat(11)), false);
});
