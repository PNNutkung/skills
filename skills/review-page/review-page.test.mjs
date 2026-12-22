// The review-page CLI: check, page, answers (ADR 0033).
// flags: defaults (REVIEW_PAGE_LANGUAGE is passed in env objects, never read from process.env here)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from './review-page.mjs';

const CLI = fileURLToPath(new URL('./review-page.mjs', import.meta.url));
const EN = { REVIEW_PAGE_LANGUAGE: 'en' };
const T1 = '2026-12-20T10:00:00.000Z', T2 = '2026-12-21T10:00:00.000Z';
const noStdin = () => { throw new Error('stdin was read'); };
const run = (argv, env = EN, stdin = noStdin) => main(argv, { env, stdin });

const question = (id, over = {}) => ({
  id, title: `Title ${id}`, source: `source of ${id}`, context: `context ${id}`, doing: `doing ${id}`, why: `why ${id}`, gain: `gain ${id}`,
  options: [{ letter: 'A', text: `first ${id}`, pros: ['fast'], cons: ['big'] }, { letter: 'B', text: `second ${id}`, pros: ['small'], cons: ['slow'] }],
  recommended: 'A', reason: `reason ${id}`, ...over,
});
const toMd = ({ brief, questions }) => [`brief: ${brief}`, ...questions.map(q => [
  `Q${q.id.slice(1)}: ${q.title}`, ...['source', 'context', 'doing', 'why', 'gain'].map(k => `${k}: ${q[k]}`),
  ...q.options.flatMap(o => [`(${o.letter}) ${o.text}`, ...o.pros.map(p => `  + ${p}`), ...o.cons.map(c => `  - ${c}`)]),
  `recommended: ${q.recommended}, ${q.reason}`,
].join('\n'))].join('\n\n') + '\n';
const doc = (...questions) => ({ brief: 'The work is a page.', questions });
const TWO = doc(question('Q1'), question('Q2'));
const folder = () => mkdtempSync(join(tmpdir(), 'review-cli-'));
/** A new folder with q.md (or q.json) and other files -> { dir, file, at }. */
function setup(value = TWO, { format = 'md', files = {} } = {}) {
  const dir = folder(), at = name => join(dir, name), file = at(`q.${format}`);
  writeFileSync(file, format === 'md' ? toMd(value) : JSON.stringify(value));
  for (const [name, text] of Object.entries(files)) writeFileSync(at(name), text);
  return { dir, at, file };
}
const text = path => readFileSync(path, 'utf8');
const part = (html, tag, start) => {
  const from = html.indexOf(start);
  assert.notEqual(from, -1, `missing ${start}`);
  return html.slice(from, html.indexOf(`</${tag}>`, from));
};
const done = (html, id) => part(html, 'details', `<details class="item done" data-done="${id}">`);
const open = (html, id) => part(html, 'section', `<section class="item" data-item="${id}">`);
const NEW = '<span class="new">';

describe('check command', () => {
  // Commands / happy
  it('should give the number of questions when the file is well formed', async () => {
    assert.deepEqual(await run(['check', setup().file]), { code: 0, out: { ok: true, questions: 2 } });
  });

  // Json / happy
  it('should give the number of questions when the file is JSON', async () => {
    assert.deepEqual(await run(['check', setup(TWO, { format: 'json' }).file]), { code: 0, out: { ok: true, questions: 2 } });
  });

  // Brief / fail
  it('should exit 1 with every error when the brief and a source are missing', async () => {
    const { file } = setup({ brief: '', questions: [question('Q1'), question('Q2', { source: '' })] });
    assert.deepEqual(await run(['check', file]), { code: 1, out: { ok: false, errors: [
      'brief is missing: say what the work is, why, and link the ticket or the request', 'Q2 needs source: where the question comes from'] } });
  });

  // Json / fail
  it('should exit 1 and name the key when the JSON has an unknown one', async () => {
    const { file } = setup(doc(question('Q1', { titel: 'x' })), { format: 'json' });
    assert.deepEqual(await run(['check', file]), { code: 1, out: { ok: false, errors: ['Q1: unknown key "titel"'] } });
  });

  // Commands / fail
  it('should exit 1 and name the file when it cannot be read', async () => {
    const file = join(folder(), 'none.md');
    for (const argv of [['check', file], ['page', file], ['answers', file, '--line', 'Q1 A']]) {
      const { code, out } = await run(argv);
      assert.equal(code, 1);
      assert.equal(out.ok, false);
      assert.equal(out.errors.length, 1);
      assert.ok(out.errors[0].startsWith(`cannot read ${file}: `), out.errors[0]);
    }
  });
});

