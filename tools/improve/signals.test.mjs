// Tests for signals.mjs and format.mjs: the lines of docs/retro/signals.jsonl (unit, integration and fuzz; ADR 0040).
// Run: node --test tools/improve/signals.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { lostRows, missingRows, parseLog, parseSignals, signalErrors } from './format.mjs';
import { LOG, SIGNALS, TWICE, URL, file, fixture, get, git, passed, put, refused, row, signal } from './fixtures/kit.mjs';

const FINDINGS = [{ id: 'F1', title: 'the shard is slow' }, { id: 'F2', title: 'a rule is lost' }];
const ENTRIES = [{ finding: 'F1', skill: 'none', problem: 'slow-ci', fix: 'code', lost: 'unknown' }, { finding: 'F2', skill: 'beta', problem: 'lost-rule', fix: 'text', new: true, lost: 'unknown', text: 'the rule stands too low' }];
/** A repo whose retro of nut/new is in the log, and its run folder. */
function retro(run = {}) {
  const fx = fixture({ signals: TWICE });
  put(fx.repo, LOG, get(fx.repo, LOG) + row('2026-02-01', 'nut/new', 2));
  return { fx, add: (more = {}) => fx.signals('add', '--run', fx.run({ findings: FINDINGS, entries: ENTRIES, ...run, ...more }), '--pr', '9') };
}
const added = fx => parseSignals(get(fx.repo, SIGNALS)).signals.slice(TWICE.length);

