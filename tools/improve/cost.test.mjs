// Tests for the cost of a problem: cost.mjs and signals.mjs add (unit, integration and fuzz; ADR 0050).
// Run: node --test tools/improve/cost.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { NO_PROBLEM, signalErrors } from './format.mjs';
import { LOG, SIGNALS, TWICE, fixture, get, git, passed, put, refused, row, said, signal } from './fixtures/kit.mjs';

const FINDINGS = [{ id: 'F1', title: 'the shard is slow' }, { id: 'F2', title: 'a rule is lost' }];
const entry = (finding, lost, over) => ({ finding, skill: 'none', problem: 'slow-ci', fix: 'code', ...(lost !== undefined && { lost }), ...over });
/** A repo with the retro of nut/new in its log -> { fx, add(entries, run), last(): the newest line } */
function retro() {
  const fx = fixture({ signals: TWICE });
  put(fx.repo, LOG, get(fx.repo, LOG) + row('2026-02-01', 'nut/new', 2));
  const add = (entries, run) => fx.signals('add', '--run', fx.run({ findings: FINDINGS.slice(0, entries.length), entries, ...run }), '--pr', '9');
  return { fx, add, last: () => JSON.parse(get(fx.repo, SIGNALS).trim().split('\n').at(-1)) };
}
/** The cost that add saves for a record -> { minutes, tokens } */
function costOf(lines, { first = 1, last = lines.length, helpers = {} } = {}) {
  const { fx, add, last: newest } = retro(), path = fx.record('s', lines);
  for (const [name, list] of Object.entries(helpers)) fx.record(`s/subagents/${name}`, list);
  assert.equal(passed(add([entry('F1', [`${path}:${first}`, `${path}:${last}`])])).measured, 1);
  const { minutes, tokens } = newest();
  return { minutes, tokens };
}
const input = n => ({ input_tokens: n });