describe('usage', () => {
  // Commands / fail
  it('should exit 2 with one error when the command line is wrong', async () => {
    const { file } = setup();
    for (const argv of [[], ['nope', file], ['check'], ['page'], ['answers', '--line', 'Q1 A'], ['check', file, file], ['answers', file], ['answers', file, '--line'], ['check', file, '--nope'], ['page', file, '--nope', 'x']]) {
      const { code, out } = await run(argv), where = JSON.stringify(argv);
      assert.equal(code, 2, where);
      assert.deepEqual(Object.keys(out), ['ok', 'errors'], where);
      assert.equal(out.ok, false, where);
      assert.equal(out.errors.length, 1, where);
      assert.match(out.errors[0], /\w/, where);
    }
  });

  // Commands / edge
  it('should exit 2 when the file name ends in neither .md nor .json', async () => {
    for (const name of ['q.txt', 'q', 'md', 'q.md.bak']) {
      assert.deepEqual(await run(['check', join(folder(), name)]), { code: 2, out: { ok: false, errors: ['FILE must end in .md or .json'] } }, name);
    }
  });

  // Lang / fail
  it('should exit 2 and save nothing when REVIEW_PAGE_LANGUAGE is not a language code', async () => {
    const { at, file } = setup();
    for (const argv of [['page', file], ['answers', file, '--line', 'Q1 A']]) {
      const { code, out } = await run(argv, { REVIEW_PAGE_LANGUAGE: 'thai' });
      assert.equal(code, 2);
      assert.equal(out.ok, false);
      assert.equal(out.errors.length, 1);
      assert.ok(out.errors[0].includes('REVIEW_PAGE_LANGUAGE="thai" is not valid'), out.errors[0]);
    }
    assert.ok(!existsSync(at('answers.md')) && !existsSync(at('q.html')));
  });
});

