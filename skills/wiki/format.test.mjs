// Unit tests for the page format (ADR 0038): front matter, page errors, the index and cover globs.
//   node --test skills/wiki/format.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LIMITS, buildIndex, globMatch, pageErrors, parsePage, writePage } from './format.mjs';

const NOTE_SECTIONS = ['Goal', 'Done', 'Tried, and it failed', 'Left, and the next step', 'Skills to use'];
const TOPIC_SECTIONS = ['How it works now', 'Tried, and it failed', 'Traps', 'Open work'];
const sections = titles => titles.map(t => `## ${t}\n\ntext\n`).join('\n');
const TOPIC = { type: 'topic', title: 'CI', summary: 'how CI runs', covers: ['src/**'], checked: 'abc1234', hash: 'h1' };
const NOTE = { type: 'note', branch: 'feat/x', written: '2026-03-04T12:00:00Z', commit: 'abc1234', code: 'h1', state: 'open', lessons: [] };
const EXP = { type: 'experiment', id: 'e1', date: '2026-03-04', skill: 'wiki', kind: 'k', case: 'c', commit: 'abc1234', pr: '1', verdict: 'v', reasons: ['r'], practice: 'p', hidden: 'h', costUsd: '1.5' };

// Size / happy
// allow: Pin A10
it('should limit the index to 8 KB, a page to 6 KB and a note to 2 KB when the limits are read', () => {
  assert.deepEqual(LIMITS, { index: 8192, page: 6144, note: 2048 });
});

describe('parsePage', () => {
  // Topic / happy
  it('should give the values, the body and its first line when the text has front matter', () => {
    const text = '---\ntype: topic\ntitle: "A: \\"b\\" # c"\ncovers: ["a", "b c"]\nbare: [x, y]\nblock:\n- one\n- two\nplain: ภาษาไทย ok\n---\nfirst body line\nsecond\n';
    const page = parsePage(text);
    assert.deepEqual(page.data, { type: 'topic', title: 'A: "b" # c', covers: ['a', 'b c'], bare: ['x', 'y'], block: ['one', 'two'], plain: 'ภาษาไทย ok' });
    assert.equal(page.body.trim(), 'first body line\nsecond');
    assert.equal(page.bodyLine, 11);
  });

  // Topic / edge
  it('should give the same values when the text uses CRLF', () => {
    const page = parsePage('---\r\ntitle: CI\r\ncovers:\r\n- a\r\n---\r\nbody\r\n');
    assert.deepEqual(page.data, { title: 'CI', covers: ['a'] });
    assert.equal(page.body.trim(), 'body');
    assert.equal(page.bodyLine, 6);
  });

  // Topic / fail
  it('should give the whole text as body when there is no front matter', () => {
    for (const text of ['', '# Title\n\ntext\n', 'a\n---\nb: c\n---\n']) assert.deepEqual(parsePage(text), { data: {}, body: text, bodyLine: 1 });
  });
});

describe('writePage', () => {
  // Topic / happy
  it('should give the same data and trimmed body when the written page is parsed', () => {
    const data = { title: 'a: b # c', summary: '[not a list', covers: ['[x]', 'a, b', '"q"', '- d', ''], q: '"quoted"', s: "it's", e: '', pad: '  spaced  ', nl: 'a\nb', th: 'ทดสอบ', dash: '---' };
    const body = '\n\n## Traps\n\n---\nkey: value\n\n';
    const text = writePage(data, body);
    assert.equal(text.endsWith('\n') && !text.endsWith('\n\n'), true);
    const page = parsePage(text);
    assert.deepEqual(page.data, data);
    assert.equal(page.body.trim(), body.trim());
  });

  // Topic / edge
  it('should end in one newline when the body is empty', () => {
    const text = writePage({ title: 't' }, '');
    assert.match(text, /[^\n]\n$/);
    assert.deepEqual(parsePage(text).data, { title: 't' });
    assert.equal(parsePage(text).body.trim(), '');
  });
});

