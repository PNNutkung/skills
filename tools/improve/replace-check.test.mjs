// Tests for improve.mjs candidate after a fix that came back, and after 2 failed fixes (integration, in this process; ADR 0050).
// Run: node --test tools/improve/replace-check.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALPHA, CAP_RULE, LATER, LOG, SIGNALS, TWICE, URL, file, get, git, merged, pageText, passed, put, refused, row, signal } from './fixtures/kit.mjs';

describe('a candidate after a fix that came back', () => {
  // Replace / fail
  it('should refuse a candidate when it only adds one more rule', () => {
    const fx = merged({ again: true });
    passed(fx.improve('start'));
    fx.session('s', { input_tokens: 1 });
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', fx.edit('Two.\n'))), /^the text still has 1 line of the fix that came back \(https:\S+\/pull\/7\): replace it, do not add one more rule: "Give each shard a cap\."$/m);
    put(fx.repo, ALPHA, get(fx.repo, ALPHA).replace(CAP_RULE, `  ${CAP_RULE}`));
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', fx.commit('only moved'))), /still has 1 line/);
  });

  // Replace / fail
  it('should give a clear reason when the candidate deletes the skill', () => {
    const fx = merged({ again: true });
    passed(fx.improve('start'));
    fx.session('s', { input_tokens: 1 });
    git(fx.repo, 'rm', '-q', ALPHA);
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', fx.commit('gone'))), /exactly one SKILL\.md/);
  });

  // Replace / fail
  it('should refuse the same rule when only its signs or its list mark changed, and accept headings', () => {
    const fx = merged({ again: true, rule: `## Limits\n\n\`\`\`bash\n${CAP_RULE}\`\`\`\n` });
    assert.deepEqual(passed(fx.improve('start')).replace.lines, [CAP_RULE.trim()]);
    fx.session('s', { input_tokens: 1 });
    const text = get(fx.repo, ALPHA), at = line => { put(fx.repo, ALPHA, text.replace(CAP_RULE, line)); return fx.improveAt(LATER, 'candidate', '--commit', fx.commit('x')); };
    assert.match(refused(at('- give each **shard** a cap!\n')), /still has 1 line/);
    assert.match(refused(at('2. Give each shard a cap.\n')), /still has 1 line/);
    passed(at('Split a shard over 90 s.\n'));
  });
});

describe('a problem with 2 failed fixes', () => {
  // Replace / edge
  it('should name only the lines of the last fix when Nut asks again after 2 failed ones', () => {
    const fx = merged({ again: true }), page = 'docs/wiki/experiments/slow-ci-2.md', pr = `${URL}/pull/9`;
    fx.onMain({ [page]: pageText('slow-ci', { id: 'slow-ci-2', pr }), 'docs/wiki/experiments/cut-alpha-1.md': pageText('cut-alpha', { turn: 'cut', text: 'x', date: '2026-02-02' }), [ALPHA]: `${get(fx.repo, ALPHA)}Split it.\n` });
    const asked = signal({ date: '2099-01-02', work: 'asked', finding: '#5', proof: `${URL}/issues/5`, asked: true }), base = git(fx.repo, 'rev-parse', 'origin/main');
    fx.onMain({ [SIGNALS]: file(...TWICE, fx.back, { ...fx.back, finding: 'F2', work: 'nut/again', base }, asked), [LOG]: `${get(fx.repo, LOG)}${row('2099-01-01', 'nut/again', 1)}` });
    fx.score('alpha');
    assert.deepEqual(passed(fx.improve('start')).replace, { pr, lines: ['Split it.'] });
  });

  // TwoFails / fail
  it('should open no round when 2 merged fixes came back', () => {
    const fx = merged({ again: true });
    fx.onMain({ 'docs/wiki/experiments/slow-ci-2.md': pageText('slow-ci', { id: 'slow-ci-2' }) });
    const base = git(fx.repo, 'rev-parse', 'origin/main');
    fx.onMain({ [SIGNALS]: file(...TWICE, fx.back, { ...fx.back, finding: 'F2', work: 'nut/again', base }), [LOG]: `${get(fx.repo, LOG)}${row('2099-01-01', 'nut/again', 1)}` });
    const out = passed(fx.improve('next'));
    assert.deepEqual([out.fixes.map(f => f.state), out.pick, out.needsCode.map(p => p.why)], [['came back', 'came back'], null, ['2 merged fixes came back: Nut decides what comes next']]);
    assert.equal(passed(fx.improve('start')).round.problem, 'cut-alpha', 'after 2 rounds a cut is due');
  });
});