describe('page command', () => {
  // Commands / happy
  it('should write the page next to the file when no answer is saved', async () => {
    const { at, file } = setup();
    assert.deepEqual(await run(['page', file]), { code: 0, out: { ok: true, page: at('q.html'), round: 1, answered: [], open: ['Q1', 'Q2'] } });
    const html = text(at('q.html'));
    assert.ok(html.includes('<html lang="en"'));
    assert.ok(html.includes('id="copy"'));
    assert.ok(!html.includes('<details class="item done"'));
  });

  // Commands / fail
  it('should write no page when a question is not complete', async () => {
    const { at, file } = setup(doc(question('Q1', { gain: '' })));
    assert.deepEqual(await run(['page', file]), { code: 1, out: { ok: false, errors: ['Q1 needs gain: what the user gets once it is answered'] } });
    assert.ok(!existsSync(at('q.html')));
  });

  // Commands / edge
  it('should use the other folder and the other answers file when the options name them', async () => {
    const { dir, at, file } = setup(TWO, { files: { 'other.md': `A2: B\ntime: ${T1}\n`, 'answers.md': `A1: A\ntime: ${T1}\n` } });
    const out = join(dir, 'out');
    mkdirSync(out);
    assert.deepEqual(await run(['page', file, '--answers', at('other.md'), '--out', out]),
      { code: 0, out: { ok: true, page: join(out, 'q.html'), round: 2, answered: ['Q2'], open: ['Q1'] } });
    assert.ok(existsSync(join(out, 'q.html')) && !existsSync(at('q.html')));
  });

  // Brief / happy
  it('should show the brief first and the source in each question when it writes the page', async () => {
    const { at, file } = setup(TWO, { files: { 'answers.md': `A1: A\ntime: ${T1}\n` } });
    await run(['page', file]);
    const html = text(at('q.html'));
    const brief = html.search(/class="brief[" ]/);
    assert.notEqual(brief, -1);
    assert.ok(html.indexOf('The work is a page.', brief) < html.indexOf('data-done="Q1"') && brief < html.indexOf('data-done="Q1"'));
    assert.ok(done(html, 'Q1').includes('source of Q1'));
    assert.ok(open(html, 'Q2').includes('source of Q2'));
  });

  // Brief / edge
  it('should escape all text of the user when it holds HTML', async () => {
    const evil = '<img src=x onerror=alert(1)>';
    const attack = id => question(id, { title: evil, source: evil, context: evil, doing: evil, why: evil, gain: evil, reason: evil,
      options: [{ letter: 'A', text: evil, pros: [evil], cons: [evil] }, { letter: 'B', text: evil, pros: [evil], cons: [evil] }] });
    const { at, file } = setup({ brief: evil, questions: [attack('Q1'), attack('Q2')] }, { files: { 'answers.md': `A1: A: note ${evil}\ntime: ${T1}\n` } });
    assert.equal((await run(['page', file])).code, 0);
    const html = text(at('q.html'));
    assert.ok(!html.includes('<img'));
    assert.ok(done(html, 'Q1').includes('note &lt;img src=x onerror=alert(1)&gt;'));
    assert.ok(open(html, 'Q2').includes('&lt;img src=x onerror=alert(1)&gt;'));
  });

  // Json / happy
  it('should give the same page bytes when the same questions come as Markdown and as JSON', async () => {
    const files = { 'answers.md': `A1: B: my note\ntime: ${T1}\n` };
    const md = setup(TWO, { files }), js = setup(TWO, { files, format: 'json' });
    assert.equal((await run(['page', md.file])).code, 0);
    assert.deepEqual((await run(['page', js.file])).out, { ok: true, page: js.at('q.html'), round: 2, answered: ['Q1'], open: ['Q2'] });
    assert.deepEqual(readFileSync(js.at('q.html')), readFileSync(md.at('q.html')));
  });
});

describe('answered questions on the page', () => {
  // Answered / happy
  it('should fold the answered question on top and mark the open one new when one answer is saved', async () => {
    const { at, file } = setup(TWO, { files: { 'answers.md': `A2: B: keep it small\ntime: ${T1}\n` } });
    assert.deepEqual((await run(['page', file])).out, { ok: true, page: at('q.html'), round: 2, answered: ['Q2'], open: ['Q1'] });
    const html = text(at('q.html')), folded = done(html, 'Q2'), asked = open(html, 'Q1');
    assert.ok(html.indexOf('data-done="Q2"') < html.indexOf('data-item="Q1"'));
    assert.match(folded, /\bB\b/);
    assert.ok(folded.includes('keep it small'));
    assert.ok(!folded.includes('type="radio"') && !folded.includes('data-item') && !folded.includes(NEW));
    assert.ok(asked.includes(NEW) && asked.includes('type="radio"'));
    assert.ok(!html.includes('data-item="Q2"') && !html.includes('data-done="Q1"'));
    assert.ok(html.includes('id="copy"'));
  });

  // Answered / fail
  it('should mark no question new when no answer is saved for a question of the file', async () => {
    const { at, file } = setup(TWO, { files: { 'answers.md': `A9: B\ntime: ${T1}\n` } });
    const { out } = await run(['page', file]);
    assert.deepEqual([out.answered, out.open], [[], ['Q1', 'Q2']]);
    const html = text(at('q.html'));
    assert.ok(!html.includes(NEW));
    assert.ok(open(html, 'Q1').includes('type="radio"'));
  });

  // Answered / edge
  it('should show no copy button when every question is answered', async () => {
    const { at, file } = setup(TWO, { files: { 'answers.md': `A1: A\ntime: ${T1}\n\nA2: B\ntime: ${T1}\n` } });
    assert.deepEqual((await run(['page', file])).out, { ok: true, page: at('q.html'), round: 1, answered: ['Q1', 'Q2'], open: [] });
    const html = text(at('q.html'));
    assert.ok(!html.includes('id="copy"') && !html.includes('data-item="'));
    assert.ok(done(html, 'Q1') && done(html, 'Q2'));
  });

  // Answered / edge
  it('should count the rounds by the first answer times when answers came at different times', async () => {
    const three = doc(question('Q1'), question('Q2'), question('Q3'));
    const cases = [
      [`A1: A\ntime: ${T1}\n\nA2: B\ntime: ${T2}\n`, 3],
      [`A1: A\ntime: ${T1}\n\nA2: B\ntime: ${T1}\n`, 2],
      [`A1: A\ntime: ${T2}\nwas: B (${T1})\n\nA2: B\ntime: ${T1}\n`, 2],
      [`A1: A\ntime: ${T2}\nwas: B (${T2})\nwas: A (${T1})\n\nA2: B\ntime: ${T2}\n`, 3],
      [`A1: A\ntime: ${T1}\n\nA2: B\ntime: ${T2}\n\nA3: B\ntime: ${T2}\n`, 2],
      ['A1: A\n\nA2: A\n\nA3: A\n', 1],
    ];
    for (const [answers, round] of cases) {
      const { file } = setup(three, { files: { 'answers.md': answers } });
      assert.equal((await run(['page', file])).out.round, round, answers);
    }
  });

  // Words / happy
  it('should say that the question is answered in words when the answer has no letter', async () => {
    const { at, file } = setup(TWO, { files: { 'answers.md': `A1: both of them\ntime: ${T1}\n` } });
    assert.deepEqual((await run(['page', file])).out.answered, ['Q1']);
    const folded = done(text(at('q.html')), 'Q1');
    assert.match(folded, /answered in words/i);
    assert.ok(folded.includes('both of them'));
  });
});

