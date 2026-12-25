// Tests for table.mjs: the skill hash, the score table and the compare (unit and fuzz, ADR 0035).
// Run: node --test tools/exam/table.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildTable, caseScore, compareTables, hashSkill, isOlder, isUnstable } from './table.mjs';

const near = (got, want, label) => assert.ok(Math.abs(got - want) < 1e-3, `${label ?? ''} got ${got}, want ${want}`);
const runs = (...scores) => scores.map(score => ({ score, passed: score === 1 }));
const file = (path, text) => ({ path, data: Buffer.from(text) });

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FILES = Object.freeze([file('skills/a/SKILL.md', 'one, see `rules/r.md`'), file('skills/a/lib/x.mjs', 'two'), file('rules/r.md', 'rule')]);
const hash = (files = FILES) => hashSkill('a', files);

describe('the hash of the scores that main has', () => {
  // OldData / edge
  it('should be the same value when the text of the skill and its rule are the same', () => {
    const files = [['skills/a/SKILL.md', 'See rules/r.md.\n'], ['skills/a/x.mjs', 'code\n'], ['rules/r.md', 'rule\n'], ['rules/other.md', 'x\n']];
    assert.equal(hashSkill('a', files.map(([path, text]) => ({ path, data: Buffer.from(text) }))), '6400b6a75c5059b62ebcbb05c076fa72d332629f51182eb284fc28c06e577476');
  });
});

describe('skill hash', () => {
  // Proof / happy
  it('should give 64 hex characters that stay the same when nothing changed', () => {
    assert.match(hash(), /^[0-9a-f]{64}$/);
    assert.equal(hash(FILES.map(f => file(f.path, f.data.toString()))), hash());
  });

  // Proof / fail
  it('should change when a byte of SKILL.md or of a linked rule changes, or that rule goes away', () => {
    const [skill, lib, rule] = FILES;
    const changed = {
      byte: [file(skill.path, 'onE, see `rules/r.md`'), lib, rule],
      rule: [skill, lib, file(rule.path, 'rulE')],
      removed: [skill, lib],
    };
    for (const [what, files] of Object.entries(changed)) assert.notEqual(hash(files), hash(), what);
  });

  // Proof / edge
  it('should change when bytes move from one file to the next', () => {
    const link = file('skills/a/SKILL.md', 'rules/1.md rules/2.md'), pair = (x, y) => hash([link, file('rules/1.md', x), file('rules/2.md', y)]);
    const all = [pair('ab', 'c'), pair('a', 'bc'), pair('abc', ''), pair('', 'abc')];
    assert.equal(new Set(all).size, all.length);
    assert.notEqual(hash([link, file('rules/1.md', 'rules/2.md')]), hash([link, file('rules/1.md', ''), file('rules/2.md', '')]));
  });

  // Proof / edge
  it('should stay the same when only files that the exam does not show change', () => {
    const outside = ['skills/a/more.md', 'skills/a/lib/y.mjs', 'skills/a/lib/SKILL.md', 'skills/a/x.test.mjs', 'skills/a/lib/y.test.py', 'skills/a/fixtures/f.md', 'skills/a/lib/fixtures/deep/f.md', 'skills/a/evals.json',
      'skills/b/SKILL.md', 'skills/ab/SKILL.md', 'rules/checks/c.md', 'rules/x.mjs', 'README.md'];
    for (const path of outside) assert.equal(hash([...FILES, file(path, 'noise')]), hash(), path);
    assert.equal(hash(FILES.map(f => (f.path === 'skills/a/lib/x.mjs' ? file(f.path, 'other') : f))), hash(), 'an edit of a script');
  });

  // LinkHash / happy
  it('should stay the same when a rule that SKILL.md does not link to changes', () => {
    const other = text => [...FILES, file('rules/other.md', text)];
    assert.equal(hash(other('one')), hash(other('two')));
    assert.equal(hash(other('one')), hash());
  });

  // LinkHash / fail
  it('should change when SKILL.md starts to link to a rule or that rule changes', () => {
    const linked = text => [file('skills/a/SKILL.md', 'see [x](../../rules/other.md)'), file('rules/other.md', text)];
    assert.notEqual(hash(linked('one')), hash(linked('two')));
    assert.notEqual(hash(linked('one')), hash(linked('one').slice(0, 1)));
  });

  // LinkHash / edge
  it('should count no rule when only its longer name, another file or another skill links to it', () => {
    const rule = file('rules/r.md', 'rule');
    const none = [
      [file('skills/a/SKILL.md', 'see rules/r.mdx and rules/rr.md and my-rules/r.md and r.md')],
      [file('skills/a/SKILL.md', 'nothing'), file('skills/a/more.md', 'rules/r.md')],
      [file('skills/a/SKILL.md', 'nothing'), file('skills/b/SKILL.md', 'rules/r.md')],
      [file('skills/a/other.md', 'rules/r.md')],
    ];
    for (const files of none) assert.equal(hash([...files, rule]), hash(files), files.map(f => f.data).join(' | '));
  });

  // Proof / edge
  it('should not depend on the file order when the files are random', () => {
    const rand = mulberry32(17);
    for (let i = 0; i < 150; i++) {
      const links = file('skills/a/SKILL.md', Array.from({ length: 8 }, (_, n) => `rules/r${n}.md`).join(' '));
      const files = [links, ...Array.from({ length: 1 + Math.floor(rand() * 8) }, (_, n) =>
        ({ path: rand() < 0.6 ? `rules/r${n}.md` : `skills/a/${'é_z.A'[n % 5]}${n}`, data: Buffer.from(Array.from({ length: Math.floor(rand() * 20) }, () => Math.floor(rand() * 256))) }))];
      const mixed = files.map(f => [rand(), f]).sort((x, y) => x[0] - y[0]).map(([, f]) => f);
      assert.equal(hash(mixed), hash(files));
      const at = Math.floor(rand() * files.length);
      const grown = files.map((f, n) => (n === at ? { ...f, data: Buffer.concat([f.data, Buffer.from([0])]) } : f));
      assert.equal(hash(grown) !== hash(files), files[at] === links || files[at].path.startsWith('rules/'), `one byte more in ${files[at].path}`);
    }
  });
});

