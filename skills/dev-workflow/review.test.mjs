// Unit: review.mjs, the pure judge of RUN/review.json (ADR 0034). No files, no git: commits and answers are literals.
// Run: node --test skills/dev-workflow/review.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isProduct, judgeReview, parseReview } from './review.mjs';

const sha = c => c.repeat(40);
const short = s => s.slice(0, 7);
const [C1, C2, C3, C4] = ['a', 'b', 'c', 'd'].map(sha);
const commit = (id, files, parents = []) => ({ sha: id, parents, files });
const finding = (over = {}) => ({ id: 'F1', severity: 'high', title: 't', state: 'fixed', commits: [short(C2)], ...over });
const round = (id, findings = [], over = {}) => ({ commit: short(id), reviewer: 'independent review subagent', findings, ...(findings.length ? {} : { noFindings: true }), ...over });
const doc = (...reviews) => JSON.stringify({ reviews });
const CODE = [commit(C1, ['src/a.js'])];
const FIXED = [...CODE, commit(C2, ['src/a.js'])];

/** what a user of the two functions sees: the parse errors, else the verdict */
function verdict(text, commits = CODE, answers = {}) {
  const p = parseReview(text);
  if (p.errors.length) return { ok: false, errors: p.errors };
  return judgeReview({ reviews: p.reviews, commits: linear(commits), answers });
}
/** commits one after the other, as on a branch with no merge: a commit with no parents given gets the one before it */
const linear = commits => commits.map((c, i) => (i && !c.parents.length ? { ...c, parents: [commits[i - 1].sha] } : c));
const passes = (r, why) => { assert.deepEqual(r.errors, [], why); assert.equal(r.ok, true, why); };
function refuses(r, ...parts) {
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.ok(r.errors.length > 0);
  for (const e of r.errors) assert.ok(e.startsWith('review: '), e);
  const all = r.errors.join('\n');
  for (const p of parts) assert.ok(p instanceof RegExp ? p.test(all) : all.includes(p), `${p} not in: ${all}`);
}

// ---------------------------------------------------------------- Record
// Record / happy
test('should return every round in order when the record of one subagent is well formed', () => {
  const r = parseReview(doc(round(C1, [finding()]), round(C2)));
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.reviews.map(x => x.commit), [short(C1), short(C2)]);
  assert.equal(r.reviews[0].findings[0].id, 'F1');
});

// Record / happy
test('should pass when a zero-trust-review record has findings of every state and severity', () => {
  const findings = [
    finding({ id: 'F1', severity: 'critical' }),
    finding({ id: 'F2', severity: 'medium', state: 'accepted', commits: undefined, answer: 'A20' }),
    finding({ id: 'F3', severity: 'low', state: 'kept', commits: undefined, reason: 'it names the file' }),
    finding({ id: 'F4', state: 'refuted', commits: undefined, reason: 'one process reads it' }),
  ];
  passes(verdict(doc(round(C1, findings, { reviewer: 'zero-trust-review' })), FIXED, { A20: 'A: keep it' }));
});

// Record / fail
test('should report an unknown key with its name when the record has one at any level', () => {
  refuses(verdict(JSON.stringify({ reviews: [round(C1)], extraTop: 1 })), 'extraTop');
  refuses(verdict(doc(round(C1, [], { extraRound: 1 }))), 'extraRound', 'round 1');
  refuses(verdict(doc(round(C1, [finding({ extraFinding: 1 })])), FIXED), 'extraFinding', 'F1');
});

// Record / fail
test('should name the finding when its severity or state is not one of the allowed values', () => {
  refuses(verdict(doc(round(C1, [finding({ severity: 'urgent' })])), FIXED), 'F1');
  refuses(verdict(doc(round(C1, [finding({ state: 'open' })])), FIXED), 'F1');
});

// Record / edge
test('should refuse the second use of an id when two rounds repeat a finding id', () => {
  refuses(verdict(doc(round(C1, [finding()]), round(C2, [finding({ commits: [short(C3)] })])), [...FIXED, commit(C3, ['src/a.js'])]), 'F1');
});