describe('answers command', () => {
  // Save / happy
  it('should save the line and write the page when the line is right', async () => {
    const { at, file } = setup();
    assert.deepEqual(await run(['answers', file, '--line', 'Q1 B: my note, with comma']), { code: 0, out: {
      ok: true, answers: at('answers.md'), saved: [{ id: 'Q1', pick: 'B', note: 'my note, with comma' }], confirm: [], page: at('q.html'), round: 2, answered: ['Q1'], open: ['Q2'] } });
    assert.match(text(at('answers.md')), /^A1: B: my note, with comma\ntime: \d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z\n$/);
    assert.ok(done(text(at('q.html')), 'Q1').includes('my note, with comma'));
  });

  // Commands / edge
  it('should read the line from stdin and save to the named file when the line is a dash', async () => {
    const { at, dir, file } = setup(TWO, { format: 'json' });
    const { code, out } = await run(['answers', file, '--line', '-', '--answers', at('mine.md'), '--out', dir], EN, () => 'Q1 A\nQ2 B\n');
    assert.equal(code, 0);
    assert.deepEqual(out, { ok: true, answers: at('mine.md'), saved: [{ id: 'Q1', pick: 'A', note: '' }, { id: 'Q2', pick: 'B', note: '' }], confirm: [], page: at('q.html'), round: 1, answered: ['Q1', 'Q2'], open: [] });
    assert.ok(existsSync(at('mine.md')) && !existsSync(at('answers.md')));
  });

  // Change / happy
  it('should say what the answer was when a saved answer changes', async () => {
    const { at, file } = setup(TWO, { files: { 'answers.md': `A1: A\ntime: ${T1}\n` } });
    assert.deepEqual((await run(['answers', file, '--line', 'Q1 B'])).out.saved, [{ id: 'Q1', pick: 'B', note: '', was: 'A' }]);
    assert.ok(text(at('answers.md')).endsWith(`\nwas: A (${T1})\n`));
  });

  // Words / happy
  it('should list the answers to confirm when they are not one clear letter', async () => {
    const { file } = setup();
    const { code, out } = await run(['answers', file, '--line', 'Q1 both of them, Q2 A * more']);
    assert.equal(code, 0);
    assert.deepEqual(out.confirm, ['Q1', 'Q2']);
    assert.deepEqual(out.saved, [{ id: 'Q1', pick: '', note: 'both of them' }, { id: 'Q2', pick: 'A', note: '* more' }]);
  });

  // Words / fail
  it('should save nothing at all when one question or letter is unknown', async () => {
    const { at, file } = setup();
    assert.deepEqual(await run(['answers', file, '--line', 'Q1 A, Q9 A, Q2 D']),
      { code: 1, out: { ok: false, errors: ['Q9 is not a question in this file', 'Q2 has no option D (A, B)'] } });
    assert.ok(!existsSync(at('answers.md')) && !existsSync(at('q.html')));
  });

  // Save / fail
  it('should save nothing when the line is empty or the question file is wrong', async () => {
    const good = setup(), wrong = setup(doc(question('Q1'), question('Q1')));
    assert.deepEqual(await run(['answers', good.file, '--line', '']), { code: 1, out: { ok: false, errors: ['no answer found: write a line such as Q1 A, Q2 B: note'] } });
    assert.deepEqual(await run(['answers', wrong.file, '--line', 'Q1 A']), { code: 1, out: { ok: false, errors: ['Q1 is there twice'] } });
    assert.ok(!existsSync(good.at('answers.md')) && !existsSync(wrong.at('answers.md')));
  });

  // OldFiles / edge
  it('should save the answer when the question file is an old one with no brief and source', async () => {
    const { at, file } = setup();
    writeFileSync(file, 'Q1: Which?\n(A) one\n(B) two\n');
    const r = await run(['answers', file, '--line', 'Q1 B']);
    assert.deepEqual([r.code, r.out.saved, r.out.answered], [0, [{ id: 'Q1', pick: 'B', note: '' }], ['Q1']]);
    assert.match(text(at('answers.md')), /^A1: B\n/);
    assert.equal((await run(['page', file])).code, 1, 'a new page still needs them');
  });

  // Save / fail
  it('should exit 1 and change nothing when another session saves at the same time', async () => {
    const { at, file } = setup(TWO, { files: { 'answers.md.lock': '' } });
    assert.deepEqual(await run(['answers', file, '--line', 'Q1 A']),
      { code: 1, out: { ok: false, errors: [`another session is saving answers to ${at('answers.md')}: run the command again`] } });
    assert.ok(!existsSync(at('answers.md')));
  });
});

