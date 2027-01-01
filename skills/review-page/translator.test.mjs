// ADR 0053: a command that waits for the copy of a page names the small translator agent, and a copy that lost an id gives no page.
// flags: REVIEW_PAGE_TRANSLATOR_ENABLED is unset (the default) unless a test sets it; REVIEW_PAGE_LANGUAGE is ja, given as lang.
import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { copyFor, pageFor, pageLanguage, writePage } from './page.mjs';

const FLAG = 'REVIEW_PAGE_TRANSLATOR_ENABLED';
const AGENT = 'pnnutkung-skills:page-translator';
const CLI = join(import.meta.dirname, 'review-page.mjs');
const ROOT = join(import.meta.dirname, '..', '..');
const LONG_ID = 'AbcdefGhijkl'; // 12 characters: the longest id
const SOURCE = '# Plan\n\n- [ ] AC1 (happy): export a file\n- [x] AC2 (fail): say why\n\n**D1** Which encoding\n\n**D2** Which name\n';
const COPY = '# 計画\n\n- [ ] AC1 (happy): 出力\n- [x] AC2 (fail): 理由\n\n**D1** 文字コード\n\n**D2** 名前\n';

beforeEach(() => { delete process.env[FLAG]; });

function folder(t, files) {
  const d = mkdtempSync(join(tmpdir(), 'page-tr-'));
  t.after(() => rmSync(d, { recursive: true, force: true }));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(d, name), text);
  return { d, md: join(d, 'report.md'), copy: join(d, 'report.ja.md'), html: join(d, 'report.html') };
}
const ask = md => writePage(md, { lang: 'ja' });
/** The words of a prompt without the two paths, so that a language code or an id is not found inside a path. */
const words = (prompt, ...paths) => paths.reduce((s, p) => s.split(p).join(' '), prompt);
/** Which of the ids the warning names as whole words (the folder is left out). */
const named = (r, d, ids) => ids.filter(id => new RegExp(`(?<![A-Za-z0-9])${id}(?![A-Za-z0-9])`).test(String(r.pageWarning).split(d).join('')));
/** Asserts that the result asks again because exactly `lost` is not in the copy. */
function assertLost(r, f, lost, kept) {
  assert.equal(r.page, undefined);
  assert.equal(r.translate, f.copy);
  // allow: Copy CopyCheck
  assert.equal(r.translator?.agent, AGENT);
  assert.deepEqual(named(r, f.d, [...lost, ...kept]), lost);
}
const cli = (args, extra = {}) => {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('REVIEW_PAGE_') && k !== 'REPLY_STYLE_KIGOU_ENABLED'));
  const r = spawnSync(process.execPath, [CLI, ...args], { env: { ...env, REVIEW_PAGE_LANGUAGE: 'ja', ...extra }, encoding: 'utf8' });
  return { code: r.status, out: r.stdout ? JSON.parse(r.stdout) : null };
};
const QUESTIONS = 'brief: the **D12** choice\n\nQ1: Which pages?\nmatters: scope\nsource: the ticket\n(A) both\n  + a\n  - b\n(B) sales\n  + c\n  - d\ndoing: d\nwhy: w\ngain: g\nrecommended: B, r\ntime: t\n';