describe('the minutes and the tokens between 2 lines', () => {
  // CostRead / happy
  it('should save the minutes and the weighted tokens when the entry names 2 lines', () => {
    const usage = { input_tokens: 100, output_tokens: 10, cache_read_input_tokens: 1000, cache_creation_input_tokens: 40, cache_creation: { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 40 } };
    assert.deepEqual(costOf([said(0, input(5000)), said(1, usage), said(4), said(9, input(5000))], { first: 2, last: 3 }), { minutes: 3, tokens: 100 + 50 + 50 + 80 });
  });

  // CostRead / happy
  it('should count 5 minutes when a cache write has no more detail', () => {
    assert.equal(costOf([said(0, { cache_creation_input_tokens: 40 }), said(1)]).tokens, 50);
    assert.equal(costOf([said(0, { cache_creation_input_tokens: 60, cache_creation: { ephemeral_5m_input_tokens: 40, ephemeral_1h_input_tokens: 20 } }), said(1)]).tokens, 90);
  });

  // CostRead / edge
  it('should leave out a pause when it is longer than 30 minutes', () => {
    assert.equal(costOf([said(0), said(30), said(35)]).minutes, 35);
    assert.equal(costOf([said(0), said(30.01), said(35.01)]).minutes, 5);
    assert.equal(costOf([said(0), said(40), said(20), said(60)]).minutes, 60, 'the times are put in order first');
    assert.equal(costOf([said(0), said(29_999.5 / 60_000)]).minutes, 0, 'just under half a minute');
  });

  // CostRead / edge
  it('should count a message one time when it stands on more than one line', () => {
    assert.equal(costOf([said(0, input(10), 'a'), said(1, input(30), 'a'), said(2, input(5), 'b')]).tokens, 35);
  });

  // CostRead / edge
  it('should count each line alone when it has no message id', () => {
    const line = minute => { const { message: { id, ...message }, ...rest } = said(minute, input(10)); return { ...rest, message }; };
    assert.equal(costOf([line(0), line(1), line(2)]).tokens, 30);
  });

  // CostRead / edge
  it('should count helper agents when they worked between the 2 times', () => {
    const helpers = { a: [said(0, input(1000)), said(2, input(10)), said(5, input(20)), said(6, input(1000))], 'deep/b': [said(3, input(100)), said(50)] };
    assert.deepEqual(costOf([said(0), said(2), said(5), said(9)], { first: 2, last: 3, helpers }), { minutes: 3, tokens: 130 });
  });

  // CostRead / edge
  it('should give the same numbers when lines with no time or with older times stand between', () => {
    assert.deepEqual(costOf([said(0), { type: 'summary' }, '', said(8), said(6, input(3)), said(10)]), { minutes: 10, tokens: 3 });
  });

  // CostRead / edge
  it('should add up all short gaps when the times are random', () => {
    let seed = 11;
    const random = n => { seed = (seed * 16807) % 2147483647; return seed % n; };
    for (let round = 0; round < 15; round++) {
      const gaps = Array.from({ length: 12 }, () => random(60) + 1), lines = [said(0, input(1))];
      let minute = 0, sum = 0;
      for (const gap of gaps) { minute += gap; lines.push(said(minute, input(1))); if (gap <= 30) sum += gap; }
      assert.deepEqual(costOf(lines), { minutes: sum, tokens: 13 });
    }
  });

  // CostRead / fail
  it('should refuse when the tokens or the time of a line cannot be read', () => {
    const { fx, add } = retro(), before = get(fx.repo, SIGNALS);
    const bad = [[said(0), said(1, { input_tokens: '9' }), said(2)], [said(0), '{"type":', said(2)], [{ type: 'user' }, said(2)], [said(0), { ...said(1), timestamp: 'soon' }], [said(0), 'null']];
    for (const lines of bad) {
      const path = fx.record('s', lines);
      assert.match(refused(add([entry('F1', [`${path}:1`, `${path}:${lines.length}`])])), /^F1: the 2 lines of "lost" cannot be read/);
    }
    const path = fx.record('s', [said(0), said(2)]);
    fx.record('s/subagents/a', [said(1, { output_tokens: 'x' })]);
    assert.match(refused(add([entry('F1', [`${path}:1`, `${path}:2`])])), /cannot be read/);
    assert.equal(get(fx.repo, SIGNALS), before);
  });
});