describe('the lines of a retro', () => {
  // SigAdd / happy
  it('should write one line for each finding when the run names skill, problem and fix', () => {
    const { fx, add } = retro();
    assert.deepEqual(passed(add()), { ok: true, file: SIGNALS, added: 2, measured: 0, total: 4 });
    const common = { date: '2026-02-01', work: 'nut/new', proof: `${URL}/pull/9` };
    const lines = added(fx);
    assert.match(lines[0].run, /^[a-f\d]{12}$/);
    assert.deepEqual(lines.map(({ run, ...s }) => [run === lines[0].run, s]), [
      [true, { ...common, finding: 'F1', skill: 'none', problem: 'slow-ci', fix: 'code', text: 'the shard is slow' }],
      [true, { ...common, finding: 'F2', skill: 'beta', problem: 'lost-rule', fix: 'text', text: 'the rule stands too low' }],
    ]);
    passed(fx.signals('check', '--base', 'origin/main'));
  });

  // SigAdd / fail
  it('should write nothing when a finding has no entry or a name that nobody knows', () => {
    const { fx, add } = retro(), before = get(fx.repo, SIGNALS);
    assert.match(refused(add({ entries: ENTRIES.slice(1) })), /F1: signals\.json has no entry/);
    assert.match(refused(add({ entries: [ENTRIES[0], { ...ENTRIES[1], new: undefined }] })), /F2: the problem is not in .*"new": true.*known: no-problem, slow-ci/);
    assert.match(refused(add({ entries: [{ ...ENTRIES[0], skill: 'gamma' }, ENTRIES[1]] })), /F1: this repo has no skill/);
    assert.match(refused(add({ entries: [{ ...ENTRIES[0], fix: 'both' }, ENTRIES[1]] })), /F1: "fix" must be/);
    assert.match(refused(add({ work: 'nut/other' })), /no row for this work/);
    assert.equal(get(fx.repo, SIGNALS), before);
  });

  // SigAdd / fail
  it('should refuse the run when its file of entries is not a list of objects', () => {
    const { add } = retro();
    for (const entries of [['x'], [null], { finding: 'F1' }]) assert.match(refused(add({ entries }), 2), /signals\.json of the retro run is not a JSON list of objects/);
  });

  // SigAdd / fail
  it('should refuse when a file of the run is missing or the signals file is broken', () => {
    const { fx, add } = retro(), run = fx.run({ findings: FINDINGS }), again = () => fx.signals('add', '--run', run, '--pr', '9');
    assert.match(refused(again(), 2), /signals\.json of the retro run is not a JSON list/);
    add();
    put(fx.repo, SIGNALS, `${file(...TWICE)}{\n`);
    assert.match(refused(again()), /signals\.jsonl:3: it is not JSON/);
    rmSync(join(run, 'collect.json'));
    assert.match(refused(again(), 2), /run is not the folder of a retro run: it has no collect\.json/);
  });

  // SigAdd / fail
  it('should write nothing when the run has a finding two times', () => {
    const { fx, add } = retro(), before = get(fx.repo, SIGNALS);
    assert.match(refused(add({ findings: [FINDINGS[0], FINDINGS[0]], entries: ENTRIES.slice(0, 1) })), /^F1: the retro run has this finding two times$/);
    assert.equal(get(fx.repo, SIGNALS), before);
  });

  // SigAdd / edge
  it('should add nothing when the same run comes a second time', () => {
    const { fx, add } = retro();
    add();
    const before = get(fx.repo, SIGNALS);
    assert.equal(passed(add()).added, 0);
    assert.equal(get(fx.repo, SIGNALS), before);
  });

  // SigAdd / edge
  it('should add the findings of a second retro when date, work and pull request are the same', () => {
    const { fx, add } = retro();
    add();
    put(fx.repo, LOG, get(fx.repo, LOG) + row('2026-02-01', 'nut/new', 1));
    assert.equal(passed(add({ id: 2, findings: FINDINGS.slice(0, 1), entries: ENTRIES.slice(0, 1) })).added, 1);
    passed(fx.signals('check', '--base', 'origin/main'));
  });

  // SigAdd / fail
  it('should refuse when the same findings come again for another pull request or a later row', () => {
    const { fx, add } = retro(), before = add().out.total;
    assert.match(refused(fx.signals('add', '--run', fx.run({ findings: FINDINGS, entries: ENTRIES }), '--pr', '10')), /F1: .* has it already with another day or pull request/);
    put(fx.repo, LOG, get(fx.repo, LOG) + row('2026-02-09', 'nut/new', 2));
    assert.match(refused(add()), /F2: .* has it already/);
    assert.match(refused(add({ entries: [ENTRIES[0], { ...ENTRIES[1], text: 'another text' }] })), /F2: .* has it already/);
    assert.equal(passed(fx.signals('check')).signals, before);
  });

  // SigAdd / edge
  it('should add nothing when the text of the line was made better after the first run', () => {
    const { fx, add } = retro();
    add();
    put(fx.repo, SIGNALS, get(fx.repo, SIGNALS).replace('the shard is slow', 'the CI shard is slow'));
    assert.equal(passed(add()).added, 0);
  });

  // SigAdd / edge
  it('should start a new line when the file has no line end', () => {
    const { fx, add } = retro();
    put(fx.repo, SIGNALS, file(...TWICE).trimEnd());
    assert.equal(passed(add()).total, 4);
    assert.equal(added(fx).length, 2);
  });

  // SigAdd / fail
  it('should give a usage error when the run folder or a flag is not good', () => {
    const { fx, add } = retro();
    assert.match(refused(add({ findings: {} }), 2), /findings\.json of the retro run is not a JSON list/);
    assert.match(refused(fx.signals('add', '--run', fx.repo), 2), /--pr is missing/);
    assert.match(refused(fx.signals('add', '--run', fx.repo, '--pr', '0'), 2), /give a number/);
    assert.match(refused(fx.signals('add', '--run', '--pr', '1'), 2), /--run needs a value/);
    assert.match(refused(fx.signals('add', 'run', 'x', '--pr', '1'), 2), /argument 1 is not a flag of it/);
    assert.match(refused(fx.signals('add', '--pr', '1', '--pr', '2'), 2), /two times/);
    assert.match(refused(fx.signals('toString'), 2), /usage: add \| ask \| check/);
  });
});