// Record / edge
test('should refuse a skipped round when it also names a reviewer or findings', () => {
  const answers = { A21: 'typo only here' };
  refuses(verdict(doc({ commit: short(C1), skipped: 'A21', reviewer: 'me' }), CODE, answers), 'round 1');
  refuses(verdict(doc({ commit: short(C1), skipped: 'A21', findings: [] }), CODE, answers), 'round 1');
});

// ---------------------------------------------------------------- Refuse
// Refuse / fail
test('should return one missing-file error when there is no record', () => {
  const r = parseReview(null);
  assert.deepEqual(r.reviews, []);
  assert.equal(r.errors.length, 1);
  assert.ok(r.errors[0].startsWith('review: '), r.errors[0]);
  assert.match(r.errors[0], /RUN\/review\.json is missing/);
});

// Refuse / fail
test('should refuse the record when it is not readable JSON of the right shape', () => {
  for (const text of ['', '{', 'not json', '[]', '"x"', '7', 'null', '{}', '{"reviews":[]}', '{"reviews":{}}', '{"reviews":[1]}']) refuses(verdict(text));
});

// Refuse / fail
test('should name the round when it has no reviewer or an empty one', () => {
  refuses(verdict(doc(round(C1, [], { reviewer: undefined }))), 'round 1');
  refuses(verdict(doc(round(C1), round(C1, [], { reviewer: '  ' }))), 'round 2');
});

// Refuse / fail
test('should name the round when it has no findings and no clear noFindings mark', () => {
  refuses(verdict(doc(round(C1, [], { noFindings: undefined }))), 'round 1');
  refuses(verdict(doc(round(C1, [], { noFindings: false }))), 'round 1');
});

// Refuse / fail
test('should refuse the round when noFindings is true beside findings', () => {
  refuses(verdict(doc(round(C1, [finding()], { noFindings: true })), FIXED), 'round 1');
});

// Refuse / fail
test('should refuse the reviewed commit when it is not in this branch', () => {
  refuses(verdict(doc(round(sha('e')))), /round 1|eeeeeee/);
});

// Refuse / fail
test('should refuse a fix commit when it does not exist in this branch', () => {
  refuses(verdict(doc(round(C1, [finding({ commits: [sha('e').slice(0, 7)] })]))), /F1|eeeeeee/);
});

// Refuse / edge
test('should refuse a commit prefix when two commits of the branch share it', () => {
  const twins = ['abcdef1' + '0'.repeat(33), 'abcdef1' + '1'.repeat(33)];
  refuses(verdict(doc(round(twins[0])), twins.map(s => commit(s, ['src/a.js']))), /round 1|abcdef1/);
});

// Refuse / edge
test('should refuse a commit prefix when it is shorter than seven characters', () => {
  refuses(verdict(doc(round(C1, [], { commit: C1.slice(0, 6) }))), /round 1|aaaaaa/);
});

// Refuse / happy
test('should accept the reviewed commit when it is written as the full sha', () => {
  passes(verdict(doc(round(C1, [], { commit: C1 }))));
});

// Refuse / edge
test('should refuse a later round when its commit is older than the round before it', () => {
  refuses(verdict(doc(round(C2), round(C1)), FIXED), /round 2|aaaaaaa/);
});

// Refuse / edge
test('should refuse an empty list of reviews when the branch has product code', () => {
  refuses(judgeReview({ reviews: [], commits: CODE, answers: {} }), 'RUN/review.json');
});

// ---------------------------------------------------------------- Delta
// Delta / happy
test('should pass when the only later product commit is listed as the fix of a finding', () => {
  passes(verdict(doc(round(C1, [finding()])), FIXED));
});

// Delta / happy
test('should pass when a second round covers the range after the first one', () => {
  passes(verdict(doc(round(C1), round(C2)), FIXED));
});

// Delta / happy
test('should pass when the commits after the review change only docs and tests', () => {
  passes(verdict(doc(round(C1)), [...CODE, commit(C2, ['docs/x.md', 'a.test.mjs', 'README.md'])]));
});

