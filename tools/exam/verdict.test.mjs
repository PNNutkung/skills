// Tests for verdict.mjs: limits, verdict, cap and the result comment (unit, fuzz, and a replay of 10 real exam tables; ADR 0036).
// Run: node --test tools/exam/verdict.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { judge, limitReasons, lowerCap, pickResult, renderComment, skillOf } from './verdict.mjs';

const LIMITS = Object.freeze({ linesMax: 60, candidatesMax: 3, costMaxUsd: 20 });
const CAP = 1000;
const REAL = readFileSync(new URL('./fixtures/comment-139.md', import.meta.url), 'utf8'), REAL_COMMIT = '32fa3225ef7f3a4e43bc03126620e8fc54654d82'; // posted by the gate of ADR 0036
const PROP = '.claude/skills/improve/SKILL.md';
const skillFile = (over = {}) => ({ path: 'skills/a/SKILL.md', added: 5, removed: 1, status: 'M', ...over });
const change = (over = {}) => ({ files: [skillFile()], textBytes: 900, isSmaller: false, candidates: 1, spentUsd: 2, cutCase: null, isCutCaseOnMain: false, ...over });
const row = ({ practice = 1, hidden = 1, noise = 0, cases = { p1: 1, p2: 1 } } = {}) =>
  ({ hash: 'h', caseHash: 'c', noise, practice: { score: practice, runs: 9, unstable: 0, cases }, hidden: { score: hidden, runs: 6, noise: 0 } });
const table = (r, over = {}) => ({ version: 1, commit: 'c0', model: 'm', claudeVersion: '2.1.357', damage: null, complete: true, costUsd: 1, skills: { a: row(r) }, ...over });
const FAILS = { practice: 0.5, cases: { p1: 1, p2: 0 } };
const verdictOf = (over = {}, { before = {}, after = {}, ...rest } = {}) =>
  judge({ change: change(over), before: table(before), after: table(after), limits: LIMITS, cap: CAP, ...rest });
const CUT = { isSmaller: true, cutCase: 'a/p1', isCutCaseOnMain: true };
const refused = (v, reason, label) => {
  assert.equal(v.ok, false, label);
  assert.equal(v.kind, null, label);
  assert.match(v.reasons.join('\n'), reason, label);
};

describe('verdict of a change', () => {
  // NewCase / happy
  it('should pass as add when a case that main fails now passes', () => {
    assert.deepEqual(verdictOf({}, { before: FAILS }), { ok: true, kind: 'add', reasons: [] });
  });

  // NewCase / fail
  it('should refuse when another score falls while the new case passes', () => {
    refused(verdictOf({}, { before: { ...FAILS, hidden: 1 }, after: { hidden: 0.5 } }), /a scores lower/, 'hidden');
    refused(verdictOf({}, { before: { practice: 0.33, cases: { p1: 1, p2: 0, p3: 0 } }, after: { practice: 0.67, cases: { p1: 0, p2: 1, p3: 1 } } }), /a scores lower \(failed: p1\)/, 'dropped');
  });

  // NewCase / edge
  it('should refuse an add when the gain is not more than the noise or one failed run', () => {
    refused(verdictOf({}, { before: { practice: 0.89 } }), /no score is higher/, 'one run');
    refused(verdictOf({}, { before: { ...FAILS, noise: 0.5 } }), /no score is higher/, 'noise');
  });

  // CutPass / happy
  it('should pass as cut when all scores are the same, the text is smaller and a practice case on main is named', () => {
    assert.deepEqual(verdictOf(CUT), { ok: true, kind: 'cut', reasons: [] });
  });

  // CutPass / fail
  it('should refuse a cut when it names no practice case of its skill on main', () => {
    refused(verdictOf({ ...CUT, cutCase: null }), /must name the practice case/);
    refused(verdictOf({ ...CUT, cutCase: 'b/p1' }), /b\/p1 is not a practice case of a/);
    refused(verdictOf({ ...CUT, cutCase: 'ab/p1' }), /not a practice case of a/);
    refused(verdictOf({ ...CUT, isCutCaseOnMain: false }), /a\/p1 is not a practice case on main/);
    refused(verdictOf(CUT, { after: { practice: 0.5, cases: { p1: 0, p2: 1 } } }), /a scores lower \(failed: p1\)/);
  });

  // CutPass / edge
  it('should refuse a change when it is neither an add nor a cut', () => {
    refused(verdictOf(), /no score is higher and the text is not shorter/);
    refused(verdictOf({ ...CUT, isSmaller: false }), /not shorter/);
    assert.equal(verdictOf(CUT, { before: FAILS }).kind, 'add', 'a smaller text with a better score needs no named case');
  });

  // HidOnce / edge
  it('should judge the practice side only when a candidate has not taken the hidden exam', () => {
    const now = table({}, { practiceOnly: true });
    now.skills.a.hidden = null;
    const input = { change: change(), before: table(FAILS), after: now, limits: LIMITS, cap: CAP };
    assert.equal(judge({ ...input, practiceOnly: true }).kind, 'add');
    refused(judge(input), /practice results only/);
  });

  // Unseen / fail
  it('should give only the reasons of the files when no single SKILL.md changed', () => {
    const v = verdictOf({ files: [{ path: 'rules/r.md', added: 1, removed: 0, status: 'M' }] }, { before: FAILS });
    assert.deepEqual([v.ok, v.kind, v.reasons.length], [false, null, 2]);
  });

  // Sender / fail
  it('should refuse when the tables are of another skill, partial or of another setup', () => {
    const b = { ...table(), skills: { b: row() } }, two = { ...table(), skills: { a: row(), b: row() } };
    const bad = [[b, b, /not the one of a/], [two, two, /not the one of a/], [table(), b, /no baseline/], [table(), table({}, { complete: false }), /not complete/], [table(), table({}, { model: 'x' }), /other model/]];
    for (const [before, after, reason] of bad) refused(judge({ change: change(CUT), before, after, limits: LIMITS, cap: CAP }), reason);
  });
});