describe('pageErrors', () => {
  // Topic / happy
  it('should give no error when a topic, a note and an experiment are complete', () => {
    assert.deepEqual(pageErrors('topic', TOPIC, sections(TOPIC_SECTIONS)), []);
    assert.deepEqual(pageErrors('note', NOTE, sections(NOTE_SECTIONS)), []);
    assert.deepEqual(pageErrors('experiment', EXP, 'free text'), []);
  });

  // Topic / fail
  it('should name the field when one field of a kind is missing or empty', () => {
    const kinds = [['topic', TOPIC, sections(TOPIC_SECTIONS), ['title', 'summary', 'covers', 'checked', 'hash']],
      ['note', NOTE, sections(NOTE_SECTIONS), ['branch', 'written', 'commit', 'code', 'state']],
      ['experiment', EXP, 'x', ['id', 'date', 'skill', 'kind', 'case', 'commit', 'pr', 'verdict', 'reasons', 'practice', 'hidden', 'costUsd']]];
    for (const [kind, data, body, fields] of kinds) {
      for (const field of fields) {
        const { [field]: was, ...without } = data;
        for (const d of [without, { ...data, [field]: Array.isArray(was) ? [] : '' }]) {
          const errors = pageErrors(kind, d, body);
          assert.equal(errors.length, 1, `${kind} ${field}: ${errors}`);
          assert.match(errors[0], new RegExp(`\\b${field}\\b`), `${kind} ${field}`);
        }
      }
    }
  });

  // Note / fail
  it('should name the section when one section is missing', () => {
    for (const [kind, data, titles] of [['topic', TOPIC, TOPIC_SECTIONS], ['note', NOTE, NOTE_SECTIONS]]) {
      for (const title of titles) {
        const errors = pageErrors(kind, data, sections(titles.filter(t => t !== title)));
        assert.equal(errors.length, 1, `${kind} ${title}: ${errors}`);
        assert.ok(errors[0].includes(title), errors[0]);
      }
    }
  });

  // Note / edge
  it('should give one error for each section when the body is empty', () => {
    assert.equal(pageErrors('note', NOTE, '').length, NOTE_SECTIONS.length);
    assert.equal(pageErrors('topic', TOPIC, '').length, TOPIC_SECTIONS.length);
  });
});

describe('buildIndex', () => {
  const topic = (file, summary, covers) => ({ file, data: { ...TOPIC, title: file, summary, covers } });
  const day = n => `2026-01-${String(n).padStart(2, '0')}`;
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  const exp = n => ({ file: `experiments/exp-${letters[n - 1]}.md`, data: { ...EXP, id: `exp-${letters[n - 1]}`, date: day(n) } });
  const linked = out => [...out.matchAll(/\]\(([^)]*)\)/g)].map(m => m[1].replace(/^\.\//, '')).filter(l => l.endsWith('.md')); // the pages, not a folder link

  // Index / happy
  it('should give one line for each topic sorted by file when topics come in any order', () => {
    const out = buildIndex([topic('zeta.md', 'last one', ['z/**']), topic('alpha.md', 'first one', ['a/*.js', 'b/**'])]);
    assert.deepEqual(linked(out), ['alpha.md', 'zeta.md']);
    const line = out.split('\n').find(l => l.includes('](alpha.md') || l.includes('](./alpha.md'));
    for (const part of ['first one', 'a/*.js', 'b/**']) assert.ok(line.includes(part), line);
  });

  // Index / happy
  // allow: Kill Index
  it('should say that wiki.mjs index generates the file when it starts', () => {
    const head = buildIndex([]).split('\n').slice(0, 5).join('\n');
    assert.match(head, /wiki\.mjs index/);
    assert.match(head, /generated/i);
  });

  // Index / edge
  // allow: Kill Index
  it('should give the same bytes when the same pages come in another order', () => {
    const pages = [topic('b.md', 's', ['x']), exp(2), topic('a.md', 's', ['y']), exp(1), exp(3)];
    assert.equal(buildIndex([...pages].reverse()), buildIndex(pages));
  });

  // Index / edge
  it('should give no line for a note when a note is among the pages', () => {
    const out = buildIndex([{ file: 'log/2026-03-04-feat-x.md', data: NOTE }, topic('a.md', 's', ['x'])]);
    assert.deepEqual(linked(out), ['a.md']);
    assert.equal(out.includes('2026-03-04-feat-x'), false);
  });

  // Exper / edge
  it('should list all experiments newest first when there are exactly 20', () => {
    const pages = Array.from({ length: 20 }, (_, i) => exp(i + 1));
    assert.deepEqual(linked(buildIndex(pages)), pages.map(p => p.file).reverse());
  });

  // Exper / edge
  it('should list the newest 20 and a count when there are 23 experiments', () => {
    const pages = Array.from({ length: 23 }, (_, i) => exp(i + 1));
    const out = buildIndex(pages);
    assert.deepEqual(linked(out), pages.slice(3).map(p => p.file).reverse());
    const rest = out.split('\n').filter(l => !l.includes('](')).join('\n');
    assert.match(rest, /\b(3|23)\b/);
  });

  // Topic / edge
  it('should give the count line only when there are more than 20 experiments', () => {
    const lines = n => buildIndex(Array.from({ length: n }, (_, i) => exp(i + 1))).split('\n').filter(l => / older: /.test(l));
    assert.deepEqual(lines(20), []);
    assert.deepEqual(lines(21).map(l => l.slice(0, 10)), ['- 1 older:']);
  });
});

