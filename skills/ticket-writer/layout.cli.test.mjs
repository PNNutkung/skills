// ticket.mjs issue-check with the layout warnings (docs/adr/0037-kigou-style.md, Tools).
import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verdict } from '../../hooks/ticket-why-guard.mjs';
import { BLOCK_WORDS_MAX as MAX } from './layout.mjs';
import { main } from './ticket.mjs';

const CLI = fileURLToPath(new URL('./ticket.mjs', import.meta.url));
const CLEAN_ENV = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(REPLY_|BRANCH_SUMMARY_|TICKET_)/.test(k))), REVIEW_PAGE_LANGUAGE: 'en' };
const words = n => Array.from({ length: n }, () => 'word').join(' ');
const ticket = (why, rest = '') => `## Why\n\n${why}\n\n## Expected outcome\n\nnot measurable: wording\n\n## If we do nothing\n\nNut reads dense text.\n\n## How we know\n\n- a test\n${rest}`;
const warning = (line, n) => `line ${line}: ${n} words in one block (over ${MAX}): split it, one idea a list item`;
const KIGOU_WHY = '■ **Problem**\n\u3000◆ The page shows each proposal **two times**.\n\u3000\u3000→ The second one is in English.\n\u3000\u3000※ Seen on the page of #122.\n① Open the page.\n② Read it.';

let dir;
beforeEach(() => { dir = realpathSync(mkdtempSync(join(tmpdir(), 'tw-layout-'))); });
afterEach(() => rmSync(dir, { recursive: true, force: true }));
const check = (body, env = {}) => {
  writeFileSync(join(dir, 'b.md'), body);
  return main(['issue-check', '--body', 'b.md'], { cwd: dir, env });
};

describe('checking a ticket with dense text', () => {
  // WarnTicket / happy
  it('should pass and name each dense block when the ticket has the 4 sections', () => {
    assert.deepEqual(check(ticket(words(MAX + 24), `\n## Details\n\n${words(MAX + 1)}\n`)),
      { code: 0, out: { ok: true, errors: [], warnings: [warning(3, MAX + 24), warning(19, MAX + 1)] } });
  });

  // WarnTicket / fail
  it('should keep the errors and exit 1 when the ticket has a dense block and no sections', () => {
    const plain = check('hello'), long = check(words(MAX + 1));
    assert.equal(long.code, 1);
    assert.equal(long.out.ok, false);
    assert.deepEqual(long.out.warnings, [warning(1, MAX + 1)]);
    const { warnings, ...rest } = long.out;
    assert.deepEqual({ code: long.code, out: rest }, plain);
  });

  // WarnTicket / edge
  it('should leave the warnings key out when no block is over the limit', () => {
    assert.deepEqual(check(ticket(words(MAX))), { code: 0, out: { ok: true, errors: [] } });
  });
});

describe('checking an old ticket', () => {
  // Compat / happy
  it('should give the same result as before when the only long text is the original notes', () => {
    assert.deepEqual(check(ticket('short', `\n## Original notes\n\n${words(MAX * 3)}\n`)), { code: 0, out: { ok: true, errors: [] } });
  });

  // Compat / fail
  it('should still refuse an old ticket when a section is missing', () => {
    const { code, out } = check(ticket('short').replace('## If we do nothing', '## Cost'));
    assert.equal(code, 1);
    assert.equal(out.errors.length, 1);
    assert.match(out.errors[0], /If we do nothing/);
    assert.ok(!('warnings' in out));
  });

  // Compat / edge
  it('should still pass when an old ticket is one dense paragraph a section', () => {
    const { code, out } = check(ticket(words(MAX * 4)));
    assert.equal(code, 0);
    assert.equal(out.ok, true);
    assert.deepEqual(out.errors, []);
  });
});

describe('setting the Kigou flag for issue-check', () => {
  // Flag / happy
  it('should warn when the flag is true or blank', () => {
    for (const v of ['true', 'TRUE', '']) assert.equal(check(ticket(words(MAX + 1)), { REPLY_STYLE_KIGOU_ENABLED: v }).out.warnings?.length, 1, v);
  });

  // Flag / edge
  it('should give no warnings when the flag is false', () => {
    for (const v of ['false', 'FALSE']) assert.deepEqual(check(ticket(words(MAX + 1)), { REPLY_STYLE_KIGOU_ENABLED: v }), { code: 0, out: { ok: true, errors: [] } }, v);
  });

  // Flag / fail
  it('should exit 2 with the flag, the value and the fix when the flag has another value', () => {
    const { code, out } = check(ticket('short'), { REPLY_STYLE_KIGOU_ENABLED: 'maybe' });
    assert.equal(code, 2);
    assert.deepEqual(Object.keys(out).sort(), ['error', 'ok']);
    assert.equal(out.ok, false);
    assert.match(out.error, /REPLY_STYLE_KIGOU_ENABLED.*maybe.*true or false/);
  });
});

describe('writing a ticket with Kigou lines', () => {
  const create = () => verdict({ tool_name: 'Bash', tool_input: { command: 'gh issue create --title x --body-file b.md' }, cwd: dir }, {});

  // Heading / happy
  it('should pass the check and the guard when the Kigou lines are under plain headings', () => {
    assert.deepEqual(check(ticket(KIGOU_WHY)), { code: 0, out: { ok: true, errors: [] } });
    assert.equal(create(), null);
  });

  // Heading / fail
  it('should fail the check and the guard when a heading itself holds a symbol', () => {
    const { code, out } = check(ticket(KIGOU_WHY).replace('## Why', '## ■ Why'));
    assert.equal(code, 1);
    assert.match(out.errors[0], /missing section "Why"/);
    assert.match(create(), /missing section "Why"/);
  });

  // Heading / edge
  it('should pass the check and the guard when the headings are Thai and every section has Kigou lines', () => {
    const body = `## ทำไม (Why)\n\n${KIGOU_WHY}\n\n## ผลที่คาดหวัง (Expected outcome)\n\n| ตัววัด | วันนี้ | เป้า |\n|---|---|---|\n| บล็อกยาว | 22 | 0 |\n\n◆ นับจาก 10 ticket ถัดไป\n\n## ถ้าไม่ทำจะเสียอะไร (If we do nothing)\n\n◆ อ่านช้า\n\n## รู้ได้อย่างไรว่าสำเร็จ (How we know)\n\n① รันเทสต์\n`;
    assert.deepEqual(check(body), { code: 0, out: { ok: true, errors: [] } });
    assert.equal(create(), null);
  });
});

describe('running the command as a process', () => {
  // WarnTicket / edge
  it('should print one JSON line with the warnings and exit 0 when the flag is not set', () => {
    writeFileSync(join(dir, 'b.md'), ticket(words(MAX + 2)));
    const r = spawnSync(process.execPath, [CLI, 'issue-check', '--body', 'b.md'], { cwd: dir, env: CLEAN_ENV, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout), { ok: true, errors: [], warnings: [warning(3, MAX + 2)] });
  });
});