describe('an entry of the retro', () => {
  // CostAsk / happy
  it('should save no number when the entry says that the lines are unknown', () => {
    const { add, last } = retro();
    assert.equal(passed(add([entry('F1', 'unknown')])).measured, 0);
    assert.ok(!('minutes' in last()) && !('tokens' in last()));
  });

  // CostAsk / fail
  it('should refuse when a problem has no lines or not 2 of them', () => {
    const { fx, add } = retro(), path = fx.record('s', [said(0), said(1), said(2)]);
    for (const lost of [undefined, null, 'none', '', 5, [], [`${path}:1`], [`${path}:1`, `${path}:2`, `${path}:3`], [`${path}`, `${path}:2`], [1, 2], [`${path}:0`, `${path}:2`]]) {
      assert.match(refused(add([entry('F1', lost)])), /^F1: signals\.json must say what was lost: "lost": \["<record>:<first line>", "<record>:<last line>"\], or "lost": "unknown"$/, JSON.stringify(lost));
    }
  });

  // CostAsk / fail
  it('should refuse when the lines are of 2 records, in the wrong order or not there', () => {
    const { fx, add } = retro(), path = fx.record('s', [said(0), said(1)]), other = fx.record('t', [said(0), said(1)]);
    for (const lost of [[`${path}:1`, `${other}:2`], [`${path}:2`, `${path}:1`], [`${path}:1`, `${path}:1`]]) assert.match(refused(add([entry('F1', lost)])), /^F1: "lost" needs 2 lines of one record, the first one before the last one$/);
    for (const lost of [[`${path}:1`, `${path}:9`], ['no/such:1', 'no/such:2']]) assert.match(refused(add([entry('F1', lost)])), /^F1: the 2 lines of "lost" cannot be read/);
  });

  // CostAsk / fail
  it('should refuse when 2 problems share a line', () => {
    const { fx, add } = retro(), path = fx.record('s', [said(0), said(1), said(2), said(3)]), other = fx.record('t', [said(0), said(1), said(2), said(3)]);
    const two = (a, b, from = path) => add([entry('F1', a.map(n => `${path}:${n}`)), entry('F2', b.map(n => `${from}:${n}`))]);
    for (const [a, b] of [[[1, 2], [2, 3]], [[2, 3], [1, 2]], [[1, 4], [2, 3]]]) assert.match(refused(two(a, b)), /^F1 and F2 share lines of the session record, or one is an agent of the other: a lost minute counts one time$/);
    assert.equal(passed(two([1, 2], [3, 4])).measured, 2);
    assert.equal(passed(retro().add([entry('F1', [`${path}:1`, `${path}:3`]), entry('F2', [`${other}:2`, `${other}:4`])])).measured, 2);
  });

  // CostAsk / fail
  it('should refuse when one record is an agent of the other', () => {
    const { fx, add } = retro(), lines = [said(0), said(1)], path = fx.record('s', lines), agent = fx.record('s/subagents/a', lines), second = fx.record('s/subagents/b', lines), near = fx.record('s2', lines);
    const two = (a, b) => add([a, b].map((p, i) => entry(`F${i + 1}`, [`${p}:1`, `${p}:2`])));
    for (const [a, b] of [[path, agent], [agent, path]]) assert.match(refused(two(a, b)), /^F1 and F2 share lines of the session record, or one is an agent of the other/);
    assert.equal(passed(two(agent, second)).measured, 2);
    assert.equal(passed(retro().add([entry('F1', [`${path}:1`, `${path}:2`]), entry('F2', [`${near}:1`, `${near}:2`])])).measured, 2);
  });

  // CostAsk / edge
  it('should change nothing when add runs again and the record is gone', () => {
    const { fx, add } = retro(), path = fx.record('s', [said(0), said(1)]), entries = [entry('F1', [`${path}:1`, `${path}:2`])];
    passed(add(entries));
    const before = get(fx.repo, SIGNALS);
    fx.record('s', []);
    assert.equal(passed(add([entry('F1')])).added, 0);
    assert.deepEqual([passed(add(entries)).added, passed(add(entries)).measured, get(fx.repo, SIGNALS)], [0, 0, before]);
    fx.record('s', [said(0), said(1), said(2)]);
    assert.match(refused(add([...entries, entry('F2', [`${path}:2`, `${path}:3`])])), /F1 and F2 share lines/);
  });

  // CostAsk / edge
  it('should ask for no lines when the finding is no problem', () => {
    const { add, last } = retro();
    assert.equal(passed(add([entry('F1', undefined, { problem: NO_PROBLEM })])).measured, 0);
    assert.equal(last().problem, NO_PROBLEM);
  });
});