describe('globMatch', () => {
  // Find / happy
  it('should match inside one folder when the glob has a star or a question mark', () => {
    assert.equal(globMatch('src/*.js', 'src/a.js'), true);
    assert.equal(globMatch('src/*.js', 'src/a b ไทย.js'), true);
    assert.equal(globMatch('src/*.js', 'src/d/a.js'), false);
    assert.equal(globMatch('src/?.js', 'src/a.js'), true);
    assert.equal(globMatch('src/?.js', 'src/ab.js'), false);
    assert.equal(globMatch('src?a.js', 'src/a.js'), false);
  });

  // Find / happy
  it('should match at any depth when the glob has two stars', () => {
    for (const p of ['src/a.js', 'src/d/a.js', 'src/d/e/a.js']) assert.equal(globMatch('src/**/*.js', p), true, p);
    assert.equal(globMatch('src/**', 'src/d/e/a.md'), true);
    assert.equal(globMatch('**/a.js', 'a.js'), true);
    assert.equal(globMatch('src/**', 'lib/a.js'), false);
  });

  // Find / edge
  it('should match each choice when the glob has braces', () => {
    assert.equal(globMatch('src/{a,b}.js', 'src/a.js'), true);
    assert.equal(globMatch('src/{a,b}.js', 'src/b.js'), true);
    assert.equal(globMatch('src/{a,b}.js', 'src/c.js'), false);
  });

  // Find / edge
  it('should cover all files under a folder when the glob names a folder', () => {
    assert.equal(globMatch('src', 'src/d/a.js'), true);
    assert.equal(globMatch('src/d', 'src/d/a.js'), true);
    assert.equal(globMatch('src', 'srcx/a.js'), false);
    assert.equal(globMatch('src/a.js', 'src/a.js'), true);
  });

  // Find / fail
  it('should not match when a dot or a prefix differs', () => {
    assert.equal(globMatch('a.js', 'abjs'), false);
    assert.equal(globMatch('a.js', 'x/a.js'), false);
    assert.equal(globMatch('src/a.js', 'src/a.json'), false);
  });
});

describe('front matter as people write it', () => {
  const data = text => parsePage(`---\n${text}\n---\nbody\n`).data;

  // Topic / edge
  it('should read quotes, comments and folded text when a person writes the front matter', () => {
    assert.deepEqual(data("title: 'it''s ok' # why\nsummary: \"a # b\" # c\nstate: open # now\ncovers: [\"a\", 'b'] # two"), { title: "it's ok", summary: 'a # b', state: 'open', covers: ['a', 'b'] });
    for (const mark of ['>', '|', '>-', '|+']) assert.deepEqual(data(`summary: ${mark}\n  one\n  two\ntitle: t`), { summary: 'one two', title: 't' }, mark);
    assert.deepEqual(data('title: Why PR #130 changed CI'), { title: 'Why PR #130 changed CI' });
    assert.deepEqual(data('  a line with no key\ntitle: t'), { title: 't' });
    assert.deepEqual(data('title: "broken \\x"'), { title: '"broken \\x"' });
  });

  // Topic / edge
  it('should take a brace as plain text when it has no partner', () => {
    assert.equal(globMatch('src/{a.js', 'src/{a.js'), true);
    assert.equal(globMatch('src/a,b.js', 'src/a,b.js'), true);
    assert.equal(globMatch('src/a}.js', 'src/a}.js'), true);
    assert.equal(globMatch('src/{a,b}.js', 'src/b.js'), true);
    assert.equal(globMatch('src/{a,b.js', 'src/b.js'), false);
    assert.equal(globMatch('src/}a{', 'src/}a{'), true);
    for (const f of ['a', 'b', 'c']) assert.equal(globMatch('src/{a,{b,c}}.js', `src/${f}.js`), true, f);
  });
});