describe('case scores', () => {
  // Run / happy
  it('should give the part of the runs that passed when some runs are only partly right', () => {
    near(caseScore(runs(1, 0, 1)), 2 / 3);
    near(caseScore([{ score: 0.5, passed: false }, { score: 1, passed: true }]), 0.5);
  });

  // Run / edge
  it('should call a case unstable only when its runs do not all pass or all fail', () => {
    assert.equal(isUnstable(runs(1, 0, 1)), true);
    assert.equal(isUnstable(runs(1, 1, 1)), false);
    assert.equal(isUnstable(runs(0, 0, 0)), false);
    assert.equal(isUnstable([{ score: 0.8, passed: true }, { score: 0.9, passed: true }]), false);
  });
});

const res = (skill, name, first, { hidden = false, second = null } = {}) => ({ skill, name, hidden, first, second });
const input = (over = {}) => ({
  commit: 'c0ffee', model: 'model-x', claudeVersion: '2.1.357', damage: null, costUsd: 1.25, skills: ['a'], hashes: { a: 'h-a' }, caseHashes: { a: 'c-a' },
  expected: { a: { practice: 2, hidden: 1 } },
  results: [res('a', 'p1', runs(1, 1, 1)), res('a', 'p2', runs(0, 0, 0)), res('a', 'velvet-otter', runs(1, 1, 1), { hidden: true })],
  ...over,
});

