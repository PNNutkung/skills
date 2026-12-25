// Tests for improve.mjs candidate: the tokens of a round (integration, in this process; ADR 0040).
// Run: node --test tools/improve/tokens.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { utimesSync } from 'node:fs';
import { join } from 'node:path';
import { TOKENS_MAX } from './improve.mjs';
import { LATER, NOW, TWICE, fixture, opened, passed, put, refused } from './fixtures/kit.mjs';

describe('the tokens of a round', () => {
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
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', commit)), /^10000001 tokens, the limit is 10000000: end the round with report --stopped$/m);
    assert.deepEqual(passed(fx.improve('next')).round.candidates, []);
  });

  // Tokens / edge
  it('should refuse when no transcript can be read', () => {
    const fx = fixture({ signals: TWICE });
    fx.improve('start');
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', fx.edit('Two.\n'))), /tokens of this round cannot be counted/);
    put(fx.env.CLAUDE_CONFIG_DIR, 'projects/p/bad.jsonl/x', ''); // a folder in the place of a transcript
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', 'HEAD')), /tokens of this round cannot be counted/);
  });

  // Tokens / edge
  it('should refuse when a part of a transcript of the round cannot be read', () => { // the good line can be older than the round
    const lineOf = more => JSON.stringify({ type: 'assistant', sessionId: 'x', message: { id: 'x', model: 'm', usage: used(50) }, ...more });
    const words = lineOf({ timestamp: '2026-03-04T12:10:00Z', message: { id: 'y', model: 'm', usage: { input_tokens: '99' } } });
    const fx = opened(), commit = fx.edit('Two.\n'), ask = text => { put(fx.env.CLAUDE_CONFIG_DIR, 'projects/p/x.jsonl', `${text}\n`); return fx.improveAt(LATER, 'candidate', '--commit', commit); };
    for (const at of ['2026-03-04T12:10:00Z', '2026-03-04T10:00:00Z']) {
      const good = lineOf({ cwd: fx.repo, timestamp: at });
      for (const text of ['{"type":"assist', lineOf(), lineOf({ timestamp: 'soon' }), words]) assert.match(refused(ask(`${good}\n${text}`)), /cannot be counted/);
    }
    for (const text of [lineOf({ cwd: fx.repo }), '{"type":"assist', lineOf({ timestamp: '2026-03-04T12:10:00Z' })]) assert.match(refused(ask(text)), /cannot be counted/);
    assert.equal(passed(ask(lineOf({ cwd: fx.repo, timestamp: '2026-03-04T12:10:00Z' }))).tokens, 1050);
  });

  // Tokens / happy
  it('should leave out a transcript without a time when it is of another folder or has no tokens', () => {
    const fx = opened();
    put(fx.env.CLAUDE_CONFIG_DIR, 'projects/p/x.jsonl', `${JSON.stringify({ type: 'assistant', cwd: '/tmp/other', message: { id: 'x', model: 'm', usage: used(50) } })}\n`);
    put(fx.env.CLAUDE_CONFIG_DIR, 'projects/p/y.jsonl', `${JSON.stringify({ type: 'summary', cwd: fx.repo })}\n`);
    assert.equal(passed(fx.improveAt(LATER, 'candidate', '--commit', fx.edit('Two.\n'))).tokens, 1000);
  });

  // Tokens / edge
  it('should refuse when no round is open or its file is broken', () => {
    const fx = fixture({ signals: TWICE });
    assert.match(refused(fx.improve('candidate', '--commit', 'HEAD')), /no round is open/);
    const round = { problem: 'slow-ci', skill: 'alpha', seen: [], startedAt: NOW.toISOString(), candidates: [] };
    for (const bad of ['{', 'null', '{}', { ...round, startedAt: '' }, { ...round, startedAt: 'soon' }, { ...round, skill: 1 }, { ...round, candidates: 'x' }, { ...round, candidates: [1] }, { ...round, seen: [{}] }]) {
      put(fx.repo, '.git/improve-round.json', bad);
      for (const args of [['candidate', '--commit', 'HEAD'], ['next'], ['start']]) assert.match(refused(fx.improve(...args), 2), /improve-round\.json in the git folder is broken/);
    }
  });
});