describe('language of the page', () => {
  const thai = (...ids) => ({ brief: 'งานคือหน้าเว็บ', questions: ids.map(id => question(id, { title: `คำถาม ${id}` })) });

  // Lang / happy
  it('should write a thai page from the copy when the language is not set', async () => {
    for (const format of ['md', 'json']) {
      const copy = thai('Q1', 'Q2');
      const { at, file } = setup(TWO, { format, files: { [`q.th.${format}`]: format === 'md' ? toMd(copy) : JSON.stringify(copy) } });
      assert.deepEqual(await run(['page', file], {}), { code: 0, out: { ok: true, page: at('q.html'), round: 1, answered: [], open: ['Q1', 'Q2'] } });
      const html = text(at('q.html'));
      assert.ok(html.includes('<html lang="th"') && html.includes('งานคือหน้าเว็บ') && html.includes('คำถาม Q1'));
      assert.ok(!html.includes('The work is a page.') && !html.includes('Title Q1'));
    }
  });

  // Lang / fail
  it('should exit 3 and name the copy to write when there is none', async () => {
    for (const format of ['md', 'json']) {
      const { at, file } = setup(TWO, { format });
      const { code, out } = await run(['page', file], {});
      assert.equal(code, 3);
      assert.deepEqual([out.ok, out.translate, out.page], [true, at(`q.th.${format}`), undefined]);
      assert.ok(!existsSync(at('q.html')));
    }
  });

  // Lang / edge
  it('should look for the copy next to the page when the page goes to another folder', async () => {
    const { dir, file } = setup();
    const out = join(dir, 'out');
    mkdirSync(out);
    assert.equal((await run(['page', file, '--out', out], { REVIEW_PAGE_LANGUAGE: 'ja' })).out.translate, join(out, 'q.ja.md'));
  });

  // Lang / fail
  it('should exit 1 with no page when the copy has other questions or letters', async () => {
    const { at, file } = setup(TWO, { files: { 'q.th.md': toMd(thai('Q1', 'Q3')) } });
    assert.deepEqual(await run(['page', file], {}), { code: 1, out: { ok: false, errors: ['the copy has questions Q1, Q3 but the source has Q1, Q2'] } });
    assert.ok(!existsSync(at('q.html')));
  });

  // Lang / edge
  it('should ask for the copy again when the source changed after the copy was used', async () => {
    const { at, file } = setup(TWO, { files: { 'q.th.md': toMd(thai('Q1', 'Q2')) } });
    assert.equal((await run(['page', file], {})).code, 0);
    writeFileSync(file, toMd(doc(question('Q1', { gain: 'another gain' }), question('Q2'))));
    const { code, out } = await run(['page', file], {});
    assert.equal(code, 3);
    assert.deepEqual([out.ok, out.translate, out.page], [true, at('q.th.md'), undefined]);
    writeFileSync(at('q.th.md'), toMd({ ...thai('Q1', 'Q2'), brief: 'งานใหม่' }));
    assert.equal((await run(['page', file], {})).code, 0);
    assert.ok(text(at('q.html')).includes('งานใหม่'));
  });

  // Lang / edge
  it('should save the answers and exit 3 when the page waits for its copy', async () => {
    const { at, file } = setup();
    const { code, out } = await run(['answers', file, '--line', 'Q1 A'], {});
    assert.equal(code, 3);
    assert.deepEqual([out.ok, out.translate, out.page, out.saved], [true, at('q.th.md'), undefined, [{ id: 'Q1', pick: 'A', note: '' }]]);
    assert.match(text(at('answers.md')), /^A1: A\ntime: /);
  });
});