// Delta / fail
test('should name the commit, its product files and the range when product code came after the review', () => {
  const commits = [...CODE, commit(C2, ['src/new.js', 'docs/x.md', 'hooks/x.mjs'])];
  const r = verdict(doc(round(C1)), commits);
  refuses(r, `review: commit ${short(C2)}`, 'src/new.js', 'hooks/x.mjs', `review ${short(C1)}..HEAD`);
  assert.ok(!r.errors.join('\n').includes('docs/x.md'), r.errors.join('\n'));
});

// Delta / edge
test('should name only the commit that no finding lists when one of two later commits is a fix', () => {
  const r = verdict(doc(round(C1, [finding()])), [...FIXED, commit(C3, ['src/b.js'])]);
  refuses(r, `review: commit ${short(C3)}`, `review ${short(C1)}..HEAD`);
  assert.ok(!r.errors.join('\n').includes(`commit ${short(C2)}`), r.errors.join('\n'));
});

// Delta / edge
test('should not count a commit as a fix when it is not after the reviewed commit', () => {
  refuses(verdict(doc(round(C2, [finding({ commits: [short(C1)] })])), FIXED), 'F1');
  refuses(verdict(doc(round(C1, [finding({ commits: [short(C1)] })]))), 'F1');
});

// ---------------------------------------------------------------- Merge
const MERGE_BASE = [commit(C1, ['src/a.js']), commit(C2, ['docs/n.md'], [C1])];

// Merge / happy
test('should pass when a merge after the review has no hand-made change', () => {
  passes(verdict(doc(round(C1)), [...CODE, commit(C3, [], [C1, sha('e')])]));
});

// Merge / fail
test('should refuse a merge when it changed product code by hand after the review', () => {
  refuses(verdict(doc(round(C2)), [...MERGE_BASE, commit(C3, ['src/a.js'], [C2, sha('e')])]), `review: commit ${short(C3)}`, 'src/a.js');
});

// Merge / edge
test('should pass when a merge changed only docs by hand', () => {
  passes(verdict(doc(round(C2)), [...MERGE_BASE, commit(C3, ['CHANGELOG'], [C2, sha('e')])]));
});

// ---------------------------------------------------------------- DocFiles
// DocFiles / happy
test('should treat a file as not product when it is docs or a test', () => {
  for (const p of ['docs/x.mjs', 'README.md', 'skills/x/README.md', 'README.th.md', 'CHANGELOG', 'LICENSE', 'LICENSE.txt', 'a.test.mjs', 'tests/helper.py', 'test_x.py', '__tests__/a.ts']) {
    assert.equal(isProduct(p), false, p);
  }
});

// DocFiles / fail
test('should treat a file as product when it changes behavior', () => {
  for (const p of ['SKILL.md', 'package.json', '.github/workflows/x.yml', 'src/a.js', 'skills/test-quality/cli.mjs', 'hooks/x.mjs']) {
    assert.equal(isProduct(p), true, p);
  }
});

// DocFiles / edge
test('should treat a file as product when its name only looks like docs', () => {
  for (const p of ['readme.mjs', 'src/license.js', 'src/docs/a.js']) assert.equal(isProduct(p), true, p);
});

// ---------------------------------------------------------------- Findings
const open = (severity, over) => verdict(doc(round(C1, [finding({ severity, commits: undefined, ...over })])), CODE, { A20: 'A: keep', A22: '  ' });

// Findings / happy
test('should pass when every severity is closed by a fix commit', () => {
  for (const severity of ['critical', 'high', 'medium', 'low']) passes(verdict(doc(round(C1, [finding({ severity })])), FIXED), severity);
});

// Findings / happy
test('should pass when a critical finding has the saved answer of the user', () => {
  passes(open('critical', { state: 'accepted', answer: 'A20' }));
});

// Findings / fail
test('should name the finding when a finding above low is only kept with a reason', () => {
  for (const severity of ['critical', 'high', 'medium']) refuses(open(severity, { state: 'kept', reason: 'later' }), 'F1');
});

