// Unit (ADR 0052): verify.mjs find without a verify run: the addresses of an issue, the verdicts it refuses, and the edits of the section.
import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { find } from './find.mjs';
import { noteFailures, readHistory } from './realrun.mjs';
import { CASES_BODY } from './fixtures/realrun.mjs';
import { renderSection } from './section.mjs';
import { trySection } from './tries.mjs';

const base = mkdtempSync(join(tmpdir(), 'verify-find-'));
after(() => rmSync(base, { recursive: true, force: true }));
let made = 0;
const runDir = () => { const d = join(base, `run${made++}`); noteFailures(d, [{ e: { id: 'AC1', kind: 'run' }, why: ['exit 1, expected 0'] }], 'abc1234'); return d; };
const HUB = 'https://github.com/o/r/issues/7', LAB = 'https://gitlab.example.com/group/sub/app/-/issues/9';
const TRY = { id: 'T1', kind: 'wrong', run: 'tool nope', want: 'a clear message' };
const tried = trySection(TRY, { env: 'cloud', run: TRY.run, commit: 'abc1234', output: 'unknown command', code: 2 });
const item = renderSection({ id: 'AC1', env: 'cloud', run: 'tool', result: 'pass', commit: 'abc1234', output: 'done' });
const ask = (v, o = {}) => find(v, { md: `${tried}${item}`, plan: { tries: [TRY], testCmd: 'node --test {file}' }, repo: base, runDir: base, gh: () => { throw new Error('no call expected'); }, bugs: true, ...o });
const usage = e => e.usage === true && e.message.startsWith('find needs --id T<n>');

describe('the issue of a bug', () => {
  // BugIssue / happy
  test('should read the description from the host of the address when the issue is on GitLab', async () => {
    const calls = [];
    const gh = args => { calls.push(args); return JSON.stringify({ description: CASES_BODY }); };
    const r = await ask({ id: 'T1', bug: 'no help is shown', issue: LAB }, { gh });
    assert.deepEqual(calls, [['api', '--hostname', 'gitlab.example.com', 'projects/group%2Fsub%2Fapp/issues/9']]);
    assert.match(r.section, new RegExp(`^result: bug\nfound: no help is shown\nissue: ${LAB}$`, 'm'));
  });

  // BugIssue / happy
  test('should call gh or glab from the PATH when no other caller is given', async () => {
    const old = process.env.PATH;
    for (const [tool, key] of [['gh', 'body'], ['glab', 'description']]) {
      const dir = mkdtempSync(join(base, `${tool}-`));
      writeFileSync(join(dir, tool), `#!/bin/sh\ncat <<'EOF'\n${JSON.stringify({ [key]: CASES_BODY })}\nEOF\n`);
      chmodSync(join(dir, tool), 0o755);
      process.env.PATH = `${dir}${delimiter}${old}`;
      try {
        const r = await ask({ id: 'T1', bug: 'no help is shown', issue: tool === 'gh' ? HUB : LAB }, { gh: undefined });
        assert.match(r.section ?? r.errors[0], /^result: bug$/m, tool);
      } finally { process.env.PATH = old; }
    }
  });

  // BugIssue / fail
  test('should say how to go on with the last line of the error when the issue cannot be read', async () => {
    const said = async err => (await ask({ id: 'T1', bug: 'no help', issue: HUB }, { gh: () => { throw err; } })).errors;
    const text = why => [`T1: the issue ${HUB} cannot be read (${why}): give its text with --issue-body FILE`];
    assert.deepEqual(await said(Object.assign(new Error('Command failed'), { stderr: 'first\nHTTP 404: Not Found\n' })), text('HTTP 404: Not Found'));
    assert.deepEqual(await said(new Error('gh is not there')), text('gh is not there'));
  });

  // BugIssue / fail
  test('should refuse the issue when its text is empty or its address is not an issue', async () => {
    const empty = await ask({ id: 'T1', bug: 'no help', issue: HUB }, { gh: () => '{"body":null}' });
    assert.match(empty.errors[0], /^T1: the issue names no unit, no integration, no e2e test/);
    for (const kind of ['bug', 'use-case']) {
      const r = await ask({ id: 'T1', [kind]: 'no help', issue: 'https://example.com/7' });
      assert.deepEqual(r.errors, ['T1: --issue https://example.com/7 is not the address of a GitHub or GitLab issue']);
    }
  });

  // Finds / fail
  test('should ask for the issue when a bug or a use case has none', async () => {
    assert.deepEqual((await ask({ id: 'T1', bug: 'no help' })).errors, ['T1: the bug has no issue: give --issue <url>']);
    assert.deepEqual((await ask({ id: 'T1', 'use-case': 'list the commands' })).errors, ['T1: the use case has no issue: give --issue <url>']);
  });

  // BugFlag / happy
  test('should not read the issue or ask for tests when the bug tests flag is off', async () => {
    const r = await ask({ id: 'T1', bug: 'no help', issue: HUB }, { bugs: false });
    assert.match(r.section, /^result: bug$/m);
    const own = runDir(), i = await ask({ id: 'AC1', bug: 'lost a row' }, { bugs: false, runDir: own });
    assert.match(i.section, /^bug: lost a row$/m);
    assert.deepEqual(readHistory(own).AC1.lines, ['bug: lost a row']);
  });
});