describe('running the CLI', () => {
  const spawn = (args, input) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', input, env: { PATH: process.env.PATH, ...EN } });

  // Commands / happy
  it('should print one JSON line and exit 0 when the command works', () => {
    const { at, file } = setup();
    const r = spawn(['answers', file, '--line', '-'], 'Q1 A, Q2 B: from stdin\n');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^[^\n]+\n$/);
    assert.deepEqual(JSON.parse(r.stdout).saved, [{ id: 'Q1', pick: 'A', note: '' }, { id: 'Q2', pick: 'B', note: 'from stdin' }]);
    assert.ok(existsSync(at('q.html')));
  });

  // Commands / fail
  it('should print the errors as one JSON line and exit 1 or 2 when the command fails', () => {
    const { file } = setup({ brief: 'b', questions: [question('Q1', { title: '' })] });
    const failed = spawn(['check', file]), usage = spawn(['check', 'q.txt']);
    assert.equal(failed.status, 1);
    assert.equal(failed.stdout, '{"ok":false,"errors":["Q1 needs a title"]}\n');
    assert.equal(usage.status, 2);
    assert.equal(usage.stdout, '{"ok":false,"errors":["FILE must end in .md or .json"]}\n');
  });
});

describe('page that cannot be written', () => {
  // Commands / fail
  it('should exit 1 and save nothing when the page or the answers folder is inside a git tree', () => {
    const { at, file } = setup(), repo = at('repo');
    mkdirSync(join(repo, '.git'), { recursive: true });
    const error = `${repo} is inside a git working tree (${repo}): pass an outDir outside the repo`;
    assert.deepEqual(run(['page', file, '--out', repo]), { code: 1, out: { ok: false, errors: [error] } });
    const refused = { code: 1, out: { ok: false, errors: [`${repo} is inside a git working tree (${repo}): keep the answers and the page outside the repo`] } };
    assert.deepEqual(run(['answers', file, '--line', 'Q1 A', '--out', repo]), refused);
    assert.deepEqual(run(['answers', file, '--line', 'Q1 A', '--answers', join(repo, 'answers.md')]), refused);
    assert.ok(!existsSync(at('answers.md')) && !existsSync(join(repo, 'answers.md')));
  });

  // Lang / edge
  it('should say the answers are saved when only the page fails', () => {
    const { dir, file } = setup(TWO, { files: { 'q.th.md': toMd(doc(question('Q1'))) } });
    assert.deepEqual(run(['answers', file, '--line', 'Q1 A'], {}), { code: 1, out: { ok: false, answers: join(dir, 'answers.md'), saved: [{ id: 'Q1', pick: 'A', note: '' }], confirm: [],
      errors: ['the copy has questions Q1 but the source has Q1, Q2'] } });
  });

  // Commands / fail
  it('should exit 1 with the error when the answers file cannot be written', () => {
    const { at, file } = setup();
    const r = run(['answers', file, '--line', 'Q1 A', '--answers', at('no-such-folder/answers.md')]);
    assert.equal(r.code, 1);
    assert.equal(r.out.ok, false);
    assert.match(r.out.errors[0], /^ENOENT/);
  });

  // Lang / fail
  it('should refuse the copy when it lost the brief', () => {
    const { at, file } = setup();
    writeFileSync(at('q.th.md'), toMd(TWO).replace(/^brief:.*\n/, ''));
    assert.deepEqual(run(['page', file], {}), { code: 1, out: { ok: false, errors: ['the copy has no brief'] } });
  });

  // Lang / fail
  it('should list what is wrong in the copy when the JSON copy cannot be read', () => {
    const { at, file } = setup(TWO, { format: 'json' });
    writeFileSync(at('q.th.json'), JSON.stringify({ ...TWO, extra: 1 }));
    assert.deepEqual(run(['page', file], {}), { code: 1, out: { ok: false, errors: ['unknown key "extra"'] } });
  });

  // Commands / edge
  it('should name the three commands when the command is not one of them', () => {
    const usage = 'usage: review-page.mjs check FILE | page FILE [--answers FILE] [--out DIR] | answers FILE --line TEXT [--answers FILE] [--out DIR]';
    for (const argv of [[], ['nope', 'q.md'], ['check'], ['check', 'a.md', 'b.md']]) assert.deepEqual(run(argv), { code: 2, out: { ok: false, errors: [usage] } });
    assert.deepEqual(run(['answers', 'q.md']), { code: 2, out: { ok: false, errors: [`answers needs --line TEXT\n${usage}`] } });
    const unknown = run(['check', 'q.md', '--nope']).out.errors[0];
    assert.ok(unknown.startsWith("Unknown option '--nope'") && unknown.endsWith(`\n${usage}`), unknown);
  });
});