describe('translator of a page copy', () => {
  // Translator / happy
  // allow: Copy Translator
  it('should name the agent with the source, the target and the language when the copy is missing', t => {
    const f = folder(t, { 'report.md': SOURCE });
    const r = ask(f.md);
    assert.equal(r.translate, f.copy);
    assert.equal(r.translator?.agent, AGENT);
    const { prompt } = r.translator;
    assert.ok(prompt.includes(f.md), prompt);
    assert.ok(prompt.includes(f.copy), prompt);
    assert.match(words(prompt, f.copy, f.md), /(?<![A-Za-z])ja(?![A-Za-z])/);
    assert.doesNotMatch(words(prompt, f.copy, f.md), /\b(AC1|AC2|D1|D2)\b/, 'nothing is lost yet');
  });

  // Translator / edge
  it('should tell to start the agent, not to read the copy and else to write it oneself when a copy is asked', t => {
    const { note } = ask(folder(t, { 'report.md': SOURCE }).md).translator ?? {};
    assert.match(String(note), /\bstart\b/i);
    assert.match(String(note), /(not|n't|without)\s+(to\s+)?read/i);
    assert.match(String(note), /yourself/i);
  });

  // Translator / edge
  it('should show the source with a warning and name no agent when an old copy is there and no language is asked', t => {
    const f = folder(t, { 'report.md': SOURCE, 'report.ja.md': COPY });
    assert.ok(writePage(f.md, {}).page);
    writeFileSync(f.md, `${SOURCE}\nmore\n`);
    const r = copyFor(f.md);
    assert.deepEqual([r.src, r.md.endsWith('more\n'), 'translator' in r], [f.md, true, false]);
    assert.match(r.warning, /report\.ja\.md is older than report\.md: showing report\.md/);
  });

  // Translator / edge
  // allow: Copy Translator
  it('should name the agent and the same target when the copy is older than the source', t => {
    const f = folder(t, { 'report.md': SOURCE, 'report.ja.md': COPY });
    assert.ok(ask(f.md).page);
    writeFileSync(f.md, `${SOURCE}\nmore\n`);
    const r = ask(f.md);
    assert.equal(r.translator?.agent, AGENT);
    assert.ok(r.translator.prompt.includes(f.md) && r.translator.prompt.includes(f.copy), r.translator.prompt);
  });

  // Translator / happy
  // allow: Copy Translator
  it('should pass the translator on from pageFor and copyFor when a copy is asked', t => {
    const f = folder(t, { 'report.md': SOURCE });
    assert.equal(copyFor(f.md, { lang: 'ja' }).translator?.agent, AGENT);
    const write = process.stderr.write;
    process.stderr.write = () => true;
    try { assert.equal(pageFor(true, f.md, { lang: 'ja' }).translator?.agent, AGENT); } finally { process.stderr.write = write; }
  });

  // Translator / fail
  it('should name no translator when the page needs no copy', t => {
    const f = folder(t, { 'report.md': SOURCE, 'report.ja.md': COPY });
    assert.deepEqual(ask(f.md), { page: f.html });
    assert.deepEqual(writePage(f.md, { lang: 'en' }), { page: f.html });
  });

  // Translator / happy
  // allow: Copy Translator
  it('should print the translator next to translate when the review-page CLI exits 3', t => {
    const { d } = folder(t, { 'questions.md': QUESTIONS });
    const r = cli(['page', join(d, 'questions.md')]);
    assert.equal(r.code, 3);
    assert.equal(r.out.translate, join(d, 'questions.ja.md'));
    assert.equal(r.out.translator?.agent, AGENT);
    assert.ok(r.out.translator.prompt.includes(join(d, 'questions.md')) && r.out.translator.prompt.includes(join(d, 'questions.ja.md')));
  });

  // Translator / happy
  // allow: Blank Translator
  // allow: Kill Translator
  it('should run on Haiku with only Read and Write when the plugin brings page-translator', () => {
    const file = join(ROOT, 'agents', 'page-translator.md');
    assert.ok(existsSync(file), 'agents/page-translator.md');
    const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync(file, 'utf8'))?.[1] ?? '';
    const field = key => new RegExp(`^${key}:[ \\t]*(.*)$`, 'm').exec(front)?.[1].trim();
    assert.equal(field('name'), 'page-translator');
    assert.equal(field('model'), 'haiku');
    assert.deepEqual(String(field('tools')).replace(/[[\]]/g, '').split(',').map(s => s.trim()).sort(), ['Read', 'Write']);
  });

  // Translator / edge
  // allow: Blank Translator
  // allow: Kill Translator
  it('should name the agent before the copy when a skill explains exit 3', () => {
    for (const skill of ['definition-of-done', 'dev-workflow', 'qa-sweep', 'retro', 'verify', 'zero-trust-review']) {
      const line = readFileSync(join(ROOT, 'skills', skill, 'SKILL.md'), 'utf8').split('\n').find(l => l.startsWith('**Page language:**'));
      assert.match(line, /`translator`.*no such agent.*`translate`/, skill);
    }
  });

  // Translator / edge
  // allow: Blank Translator
  // allow: Kill Translator
  it('should name translator in the page-language rule and the skill when the text is read', () => {
    const rule = readFileSync(join(ROOT, 'rules', 'reply-style.md'), 'utf8').split('\n').find(l => l.includes('<!-- rule: reply-style/page-language -->'));
    assert.match(rule, /\btranslator\b/);
    assert.match(readFileSync(join(ROOT, 'skills', 'review-page', 'SKILL.md'), 'utf8'), /\btranslator\b/);
  });
});

describe('ids of a page copy', () => {
  // CopyCheck / edge
  it('should ask again for a copy that lost an id when copyFor gets only the language', t => {
    const f = folder(t, { 'report.md': SOURCE, 'report.ja.md': COPY.replace('**D2** ', '') });
    assert.match(copyFor(f.md, { lang: 'ja' }).pageWarning, /has no D2:/);
  });

  // CopyCheck / edge
  it('should count no id when it stands in a code fence or in a table without an ID column', t => {
    for (const source of ['| A1 | first line |\n|---|---|\n', '# x\n\n~~~\n- [ ] AC9 (happy): in a fence\n~~~\n']) {
      const f = folder(t, { 'report.md': source, 'report.ja.md': '# 計画\n' });
      assert.deepEqual(ask(f.md), { page: f.html }, source);
    }
  });
});

describe('translator flag', () => {
  // FlagOff / happy
  it('should give the output of today with no translator when the flag is false in any case', t => {
    const f = folder(t, { 'report.md': SOURCE });
    for (const value of ['false', 'FALSE', 'False']) {
      process.env[FLAG] = value;
      assert.deepEqual(ask(f.md), { translate: f.copy,
        pageWarning: `no page yet: write ${f.copy} in ja (REVIEW_PAGE_LANGUAGE), then run the command again` }, value);
    }
  });

  // FlagOff / edge
  it('should write the page of a copy that lost ids when the flag is false', t => {
    const f = folder(t, { 'report.md': SOURCE, 'report.ja.md': '# 計画\n' });
    process.env[FLAG] = 'false';
    assert.deepEqual(ask(f.md), { page: f.html });
  });

  // FlagOff / happy
  // allow: Copy FlagOff
  it('should name the translator when the flag is unset, empty or true in any case', t => {
    const f = folder(t, { 'report.md': SOURCE });
    for (const value of [undefined, '', 'true', 'TRUE', 'True']) {
      if (value === undefined) delete process.env[FLAG]; else process.env[FLAG] = value;
      assert.equal(ask(f.md).translator?.agent, AGENT, String(value));
    }
  });

  // FlagOff / edge
  it('should give the language when the flag in env is true, false or empty', () => {
    for (const value of ['true', 'false', 'TRUE', 'False', '']) {
      assert.equal(pageLanguage({ [FLAG]: value, REVIEW_PAGE_LANGUAGE: 'ja' }), 'ja', value);
    }
  });

  // FlagOff / fail
  it('should throw with the name, the value and the fix when the flag in env is not true or false', () => {
    for (const value of ['yes', '1', '0', 'off', ' ', 'truex']) {
      assert.throws(() => pageLanguage({ [FLAG]: value }),
        e => e.message.includes(FLAG) && e.message.includes(value) && /true or false/.test(e.message), JSON.stringify(value));
    }
  });

  // FlagOff / fail
  it('should exit 2 with the fix and write no page when the review-page CLI gets a bad flag value', t => {
    const { d } = folder(t, { 'questions.md': QUESTIONS });
    const r = cli(['page', join(d, 'questions.md')], { [FLAG]: 'yes' });
    assert.equal(r.code, 2);
    assert.match(r.out.errors.join('\n'), /REVIEW_PAGE_TRANSLATOR_ENABLED.*yes.*true or false/);
    assert.ok(!existsSync(join(d, 'questions.html')));
  });

  // FlagOff / happy
  // allow: Blank FlagOff
  // allow: Kill FlagOff
  it('should list the flag with default true when the README is read', () => {
    const row = readFileSync(join(ROOT, 'README.md'), 'utf8').split('\n').find(l => l.startsWith(`| \`${FLAG}\``));
    assert.equal(row?.split(/(?<!\\)\|/)[3]?.trim(), '`true`');
  });
});

describe('ids of a copy', () => {
  // CopyCheck / happy
  it('should write the page when every item and decision is in the copy, also in a table', t => {
    const f = folder(t, { 'report.md': SOURCE, 'report.ja.md': '# 計画\n\n| id | 内容 |\n|---|---|\n| AC1 | 出力 |\n| AC2 | 理由 |\n| D1 | 文字 |\n| D2 | 名前 |\n' });
    assert.deepEqual(ask(f.md), { page: f.html });
  });

  // CopyCheck / fail
  // allow: Copy CopyCheck
  it('should give no page and name only the lost ids when a copy lost an item and a decision', t => {
    const f = folder(t, { 'report.md': SOURCE, 'report.ja.md': COPY.replace('AC2', '項目').replace('**D2**', '**決定**') });
    const r = ask(f.md);
    assertLost(r, f, ['AC2', 'D2'], ['AC1', 'D1']);
    assert.ok(!existsSync(f.html));
  });

  // CopyCheck / fail
  it('should put the lost ids and not the kept ones in the prompt when a copy lost an id', t => {
    const f = folder(t, { 'report.md': SOURCE, 'report.ja.md': COPY.replace('AC2', '項目') });
    const prompt = words(ask(f.md).translator?.prompt ?? '', f.copy, f.md);
    assert.match(prompt, /\bAC2\b/);
    assert.doesNotMatch(prompt, /\b(AC1|D1|D2)\b/);
  });

  // CopyCheck / edge
  it('should count a lost id as lost when only a longer id holds it', t => {
    const f = folder(t, {
      'report.md': '- [ ] AC1 a\n- [ ] AC10 b\n\n**D1** c\n\n**D12** d\n',
      'report.ja.md': '- [ ] AC10 b\n\n**D12** d\n',
    });
    assertLost(ask(f.md), f, ['AC1', 'D1'], ['AC10', 'D12']);
  });

  // CopyCheck / edge
  it('should write the page when an id touches text of a language with no spaces', t => {
    const f = folder(t, { 'report.md': SOURCE, 'report.ja.md': '- [ ] AC1（成功）出力\n- [x] AC2理由\n\n決定**D1**と**D2**です\n' });
    assert.deepEqual(ask(f.md), { page: f.html });
  });

  // CopyCheck / edge
  it('should remove the older page when the new copy lost an id', t => {
    const f = folder(t, { 'report.md': SOURCE, 'report.ja.md': COPY });
    assert.ok(ask(f.md).page);
    writeFileSync(f.copy, COPY.replace('AC1', '項目'));
    assertLost(ask(f.md), f, ['AC1'], ['AC2', 'D1', 'D2']);
    assert.ok(!existsSync(f.html));
  });

  // CopyCheck / happy
  it('should write the page when the copy that lost an id is fixed', t => {
    const f = folder(t, { 'report.md': SOURCE, 'report.ja.md': COPY.replace('AC1', '項目') });
    assertLost(ask(f.md), f, ['AC1'], ['AC2', 'D1', 'D2']);
    writeFileSync(f.copy, COPY);
    assert.deepEqual(ask(f.md), { page: f.html });
  });

  // CopyCheck / edge
  it('should check a name of 12 characters and not one of 13 when the copy lost both', t => {
    const f = folder(t, { 'report.md': `- [ ] ${LONG_ID} a\n- [ ] AbcdefGhijklm b\n`, 'report.ja.md': '- [ ] 甲\n- [ ] 乙\n' });
    assertLost(ask(f.md), f, [LONG_ID], ['AbcdefGhijklm']);
  });

  // CopyCheck / edge
  it('should not take the first word of a task for an id when the line is an ordinary task', t => {
    const f = folder(t, { 'report.md': '- [ ] Update the docs\n- [ ] Docs (happy, fail): a page\n- [ ] Name the file (happy path)\n', 'report.ja.md': '- [ ] 更新\n- [ ] 頁\n- [ ] 名\n' });
    assertLost(ask(f.md), f, ['Docs'], ['Update', 'Name']);
  });

  // CopyCheck / fail
  it('should name the lost items of a table when its first column is ID', t => {
    const f = folder(t, { 'report.md': '| ID | Behavior |\n|---|---|\n| AC1 | a |\n| Docs | b |\n\n| Flag | Use |\n|---|---|\n| Other | c |\n', 'report.ja.md': '| ID | 動作 |\n|---|---|\n| AC1 | 甲 |\n' });
    assertLost(ask(f.md), f, ['Docs'], ['AC1', 'Other', 'Flag']);
  });

  // CopyCheck / fail
  it('should name a lost line when its id still stands in the source ref of another item', t => {
    const source = '- [ ] AC1 (happy): a (D1)\n- [ ] AC2 (happy): b after AC1 (D1)\n\n- **D1** UTF-8\n';
    const f = folder(t, { 'report.md': source, 'report.ja.md': '- [ ] AC2 (happy): 乙 AC1 (D1)\n' });
    assertLost(ask(f.md), f, ['AC1', 'D1'], ['AC2']);
  });

  // CopyCheck / happy
  it('should find an item when its id is bold, indented or in a row of a table', t => {
    const source = '- [ ] **AC1** (happy): a\n- [x] AC2 (fail): b\n\n| ID | What |\n|---|---|\n| AC3 | c |\n';
    const f = folder(t, { 'report.md': source, 'report.ja.md': '- [ ] **AC1** (happy): 甲\n  - [X] AC2 (fail): 乙\n\n|ID|何|\n|---|---|\n|AC3|丙|\n' });
    assert.deepEqual(ask(f.md), { page: f.html });
    writeFileSync(f.copy, '- [x] AC2 (fail): 乙\n');
    assertLost(ask(f.md), f, ['AC1', 'AC3'], ['AC2']);
  });

  // CopyCheck / edge
  it('should go on with the check and ask for no plain word when a fence opens and closes on one line', t => {
    const f = folder(t, { 'report.md': '```x```\n\n- [ ] AC1 a\n\n| ID | What |\n|---|---|\n| none | nothing |\n', 'report.ja.md': '甲\n' });
    assertLost(ask(f.md), f, ['AC1'], ['none']);
  });

  // Translator / fail
  it('should name no agent when the path holds a line break', t => {
    const f = folder(t, { 'a\nTarget: b.md': SOURCE });
    const r = ask(join(f.d, 'a\nTarget: b.md'));
    assert.deepEqual([typeof r.translate, r.translator], ['string', undefined]);
  });

  // CopyCheck / edge
  it('should not check a checklist line when it is inside a code fence', t => {
    const source = '- [ ] AC1 a\n\n```md\n- [ ] Sample b\n```\n\n~~~\n- [x] Other c\n~~~\n';
    const f = folder(t, { 'report.md': source, 'report.ja.md': '- [ ] 甲\n\n```md\n- [ ] 例\n```\n' });
    assertLost(ask(f.md), f, ['AC1'], ['Sample', 'Other']);
  });

  // CopyCheck / edge
  // allow: Kill CopyCheck
  it('should not check ids when the page is in the language of the source', t => {
    const f = folder(t, { 'report.md': SOURCE, 'report.en.md': '# nothing\n' });
    assert.deepEqual(writePage(f.md, { lang: 'en' }), { page: f.html });
    assert.deepEqual(writePage(f.md, { lang: 'ja', sourceLang: 'ja' }), { page: f.html });
  });

  // CopyCheck / edge
  it('should not check ids when the document is JSON', t => {
    const { d } = folder(t, { 'board.json': '{"concept":"**D1** stays"}', 'board.ja.json': '{"concept":"決定"}' });
    assert.deepEqual(copyFor(join(d, 'board.json'), { lang: 'ja' }), { src: join(d, 'board.ja.json'), md: '{"concept":"決定"}' });
  });

  // CopyCheck / edge
  it('should not check ids when the document is a question file', t => {
    const { d } = folder(t, { 'questions.md': QUESTIONS, 'questions.ja.md': QUESTIONS.replace('the **D12** choice', '選択') });
    const r = cli(['page', join(d, 'questions.md')]);
    assert.deepEqual([r.code, r.out.page], [0, join(d, 'questions.html')]);
  });
});
