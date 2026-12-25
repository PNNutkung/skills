// Tests for cases.mjs: listCases, readCase and checkCases on temp folders, and the check on this repo's own practice cases (ADR 0035).
// Run: node --test tools/exam/cases.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkCases, listCases, readCase } from './cases.mjs';
import { PROPOSER } from './places.mjs';
import { loadSettings } from './settings.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SETTINGS = Object.freeze({ practiceMin: 2, hiddenCount: 1, maxTurns: 15 });
const TEMP = [];
const tmp = () => { const d = realpathSync(mkdtempSync(join(tmpdir(), 'exam-cases-'))); TEMP.push(d); return d; };
after(() => { for (const d of TEMP) rmSync(d, { recursive: true, force: true }); });

let serial = 0;
/** Writes one case; turns null: no max_turns line; prompt null: no prompt.md. */
function putCase(base, skill, name, { prompt = `Question ${serial++}`, turns = 5, graders = 1 } = {}) {
  const dir = join(base, skill, name);
  mkdirSync(join(dir, 'graders'), { recursive: true });
  if (prompt !== null) writeFileSync(join(dir, 'prompt.md'), `---\nname: ${name}\n${turns === null ? '' : `max_turns: ${turns}\n`}---\n${prompt}\n`);
  for (let i = 0; i < graders; i++) writeFileSync(join(dir, 'graders', `g${i}.md`), '---\ntype: regex\n---\nx\n');
  return dir;
}
/** Practice cases a1, a2 for alpha and b1, b2 for beta; hidden cases secret-a and secret-b. */
function good() {
  const root = tmp(), hidden = tmp();
  for (const [skill, n] of [['alpha', 'a1'], ['alpha', 'a2'], ['beta', 'b1'], ['beta', 'b2']]) putCase(join(root, 'evals'), skill, n);
  putCase(join(hidden, 'cases'), 'alpha', 'secret-a');
  putCase(join(hidden, 'cases'), 'beta', 'secret-b');
  return { root, hidden, evals: join(root, 'evals'), secret: join(hidden, 'cases') };
}
const check = (fx, over = {}) => checkCases({ root: fx.root, settings: SETTINGS, skills: ['alpha', 'beta'], known: null, hidden: fx.hidden, ...over });
/** Exactly one error, and it matches every pattern. */
function oneError(result, ...patterns) {
  assert.equal(result.errors.length, 1, JSON.stringify(result.errors));
  for (const p of patterns) assert.match(result.errors[0], p);
}

describe('reading case folders', () => {
  // Cases / happy
  it('should list every case sorted by skill and name when the folder has cases', () => {
    const base = tmp();
    for (const [s, n] of [['beta', 'z'], ['alpha', 'k'], ['alpha', 'b']]) putCase(base, s, n);
    writeFileSync(join(base, 'README.md'), 'not a skill');
    writeFileSync(join(base, 'alpha', 'notes.md'), 'not a case');
    const got = listCases(base);
    assert.deepEqual(got.map(c => `${c.skill}/${c.name}`), ['alpha/b', 'alpha/k', 'beta/z']);
    for (const c of got) assert.equal(realpathSync(c.dir), realpathSync(join(base, c.skill, c.name)));
  });

  // Cases / edge
  it('should list nothing when the folder does not exist', () => {
    assert.deepEqual(listCases(join(tmp(), 'gone')), []);
  });

  // Small / happy
  it('should give the prompt body, the turns and the grader count when a case is read', () => {
    const base = tmp();
    putCase(base, 'alpha', 'one', { prompt: 'First line\n---\nafter a rule', turns: 7, graders: 2 });
    writeFileSync(join(base, 'alpha', 'one', 'graders', 'data.json'), '{}');
    const c = readCase(listCases(base)[0]);
    assert.equal(c.prompt.trim(), 'First line\n---\nafter a rule');
    assert.equal(c.maxTurns, 7);
    assert.equal(c.graders, 2);
    rmSync(join(base, 'alpha', 'one', 'graders'), { recursive: true });
    assert.equal(readCase(listCases(base)[0]).graders, 0);
  });

  // The 10 is the default of claude plugin eval itself, so it is a contract and not a choice of cases.mjs.
  // allow: Copy Small
  // Small / edge
  it('should use 10 turns when the frontmatter or its max_turns is absent', () => {
    const base = tmp();
    putCase(base, 'alpha', 'one', { turns: null });
    writeFileSync(join(putCase(base, 'alpha', 'two'), 'prompt.md'), 'Only a body\n');
    const [one, two] = listCases(base).map(readCase);
    assert.equal(one.maxTurns, 10);
    assert.equal(two.maxTurns, 10);
    assert.equal(two.prompt.trim(), 'Only a body');
  });
});