describe('score table', () => {
  // Run / happy
  it('should record the commit, the model, the version and a score per skill when all cases ran', () => {
    const t = buildTable(input());
    assert.deepEqual([t.commit, t.model, t.claudeVersion, t.damage, t.costUsd, t.complete], ['c0ffee', 'model-x', '2.1.357', null, 1.25, true]);
    assert.equal(t.version, 1);
    assert.deepEqual(t.skills.a, {
      hash: 'h-a', caseHash: 'c-a', noise: 0, practice: { score: 0.5, runs: 6, unstable: 0, cases: { p1: 1, p2: 0 } }, hidden: { score: 1, runs: 3, noise: 0 },
    });
  });

  // Hidden / fail
  it('should hold no hidden case name when the table is built', () => {
    assert.doesNotMatch(JSON.stringify(buildTable(input())), /velvet-otter/);
    const partial = buildTable(input({ expected: { a: { practice: 2, hidden: 2 } } }));
    assert.doesNotMatch(JSON.stringify(partial), /velvet-otter/);
  });

  // Run / edge
  it('should use both sets for the score and their distance for the noise when a case ran again', () => {
    const results = [res('a', 'p1', runs(1, 0, 1), { second: runs(1, 1, 1) }), res('a', 'p2', runs(1, 1, 1)), res('a', 'h', runs(1, 1, 1), { hidden: true })];
    const { complete, skills: { a } } = buildTable(input({ results }));
    assert.equal(complete, true);
    near(a.practice.score, (5 / 6 + 1) / 2, 'score');
    near(a.practice.cases.p1, 5 / 6, 'pass rate');
    assert.equal(a.practice.runs, 9);
    assert.equal(a.practice.unstable, 1);
    near(a.noise, 1 / 6, 'noise');
  });

  // Catch / edge
  it('should add up the moves of the cases when two of them move in opposite ways', () => {
    const results = [res('a', 'p1', runs(1, 0, 0), { second: runs(1, 1, 1) }), res('a', 'p2', runs(1, 1, 0), { second: runs(0, 0, 0) }), res('a', 'h', runs(1, 1, 1), { hidden: true })];
    near(buildTable(input({ results })).skills.a.noise, 2 / 3, 'noise');
  });

  // Catch / edge
  it('should give the hidden side its own noise when only a hidden case is unstable', () => {
    const results = [res('a', 'p1', runs(1, 1, 1)), res('a', 'p2', runs(1, 1, 1)), res('a', 'h', runs(1, 0, 1), { hidden: true, second: runs(1, 1, 1) })];
    const { a } = buildTable(input({ results })).skills;
    assert.equal(a.noise, 0);
    near(a.hidden.noise, 1 / 3, 'hidden noise');
  });

  // Run / edge
  it('should round the scores to 4 decimals when the mean does not end', () => {
    const { a } = buildTable(input({ expected: { a: { practice: 1, hidden: 1 } }, results: [res('a', 'p1', runs(1, 0, 1), { second: runs(1, 0, 1) }), res('a', 'h', runs(1, 1, 1), { hidden: true })] })).skills;
    assert.equal(a.practice.score, 0.6667);
  });

  // Partial / fail
  it('should not be complete when a case, a hidden case or a second set is missing', () => {
    const all = input().results;
    const partial = {
      'practice case': input({ results: all.slice(1) }),
      'hidden case': input({ results: all.slice(0, 2) }),
      'second set': input({ results: [res('a', 'p1', runs(1, 0, 1)), ...all.slice(1)] }),
      'second set of a hidden case': input({ results: [...all.slice(0, 2), res('a', 'h', runs(1, 0, 0), { hidden: true })] }),
      'a whole skill': input({ skills: ['a', 'b'], hashes: { a: 'h-a', b: 'h-b' }, expected: { a: { practice: 2, hidden: 1 }, b: { practice: 1, hidden: 1 } } }),
    };
    for (const [what, i] of Object.entries(partial)) assert.equal(buildTable(i).complete, false, what);
  });

  // Partial / edge
  it('should not be complete when the hidden cases were not run', () => {
    const t = buildTable(input({ expected: { a: { practice: 2, hidden: null } }, results: input().results.slice(0, 2) }));
    assert.equal(t.complete, false);
    assert.equal(t.skills.a.hidden, null);
    assert.equal(t.skills.a.practice.score, 0.5);
  });

  // Partial / edge
  it('should give a null score when a skill has no result', () => {
    const t = buildTable(input({ results: [] }));
    assert.equal(t.complete, false);
    assert.deepEqual(t.skills.a.practice, { score: null, runs: 0, unstable: 0, cases: {} });
    assert.equal(t.skills.a.noise, 0);
  });

  // Partial / edge
  it('should not be complete when there is no skill or a side of a skill has no case at all', () => {
    const [practice, , hidden] = input().results;
    const none = {
      'no skill': { skills: [], results: [] },
      'no practice case': { results: [hidden], expected: { a: { practice: 0, hidden: 1 } } },
      'no hidden case': { results: [practice], expected: { a: { practice: 1, hidden: 0 } } },
    };
    for (const [what, over] of Object.entries(none)) assert.equal(buildTable(input(over)).complete, false, what);
  });

  // HidOnce / happy
  it('should be complete with no hidden score when only the practice cases were asked for', () => {
    const practice = input().results.slice(0, 2);
    const t = buildTable(input({ practiceOnly: true, results: practice }));
    assert.deepEqual([t.practiceOnly, t.complete, t.skills.a.hidden, t.skills.a.practice.score], [true, true, null, 0.5]);
    assert.equal(buildTable(input({ practiceOnly: true })).skills.a.hidden, null, 'a hidden result of an older run is not shown');
    assert.equal(Object.hasOwn(buildTable(input()), 'practiceOnly'), false);
  });

  // HidOnce / fail
  it('should not be complete when a practice case is missing or was not asked again in a practice exam', () => {
    const [p1, p2] = input().results;
    const flaky = res('a', 'p2', runs(1, 0, 1));
    for (const results of [[p1], [p1, flaky], []]) assert.equal(buildTable(input({ practiceOnly: true, results })).complete, false);
    assert.equal(buildTable(input({ practiceOnly: true, results: [], expected: { a: { practice: 0, hidden: 1 } } })).complete, false);
    assert.equal(buildTable(input({ practiceOnly: true, results: [p1, { ...flaky, second: runs(1, 1, 1) }] })).complete, true);
    assert.equal(buildTable(input({ practiceOnly: true, results: [p1, p2, res('a', 'h', runs(1, 0, 1), { hidden: true })] })).complete, true, 'an open hidden case does not count');
  });
});

