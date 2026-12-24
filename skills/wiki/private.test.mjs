// Unit tests for findPrivate (ADR 0038): which text is private, on which line, and never the value.
// Every fake secret and private path is built from parts, so no secret scanner reads it here.
//   node --test skills/wiki/private.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { findPrivate } from './private.mjs';

const EMAIL = 'email address', KEY = 'key or token', HOME = 'home folder path', FILES = 'project files path', LINK = 'claude.ai link';
const at = '@';
const mail = (local, domain) => local + at + domain;
const kinds = text => findPrivate(text).map(f => f.kind);
const one = (text, kind) => assert.deepEqual(findPrivate(text), [{ line: 1, kind }], text);
const none = text => assert.deepEqual(findPrivate(text), [], text);
const a1 = n => 'a1'.repeat(n).slice(0, n);

describe('email address', () => {
  // Private / happy
  it('should find an email address when the text holds one', () => {
    for (const d of ['corp.io', 'mail.co.th', 'contest.io', 'latest.dev']) one(`write to ${mail('jane.doe+x', d)} today`, EMAIL);
    one(`<${mail('jane', 'corp.io')}>`, EMAIL);
  });

  // Private / edge
  it('should find nothing when the address is a git remote, a noreply or an example domain', () => {
    none(`${mail('git', 'github.com')}:owner/repo.git`);
    none(mail('noreply', 'anthropic.com'));
    for (const d of ['example.com', 'example.org', 'example.net', 'sub.example.com', 'a.b.example.org', 'corp.example', 'corp.test', 'corp.invalid']) none(mail('jane', d));
  });

  // Private / edge
  it('should find nothing when the at sign pins a version', () => {
    for (const t of [`actions/checkout${at}v5`, `uses: actions/setup-node${at}v4.1.0`, `npm i pkg${at}1.2.3`, `npx ${at}scope/pkg${at}2.0.0`]) none(t);
  });
});

describe('key or token', () => {
  // Private / happy
  it('should find a key when it has the shape of a known provider', () => {
    const keys = [
      ...['ghp_', 'gho_', 'ghu_', 'ghs_', 'ghr_'].map(p => p + a1(36)),
      'github_' + 'pat_' + a1(40), 'glp' + 'at-' + a1(20), 's' + 'k-' + a1(40),
      ...['sk_', 'pk_', 'rk_'].flatMap(p => [p + 'live_' + a1(24), p + 'test_' + a1(24)]),
      'AK' + 'IA' + 'ABCDEFGH12345678', 'AI' + 'za' + a1(35), 'xo' + 'xb-1234567890-' + a1(24), 'xo' + 'xp-1234567890-' + a1(24), 'np' + 'm_' + a1(36),
      'ey' + 'JhbGciOiJIUzI1NiJ9.' + 'ey' + 'JzdWIiOiIxMjM0NSJ9.' + a1(43),
      '-----BEGIN ' + 'PRIVATE KEY-----', '-----BEGIN ' + 'RSA PRIVATE KEY-----', '-----BEGIN ' + 'OPENSSH PRIVATE KEY-----',
    ];
    for (const k of keys) one(`use ${k} here`, KEY);
  });

  // Private / edge
  it('should find a GitHub or sk- token only when it has 20 or more characters after the prefix', () => {
    for (const p of ['gh' + 'p_', 's' + 'k-']) {
      one(p + a1(20), KEY);
      none(p + a1(19));
    }
    one('gh' + 'p_' + '9z'.repeat(10), KEY);
  });

  // Private / happy
  it('should find a value when it follows a secret word with = or :', () => {
    for (const word of ['password', 'passwd', 'secret', 'token', 'api_key', 'api-key', 'apikey']) {
      one(`${word}=${a1(16)}`, KEY);
      one(`${word}: ${a1(16)}`, KEY);
    }
    one('token = ' + 'Ab1+/_=-'.repeat(2), KEY);
  });

  // Private / happy
  it('should find a key when it is in a variable, a header, a URL or a password line', () => {
    const lines = [
      'AWS_' + 'SECRET_ACCESS_KEY=' + a1(40), 'SECRET' + '_KEY = "' + a1(32) + '"', 'Authorization: Bear' + 'er ' + a1(24), 'tok' + 'en: `' + a1(20) + '`',
      'AS' + 'IA' + 'ABCDEFGH12345678', 'GOC' + 'SPX-' + a1(20), 'h' + 'f_' + a1(30), 'https://hooks.sl' + 'ack.com/services/T0/B0/x', 'postgres://us' + 'er:pw' + at + 'db.corp.io/x',
      'pass' + 'word: hunt' + 'er2', 'PASS' + 'WD="hunt' + 'er2"',
    ];
    for (const l of lines) assert.ok(kinds(l).includes(KEY), l);
  });

  // Private / edge
  it('should find a key when it has the shortest length that counts, and not a file name', () => {
    one('GOC' + 'SPX-' + a1(10), KEY);
    one('Bear' + 'er ' + a1(20), KEY);
    one('ws://us' + 'er:pw' + at + 'db/x', KEY);
    none('tok' + 'en: src/parse-1234567.c');
  });

  // Private / happy
  it('should find the value when the name of the secret goes on after the secret word', () => {
    const v = a1(16), pw = 'hunt' + 'er2abc';
    for (const l of [`TOKEN_PROD=${v}`, `tokens: ${v}`, `access_key_id: ${v}`, `api_key_prod = "${v}"`, `DB_PASSWORD_PROD=${pw}`, `PASSWORD1=${pw}`]) one(l, KEY);
  });

  // Private / edge
  it('should find a password when it looks like a file, a variable or a sample name', () => {
    for (const l of ['pass' + 'word: $ecret123', 'pass' + 'word: hunt' + 'er2.abc', 'ws://us' + 'er:hunt' + 'er2.prod' + at + 'db/x', 'ws://us' + 'er:PROD_DB_9' + at + 'db/x']) one(l, KEY);
    for (const l of ['password: $DB_PASS2', 'PASSWORD=$DB_PASS2;', 'password: ${db_pass2}', 'password: <your-pass-2>', 'password: $(pass show db2)', 'ws://user:$DB_PASS2' + at + 'db/x']) none(l);
  });

  // Private / edge
  it('should find nothing when a link, a place in a file, a time or a harmless name follows a secret word', () => {
    for (const l of ['token: https://github.com/a/b/pull/130', 'Token: src/auth/token2.mjs:12', 'token: 2026-12-24T10:00:00Z', 'token=$my_token_value_12', 'tokenizer: cl100k_base_model_x', 'token_name: deploy-key-2026-prod', 'secretName: my-app-secret-v2', 'passwordHash: sha256 of it']) none(l);
  });

  // Private / edge
  it('should find nothing when the value is a variable, a placeholder, code or a file name', () => {
    for (const l of ['DATABASE_URL=postgres://${DB_USER}:${DB_PASS}@db:5432/x', 'https://<user>:<token>' + at + 'github.com/o/r', 'postgres://user:password' + at + 'localhost:5432/app',
      '- token: docs/adr/0038-llm-wiki.md has the design', 'password: process.env.DB2_PASSWORD', 'password_hash: sha256 of the salt', 'passwd: [verify.md](../verify/x1.md)',
      'token_budget: claude-opus-20261201', 'Authorization: Bear' + 'er YOUR_ACCESS_TOKEN_HERE2']) assert.equal(kinds(l).includes(KEY), false, l);
  });

  // Private / edge
  it('should stay fast when one line is very long', () => {
    const start = process.cpuUsage();
    for (const part of ['a', 'a.', 'a' + at, 'secret_', 'x://a:']) none(part.repeat(60_000));
    assert.ok(process.cpuUsage(start).user < 1_500_000, 'under 1.5 s of CPU time');
  });

  // Private / edge
  it('should find nothing when the value is short or has no digit or no letter', () => {
    none('token=' + a1(15));
    none('password=' + 'a1'.repeat(2) + 'b');
    none('password: see the vault');
    none('password=' + 'abcdefgh'.repeat(3));
    none('token: ' + '12345678'.repeat(3));
    none('the token expires after one day');
    none('secret: ${{ secrets.NPM }}');
  });
});

