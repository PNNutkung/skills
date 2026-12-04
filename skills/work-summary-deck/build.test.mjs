// build_deck.py: builds real .pptx files from the example spec. Needs python3 with python-pptx.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const BUILD = join(HERE, 'build_deck.py');
const EXAMPLE = join(HERE, 'example-spec.json');
const hasPptx = spawnSync('python3', ['-I', '-c', 'import pptx'], { encoding: 'utf8' }).status === 0;
const skip = hasPptx ? false : 'python-pptx is not installed (pip install python-pptx)';
const py = (args) => spawnSync('python3', ['-I', ...args], { encoding: 'utf8' });
// -> one line per slide: "<layout>|<title>|<shape kinds>"
const outline = (file) => {
  const code = 'import sys\nfrom pptx import Presentation\np=Presentation(sys.argv[1])\n' +
    'for s in p.slides: print(s.slide_layout.name+"|"+(s.shapes.title.text if s.shapes.title else "")+"|"+",".join(sorted({"table" if sh.has_table else "shape" for sh in s.shapes if sh != s.shapes.title})))';
  const r = py(['-c', code, file]);
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim().split('\n');
};

test('should build one slide per spec slide with tables, cards and diagram shapes when no template is given', { skip }, () => {
  const out = join(mkdtempSync(join(tmpdir(), 'wsd-build-')), 'deck.pptx');
  const r = py([BUILD, '--spec', EXAMPLE, '--out', out]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), { ok: true, out, slides: 5, layout: 'Title and Content' });
  const lines = outline(out);
  assert.equal(lines.length, 5);
  assert.match(lines[0], /\|Report builder: .*\|shape,table$/);
  assert.match(lines[1], /\|Where the time went: .*\|shape$/);
  assert.match(lines[2], /\|What we did, by category\|shape$/);
  assert.match(lines[4], /\|In progress and next\|shape,table$/);
});

test('should drop the template slides and keep its layouts when a template is given', { skip }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'wsd-tpl-'));
  const tpl = join(dir, 'team.pptx');
  const make = 'import sys\nfrom pptx import Presentation\np=Presentation()\nfor i in range(3): p.slides.add_slide(p.slide_layouts[1]).shapes.title.text="old %d"%i\np.save(sys.argv[1])';
  assert.equal(py(['-c', make, tpl]).status, 0);
  const out = join(dir, 'deck.pptx');
  const r = py([BUILD, '--spec', EXAMPLE, '--template', tpl, '--out', out, '--layout', 'Title Only']);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const lines = outline(out);
  assert.equal(lines.length, 5);
  assert.ok(lines.every(l => l.startsWith('Title Only|') && !l.includes('old ')), lines.join('\n'));
  assert.equal(outline(tpl).length, 3);
});

test('should refuse when the output path is the template or the layout name is unknown', { skip }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'wsd-refuse-'));
  const tpl = join(dir, 'team.pptx');
  assert.equal(py(['-c', 'import sys\nfrom pptx import Presentation\nPresentation().save(sys.argv[1])', tpl]).status, 0);
  const same = py([BUILD, '--spec', EXAMPLE, '--template', tpl, '--out', tpl]);
  assert.equal(same.status, 2);
  assert.match(JSON.parse(same.stdout).error, /must not be the template/);
  const bad = py([BUILD, '--spec', EXAMPLE, '--template', tpl, '--out', join(dir, 'x.pptx'), '--layout', 'Nope']);
  assert.equal(bad.status, 1);
  assert.match(JSON.parse(bad.stdout).error, /layout 'Nope' is not in the template/);
});

test('should warn with the card name when a category card has more text than room', { skip }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'wsd-warn-'));
  const spec = JSON.parse(readFileSync(EXAMPLE, 'utf8'));
  const long = 'A bullet long enough to wrap over several lines inside a narrow card on the slide, again and again';
  spec.slides = [{ kind: 'categories', title: 'Crowded', items: [1, 2, 3].map(n => ({
    name: `Area ${n}`, did: [long, long, long, long], result: 'r', tickets: 'T-1',
    impact: [{ value: '1 -> 2', label: 'x', source: 'T-1' }, { value: '3 -> 4', label: 'y', source: 'T-1' }] })) }];
  const file = join(dir, 'spec.json');
  writeFileSync(file, JSON.stringify(spec));
  const r = py([BUILD, '--spec', file, '--out', join(dir, 'deck.pptx')]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const out = JSON.parse(r.stdout);
  assert.equal(out.warnings.length, 3);
  assert.match(out.warnings[0], /^'Crowded' card 1 \(Area 1\): the text needs about \d+% of its room; cut a bullet or shorten the words$/);
});

test('should give no warnings when the shipped example is built', { skip }, () => {
  const r = py([BUILD, '--spec', EXAMPLE, '--out', join(mkdtempSync(join(tmpdir(), 'wsd-nowarn-')), 'deck.pptx')]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(JSON.parse(r.stdout).warnings, undefined);
});

test('should write the speaker notes of a slide when the spec gives them', { skip }, () => {
  const out = join(mkdtempSync(join(tmpdir(), 'wsd-notes-')), 'deck.pptx');
  assert.equal(py([BUILD, '--spec', EXAMPLE, '--out', out]).status, 0);
  const code = 'import sys\nfrom pptx import Presentation\np=Presentation(sys.argv[1])\nprint(p.slides[0].notes_slide.notes_text_frame.text)\nprint(p.slides[1].has_notes_slide)';
  const r = py(['-c', code, out]);
  assert.equal(r.status, 0, r.stderr);
  const want = JSON.parse(readFileSync(EXAMPLE, 'utf8')).slides[0].notes;
  assert.equal(r.stdout, `${want}\nFalse\n`);
});

test('should draw the bridge line on a slide when the spec gives one', { skip }, () => {
  const out = join(mkdtempSync(join(tmpdir(), 'wsd-bridge-')), 'deck.pptx');
  assert.equal(py([BUILD, '--spec', EXAMPLE, '--out', out]).status, 0);
  const code = 'import sys\nfrom pptx import Presentation\np=Presentation(sys.argv[1])\nfor s in p.slides: print([sh.text_frame.text for sh in s.shapes if sh.name == "Bridge"])';
  const r = py(['-c', code, out]);
  assert.equal(r.status, 0, r.stderr);
  const want = JSON.parse(readFileSync(EXAMPLE, 'utf8')).slides.map(s => JSON.stringify(s.bridge ? [s.bridge] : []).replace(/"/g, "'"));
  assert.deepEqual(r.stdout.trim().split('\n'), want);
});