describe('what goes into the public repo', () => {
  const own = fx => { const sha = fx.commit('my work'); return [{ sha, time: '2026-02-01T10:00:00+00:00' }]; };

  // Private / happy
  it('should save only the numbers and the first commit when a problem has 2 lines', () => {
    const { fx, add, last } = retro(), base = git(fx.repo, 'rev-parse', 'origin/main'), first = own(fx), path = fx.record('secret-name', [said(0, input(7)), said(2)]);
    const second = fx.commit('more work');
    passed(add([entry('F1', [`${path}:1`, `${path}:2`])], { commits: [{ sha: second, time: '2026-02-01T11:00:00+00:00' }, ...first] }));
    const { run, ...line } = last();
    assert.deepEqual(line, { ...signal({ date: '2026-02-01', work: 'nut/new', skill: 'none', fix: 'code', text: 'the shard is slow', proof: line.proof }), minutes: 2, tokens: 7, base });
    assert.doesNotMatch(get(fx.repo, SIGNALS), /secret-name|jsonl/);
  });

  // Private / edge
  it('should name a commit of main when the work began on another branch', () => {
    const { fx, add, last } = retro(), base = git(fx.repo, 'rev-parse', 'origin/main');
    fx.commit('a branch below');
    fx.onMain({ 'later.md': 'x' });
    passed(add([entry('F1', 'unknown')], { commits: own(fx) }));
    assert.equal(last().base, base);
  });

  // Private / edge
  it('should name the older commit of main when main was merged in on the way', () => {
    const { fx, add, last } = retro(), base = git(fx.repo, 'rev-parse', 'origin/main'), commits = own(fx);
    fx.onMain({ 'later.md': 'x' });
    git(fx.repo, 'merge', '-q', '--no-edit', 'main');
    passed(add([entry('F1', 'unknown')], { commits: [{ sha: fx.commit('after'), time: '2026-02-01T12:00:00+00:00' }, ...commits] }));
    assert.equal(last().base, base);
  });

  // Private / edge
  it('should leave out the commits of the pull request before when the branch is used again', () => {
    const { fx, add, last } = retro(), sha = fx.commit('old work'), old = git(fx.repo, 'rev-parse', 'origin/main');
    fx.onMain({ 'later.md': 'x' });
    git(fx.repo, 'merge', '-q', '--no-edit', 'main');
    const merge = git(fx.repo, 'rev-parse', 'HEAD'), base = git(fx.repo, 'rev-parse', 'origin/main'), next = fx.commit('new work'), at = day => [{ sha, time: '2026-01-20T10:00:00Z' }, { sha: next, time: `${day}T10:00:00Z` }];
    put(fx.repo, LOG, get(fx.repo, LOG).replace(row('2026-02-01', 'nut/new', 2), row('2026-01-20', 'nut/new', 0) + row('2026-02-01', 'nut/new', 2)));
    passed(add([entry('F1', 'unknown')], { id: 1, commits: at('2026-01-21') }));
    assert.equal(last().base, base);
    passed(add([entry('F1', 'unknown')], { id: 3, commits: [...at('2026-01-22'), { sha: merge, time: '2026-01-21T10:00:00Z' }] }));
    assert.equal(last().base, base, 'the merge of main is the first commit');
    passed(add([entry('F1', 'unknown')], { id: 2, commits: at('2026-01-20') }));
    assert.equal(last().base, old);
  });

  // Private / edge
  it('should save no commit when the retro run knows none of this repo', () => {
    for (const commits of [undefined, [], [{ sha: 'a'.repeat(40), time: '2026-02-01T10:00:00Z' }], [{ time: 'x' }], [{ sha: 'a'.repeat(40), time: 'x' }], 'x']) {
      const { add, last } = retro();
      passed(add([entry('F1', 'unknown')], { commits }));
      assert.ok(!('base' in last()), JSON.stringify(commits));
    }
  });

  // Private / fail
  it('should not show the path or the text of a record when it refuses', () => {
    const { fx, add } = retro(), path = fx.record('secret-name', ['private words', said(1)]);
    for (const lost of [[`${path}:1`, `${path}:2`], [`${path}:2`, `${path}:1`], [`${path}:x`, `${path}:2`], [`${path}:1`, `${path}:99`]]) {
      assert.doesNotMatch(refused(add([entry('F1', lost)])), /secret-name|private words|:99|projects/);
    }
  });

  // Private / fail
  it('should say why when a line has only one number, a part of a number or a wrong commit', () => {
    const errors = over => signalErrors(signal(over)).join();
    assert.equal(errors({ minutes: 0, tokens: 0, base: 'a'.repeat(40) }), '');
    for (const over of [{ minutes: 1 }, { tokens: 1 }, { minutes: 1.5, tokens: 1 }, { minutes: 1, tokens: -1 }, { minutes: '1', tokens: 1 }, { minutes: 1, tokens: null }]) assert.match(errors(over), /^"minutes" and "tokens" must be 2 whole numbers, or both not there$/, JSON.stringify(over));
    for (const base of ['main', 'a'.repeat(39), 'A'.repeat(40), null, 5]) assert.match(errors({ base }), /^"base" must be a commit of 40 characters, or not there$/);
  });
});
