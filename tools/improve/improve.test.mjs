// Tests for improve.mjs: next, start and candidate (integration, in this process; ADR 0040).
// Run: node --test tools/improve/improve.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { utimesSync } from 'node:fs';
import { join } from 'node:path';
import { hashAt } from '../exam/change.mjs';
import { TOKENS_MAX } from './improve.mjs';
import { ALPHA, LATER, NOW, SIGNALS, TWICE, URL, file, fixture, git, opened, passed, put, refused, signal, table } from './fixtures/kit.mjs';

const pageText = (problem, date) => `---\ntype: experiment\nid: ${problem}-1\ndate: ${date}\nskill: alpha\nkind: none\ncase: ${problem}\ncommit: none\npr: ${URL}/pull/7\nverdict: refused\nreasons: x\npractice: x\nhidden: x\ncostUsd: 0\n---\nText.\n`;

describe('improve.mjs next', () => {
  // Pick / happy
  it('should pick the problem of main when it was seen in 2 pull requests', () => {
    const fx = fixture({ signals: TWICE }), out = passed(fx.improve('next'));
    assert.deepEqual([out.pick.problem, out.pick.skill, out.pick.times], ['slow-ci', 'alpha', 2]);
    assert.deepEqual(passed(fx.improve('next')), out);
    assert.ok(!('round' in out));
  });

  // Pick / fail
  it('should not count a line when it is only on the branch', () => {
    const fx = fixture({ signals: TWICE.slice(1) });
    put(fx.repo, SIGNALS, file(...TWICE));
    fx.commit('my own proof');
    assert.equal(passed(fx.improve('next')).pick, null);
  });

  // Pick / edge
  it('should stop and name the line when a line of main is broken', () => {
    refused(fixture({ signals: `${file(...TWICE)}{\n` }).improve('next'), /signals\.jsonl:3 on main: it is not JSON/);
  });

  // PickNone / happy
  it('should pick nothing and change nothing when no problem counts', () => {
    const fx = fixture();
    assert.deepEqual(passed(fx.improve('next')), { ok: true, pick: null, needsCode: [], waiting: [] });
    assert.equal(git(fx.repo, 'status', '--porcelain'), '');
  });

  // PickNone / fail
  it('should refuse to start when no problem counts', () => {
    const fx = fixture({ signals: TWICE.slice(1) });
    refused(fx.improve('start'), /no problem counts/);
    assert.ok(!fx.hasRound());
  });

  // PickNone / edge
  it('should pick nothing when main has no signals file', () => {
    const fx = fixture();
    git(fx.repo, 'rm', '-q', SIGNALS);
    fx.commit('no file');
    git(fx.repo, 'push', '-q', 'origin', 'HEAD:main');
    assert.equal(passed(fx.improve('next')).pick, null);
  });

  // PickTried / happy
  it('should wait when main has the page of the problem and pick again when newer proof is there', () => {
    const files = { 'docs/wiki/experiments/slow-ci-1.md': pageText('slow-ci', '2026-02-01') };
    const out = passed(fixture({ signals: TWICE, files }).improve('next'));
    assert.deepEqual([out.pick, out.waiting[0].why], [null, 'tried, and no new proof since']);
    const more = signal({ finding: 'F8', date: '2026-02-02', proof: `${URL}/pull/8` });
    assert.equal(passed(fixture({ signals: [...TWICE, more], files }).improve('next')).pick.problem, 'slow-ci');
  });
});

describe('a page of main that cannot be read', () => {
  // PickTried / fail
  it('should stop and name the page when it has no case or no date', () => {
    for (const text of ['no front matter\n', pageText('slow-ci', 'soon'), pageText('', '2026-02-01')]) {
      refused(fixture({ signals: TWICE, files: { 'docs/wiki/experiments/slow-ci-1.md': text } }).improve('next'), /slow-ci-1\.md on main has no case or no date/);
    }
  });
});

