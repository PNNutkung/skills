// proposalPicker: the page marks the option the proposal recommends, shows why, and names what each letter does,
// so the picker says the same as the report text (a page once marked A while the text recommended B).
// flags: none.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { proposalPicker } from './retro.mjs';

describe('proposalPicker', () => {
  it('should mark the recommended letter with its reason and show each label when the proposal names them', () => {
    const [item] = proposalPicker([{ id: 'P2', finding: 'F3', text: 't', files: ['a'], options: { A: 'apply', B: 'apply', C: 'skip' },
      recommended: 'B', reason: 'keep this PR small', labels: { A: 'fix it in this PR', B: 'open an issue' } }]).items;
    assert.equal(item.recommended, 'B');
    assert.equal(item.reason, 'keep this PR small');
    assert.deepEqual(item.options.map(o => o.text), ['apply: fix it in this PR', 'apply: open an issue', 'skip']);
  });

  it('should mark the first apply option and give no reason when the proposal names no recommended letter', () => {
    const [item] = proposalPicker([{ id: 'P1', finding: 'F1', text: 't', files: ['a'], options: { A: 'skip', B: 'apply' } }]).items;
    assert.equal(item.recommended, 'B');
    assert.equal(item.reason, '');
    assert.deepEqual(item.options.map(o => o.text), ['skip', 'apply']);
  });
});