describe('docs of the question loop', () => {
  const root = fileURLToPath(new URL('../../', import.meta.url)), at = name => text(join(root, name));

  // Docs / happy
  it('should show each command and every part of a question when SKILL.md explains the loop', () => {
    const skill = at('skills/review-page/SKILL.md');
    for (const cmd of ['check questions.md', 'page questions.md', 'answers questions.md --line']) assert.ok(skill.includes(`review-page.mjs" ${cmd}`), cmd);
    const [example] = /^ {3}brief: [^]*?^ {3}recommended: .*$/m.exec(skill);
    const file = join(folder(), 'q.md');
    writeFileSync(file, example.replace(/^ {3}/gm, ''));
    assert.deepEqual(run(['check', file]), { code: 0, out: { ok: true, questions: 1 } });
  });

  // Docs / fail
  it('should send the agent to the new commands when the other skills describe their pages', () => {
    const dod = at('skills/definition-of-done/SKILL.md'), flow = at('skills/dev-workflow/SKILL.md');
    assert.match(dod, /review-page\.mjs" answers <run>\/questions\.md --line/);
    assert.match(dod, /approval --line 'Ticket A #<code>'/);
    assert.match(flow, /board\.<lang>\.json/);
    assert.match(flow, /interface\.html/);
  });

  // Docs / edge
  it('should say that the skill works alone when README lists it', () => {
    assert.match(at('README.md'), /^\| \[`review-page`\][^\n]*saves the answers, alone, with no DoD session/m);
  });

  // Rule / happy
  it('should ask for a page when the reply rule speaks of a question round', () => {
    const lines = at('rules/reply-style.md').split('\n').filter(l => l.includes('rule: reply-style/question-page'));
    assert.equal(lines.length, 1, 'one line');
    assert.match(lines[0], /questions with options goes to the user as a page that `skills\/review-page\/review-page\.mjs page` writes/);
  });

  // Rule / fail
  it('should name what checks the rule when the enforcer list covers it', () => {
    assert.deepEqual(JSON.parse(at('rules/enforcers.json'))['reply-style/question-page'].status, 'partial');
  });

  // Rule / edge
  it('should point to a file that is there when the rule names the command', () => {
    assert.ok(existsSync(join(root, 'skills/review-page/review-page.mjs')));
  });
});