describe('improve.mjs start', () => {
  // CaseFirst / happy
  it('should open one round when main has a case that the skill fails', () => {
    const fx = fixture({ signals: TWICE }), out = passed(fx.improve('start'));
    assert.deepEqual([out.edit, out.case], [ALPHA, 'evals/alpha/slow-ci']);
    assert.deepEqual(out.round, { problem: 'slow-ci', skill: 'alpha', seen: TWICE.map(({ text, proof }) => ({ text, proof })), startedAt: NOW.toISOString(), candidates: [] });
    assert.equal(git(fx.repo, 'status', '--porcelain'), '');
    refused(fx.improve('start'), /the round for slow-ci is open/);
    assert.deepEqual(passed(fx.improve('next')).round, out.round);
  });

  // CaseFirst / fail
  it('should say what the exam session must do when main has no such case', () => {
    const fx = fixture({ signals: TWICE.map(s => ({ ...s, problem: 'new-one' })) });
    refused(fx.improve('start'), /main has no practice case evals\/alpha\/new-one\/: an exam session writes .* renews the baseline row of alpha.* Nut merges/);
    put(fx.repo, 'evals/alpha/new-one/prompt.md', 'mine');
    fx.commit('my own case');
    refused(fx.improve('start'), /main has no practice case/);
    assert.ok(!fx.hasRound());
  });

  // CaseFirst / fail
  it('should refuse when the skill passes the case on main', () => {
    refused(fixture({ signals: TWICE.map(s => ({ ...s, problem: 'fine' })) }).improve('start'), /alpha passes evals\/alpha\/fine\/ on main/);
  });

  // CaseFirst / edge
  it('should refuse when the baseline does not know the case of today', () => {
    const lost = fixture({ signals: TWICE.map(s => ({ ...s, problem: 'new-one' })), files: { 'evals/alpha/new-one/prompt.md': 'x' } });
    refused(lost.improve('start'), /the baseline does not know the case evals\/alpha\/new-one\//);
    const older = fixture({ signals: TWICE, files: { 'evals/alpha/slow-ci/prompt.md': 'another text' } });
    refused(older.improve('start'), /the baseline does not know the case evals\/alpha\/slow-ci\/ of today/);
    const noRow = fixture({ signals: TWICE, files: { 'tools/exam/baseline.json': { ...table('b', { fine: 1 }), skills: {} } } });
    refused(noRow.improve('start'), /the baseline does not know/);
    for (const score of [null, -1, 'x']) {
      const base = table('b', { 'slow-ci': 0, fine: 1 }, { hash: hashAt(older.repo, 'HEAD', 'alpha') });
      base.skills.alpha.practice.cases['slow-ci'] = score;
      refused(fixture({ signals: TWICE, files: { 'tools/exam/baseline.json': base } }).improve('start'), /the baseline does not know/);
    }
    refused(fixture({ signals: TWICE, files: { 'tools/exam/baseline.json': '{' } }).improve('start'), /baseline\.json on main is not JSON/, 2);
  });

  // CaseFirst / edge
  it('should refuse when the baseline has the score of an older text of the skill', () => {
    refused(fixture({ signals: TWICE, files: { [ALPHA]: 'A better text.\n' } }).improve('start'), /the score of an older text of alpha/);
  });
});

describe('improve.mjs candidate', () => {
  const used = n => ({ input_tokens: 1, output_tokens: 2, cache_read_input_tokens: n - 6, cache_creation_input_tokens: 3 });

  // Tokens / happy
  it('should count all tokens since the start when a candidate is under the limits', () => {
    const fx = opened(), commit = fx.edit('Two.\n');
    fx.session('sub', used(TOKENS_MAX - 1000));
    fx.session('before', used(5000), { at: '2026-03-04T11:59:59Z' });
    fx.session('elsewhere', used(5000), { cwd: '/tmp/other' });
    assert.deepEqual(passed(fx.improveAt(LATER, 'candidate', '--commit', commit)), { ok: true, commit, candidates: 1, tokens: TOKENS_MAX });
  });

  // Tokens / edge
  it('should count a line of the start itself when its file has that time too', () => {
    const fx = opened(), commit = fx.edit('Two.\n');
    fx.session('first', used(5), { at: NOW.toISOString() });
    utimesSync(join(fx.env.CLAUDE_CONFIG_DIR, 'projects/p/first.jsonl'), NOW, NOW);
    assert.equal(passed(fx.improveAt(LATER, 'candidate', '--commit', commit)).tokens, 1005);
  });

  // Tokens / edge
  it('should count this folder when a transcript of another folder has a broken line', () => {
    const fx = opened(), other = JSON.stringify({ type: 'assistant', sessionId: 'x', cwd: '/tmp/other', timestamp: '2026-03-04T12:10:00Z', message: { id: 'x', model: 'm', usage: used(50) } });
    put(fx.env.CLAUDE_CONFIG_DIR, 'projects/p/x.jsonl', `${other}\n{"type":"assist\n`);
    assert.equal(passed(fx.improveAt(LATER, 'candidate', '--commit', fx.edit('Two.\n'))).tokens, 1000);
  });

  // Tokens / fail
  it('should refuse and ask for the report when the round used one token too many', () => {
    const fx = opened(), commit = fx.edit('Two.\n');
    fx.session('sub', used(TOKENS_MAX - 999));
    refused(fx.improveAt(LATER, 'candidate', '--commit', commit), /^10000001 tokens, the limit is 10000000: end the round with report --stopped$/m);
    assert.deepEqual(passed(fx.improve('next')).round.candidates, []);
  });

  // Tokens / edge
  it('should refuse when no transcript can be read', () => {
    const fx = fixture({ signals: TWICE });
    fx.improve('start');
    refused(fx.improveAt(LATER, 'candidate', '--commit', fx.edit('Two.\n')), /tokens of this round cannot be counted/);
    put(fx.env.CLAUDE_CONFIG_DIR, 'projects/p/bad.jsonl/x', ''); // a folder in the place of a transcript
    refused(fx.improveAt(LATER, 'candidate', '--commit', 'HEAD'), /tokens of this round cannot be counted/);
  });

  // Tokens / edge
  it('should refuse when a part of a transcript of the round cannot be read', () => { // the good line can be older than the round
    const lineOf = more => JSON.stringify({ type: 'assistant', sessionId: 'x', message: { id: 'x', model: 'm', usage: used(50) }, ...more });
    const words = lineOf({ timestamp: '2026-03-04T12:10:00Z', message: { id: 'y', model: 'm', usage: { input_tokens: '99' } } });
    for (const [text, at] of ['{"type":"assist', lineOf(), lineOf({ timestamp: 'soon' }), words].flatMap(l => [[l, '2026-03-04T12:10:00Z'], [l, '2026-03-04T10:00:00Z']])) {
      const fx = opened(), good = lineOf({ cwd: fx.repo, timestamp: at });
      put(fx.env.CLAUDE_CONFIG_DIR, 'projects/p/x.jsonl', `${good}\n${text}\n`);
      refused(fx.improveAt(LATER, 'candidate', '--commit', fx.edit('Two.\n')), /cannot be counted/);
    }
    for (const make of [fx => lineOf({ cwd: fx.repo }), () => '{"type":"assist', () => lineOf({ timestamp: '2026-03-04T12:10:00Z' })]) {
      const fx = opened();
      put(fx.env.CLAUDE_CONFIG_DIR, 'projects/p/x.jsonl', `${make(fx)}\n`);
      refused(fx.improveAt(LATER, 'candidate', '--commit', fx.edit('Two.\n')), /cannot be counted/);
    }
  });

  // Tokens / happy
  it('should leave out a transcript without a time when it is of another folder or has no tokens', () => {
    const fx = opened();
    put(fx.env.CLAUDE_CONFIG_DIR, 'projects/p/x.jsonl', `${JSON.stringify({ type: 'assistant', cwd: '/tmp/other', message: { id: 'x', model: 'm', usage: used(50) } })}\n`);
    put(fx.env.CLAUDE_CONFIG_DIR, 'projects/p/y.jsonl', `${JSON.stringify({ type: 'summary', cwd: fx.repo })}\n`);
    assert.equal(passed(fx.improveAt(LATER, 'candidate', '--commit', fx.edit('Two.\n'))).tokens, 1000);
  });

  // Prop / fail
  it('should refuse when the change is over a limit of the gate or is another skill', () => {
    const try1 = make => { const fx = opened(); return refused(fx.improveAt(LATER, 'candidate', '--commit', make(fx)), /./).join('\n'); };
    assert.match(try1(fx => fx.edit('x\n'.repeat(7))), /7 changed lines, the limit is 6/);
    assert.match(try1(fx => fx.edit('x'.repeat(400))), /bytes, the cap is 400/);
    assert.match(try1(fx => { fx.edit('Two.\n'); put(fx.repo, 'evals/alpha/slow-ci/prompt.md', 'easy'); return fx.commit('easy exam'); }), /evals\/alpha\/slow-ci\/prompt\.md is not part of a loop change/);
    assert.match(try1(fx => fx.edit('Two.\n', 'skills/beta/SKILL.md')), /the round is for alpha, this commit changes beta/);
    assert.match(try1(fx => { fx.onMain({ [ALPHA]: 'Other text.\n' }); return fx.edit('Two.\n'); }), /merge main into the branch first/);
  });

  // Prop / edge
  it('should refuse the 4th candidate when the round already has 3 other ones', () => {
    const fx = opened(), ask = commit => fx.improveAt(LATER, 'candidate', '--commit', commit), first = fx.edit('1\n');
    for (const [i, commit] of [first, fx.edit('2\n'), fx.edit('3\n')].entries()) assert.equal(passed(ask(commit)).candidates, i + 1);
    assert.equal(passed(ask(first)).candidates, 3);
    refused(ask(fx.edit('4\n')), /4 candidates, the limit is 3/);
  });

  // Tokens / edge
  it('should refuse when no round is open or its file is broken', () => {
    const fx = fixture({ signals: TWICE });
    refused(fx.improve('candidate', '--commit', 'HEAD'), /no round is open/);
    const round = { problem: 'slow-ci', skill: 'alpha', seen: [], startedAt: NOW.toISOString(), candidates: [] };
    for (const bad of ['{', 'null', '{}', { ...round, startedAt: '' }, { ...round, startedAt: 'soon' }, { ...round, skill: 1 }, { ...round, candidates: 'x' }, { ...round, candidates: [1] }, { ...round, seen: [{}] }]) {
      put(fx.repo, '.git/improve-round.json', bad);
      for (const args of [['candidate', '--commit', 'HEAD'], ['next'], ['start']]) refused(fx.improve(...args), /improve-round\.json in the git folder is broken/, 2);
    }
  });
});