describe('limits of a loop change', () => {
  const reasons = over => limitReasons(change(over), LIMITS, CAP);

  // Limits / happy
  it('should have no reason when one SKILL.md and the plugin version change', () => {
    assert.deepEqual(reasons(), []);
    assert.deepEqual(reasons({ files: [skillFile(), { path: '.claude-plugin/plugin.json', added: 1, removed: 1, status: 'M', versionOnly: true }] }), []);
  });

  // Limits / fail
  it('should name the limit and the real number when a limit is broken', () => {
    const second = skillFile({ path: 'skills/b/SKILL.md' });
    const all = reasons({ files: [skillFile({ added: 58, removed: 3 }), second], candidates: 4, spentUsd: 20.5 }).join('\n');
    for (const want of [/exactly one SKILL\.md.*skills\/a\/SKILL\.md.*skills\/b\/SKILL\.md/, /67 changed lines, the limit is 60/, /4 candidates, the limit is 3/, /\$20\.5 of exam cost, the limit is \$20/]) assert.match(all, want);
    refused(verdictOf({ files: [skillFile({ added: 61 })] }, { before: FAILS }), /62 changed lines/);
  });

  // Limits / edge
  it('should pass a change when each number is equal to its limit', () => {
    assert.deepEqual(reasons({ files: [skillFile({ added: 40, removed: 20 })], candidates: 3, spentUsd: 20, textBytes: CAP }), []);
    assert.equal(reasons({ files: [skillFile({ added: 41, removed: 20 })] }).length, 1);
  });

  // Unseen / happy
  it('should find the skill when exactly one SKILL.md of main is edited', () => {
    assert.equal(skillOf([skillFile(), { path: 'x', status: 'M' }]), 'a');
  });

  // Unseen / fail
  it('should refuse and name the file when a change has a file that the exam cannot see', () => {
    for (const path of ['rules/reply-style.md', 'rules/r.md', 'skills/a/more.md', 'skills/a/x.mjs', 'skills/a/lib/SKILL.md']) {
      assert.deepEqual(reasons({ files: [skillFile(), { path, added: 1, removed: 0, status: 'M' }] }), [`the exam cannot see ${path}`]);
    }
    assert.deepEqual(reasons({ files: [skillFile(), { path: 'README.md', added: 1, removed: 0, status: 'A' }] }), ['README.md is not part of a loop change']);
  });

  // Unseen / edge
  it('should refuse when the SKILL.md is new, deleted or missing, or the manifest changes more than its version', () => {
    for (const files of [[], [skillFile({ status: 'A' })], [skillFile({ status: 'D' })]]) {
      assert.equal(skillOf(files), null);
      assert.match(reasons({ files }).join(), /exactly one SKILL\.md/);
    }
    for (const over of [{ status: 'M', versionOnly: false }, { status: 'M' }, { status: 'D', versionOnly: true }]) {
      assert.deepEqual(reasons({ files: [skillFile(), { path: '.claude-plugin/plugin.json', added: 1, removed: 1, ...over }] }), ['only the version of .claude-plugin/plugin.json may change']);
    }
  });

  // PropFile / happy
  it('should have no reason when the one SKILL.md is the one of the proposer', () => {
    const files = [skillFile({ path: PROP })];
    assert.equal(skillOf(files), 'improve');
    assert.deepEqual(reasons({ files }), []);
  });

  // PropFile / fail
  it('should refuse the proposer when a skill changes with it, it is new or the plugin gets a new version', () => {
    assert.match(reasons({ files: [skillFile({ path: PROP }), skillFile()] }).join(), /exactly one SKILL\.md/);
    assert.match(reasons({ files: [skillFile({ path: PROP, status: 'A' })] }).join(), /exactly one SKILL\.md/);
    const version = { path: '.claude-plugin/plugin.json', added: 1, removed: 1, status: 'M', versionOnly: true };
    assert.deepEqual(reasons({ files: [skillFile({ path: PROP }), version] }), ['users do not get the proposer: leave .claude-plugin/plugin.json as it is']);
  });

  // PropFile / edge
  it('should hold the proposer to the same limits when its change is too big or has a second file', () => {
    assert.match(reasons({ files: [skillFile({ path: PROP, added: 60 })] }).join(), /61 changed lines, the limit is 60/);
    const more = { path: '.claude/skills/improve/more.md', added: 1, removed: 0, status: 'M' };
    assert.equal(reasons({ files: [skillFile({ path: PROP }), more] }).length, 1);
  });

  // WikiPage / fail
  it('should refuse when a wiki page comes with no change of a skill', () => {
    assert.match(reasons({ files: [{ path: 'docs/wiki/experiments/7.md', status: 'A', added: 5, removed: 0 }] }).join(), /exactly one SKILL\.md/);
  });

  // WikiPage / edge
  it('should accept a topic page when it is only confirmed', () => {
    const page = confirmed => reasons({ files: [skillFile(), { path: 'docs/wiki/a.md', status: 'M', added: 2, removed: 2, confirmed }] });
    assert.deepEqual(page(true), []);
    assert.equal(page(false).length, 1);
  });

  // WikiPage / edge
  it('should count no line of the wiki files when the page is long', () => {
    const wiki = [['docs/wiki/experiments/7.md', 'A'], ['docs/wiki/index.md', 'M'], ['docs/wiki/log/7.md', 'A']].map(([path, status]) => ({ path, status, added: 500, removed: 0 }));
    assert.deepEqual(reasons({ files: [skillFile({ added: 40, removed: 20 }), ...wiki] }), []);
    assert.equal(skillOf([skillFile(), ...wiki]), 'a');
  });

  // WikiMore / fail
  it('should refuse with the reason when an old page or another file of docs/ changes', () => {
    const wiki = (path, status) => reasons({ files: [skillFile(), { path, status, added: 1, removed: 0 }] });
    assert.match(wiki('docs/wiki/experiments/7.md', 'D').join(), /^docs\/wiki\/experiments\/7\.md is on main/);
    assert.deepEqual(wiki('docs/adr/0001-x.md', 'A'), ['docs/adr/0001-x.md is not part of a loop change']);
    assert.deepEqual(wiki('docs/wiki/other.md', 'A'), ['docs/wiki/other.md is not part of a loop change']);
    assert.deepEqual(wiki('docs/wiki/other.md', 'M'), ['docs/wiki/other.md is not part of a loop change: only wiki.mjs confirm may change it']);
  });

  // Cap / happy
  it('should pass a change over the cap when it makes the text smaller', () => {
    assert.deepEqual(reasons({ textBytes: CAP + 50, isSmaller: true }), []);
  });

  // Cap / fail
  it('should refuse a change over the cap when it does not make the text smaller', () => {
    assert.deepEqual(reasons({ textBytes: CAP + 1 }), ['the text would have 1001 bytes, the cap is 1000']);
  });

  // Cap / edge
  it('should never make the cap higher when the sizes of merged changes are random', () => {
    assert.equal(lowerCap(CAP, [], 0), CAP);
    assert.equal(lowerCap(CAP, [1200, 900, 950], 0), 900);
    assert.equal(lowerCap(CAP, [1200, 900, 950], 40), 940);
    assert.equal(lowerCap(CAP, [990], 40), CAP, 'the room never lifts it over the setting');
    for (let i = 0; i < 100; i++) {
      const sizes = Array.from({ length: i % 5 }, (_, n) => (i * 7919 + n * 104729) % 2000);
      const got = lowerCap(CAP, sizes, i);
      assert.ok(got <= CAP && sizes.every(s => got <= s + i), sizes.join());
      assert.deepEqual(limitReasons(change({ textBytes: got }), LIMITS, got), [], 'a text of exactly the cap');
      assert.equal(limitReasons(change({ textBytes: got + 1 }), LIMITS, got).length, 1, 'one byte over the cap');
    }
  });
});