describe('a problem that the user named', () => {
  // SigAdd / happy
  it('should write a line with the issue as proof when ask names a skill', () => {
    const fx = fixture(), ask = (...more) => fx.signals('ask', '--issue', '102', '--problem', 'grill-size', '--text', 'too many questions', '--skill', ...more);
    assert.match(refused(ask('gamma')), /no skill with that name/);
    assert.equal(passed(ask('alpha')).added, 1);
    assert.equal(passed(ask('alpha')).added, 0);
    assert.match(refused(fx.signalsAt(new Date('2026-03-05T12:00:00Z'), 'ask', '--issue', '102', '--problem', 'grill-size', '--text', 'again', '--skill', 'alpha')), /^#102: \S+ has it already from another day: a new ask needs a new issue$/);
    assert.deepEqual(parseSignals(get(fx.repo, SIGNALS)), { signals: [{ date: '2026-03-04', work: 'asked', finding: '#102', skill: 'alpha', problem: 'grill-size', fix: 'text', text: 'too many questions', proof: `${URL}/issues/102`, asked: true }], errors: [] });
  });

  // SigAdd / edge
  it('should take a second problem when it is of the same issue and day', () => {
    const fx = fixture(), ask = problem => passed(fx.signals('ask', '--issue', '5', '--skill', 'alpha', '--problem', problem, '--text', 'x')).added;
    assert.deepEqual([ask('aa'), ask('bb'), ask('aa')], [1, 1, 0]);
  });
});

describe('the mark "corrected by Nut"', () => {
  const proposal = { id: 'P3', finding: 'F2', text: 'Nut corrected this: the rule stands too low', files: [SIGNALS] };
  const marked = [ENTRIES[0], { ...ENTRIES[1], corrected: 'P3' }];

  // SigNut / happy
  it('should mark the line when the saved answer says yes to that proposal', () => {
    const { fx, add } = retro({ entries: marked, proposals: [proposal] });
    passed(add({ answers: 'P3 A\n' }));
    assert.deepEqual(added(fx).map(s => s.corrected), [undefined, true]);
  });

  // SigNut / fail
  it('should refuse the mark when the answer is no, missing or for another question', () => {
    const { add } = retro({ entries: marked, proposals: [proposal] });
    for (const more of [{ answers: 'P3 B' }, { answers: '' }, { answers: 'P1 A' }, { answers: 'P3 A', proposals: [{ ...proposal, text: 'add a rule' }] }, { answers: 'P3 A', proposals: [{ ...proposal, finding: 'F1' }] }, { answers: 'P3 A', proposals: [] }]) assert.match(refused(add(more)), /F2: answers\.md has no yes/);
  });

  // SigNut / edge
  it('should take the last answer when the user changed it', () => {
    const { add } = retro({ entries: marked, proposals: [proposal] });
    assert.match(refused(add({ answers: 'P3 A\nP3 B' })), /no yes/);
    passed(add({ answers: 'P3 B\nP3 A' }));
  });
});

describe('the check of CI', () => {
  const check = fx => fx.signals('check', '--base', 'origin/main');

  // SigCheck / happy
  it('should pass when each finding of a new row has a line', () => {
    const { fx, add } = retro();
    add();
    assert.deepEqual(passed(check(fx)), { ok: true, signals: 4 });
  });

  // SigCheck / fail
  it('should name the row when it has fewer lines than findings', () => {
    const { fx } = retro();
    assert.match(refused(check(fx)), /log\.md: the row 2026-02-01 nut\/new has 2 findings and 0 lines/);
    put(fx.repo, SIGNALS, file(...TWICE, signal({ date: '2026-02-01', work: 'nut/new' })));
    assert.match(refused(check(fx)), /has 2 findings and 1 lines/);
  });

  // SigCheck / fail
  it('should name the line when a field is missing or wrong', () => {
    const fx = fixture(), bad = over => file(signal(), signal({ finding: 'F9', ...over }));
    for (const [over, why] of [[{ proof: undefined }, /:2: "proof" must be a link/], [{ proof: `${URL}/issues/1` }, /"proof"/], [{ proof: `${URL}/pull/01` }, /"proof"/], [{ text: 'x'.repeat(301) }, /at most 300/], [{ text: 'a\nb' }, /"text"/], [{ date: '2026-02-30' }, /"date"/],
      [{ problem: 'Slow CI' }, /"problem"/], [{ problem: 'a'.repeat(41) }, /"problem"/], [{ corrected: false }, /"corrected" is true or not there/], [{ asked: true, proof: `${URL}/issues/1` }, /come together/], [{ work: 'asked' }, /come together/], [{ run: 'x' }, /"run"/], [{ more: 1 }, /it has a field that is not known/]]) {
      put(fx.repo, SIGNALS, bad(over));
      assert.match(refused(check(fx)), why);
    }
    for (const [text, why] of [['{', /:1: it is not JSON/], ['[]', /:1: it is not a JSON object/], ['null', /not a JSON object/], [file(signal(), signal({ date: '2026-01-09', proof: `${URL}/pull/9` })), /:2: the same signal as line 1/]]) {
      put(fx.repo, SIGNALS, text);
      assert.match(refused(check(fx)), why);
    }
  });

  // SigCheck / edge
  it('should accept a name of 40 and a text of 300 characters when one more is refused', () => {
    const name = 'a'.repeat(40), text = 'b'.repeat(300);
    assert.deepEqual(signalErrors(signal({ problem: name, text })), []);
    assert.match(signalErrors(signal({ problem: `${name}a` })).join(), /"problem"/);
    assert.match(signalErrors(signal({ text: `${text}b` })).join(), /"text"/);
  });

  // SigCheck / edge
  it('should be green when a problem that the user named is taken back', () => {
    const fx = fixture({ signals: TWICE });
    passed(fx.signals('ask', '--issue', '102', '--skill', 'alpha', '--problem', 'grill-size', '--text', 'too many questions'));
    fx.onMain({ [SIGNALS]: get(fx.repo, SIGNALS) });
    put(fx.repo, SIGNALS, file(...TWICE));
    assert.equal(passed(fx.signals('check', '--base', 'origin/main')).signals, 2);
  });

  // SigCheck / edge
  it('should take a file with no line when neither main nor the branch has one', () => {
    const fx = fixture();
    git(fx.repo, 'rm', '-q', SIGNALS);
    fx.onMain({ [SIGNALS]: '' });
    git(fx.repo, 'checkout', '-q', '-B', 'loop/y', 'main~2');
    assert.deepEqual([existsSync(join(fx.repo, SIGNALS)), passed(check(fx)).signals], [false, 0]);
  });

  // SigCheck / edge
  it('should count only the lines that are gone when a row keeps some', () => {
    const at = { date: '2026-01-02', work: 'nut/one' }, lines = [1, 2, 3].map(n => signal({ ...at, finding: `F${n}` }));
    assert.deepEqual(lostRows({ log: [at], oldSignals: lines, signals: lines.slice(0, 1) }), [{ ...at, lost: 2 }]);
  });

  // SigCheck / edge
  it('should not look at a row when it was on main before', () => {
    const fx = fixture();
    assert.equal(passed(check(fx)).signals, 0);
    put(fx.repo, LOG, get(fx.repo, LOG) + row('2026-01-01', 'nut/zero', 1));
    assert.match(refused(check(fx)), /2026-01-01 nut\/zero has 1 findings and 0 lines/);
  });

  // SigCheck / fail
  it('should be red when lines of main are gone or a row has no number', () => {
    const fx = fixture({ signals: TWICE, files: { [LOG]: row('2026-01-02', 'nut/one', 1) + row('2026-01-05', 'nut/two', 1) } });
    put(fx.repo, SIGNALS, file(TWICE[1]));
    assert.match(refused(check(fx)), /1 lines of the row 2026-01-02 nut\/one are gone/);
    put(fx.repo, SIGNALS, '');
    assert.equal(refused(check(fx)).match(/are gone/g).length, 2);
    put(fx.repo, SIGNALS, file({ ...TWICE[0], text: 'a better text' }, TWICE[1]));
    passed(check(fx));
    put(fx.repo, LOG, get(fx.repo, LOG) + row('2026-02-01', 'nut/new', 'four'));
    assert.match(refused(check(fx)), /the row 2026-02-01 nut\/new has NaN findings/);
  });

  // SigCheck / edge
  it('should stay green when a retro is taken back with its row', () => {
    const fx = fixture({ signals: [signal({ date: '2026-01-01', work: 'nut/zero' }), ...TWICE] });
    put(fx.repo, SIGNALS, file(...TWICE));
    assert.match(refused(check(fx)), /1 lines of the row 2026-01-01 nut\/zero are gone/);
    put(fx.repo, LOG, get(fx.repo, LOG).replace(row('2026-01-01', 'nut/zero', 4), ''));
    passed(check(fx));
  });

  // SigCheck / edge
  it('should stay green when main got a retro after this branch started', () => {
    const fx = fixture();
    fx.onMain({ [LOG]: get(fx.repo, LOG) + row('2026-02-01', 'nut/other', 1), [SIGNALS]: file(signal({ date: '2026-02-01', work: 'nut/other' })) });
    git(fx.repo, 'fetch', '-q', 'origin');
    assert.equal(passed(check(fx)).signals, 0);
  });

  // SigCheck / edge
  it('should not ask for a line when an old row has no new finding', () => { // a lost line is the work of lostRows
    const log = parseLog(row('2026-02-01', 'a', 1));
    assert.deepEqual(missingRows({ oldLog: log, log, oldSignals: [signal({ date: '2026-02-01', work: 'a' })], signals: [] }), []);
  });

  // SigCheck / edge
  it('should add up the findings when two retros have the same date and work', () => {
    const log = parseLog(row('2026-02-01', 'a', 2) + row('2026-02-01', 'a', 3) + row('2026-02-01', 'b', 0) + '| date | work |\n'), of = n => Array.from({ length: n }, () => signal({ date: '2026-02-01', work: 'a' }));
    const missing = n => missingRows({ oldLog: [], log, oldSignals: [], signals: of(n) });
    assert.deepEqual(missing(4), [{ date: '2026-02-01', work: 'a', findings: 5, signals: 4 }]);
    assert.deepEqual(missing(5), []);
    assert.deepEqual(parseLog(row('2026-02-01', 'a|b', 2)), [{ date: '2026-02-01', work: 'a|b', findings: 2 }]);
  });

  // SigCheck / edge
  it('should never throw when a line holds any JSON value', () => {
    for (const value of [1, 'x', true, [], {}, { date: 1, text: {}, proof: [], problem: null }, { ...signal(), text: null }]) assert.ok(signalErrors(value).length > 0, JSON.stringify(value));
    assert.deepEqual(signalErrors(signal()), []);
    assert.deepEqual(parseSignals('\n\n'), { signals: [], errors: [] });
  });
});

describe('private text in a signal', () => {
  const MAIL = ['some.one', 'mail.co'].join('@'), BAD = [MAIL, `gh${'p_'}${'a1'.repeat(12)}`, `/ho${'me'}/someone/x`, `/mnt/${'project-files'}/x`, `https://claude${'.ai'}/code/abc`];

  // SigPriv / fail
  it('should refuse the line and not show the value when add gets private text', () => {
    const { add } = retro();
    for (const text of BAD) {
      const reasons = refused(add({ entries: [ENTRIES[0], { ...ENTRIES[1], text: `see ${text}` }] }));
      assert.match(reasons, /F2: private text: /);
      assert.ok(!reasons.includes(text), text);
    }
  });

  // SigPriv / edge
  it('should name file and line and not show the value when check finds private text', () => {
    const fx = fixture();
    for (const text of BAD) {
      put(fx.repo, SIGNALS, file(signal(), signal({ finding: 'F2', text })));
      const reasons = refused(fx.signals('check'));
      assert.match(reasons, /^docs\/retro\/signals\.jsonl:2: private text: /m);
      assert.ok(!reasons.includes(text), text);
    }
  });

  // SigPriv / fail
  it('should find private text when JSON writes it with escapes', () => {
    const fx = fixture(), key = `api_${'key'}="abcd1234efgh5678ijkl"`, win = `C:${'\\'}Users${'\\'}someone`;
    for (const text of [key, win, `x\t/ho${'me'}/someone`]) {
      put(fx.repo, SIGNALS, file(signal({ text })));
      assert.match(refused(fx.signals('check')), /:1: private text: /);
    }
    put(fx.repo, SIGNALS, file(signal({ text: MAIL })).replace('@', '\\u0040'));
    assert.match(refused(fx.signals('check')), /:1: private text: email address/);
  });

  // SigPriv / fail
  it('should not show the value when it stands in the wrong place of a command or a file', () => {
    const { fx, add } = retro(), all = [
      fx.signals('ask', '--issue', '1', '--text', 'ask', MAIL), fx.signals('ask', '--issue', MAIL, '--skill', 'alpha', '--problem', 'p', '--text', 'x'),
      add({ findings: [{ id: MAIL, title: 'x' }] }), add({ entries: [ENTRIES[0], { ...ENTRIES[1], skill: MAIL }] }),
      add({ entries: [{ ...ENTRIES[0], problem: MAIL, new: true }, { ...ENTRIES[1], new: undefined }] }), fx.signals('check', '--base', MAIL),
    ];
    put(fx.repo, SIGNALS, `${JSON.stringify({ ...signal(), [MAIL]: 1 })}\n`);
    all.push(fx.signals('check'));
    put(fx.repo, SIGNALS, file(...TWICE));
    put(fx.repo, LOG, row('2026-02-01', MAIL, 2) + row('2026-02-02', `api_${'key'} = abcd1234efgh5678ijkl`, 2));
    all.push(fx.signals('check', '--base', 'origin/main'));
    for (const r of all) assert.ok(r.code > 0 && !r.out.reasons.join().includes(MAIL), JSON.stringify(r.out));
  });

  // SigPriv / happy
  it('should take the line when it has a public link and a path of the repo', () => {
    const fx = fixture();
    put(fx.repo, SIGNALS, file(signal({ text: `see ${URL}/issues/4 and skills/alpha/SKILL.md` })));
    assert.equal(passed(fx.signals('check')).signals, 1);
  });
});
