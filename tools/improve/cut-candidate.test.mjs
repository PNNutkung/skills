// Tests for a candidate of a cut round in improve.mjs (integration, in this process; ADR 0048).
// Run: node --test tools/improve/cut-candidate.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALPHA, LATER, get, git, opened, overCap, passed, put, refused } from './fixtures/kit.mjs';

const CASE = ['--cut-case', 'alpha/fine'];
/** An open cut round with a session. */
function openCut() {
  const fx = overCap();
  passed(fx.improve('start'));
  fx.session('s', { input_tokens: 10, output_tokens: 0 });
  return fx;
}

describe('improve.mjs candidate in a cut round', () => {
  // CutMin / happy
  // CutCase / happy
  it('should take a commit when it is 5% smaller and names a case of main', () => {
    const fx = openCut(), commit = fx.keep(8);
    assert.deepEqual(passed(fx.improveAt(LATER, 'candidate', '--commit', commit, ...CASE)), { ok: true, commit, candidates: 1, tokens: 10 });
  });

  // CutMin / edge
  it('should take a commit when its text has the largest size that is allowed', () => {
    const fx = openCut(), text = get(fx.repo, ALPHA), { bytesMax } = passed(fx.improve('next')).turn;
    put(fx.repo, ALPHA, text.slice(0, bytesMax));
    assert.equal(passed(fx.improveAt(LATER, 'candidate', '--commit', fx.commit('exact'), ...CASE)).candidates, 1);
  });

  // CutMin / fail
  it('should refuse a commit when the text is not 5% smaller', () => {
    const fx = openCut(), size = Buffer.byteLength(get(fx.repo, ALPHA));
    put(fx.repo, ALPHA, get(fx.repo, ALPHA).replace('Rule 9 is', 'Rule 9'));
    const commit = fx.commit('small cut');
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', commit, ...CASE)), new RegExp(`${size - 3} bytes, a cut of alpha leaves at most ${Math.floor(size * 0.95)}`));
    assert.equal(passed(fx.improve('next')).round.candidates.length, 0);
  });

  // CutCase / fail
  it('should refuse a commit when no case is named or main does not have it', () => {
    const fx = openCut(), commit = fx.keep(8), ask = (...more) => refused(fx.improveAt(LATER, 'candidate', '--commit', commit, ...more));
    assert.match(ask(), /a cut must name the practice case/);
    assert.match(ask('--cut-case', 'beta/fine'), /beta\/fine is not a practice case of alpha/);
    assert.match(ask('--cut-case', 'alpha/none'), /alpha\/none is not a practice case on main/);
  });

  // CutMin / fail
  it('should say that the commit must edit the skill when it deletes the file', () => {
    const fx = openCut();
    git(fx.repo, 'rm', '-q', ALPHA);
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', fx.commit('gone'), ...CASE)), /exactly one SKILL\.md/);
  });

  // CutCase / edge
  // CutMin / edge
  it('should ask for no case and no size when the round is for a problem', () => {
    const fx = opened(), commit = fx.edit('Two.\n');
    passed(fx.improveAt(LATER, 'candidate', '--commit', commit));
    assert.match(refused(fx.improveAt(LATER, 'candidate', '--commit', commit, ...CASE), 2), /--cut-case is only for a cut round/);
  });
});
