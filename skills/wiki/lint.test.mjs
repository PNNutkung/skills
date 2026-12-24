// Unit tests for lintPage (ADR 0038): sources, links, size, conflict marks and private text, with file and line.
//   node --test skills/wiki/lint.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LIMITS } from './format.mjs';
import { lintPage } from './lint.mjs';

const TOPIC_FILE = 'docs/wiki/ci.md';
const NOTE_FILE = 'docs/wiki/log/2026-03-04-feat-x.md';
const EXP_FILE = 'docs/wiki/experiments/e1.md';
const FILES = new Set(['src/a.js', 'docs/adr/1.md', 'docs/wiki/other.md']);
const exists = p => FILES.has(p);
const SRC = '[a](../../src/a.js)';

const front = fields => `---\n${Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join('\n')}\n---\n`;
const TOPIC_FRONT = front({ type: 'topic', title: 'CI', summary: 's', covers: '["src/**"]', checked: 'abc1234', hash: 'h1' });
const NOTE_FRONT = front({ type: 'note', branch: 'feat/x', written: '2026-03-04T12:00:00Z', commit: 'abc1234', code: 'h1', state: 'open', lessons: '[]' });
const EXP_FRONT = front({ type: 'experiment', id: 'e1', date: '2026-03-04', skill: 'wiki', kind: 'k', case: 'c', commit: 'abc1234', pr: '1', verdict: 'v', reasons: '["r"]', practice: 'p', hidden: 'h', costUsd: '1' });
// a topic page whose "How it works now" holds `extra`; the other sections are None.
const topic = extra => `${TOPIC_FRONT}## How it works now\n\n${extra}\n\n## Tried, and it failed\n\nNone.\n\n## Traps\n\nNone.\n\n## Open work\n\nNone.\n`;
const note = extra => `${NOTE_FRONT}## Goal\n\n${extra}\n\n## Done\n\nx\n\n## Tried, and it failed\n\nx\n\n## Left, and the next step\n\nx\n\n## Skills to use\n\nx\n`;
const lineOf = (text, part) => text.split('\n').findIndex(l => l.includes(part)) + 1;
const lint = (file, text) => lintPage({ file, text, exists });
const found = list => list.map(f => [f.kind, f.line]);