// Findings / fail
test('should name the finding when the proof for its state is missing', () => {
  refuses(open('high', { state: 'fixed' }), 'F1');
  refuses(open('high', { state: 'fixed', commits: [] }), 'F1');
  refuses(open('medium', { state: 'accepted' }), 'F1');
  refuses(open('low', { state: 'kept' }), 'F1');
  refuses(open('high', { state: 'refuted' }), 'F1');
  refuses(open('high', { state: undefined }), 'F1');
});

// Findings / edge
test('should refuse an accepted finding when its answer is not saved or is empty', () => {
  refuses(open('high', { state: 'accepted', answer: 'A99' }), 'F1');
  refuses(open('high', { state: 'accepted', answer: 'A22' }), 'F1');
});

// Findings / edge
test('should refuse a reason when it is only spaces', () => {
  refuses(open('low', { state: 'kept', reason: '   ' }), 'F1');
  refuses(open('high', { state: 'refuted', reason: '' }), 'F1');
});

// ---------------------------------------------------------------- Skip
const NOTE = 'review: not needed (only docs and tests changed)';
const skipped = (answers, commits = CODE) => verdict(doc({ commit: short(C1), skipped: 'A21' }), commits, answers);

// Skip / happy
test('should pass with a note and no record when only docs and tests changed', () => {
  const commits = [commit(C1, ['docs/x.md', 'README.md']), commit(C2, ['a.test.mjs'])];
  assert.deepEqual(judgeReview({ reviews: [], commits, answers: {} }), { ok: true, errors: [], notes: [NOTE] });
});

// Skip / happy
test('should pass when the user saved answer gives a reason to skip', () => {
  passes(skipped({ A21: 'typo only' }));
});

// Skip / fail
test('should refuse a skip when the answer is not saved or gives no reason', () => {
  refuses(skipped({}), 'A21');
  refuses(skipped({ A21: 'skip' }), 'A21');
});

// Skip / edge
test('should still ask for a review when product code comes after the skipped commit', () => {
  refuses(skipped({ A21: 'typo only' }, FIXED), `review: commit ${short(C2)}`, `review ${short(C1)}..HEAD`);
});

// ---------------------------------------------------------------- Late
// Late / happy
test('should stay open when a late product fix gets its own round', () => {
  passes(verdict(doc(round(C1), round(C3)), [...CODE, commit(C2, ['docs/v.md']), commit(C3, ['src/a.js'])]));
});

// Late / fail
test('should refuse a late product fix when two rounds already passed before it', () => {
  refuses(verdict(doc(round(C1), round(C2)), [...FIXED, commit(C4, ['src/a.js'])]), `review: commit ${short(C4)}`, `review ${short(C2)}..HEAD`);
});

// Late / edge
test('should stay open when a late product fix is listed under a finding of an earlier round', () => {
  passes(verdict(doc(round(C1, [finding({ commits: [short(C3)] })]), round(C2)), [...FIXED, commit(C3, ['src/a.js'])]));
});

// Delta / fail
test('should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit', () => {
  const commits = [commit(C1, ['src/side.js']), commit(C2, ['src/a.js']), commit(C3, [], [C2, C1])];
  const r = judgeReview({ reviews: [round(C2)], commits, answers: {} });
  refuses(r, `commit ${short(C1)} changes src/side.js`);
  assert.equal(r.errors.length, 1);
  passes(judgeReview({ reviews: [round(C2), round(C3)], commits, answers: {} }));
});

// Findings / fail
test('should refuse a fix commit when it changes no file', () => {
  refuses(verdict(doc(round(C1, [finding()])), [...CODE, commit(C2, [])]), 'F1', 'changes no file');
});

// DocFiles / edge
test('should say that the branch has no commit of its own when the list is empty', () => {
  const r = judgeReview({ reviews: [], commits: [], answers: {} });
  assert.deepEqual([r.ok, r.errors], [true, []]);
  assert.match(r.notes.join(), /no commit that is not on the default branch/);
});

// Refuse / edge
test('should say that a commit on the default branch needs no round when a round names one', () => {
  refuses(verdict(doc(round(C4), round(C1))), 'round 1', /already on the default branch needs no round/);
});