describe('checking the case count', () => {
  // Cases / happy
  it('should find nothing when every skill has enough practice and hidden cases', () => {
    assert.deepEqual(check(good()), { errors: [], warnings: [] });
  });

  // Cases / happy
  it('should find no error when this repo is checked with its own settings', () => {
    const shipped = readdirSync(join(REPO, 'skills'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
    const skills = [...shipped, PROPOSER]; // as exam.mjs check: the proposer lives in another folder
    const known = Object.keys(JSON.parse(readFileSync(join(REPO, 'tools', 'exam', 'baseline.json'), 'utf8')).skills); // as exam.mjs check: a new skill has no row and no cases yet
    const { errors } = checkCases({ root: REPO, settings: loadSettings(REPO), skills, known, hidden: null });
    assert.deepEqual(errors, []);
  });

  // Cases / fail
  it('should name the skill and its count when it has too few practice cases', () => {
    const fx = good();
    rmSync(join(fx.evals, 'beta', 'b2'), { recursive: true });
    oneError(check(fx), /beta/, /\b1\b/);
    rmSync(join(fx.evals, 'beta'), { recursive: true });
    oneError(check(fx), /beta/, /\b0\b/);
  });

  // Cases / fail
  it('should name every skill when the evals folder is missing', () => {
    const fx = good();
    rmSync(fx.evals, { recursive: true });
    const { errors } = check(fx);
    for (const skill of ['alpha', 'beta']) assert.ok(errors.some(e => e.includes(skill)), skill);
  });

  // Cases / edge
  it('should only warn when a skill with too few cases is not in the baseline yet', () => {
    const fx = good();
    const r = check(fx, { skills: ['alpha', 'beta', 'gamma'], known: ['alpha', 'beta'] });
    assert.deepEqual(r.errors, []);
    assert.ok(r.warnings.some(w => w.includes('gamma')), JSON.stringify(r.warnings));
  });

  // Hidden / fail
  it('should name the skill when it has too few hidden cases', () => {
    const fx = good();
    rmSync(join(fx.secret, 'beta'), { recursive: true });
    oneError(check(fx), /beta/, /hidden/i);
  });

  // Hidden / edge
  it('should not ask for hidden cases when no hidden folder is given', () => {
    assert.deepEqual(check(good(), { hidden: null }).errors, []);
  });

  // Cases / fail
  it('should refuse a case folder when its skill does not exist', () => {
    const fx = good();
    putCase(fx.evals, 'ghost', 'g1');
    const { errors } = check(fx);
    assert.ok(errors.some(e => e.includes('ghost')), JSON.stringify(errors));
  });
});

describe('checking one case', () => {
  // Small / fail
  it('should refuse a case when it has no grader', () => {
    const fx = good();
    putCase(fx.evals, 'alpha', 'bare', { graders: 0 });
    oneError(check(fx), /alpha/, /bare/, /grader/);
  });

  // Small / fail
  it('should refuse a case when its turns are not a whole number from 1 to the limit', () => {
    for (const turns of [SETTINGS.maxTurns + 1, 0, -3, 2.5, 'many', '']) {
      const fx = good();
      putCase(fx.evals, 'alpha', 'long', { turns });
      oneError(check(fx), /long/, /turns/);
    }
  });

  // Small / edge
  it('should accept a case when its turns are exactly 1 or the limit', () => {
    const fx = good();
    putCase(fx.evals, 'alpha', 'least', { turns: 1 });
    putCase(fx.evals, 'alpha', 'most', { turns: SETTINGS.maxTurns });
    assert.deepEqual(check(fx).errors, []);
  });

  // Small / fail
  it('should refuse a case when its prompt is missing or empty', () => {
    for (const prompt of [null, '', '  \n ']) {
      const fx = good();
      putCase(fx.evals, 'alpha', 'mute', { prompt });
      oneError(check(fx), /mute/, /prompt/);
    }
  });

  // Small / edge
  it('should refuse a symlink when it is anywhere inside a case', () => {
    const fx = good();
    symlinkSync(join(fx.evals, 'alpha', 'a1', 'prompt.md'), join(fx.evals, 'alpha', 'a2', 'graders', 'link.md'));
    oneError(check(fx), /a2/, /symlink|link/);
  });

  // Small / edge
  it('should refuse the second case when two cases have the same prompt', () => {
    const fx = good();
    putCase(fx.evals, 'alpha', 'twin1', { prompt: 'Same text' });
    putCase(fx.evals, 'beta', 'twin2', { prompt: 'Same text', turns: 9 });
    const { errors } = check(fx);
    assert.ok(errors.length >= 1);
    assert.match(errors.join('\n'), /twin1|twin2/);
    assert.match(errors.join('\n'), /same|duplicate/i);
  });
});

describe('messages about hidden cases', () => {
  // Hidden / fail
  it('should give the skill and the problem but no name or prompt when a hidden case is bad', () => {
    const breaks = {
      grader: { graders: 0 }, turns: { turns: 99 }, prompt: { prompt: '' },
    };
    for (const [word, options] of Object.entries(breaks)) {
      const fx = good();
      putCase(fx.secret, 'alpha', 'velvet-otter', options);
      const { errors, warnings } = check(fx);
      const text = JSON.stringify([errors, warnings]);
      assert.ok(errors.some(e => e.includes('hidden case of alpha: ') && e.includes(word)), text);
      assert.doesNotMatch(text, /velvet-otter|secret-a/);
    }
  });

  // Hidden / edge
  it('should keep the name and the text out when a hidden prompt is a copy or a hidden case has a link', () => {
    const fx = good();
    putCase(fx.evals, 'alpha', 'open', { prompt: 'PURPLE-WALRUS text' });
    symlinkSync(fx.root, join(putCase(fx.secret, 'alpha', 'velvet-otter', { prompt: 'PURPLE-WALRUS text' }), 'velvet-link'));
    const { errors } = check(fx);
    assert.ok(errors.length >= 2, JSON.stringify(errors));
    assert.ok(errors.some(e => e.includes('hidden case of alpha: ')));
    assert.doesNotMatch(JSON.stringify(errors), /velvet|PURPLE-WALRUS/);
  });
});