describe('paths and links', () => {
  // Private / happy
  it('should find a home folder path when it names a user on Linux, macOS, root or Windows', () => {
    for (const p of ['/ho' + 'me/alice', '/ho' + 'me/alice/x.txt', '/Us' + 'ers/bob/code', '/ro' + 'ot/.ssh', 'C:\\Us' + 'ers\\carol\\x', '/mnt/c/Us' + 'ers/dan', 'file:///ho' + 'me/dan', '\\\\ws' + 'l$\\Ubuntu\\ho' + 'me\\dan']) one(`see ${p} now`, HOME);
    one('(`' + '/ho' + 'me/alice`)', HOME);
  });

  // Private / edge
  it('should find nothing when the path is a tilde path or part of a URL or a longer path', () => {
    for (const t of ['~/code/x', 'https://x.dev/ho' + 'me/a', 'src/ho' + 'me/a', 'app/Us' + 'ers/list.js', './ro' + 'ot/x', 'the /home page']) none(t);
  });

  // Private / happy
  it('should find a project files path when it is under /mnt', () => {
    for (const p of ['/mnt/' + 'project-files', '/mnt/' + 'project-files/a b/c.md', '/mnt/' + 'user-data/uploads/x']) one(`read ${p}`, FILES);
    none('read /mnt/disk/x');
  });

  // Private / happy
  it('should find a claude.ai link when a path follows the host', () => {
    for (const u of ['https://claude' + '.ai/code/session_1', 'claude' + '.ai/chat/abc']) one(`see ${u}`, LINK);
    none('ask claude.ai about it');
    none('we use claude.ai.');
  });
});

describe('lines and order', () => {
  // Private / edge
  it('should give nothing when the text is empty', () => {
    none('');
    none('\n\n');
  });

  // Private / happy
  it('should number lines from 1 and keep them sorted when the text has CRLF and Thai text', () => {
    const text = ['สวัสดี', `ติดต่อ ${mail('สมชาย.j', 'corp.io')}`, 'plain', '/mnt/' + 'project-files/งาน ของฉัน.md', mail('jane', 'corp.io')].join('\r\n');
    assert.deepEqual(findPrivate(text), [{ line: 2, kind: EMAIL }, { line: 4, kind: FILES }, { line: 5, kind: EMAIL }]);
  });

  // Private / edge
  it('should give one entry for each line and kind when a line repeats a kind', () => {
    const t = `${mail('a', 'corp.io')} ${mail('b', 'corp.io')} ${'gh' + 'p_' + a1(30)} ${'gh' + 'o_' + a1(30)}\n${mail('c', 'corp.io')}`;
    const found = findPrivate(t);
    assert.deepEqual(found.map(f => f.line), [1, 1, 2]);
    assert.deepEqual(found.map(f => `${f.line} ${f.kind}`).sort(), [`1 ${EMAIL}`, `1 ${KEY}`, `2 ${EMAIL}`]);
  });

  // Private / edge
  it('should name only the line and the kind when it finds a value', () => {
    const value = 'gh' + 'p_' + a1(36);
    const found = findPrivate(`x\n${value}`);
    assert.deepEqual(found, [{ line: 2, kind: KEY }]);
    assert.equal(JSON.stringify(found).includes(value), false);
    assert.deepEqual(kinds(value), [KEY]);
  });
});
