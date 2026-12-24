// Tests for signals.mjs and format.mjs: the lines of docs/retro/signals.jsonl (unit, integration and fuzz; ADR 0040).
// Run: node --test tools/improve/signals.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { missingRows, parseLog, parseSignals, signalErrors } from './format.mjs';
import { LOG, SIGNALS, TWICE, URL, file, fixture, get, passed, put, refused, row, signal } from './fixtures/kit.mjs';

const FINDINGS = [{ id: 'F1', title: 'the shard is slow' }, { id: 'F2', title: 'a rule is lost' }];
const ENTRIES = [{ finding: 'F1', skill: 'none', problem: 'slow-ci', fix: 'code' }, { finding: 'F2', skill: 'beta', problem: 'lost-rule', fix: 'text', new: true, text: 'the rule stands too low' }];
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
    assert.deepEqual(passed(add()), { ok: true, file: SIGNALS, added: 2, total: 4 });
    const common = { date: '2026-02-01', work: 'nut/new', proof: `${URL}/pull/9` };
    assert.deepEqual(added(fx), [
      { ...common, finding: 'F1', skill: 'none', problem: 'slow-ci', fix: 'code', text: 'the shard is slow' },
      { ...common, finding: 'F2', skill: 'beta', problem: 'lost-rule', fix: 'text', text: 'the rule stands too low' },
    ]);
    passed(fx.signals('check', '--base', 'origin/main'));
  });

  // SigAdd / fail
  it('should write nothing when a finding has no entry or a name that nobody knows', () => {
    const { fx, add } = retro(), before = get(fx.repo, SIGNALS);
    refused(add({ entries: ENTRIES.slice(1) }), /F1: signals\.json has no entry/);
    refused(add({ entries: [ENTRIES[0], { ...ENTRIES[1], new: undefined }] }), /F2: the problem is not in .*"new": true.*known: no-problem, slow-ci/);
    refused(add({ entries: [{ ...ENTRIES[0], skill: 'gamma' }, ENTRIES[1]] }), /F1: this repo has no skill/);
    refused(add({ entries: [{ ...ENTRIES[0], fix: 'both' }, ENTRIES[1]] }), /F1: "fix" must be/);
    refused(add({ work: 'nut/other' }), /no row for this work/);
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
  it('should start a new line when the file has no line end', () => {
    const { fx, add } = retro();
    put(fx.repo, SIGNALS, file(...TWICE).trimEnd());
    assert.equal(passed(add()).total, 4);
    assert.equal(added(fx).length, 2);
  });

  // SigAdd / fail
  it('should give a usage error when the run folder or a flag is not good', () => {
    const { fx, add } = retro();
    refused(add({ findings: {} }), /findings\.json is not a JSON list/, 2);
    refused(fx.signals('add', '--run', fx.repo), /--pr is missing/, 2);
    refused(fx.signals('add', '--run', fx.repo, '--pr', '0'), /give a number/, 2);
    refused(fx.signals('add', '--run', '--pr', '1'), /--run needs a value/, 2);
    refused(fx.signals('add', '--pr', '1', '--pr', '2'), /two times/, 2);
    refused(fx.signals('toString'), /usage: add \| ask \| check/, 2);
  });
});

describe('a problem that the user named', () => {
  // SigAdd / happy
  it('should write a line with the issue as proof when ask names a skill', () => {
    const fx = fixture(), ask = (...more) => fx.signals('ask', '--issue', '102', '--problem', 'grill-size', '--text', 'too many questions', '--skill', ...more);
    refused(ask('gamma'), /no skill with that name/);
    assert.equal(passed(ask('alpha')).added, 1);
    assert.deepEqual(parseSignals(get(fx.repo, SIGNALS)), { signals: [{ date: '2026-03-04', work: 'asked', finding: '#102', skill: 'alpha', problem: 'grill-size', fix: 'text', text: 'too many questions', proof: `${URL}/issues/102`, asked: true }], errors: [] });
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
    for (const more of [{ answers: 'P3 B' }, { answers: '' }, { answers: 'P1 A' }, { answers: 'P3 A', proposals: [{ ...proposal, text: 'add a rule' }] }, { answers: 'P3 A', proposals: [{ ...proposal, finding: 'F1' }] }, { answers: 'P3 A', proposals: [] }]) refused(add(more), /F2: answers\.md has no yes/);
  });

  // SigNut / edge
  it('should take the last answer when the user changed it', () => {
    const { add } = retro({ entries: marked, proposals: [proposal] });
    refused(add({ answers: 'P3 A\nP3 B' }), /no yes/);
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
    refused(check(fx), /log\.md: the row 2026-02-01 nut\/new has 2 findings and 0 lines/);
    put(fx.repo, SIGNALS, file(...TWICE, signal({ date: '2026-02-01', work: 'nut/new' })));
    refused(check(fx), /has 2 findings and 1 lines/);
  });

  // SigCheck / fail
  it('should name the line when a field is missing or wrong', () => {
    const fx = fixture(), bad = over => file(signal(), signal({ finding: 'F9', ...over }));
    for (const [over, why] of [[{ proof: undefined }, /:2: "proof" must be a link/], [{ proof: `${URL}/issues/1` }, /"proof"/], [{ proof: `${URL}/pull/01` }, /"proof"/], [{ text: 'x'.repeat(301) }, /at most 300/], [{ text: 'a\nb' }, /"text"/], [{ date: '2026-02-30' }, /"date"/],
      [{ problem: 'Slow CI' }, /"problem"/], [{ problem: 'a'.repeat(41) }, /"problem"/], [{ corrected: false }, /"corrected" is true or not there/], [{ asked: true, proof: `${URL}/issues/1` }, /come together/], [{ work: 'asked' }, /come together/], [{ more: 1 }, /"more" is not a field/]]) {
      put(fx.repo, SIGNALS, bad(over));
      refused(check(fx), why);
    }
    for (const [text, why] of [['{', /:1: it is not JSON/], ['[]', /:1: it is not a JSON object/], ['null', /not a JSON object/], [file(signal(), signal()), /:2: the same signal as line 1/]]) {
      put(fx.repo, SIGNALS, text);
      refused(check(fx), why);
    }
  });

  // SigCheck / edge
  it('should not look at a row when it was on main before', () => {
    const fx = fixture();
    assert.equal(passed(check(fx)).signals, 0);
    put(fx.repo, LOG, get(fx.repo, LOG) + row('2026-01-01', 'nut/zero', 1));
    refused(check(fx), /2026-01-01 nut\/zero has 1 findings and 0 lines/);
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
      const reasons = refused(add({ entries: [ENTRIES[0], { ...ENTRIES[1], text: `see ${text}` }] }), /F2: private text: /);
      assert.ok(!reasons.join().includes(text), text);
    }
  });

  // SigPriv / edge
  it('should name file and line and not show the value when check finds private text', () => {
    const fx = fixture();
    for (const text of BAD) {
      put(fx.repo, SIGNALS, file(signal(), signal({ finding: 'F2', text })));
      const reasons = refused(fx.signals('check'), /^docs\/retro\/signals\.jsonl:2: private text: /m);
      assert.ok(!reasons.join().includes(text), text);
    }
  });

  // SigPriv / happy
  it('should take the line when it has a public link and a path of the repo', () => {
    const fx = fixture();
    put(fx.repo, SIGNALS, file(signal({ text: `see ${URL}/issues/4 and skills/alpha/SKILL.md` })));
    assert.equal(passed(fx.signals('check')).signals, 1);
  });
});