const skillOf = ({ practice = 1, hidden = 1, noise = 0, cases = { p1: 1 } } = {}) =>
  ({ hash: 'h', noise, practice: { score: practice, runs: 30, unstable: 0, cases }, hidden: { score: hidden, runs: 30, noise } });
const tableOf = (skills, over = {}) => ({ version: 1, commit: 'c', model: 'model-x', claudeVersion: '2.1.357', damage: null, complete: true, costUsd: 1, skills, ...over });
/** The compare of one skill: base is the baseline side, now the new side. */
const one = (now, base) => { const r = compareTables(tableOf({ a: skillOf(now) }), tableOf({ a: skillOf(base) })); return { ok: r.ok, errors: r.errors, ...r.skills.a }; };

describe('comparing two tables', () => {
  // OldText / edge
  it('should tell the older minor version by its numbers when the texts sort the other way', () => {
    assert.deepEqual([['2.9.1', '2.10.0'], ['2.10.0', '2.9.1'], ['2.1.357', '2.1.400'], ['1.9.0', '2.0.0']].map(([a, b]) => isOlder(a, b)), [true, false, false, true]);
  });

  const practiceNow = now => tableOf({ a: { ...skillOf(now), hidden: null } }, { practiceOnly: true });

  // HidOnce / happy
  it('should compare the practice side only when both sides ask for it', () => {
    const base = tableOf({ a: skillOf({ practice: 0.5, cases: { p1: 0.5 } }) });
    const r = compareTables(practiceNow({ practice: 1 }), base, { practiceOnly: true });
    assert.deepEqual([r.ok, r.skills.a.result, r.skills.a.practice, r.skills.a.hidden], [true, 'higher', [0.5, 1], null]);
    const low = compareTables(practiceNow({ practice: 0.2 }), base, { practiceOnly: true });
    assert.deepEqual([low.ok, low.skills.a.result], [false, 'lower']);
    const full = compareTables(tableOf({ a: skillOf({ hidden: 0 }) }), tableOf({ a: skillOf() }), { practiceOnly: true });
    assert.deepEqual([full.skills.a.result, full.skills.a.hidden], ['same', null], 'a hidden score that is there is not looked at');
  });

  // HidOnce / fail
  it('should refuse a practice table when the whole exam is compared', () => {
    const full = tableOf({ a: skillOf() });
    for (const [now, base] of [[practiceNow(), full], [full, practiceNow()]]) {
      const r = compareTables(now, base);
      assert.equal(r.ok, false);
      assert.match(r.errors.join(), /practice results only/);
      assert.deepEqual(r.skills, {});
    }
  });

  // Catch / happy
  it('should say lower when the practice or the hidden score fell by more than the noise', () => {
    const practice = one({ practice: 0.5, cases: { p1: 1 } }, { practice: 1, noise: 0.25 });
    assert.equal(practice.result, 'lower');
    assert.equal(practice.ok, false);
    assert.deepEqual(practice.practice, [1, 0.5]);
    assert.equal(practice.noise, 0.25);
    const hidden = one({ hidden: 0.5 }, { hidden: 1, noise: 0.25 });
    assert.equal(hidden.result, 'lower');
    assert.deepEqual(hidden.hidden, [1, 0.5]);
  });

  // Catch / happy
  it('should say higher when the practice score rose by more than the noise', () => {
    const r = one({ practice: 1 }, { practice: 0.5, noise: 0.25, cases: { p1: 0.5 } });
    assert.equal(r.result, 'higher');
    assert.equal(r.ok, true);
    assert.equal(one({ practice: 1, hidden: 0 }, { practice: 0.5, hidden: 1, cases: { p1: 0.5 } }).result, 'lower', 'a hidden fall wins over a practice rise');
  });

  // Catch / edge
  it('should say same when the change is exactly the noise', () => {
    for (const [now, base, noise] of [[0.75, 1, 0.25], [0.7, 0.8, 0.1], [0.8, 0.9, 0.1], [0.8333, 1, 0.1667], [0.4, 0.3, 0.1], [0.8, 0.7, 0.1]]) {
      const r = one({ practice: now }, { practice: base, noise });
      assert.equal(r.result, 'same', `${base} -> ${now} with noise ${noise}`);
      assert.equal(r.ok, true);
    }
    assert.equal(one({ hidden: 0.7 }, { hidden: 0.8, noise: 0.1 }).result, 'same');
  });

  // Catch / edge
  it('should say same when one run of a stable case fails', () => {
    const stable = skillOf(), once = skillOf({ practice: 0.9667 }), twice = skillOf({ practice: 0.9333 });
    const tableWith = a => ({ ...buildTable(input()), skills: { a } });
    assert.equal(compareTables(tableWith(once), tableWith(stable)).skills.a.result, 'same');
    assert.equal(compareTables(tableWith(twice), tableWith(stable)).skills.a.result, 'lower');
    assert.equal(compareTables(tableWith(skillOf({ hidden: 0.9667 })), tableWith(stable)).skills.a.result, 'same');
  });

  // Catch / fail
  it('should say lower when half of the runs of one case are only partly right', () => {
    const table = p1 => buildTable(input({ expected: { a: { practice: 3, hidden: 1 } }, results: [p1, ...['p2', 'p3'].map(n => res('a', n, runs(1, 1, 1))), res('a', 'h', runs(1, 1, 1), { hidden: true })] }));
    const part = { score: 2 / 3, passed: false }, pass = { score: 1, passed: true };
    const now = table(res('a', 'p1', [part, pass, part], { second: [pass, part, pass] }));
    assert.equal(compareTables(now, table(res('a', 'p1', runs(1, 1, 1)))).skills.a.result, 'lower');
  });

  // Proof / fail
  it('should refuse the compare when the cases changed after the baseline', () => {
    const now = buildTable(input({ caseHashes: { a: 'other' } }));
    const r = compareTables(now, buildTable(input()));
    assert.equal(r.ok, false);
    assert.match(r.errors.join(' '), /cases of a/);
    assert.deepEqual(r.skills, {});
  });

  // Catch / edge
  it('should use the noise of the baseline when the new table has more noise', () => {
    assert.equal(one({ practice: 0.75, noise: 1 }, { practice: 1, noise: 0 }).result, 'lower');
  });

  // Catch / fail
  it('should say lower and list the case when a case that always passed now passes 1 of 3 or less', () => {
    for (const rate of [0, 0.3333, 1 / 3]) {
      const r = one({ practice: 0.9, cases: { p1: rate, p2: 1 } }, { practice: 1, noise: 0.5, cases: { p1: 1, p2: 1 } });
      assert.equal(r.result, 'lower', String(rate));
      assert.deepEqual(r.dropped, ['p1']);
    }
  });

  // Catch / edge
  it('should not list a case when it still passes half of its runs or did not always pass before', () => {
    const r = one({ practice: 0.9, cases: { p1: 0.5, p2: 0 } }, { practice: 1, noise: 0.5, cases: { p1: 1, p2: 0.6667 } });
    assert.equal(r.result, 'same');
    assert.deepEqual(r.dropped, []);
  });

  // Model / fail
  it('should refuse the compare when the models or the minor versions differ', () => {
    const skills = { a: skillOf() };
    for (const [over, word] of [[{ model: 'model-y' }, /model/i], [{ claudeVersion: '2.2.357' }, /2\.2\.357/], [{ claudeVersion: '3.1.357' }, /3\.1\.357/], [{ claudeVersion: '2.10.357' }, /2\.10\.357/]]) {
      const r = compareTables(tableOf(skills, over), tableOf(skills));
      assert.equal(r.ok, false);
      assert.deepEqual(r.skills, {});
      assert.match(r.errors.join('\n'), word);
    }
  });

  // Model / edge
  it('should compare when only the patch version differs', () => {
    const skills = { a: skillOf() };
    const r = compareTables(tableOf(skills, { claudeVersion: '2.1.9' }), tableOf(skills));
    assert.deepEqual(r.errors, []);
    assert.equal(r.skills.a.result, 'same');
  });

  // Partial / fail
  it('should refuse the compare when either table is not complete', () => {
    const skills = { a: skillOf() }, half = tableOf(skills, { complete: false });
    for (const [t, b] of [[half, tableOf(skills)], [tableOf(skills), half]]) {
      const r = compareTables(t, b);
      assert.equal(r.ok, false);
      assert.deepEqual(r.skills, {});
      assert.match(r.errors.join('\n'), /complete/);
    }
  });

  // Baseline / fail
  it('should refuse the compare and name the skill when the baseline does not have it', () => {
    const r = compareTables(tableOf({ a: skillOf(), gamma: skillOf() }), tableOf({ a: skillOf() }));
    assert.equal(r.ok, false);
    assert.deepEqual(r.skills, {});
    assert.match(r.errors.join('\n'), /gamma/);
  });

  // Baseline / edge
  it('should leave a skill out when only the baseline has it', () => {
    const r = compareTables(tableOf({ a: skillOf() }), tableOf({ a: skillOf(), b: skillOf() }));
    assert.equal(r.ok, true);
    assert.deepEqual(Object.keys(r.skills), ['a']);
  });

  // Catch / edge
  it('should always say same when a random table is compared with itself', () => {
    const rand = mulberry32(16);
    const someRuns = () => Array.from({ length: 3 }, () => { const score = Math.round(rand() * 4) / 4; return { score, passed: score >= 0.5 }; });
    for (let i = 0; i < 200; i++) {
      const skills = ['a', 'b', 'c'].slice(0, 1 + Math.floor(rand() * 3));
      const results = skills.flatMap(s => ['p1', 'p2', 'p3', 'h1'].map(n => {
        const first = someRuns();
        return res(s, n, first, { hidden: n === 'h1', second: isUnstable(first) ? someRuns() : null });
      }));
      const t = buildTable(input({ skills, results, hashes: Object.fromEntries(skills.map(s => [s, `h-${s}`])), expected: Object.fromEntries(skills.map(s => [s, { practice: 3, hidden: 1 }])) }));
      assert.equal(t.complete, true, JSON.stringify(results));
      const r = compareTables(t, structuredClone(t));
      assert.equal(r.ok, true);
      assert.deepEqual(Object.keys(r.skills).sort(), skills);
      for (const s of skills) assert.deepEqual([r.skills[s].result, r.skills[s].dropped], ['same', []], JSON.stringify(t.skills[s]));
    }
  });
});