describe('source', () => {
  // Sources / happy
  it('should give no finding when each block links to a file, a pull request, an issue, a commit or a merge request', () => {
    const urls = ['https://github.com/o/r/pull/12', 'https://github.com/o/r/issues/3', 'https://github.com/o/r/commit/abc1234', 'https://gitlab.com/o/r/-/merge_requests/4'];
    const extra = [`A ${SRC}.`, 'B [b](../adr/1.md#part).', 'C [c](other.md).', ...urls.map(u => `D [d](${u}).`)].join('\n\n');
    assert.deepEqual(lint(TOPIC_FILE, topic(extra)), { errors: [], warnings: [] });
  });

  // Sources / edge
  it('should read the whole target when a link has angle marks, brackets or a title', () => {
    const files = new Set(['docs/a b.md', 'docs/a(1).md', 'docs/c.md']);
    const check = link => lintPage({ file: TOPIC_FILE, text: topic(`See ${link}.`), exists: p => files.has(p) }).errors;
    for (const l of ['[x](<../a b.md>)', '[x](../a(1).md)', '[x](../c.md "a title")', "[x](../c.md 'a title')"]) assert.deepEqual(check(l), [], l);
    assert.match(check('[x](../%zz.md)').map(e => e.message).join(), /%zz\.md/);
    assert.deepEqual(check('[x](<../a c.md>)').map(e => e.kind).includes('link'), true);
  });

  // Sources / fail
  it('should name the file and line when a paragraph or a list item has no source', () => {
    const text = topic(`No source here\nsecond line of it.\n\n- item with ${SRC}\n- bare item\n  - bare nested item\n  - nested ${SRC}`);
    const { errors, warnings } = lint(TOPIC_FILE, text);
    assert.deepEqual(found(errors), [['source', lineOf(text, 'No source here')], ['source', lineOf(text, '- bare item')], ['source', lineOf(text, 'bare nested item')]]);
    assert.deepEqual(errors.map(e => e.file), [TOPIC_FILE, TOPIC_FILE, TOPIC_FILE]);
    assert.ok(errors.every(e => typeof e.message === 'string' && e.message));
    assert.deepEqual(warnings, []);
  });

  // Sources / edge
  it('should ask no source when the block is a heading, a code fence, a comment, a table line or None.', () => {
    const extra = `### Sub heading\n\n\`\`\`\nplain code\n\n- not an item\n\`\`\`\n\n<!-- a comment\nover two lines -->\n\n| a | b |\n|---|---|\n| 1 | ${SRC} |\n\nNone.`;
    assert.deepEqual(lint(TOPIC_FILE, topic(extra)).errors, []);
    assert.deepEqual(lint(TOPIC_FILE, topic('None.').replace('## How', '# Title\n\n## How')).errors, []);
  });

  // Sources / edge
  it('should give one finding for a table when no cell has a source', () => {
    const text = topic('| a | b |\n|---|---|\n| 1 | 2 |\n| 3 | 4 |');
    assert.deepEqual(found(lint(TOPIC_FILE, text).errors), [['source', lineOf(text, '| a | b |')]]);
  });

  // Sources / edge
  it('should not count a link when it is in inline code or a code fence', () => {
    const text = topic(`Claim \`${SRC}\`.\n\n\`\`\`\n[gone](nowhere.md)\n\`\`\``);
    assert.deepEqual(found(lint(TOPIC_FILE, text).errors), [['source', lineOf(text, 'Claim')]]);
  });

  // Sources / fail
  it('should not count a URL as a source when it is no pull request, issue, commit or merge request', () => {
    const text = topic('See [site](https://example.com/docs).');
    assert.deepEqual(found(lint(TOPIC_FILE, text).errors), [['source', lineOf(text, 'See [site]')]]);
  });

  // Sources / edge
  it('should count round n as a source only when the page is an experiment', () => {
    assert.deepEqual(lint(EXP_FILE, `${EXP_FRONT}The case passed in round 2.\n`), { errors: [], warnings: [] });
    const bad = `${EXP_FRONT}No proof at all.\n`;
    assert.deepEqual(found(lint(EXP_FILE, bad).errors), [['source', lineOf(bad, 'No proof')]]);
    const text = topic('It passed in round 2.');
    assert.deepEqual(found(lint(TOPIC_FILE, text).errors), [['source', lineOf(text, 'round 2')]]);
  });

  // Sources / edge
  it('should ask no source when the page is a note, the README or the index', () => {
    assert.deepEqual(lint(NOTE_FILE, note('plain text')), { errors: [], warnings: [] });
    for (const file of ['docs/wiki/README.md', 'docs/wiki/index.md']) assert.deepEqual(lint(file, '# T\n\nplain text\n'), { errors: [], warnings: [] }, file);
  });

  // Sources / edge
  it('should give the same lines when the page uses CRLF', () => {
    const text = topic('ไม่มีที่มา');
    assert.deepEqual(found(lint(TOPIC_FILE, text.replaceAll('\n', '\r\n')).errors), [['source', lineOf(text, 'ไม่มีที่มา')]]);
  });
});