describe('the verdicts that find refuses', () => {
  // Finds / fail
  test('should be a usage error when the id, the verdict or its text is missing or does not fit', async () => {
    for (const v of [{ bug: 'x y z' }, { id: 'T1' }, { id: 'T1', none: true, bug: 'x' }, { id: 'T1', bug: ' ' }, { id: 'T1', 'plan-mistake': 'x' }, { id: 'AC1', none: true }, { id: 'AC1', 'use-case': 'x' }]) {
      await assert.rejects(ask(v), usage, JSON.stringify(v));
    }
    await assert.rejects(ask({ id: 'T1', none: true }, { plan: null }), usage);
  });

  // Finds / fail
  test('should ask for a new run when the section is missing or was edited by hand', async () => {
    assert.deepEqual((await ask({ id: 'T1', none: true }, { md: item })).errors, ['T1: no section in the verify file: run --only T1 first']);
    assert.deepEqual((await ask({ id: 'T1', none: true }, { md: tried.replace('exit: 2', 'exit: 0') })).errors, ['T1: the section was edited by hand: run --only T1 again']);
    assert.deepEqual((await ask({ id: 'T1', none: true }, { md: '## Try:T1\nresult: waiting\n' })).errors, ['T1: the section was edited by hand: run --only T1 again']);
  });

  // BugTests / fail
  test('should give no verdict when the item did not fail in this verify run', async () => {
    const r = await ask({ id: 'AC1', bug: 'lost a row' }, { runDir: join(base, 'empty') });
    assert.deepEqual(r.errors, ['AC1: it did not fail in a real run of this verify run, so there is no verdict to give']);
  });

  // BugTests / fail
  test('should ask for the three tests when the plan has no entry for the bug', async () => {
    const repo = mkdtempSync(join(base, 'repo-')), git = (...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { cwd: repo, stdio: 'pipe' });
    git('init', '-q', '-b', 'main');
    git('commit', '-q', '--allow-empty', '-m', 'init');
    for (const plan of [{ tries: [TRY] }, { tries: [TRY], bugs: [null, { id: 'AC2' }] }]) {
      const r = await ask({ id: 'AC1', bug: 'lost a row' }, { plan, repo, runDir: runDir() });
      assert.deepEqual(r.errors.map(e => /has no (\w+) test/.exec(e)?.[1]), ['unit', 'integration', 'e2e']);
    }
  });

  // BugTests / edge
  test('should replace the earlier verdict and keep the rest when a second one is given', async () => {
    const dir = runDir(), first = await ask({ id: 'AC1', 'plan-mistake': 'the wrong sum' }, { runDir: dir });
    const again = await ask({ id: 'AC1', 'plan-mistake': 'the wrong folder' }, { runDir: dir, md: first.section });
    assert.equal(again.section.includes('the wrong sum'), false);
    assert.match(again.section, /^result: pass$[^]*^plan-mistake: the wrong folder$/m);
  });
});