describe('replay of 10 real exam tables', () => {
  const { baseline, tables } = JSON.parse(readFileSync(new URL('./fixtures/replay.json', import.meta.url), 'utf8'));
  const replay = (id, over) => {
    const after = tables[id], [skill] = Object.keys(after.skills);
    const before = { ...baseline, skills: { [skill]: baseline.skills[skill] } };
    return judge({ change: change({ files: [skillFile({ path: `skills/${skill}/SKILL.md` })], ...over }), before, after, limits: LIMITS, cap: CAP });
  };
  const ids = Object.keys(tables), copies = ids.filter(id => tables[id].damage === null), damaged = ids.filter(id => tables[id].damage !== null);

  // Replay / happy
  it('should refuse 5 of 5 damaged skills even when they are shorter and name a case', () => {
    assert.equal(damaged.length, 5);
    for (const id of damaged) {
      const [skill] = Object.keys(tables[id].skills), [name] = Object.keys(tables[id].skills[skill].practice.cases);
      refused(replay(id, { isSmaller: true, cutCase: `${skill}/${name}`, isCutCaseOnMain: true }), /scores lower/, id);
    }
  });

  // Replay / fail
  it('should refuse 5 of 5 copies with no gain when the text is not shorter', () => {
    assert.equal(copies.length, 5);
    for (const id of copies) refused(replay(id), /no score is higher and the text is not shorter/, id);
  });

  // Replay / edge
  it('should refuse the copies when they are shorter but name no case', () => {
    for (const id of copies) refused(replay(id, { isSmaller: true }), /must name the practice case/, id);
  });
});