describe('link, format, conflict and private', () => {
  // Sources / fail
  it('should give a link error when a topic page links to a file that is not there', () => {
    const text = topic(`Claim ${SRC} and [gone](../../src/gone.js).`);
    const { errors, warnings } = lint(TOPIC_FILE, text);
    assert.deepEqual(found(errors), [['link', lineOf(text, 'gone.js')]]);
    assert.match(errors[0].message, /gone\.js/);
    assert.deepEqual(warnings, []);
  });

  // Sources / edge
  it('should give only a link warning when a note, experiment, README or index links to a missing file', () => {
    const pages = [[NOTE_FILE, note('[g](../gone.md)')], [EXP_FILE, `${EXP_FRONT}Round 1, see [g](gone.md) in round 1.\n`], ['docs/wiki/README.md', 'x [g](gone.md)\n'], ['docs/wiki/index.md', 'x [g](gone.md)\n']];
    for (const [file, text] of pages) {
      const { errors, warnings } = lint(file, text);
      assert.deepEqual(errors, [], file);
      assert.deepEqual(found(warnings), [['link', lineOf(text, 'gone.md')]], file);
      assert.equal(warnings[0].file, file);
    }
  });

  // Sources / fail
  it('should ask for a source too when the only link is dead or goes to a part of the page', () => {
    const errors = extra => lint(TOPIC_FILE, topic(extra)).errors.map(e => e.kind);
    assert.deepEqual(errors('Claim [gone](../../src/gone.js).'), ['link', 'source']);
    assert.deepEqual(errors('Claim [part](#traps).'), ['source']);
  });

  // Private / edge
  it('should give a warning on line 1 when a file has no place in the wiki', () => {
    assert.deepEqual(found(lint('docs/wiki/a/b/c.md', 'x\n').warnings), [['place', 1]]);
  });

  // Topic / fail
  it('should give a format error for each missing section and field when a page has none', () => {
    const { errors } = lint(TOPIC_FILE, `${front({ type: 'topic', title: 'CI', summary: 's', covers: '["src/**"]', checked: 'abc1234' })}## How it works now\n\nNone.\n\n## Traps\n\nNone.\n\n## Open work\n\nNone.\n`);
    assert.deepEqual(errors.map(e => e.kind), ['format', 'format']);
    assert.ok(errors.some(e => e.message.includes('Tried, and it failed')));
    assert.ok(errors.some(e => /\bhash\b/.test(e.message)));
  });

  // Same / fail
  it('should give a conflict error on each mark line when conflict marks are left', () => {
    const text = note('<<<<<<< HEAD\nmine\n=======\ntheirs\n>>>>>>> other');
    const errors = lint(NOTE_FILE, text).errors.filter(e => e.kind === 'conflict');
    assert.deepEqual(errors.map(e => e.line), [lineOf(text, '<<<<<<<'), lineOf(text, '>>>>>>>')]);
    assert.match(errors[0].message, /keep the right text/);
    assert.match(lint('docs/wiki/index.md', '<<<<<<< HEAD\n').errors[0].message, /run wiki\.mjs index/);
  });

  // Private / fail
  it('should give a private error with the line and no value when the page holds private text', () => {
    const value = 'gh' + 'p_' + 'a1'.repeat(18);
    for (const [file, text] of [[TOPIC_FILE, topic(`Claim ${value} ${SRC}`)], [NOTE_FILE, note(value)], ['docs/wiki/README.md', `x\n${value}\n`]]) {
      const result = lint(file, text);
      assert.deepEqual(found(result.errors), [['private', lineOf(text, value)]], file);
      assert.match(result.errors[0].message, /key or token/);
      assert.equal(JSON.stringify(result).includes(value), false);
    }
  });
});

describe('size', () => {
  const bytes = s => Buffer.byteLength(s);
  // pads the text with Thai (3 bytes each) and ASCII up to exactly n bytes
  const pad = (make, n) => {
    const room = n - bytes(make(''));
    const text = make('ก'.repeat(Math.floor(room / 3)) + 'x'.repeat(room % 3));
    assert.equal(bytes(text), n);
    return text;
  };
  const cases = [['page', TOPIC_FILE, x => topic(`${SRC} ${x}`), LIMITS.page, 'How it works now'], ['note', NOTE_FILE, note, LIMITS.note, 'Goal']];

  // Size / edge
  it('should give no finding when a page or a note has exactly the limit in bytes', () => {
    for (const [name, file, make, limit] of cases) assert.deepEqual(lint(file, pad(make, limit)), { errors: [], warnings: [] }, name);
  });

  // Size / fail
  it('should name the bytes, the limit and the longest section when a page or a note is one byte over', () => {
    for (const [name, file, make, limit, longest] of cases) {
      const { errors } = lint(file, pad(make, limit + 1));
      assert.deepEqual(found(errors), [['size', 1]], name);
      for (const part of [String(limit + 1), String(limit), longest]) assert.ok(errors[0].message.includes(part), `${name}: ${errors[0].message}`);
    }
  });

  // Size / fail
  it('should name the longest section when it is not the first', () => {
    const text = note('x').replace('## Done\n\nx', `## Done\n\n${'y'.repeat(LIMITS.note)}`);
    assert.match(lint(NOTE_FILE, text).errors[0].message, /the longest section is "Done"/);
  });

  // Size / edge
  it('should fail the index only when it is over its limit', () => {
    const make = x => `# Index\n\n${x}\n`;
    assert.deepEqual(lint('docs/wiki/index.md', pad(make, LIMITS.index)).errors, []);
    const { errors } = lint('docs/wiki/index.md', pad(make, LIMITS.index + 1));
    assert.deepEqual(errors.map(e => e.kind), ['size']);
    for (const part of [String(LIMITS.index + 1), String(LIMITS.index)]) assert.ok(errors[0].message.includes(part), errors[0].message);
  });
});