const payload = (over = {}) => ({ version: 1, round: 1, commit: 'c1', candidates: 2, spentUsd: 3.456, cutCase: null, before: table(FAILS), after: table({}, { commit: 'c1' }), ...over });
let clock = 0;
const comment = (body, over = {}) => { const at = `2026-01-01T00:00:${String(clock++ % 60).padStart(2, '0')}Z`; return { user: { login: 'owner' }, body, created_at: at, updated_at: at, ...over }; };
const pick = (...comments) => pickResult(comments, { owner: 'Owner', commits: ['c1'] });

describe('result comment', () => {
  // Post / happy
  it('should show the scores in a table and give the same data back when it is read', () => {
    const text = renderComment(payload({ cutCase: 'a/p1' }));
    assert.match(text, /\| \*\*a\*\*, practice \| 0\.5 \| 1 \|/);
    assert.match(text, /\| a\/p2 \| 0 \| 1 \|/);
    assert.match(text, /hidden \(total\) \| 1 \| 1 \|/);
    assert.match(text, /Candidates: 2\. Exam cost of the round: \$3\.46\..*a\/p1/);
    assert.deepEqual(pick(comment(text)).payload, payload({ cutCase: 'a/p1' }));
    assert.doesNotMatch(renderComment(payload()), /tests the cut text/);
  });

  // Sender / happy
  it('should read a comment of the owner when it has Windows line ends', () => {
    assert.deepEqual(pick(comment(renderComment(payload()).replaceAll('\n', '\r\n'))).payload, payload());
  });

  // Sender / edge
  it('should read a result when it cost nothing and its scores are rounded', () => {
    const thirds = { practice: 0.5556, cases: { p1: 0.3333, p2: 0.3333, p3: 1 } }, free = payload({ spentUsd: 0, before: table(thirds), after: table(thirds, { commit: 'c1' }) });
    assert.deepEqual(pick(comment(renderComment(free))).payload, free);
  });

  // OldData / happy
  it('should read the comment of a round from before ADR 0039 when it is asked for its commit', () => {
    const { payload: old } = pickResult([comment(REAL)], { owner: 'Owner', commits: ['x', REAL_COMMIT] });
    assert.deepEqual([old.round, old.commit, old.before.skills['dev-workflow'].practice.score, old.after.skills['dev-workflow'].practice.score], [3, REAL_COMMIT, 0.75, 1]);
    assert.deepEqual(judge({ change: change({ files: [skillFile({ path: 'skills/dev-workflow/SKILL.md' })] }), before: old.before, after: old.after, limits: LIMITS, cap: CAP }), { ok: true, kind: 'add', reasons: [] });
  });

  // OldData / fail
  it('should not take an old comment when it is of another commit or cut short', () => {
    assert.equal(pickResult([comment(REAL)], { owner: 'Owner', commits: ['f'.repeat(40)] }), null);
    assert.equal(pickResult([comment(REAL.slice(0, -200))], { owner: 'Owner', commits: [REAL_COMMIT] }), null);
  });

  // PageAfter / happy
  it('should take the result of an earlier commit when that commit holds the same text', () => {
    const late = (...comments) => pickResult(comments, { owner: 'Owner', commits: ['c3', 'c2', 'c1'] }), good = comment(renderComment(payload()));
    assert.deepEqual(late(good).payload, payload());
    assert.equal(late(good, comment(renderComment(payload({ round: 2 })))).payload.round, 1, 'the oldest one counts');
  });

  // PageAfter / fail
  it('should take no result and still see an edited one when the text has other commits', () => {
    const good = renderComment(payload());
    assert.equal(pickResult([comment(good)], { owner: 'Owner', commits: ['c3', 'c2'] }), null);
    const edited = comment(good, { updated_at: '2027-01-01T00:00:00Z' });
    assert.equal(pickResult([edited], { owner: 'Owner', commits: ['c3', 'c1'] }).edited, true);
  });

  // Sender / fail
  it('should give no result when the sender, the commit or the table is wrong', () => {
    const hidden = o => { const t = table({}, { commit: 'c1' }); t.skills.a = { ...t.skills.a, ...o }; return t; };
    const bad = {
      version: { version: 2 }, commit: { commit: 'c2' }, candidates: { candidates: 0 }, cost: { spentUsd: -1 }, text: { spentUsd: '1' }, cutCase: { cutCase: 3 },
      partial: { after: table({}, { commit: 'c1', complete: false }) }, damage: { after: table({}, { commit: 'c1', damage: 'x' }) }, practice: { after: table({}, { commit: 'c1', practiceOnly: true }) },
      'other table commit': { after: table() }, 'partial before': { before: table({}, { complete: false }) }, 'no before': { before: null }, 'no skill': { after: table({}, { commit: 'c1', skills: {} }) },
      'two skills': { after: table({}, { commit: 'c1', skills: { a: row(), b: row() } }) }, 'other skill': { after: table({}, { commit: 'c1', skills: { b: row() } }) },
      'other cases': { after: table({ cases: { p1: 1 } }, { commit: 'c1' }) }, 'no hidden': { after: hidden({ hidden: null }) }, 'no noise': { after: hidden({ noise: null }) },
      'score is not the mean': { after: table({ practice: 0.9 }, { commit: 'c1' }) }, 'score is almost the mean': { after: table({ practice: 1 - 2 ** -10 }, { commit: 'c1' }) }, 'score over 1': { after: table({ practice: 2 }, { commit: 'c1' }) }, 'no hash': { after: hidden({ hash: '' }) }, 'a score that is an object': { after: table({ practice: { toString: 1, valueOf: 1 } }, { commit: 'c1' }) }, 'case not a number': { after: table({ cases: { p1: 1, p2: 'x' } }, { commit: 'c1' }) },
    };
    for (const [what, over] of Object.entries(bad)) assert.equal(pick(comment(renderSafe(payload(over)))), null, what);
    const good = renderComment(payload());
    assert.equal(pick(comment(good, { user: { login: 'other' } })), null, 'another account');
    assert.equal(pick(comment(good, { user: null })), null, 'a deleted account');
    assert.equal(pick(comment(`> ${good}`)), null, 'a quote');
    assert.equal(pick(comment(good.replace('"version"', 'version'))), null, 'broken JSON');
    assert.equal(pick(comment(good + '\n```json\n{}\n```\n')), null, 'two blocks');
    assert.equal(pick(comment(null)), null, 'no text');
    assert.equal(pick(comment(`<!-- exam-gate --> ${good}`)), null, 'text behind the mark');
    assert.equal(pick(), null, 'no comment');
  });

  // Sender / edge
  it('should never throw or pass when the data of a comment is random', () => {
    const values = [null, [], {}, '', 0, -1, 1.5, true, 'x', { a: null }, { a: {} }];
    const spots = [p => p, p => p.after, p => p.before, p => p.after.skills, p => p.after.skills.a, p => p.after.skills.a.practice, p => p.after.skills.a.hidden, p => p.before.skills.a.practice];
    for (const spot of spots) {
      const keys = Object.keys(spot(payload())).filter(k => !['round', 'costUsd', 'unstable'].includes(k));
      for (const key of keys) for (const v of values) {
        const p = payload();
        const isSame = JSON.stringify(spot(p)[key]) === JSON.stringify(v);
        spot(p)[key] = v;
        const got = pick(comment(renderSafe(p)));
        if (isSame || (got && isStillValid(key, v))) continue;
        assert.equal(got, null, `${key} = ${JSON.stringify(v)}`);
      }
    }
  });

  // FirstRun / happy
  it('should take the oldest whole result when a commit has more than one', () => {
    const at = s => ({ created_at: `2026-01-01T00:00:0${s}Z`, updated_at: `2026-01-01T00:00:0${s}Z` });
    const say = (s, candidates) => comment(renderComment(payload({ candidates })), at(s));
    assert.equal(pick(say(3, 3), say(1, 1), say(2, 2)).payload.candidates, 1);
  });

  // FirstRun / fail
  it('should tell that a result was edited when any result of the commit changed later', () => {
    const text = renderComment(payload()), edited = { created_at: '2026-01-01T00:00:01Z', updated_at: '2026-01-01T00:09:00Z' };
    assert.deepEqual(pick(comment(text, edited)), { edited: true });
    assert.deepEqual(pick(comment(text), comment(text, edited)), { edited: true });
    assert.deepEqual(pick(comment(text), comment(text.replaceAll('c1', ''), edited)), { edited: true }, 'the commit was taken out');
    assert.deepEqual(pick(comment(text), comment(`${text.split('\n')[0]}\ngone`, edited)), { edited: true }, 'the data was taken out');
    assert.equal(pick(comment(text), comment(text, { ...edited, user: { login: 'other' } })).payload.commit, 'c1', 'an edit of another account');
  });

  // FirstRun / edge
  it('should pass over a partial or older result when a whole one of the commit follows', () => {
    const partial = comment(renderComment(payload({ after: table({}, { commit: 'c1', complete: false }) })));
    const older = comment(renderComment(payload({ commit: 'c0', after: table() })), { updated_at: '2027-01-01T00:00:00Z' });
    assert.equal(pick(partial, older, comment(renderComment(payload({ candidates: 3 })))).payload.candidates, 3);
  });
});

/** A comment with any data in its JSON block; the readable part does not matter to the reader. */
function renderSafe(p) { return `<!-- exam-gate -->\nx\n\n\`\`\`json\n${JSON.stringify(p)}\n\`\`\`\n`; }
/** Random values that are allowed at their key. */
function isStillValid(key, v) {
  if (['score', 'noise', 'spentUsd'].includes(key)) return typeof v === 'number' && v >= 0;
  if (key === 'cutCase') return typeof v === 'string';
  return (['hash', 'caseHash', 'commit', 'model', 'claudeVersion'].includes(key) && typeof v === 'string') || key === 'version';
}
