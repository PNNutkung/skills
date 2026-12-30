// Integration: verify.mjs run, seen, status and close in-process on a fixture repo whose plan makes a real PNG (ADR 0027).
// The Read record is written with readlog.mjs the way hooks/verify-read.mjs writes it; image-seen.e2e.test.mjs runs the real hook.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OLD_RULES, IMAGE, SHOT, SLUG, WANT, imagePlan, makeRepo } from './fixture.mjs';
import { markedSections } from './marker.mjs';
import { appendRead, sha256File } from './readlog.mjs';
import { sectionFields } from './section.mjs';
import { seenFix } from './seen.mjs';
import { main as cliMain } from './verify.mjs';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'verify.mjs');
const SESSION = 'img-1';
const SEEN = 'a solid blue tile, 64 by 32 pixels, no text and no border';
const main = async (argv, deps) => {
  const r = await cliMain(argv, deps);
  assert.equal(r.out.ok, r.code === 0, `${argv.join(' ')}: ok ${r.out.ok} with exit ${r.code}`);
  return r;
};

async function opened({ flags = {}, plan = imagePlan() } = {}) {
  const fx = makeRepo({ files: { 'shot.mjs': SHOT } });
  const env = { PATH: process.env.PATH, VERIFY_FACTS_CHECK_ENABLED: 'false', HOME: fx.base, REVIEW_PAGE_LANGUAGE: 'en', VERIFY_REVIEW_HTML_ENABLED: 'false', ...OLD_RULES, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: SESSION, ...flags };
  const cli = (argv, extra = {}) => main(argv, { env: { ...env, ...extra }, cwd: fx.repo });
  const o = await cli(['open', '--slug', SLUG]);
  assert.equal(o.code, 0, JSON.stringify(o.out));
  const run = o.out.run;
  if (plan) writeFileSync(join(run, 'plan.json'), JSON.stringify(plan));
  const file = join(o.out.verifyFile);
  const section = id => { const md = readFileSync(file, 'utf8'); const s = markedSections(md).get(id); return s ? { ...sectionFields(s.body), intact: s.intact, body: s.body } : null; };
  const image = join(fx.repo, IMAGE);
  const read = (session = SESSION) => appendRead(run, { session, path: IMAGE, sha256: sha256File(image), time: new Date().toISOString() });
  return { ...fx, env, cli, run, file, section, image, read };
}
const waitingRun = async (opts) => {
  const s = await opened(opts);
  const r = await s.cli(['run']);
  return { ...s, r };
};

describe('run with an image item', () => {
  // Waiting / happy
  it('should write result waiting with want and the image hash, exit 1 and list the seen command when the image was made', async () => {
    const { r, section, image } = await waitingRun();
    assert.equal(r.code, 1, JSON.stringify(r.out));
    assert.deepEqual(r.out.failed, []);
    assert.deepEqual(r.out.passed, ['Flag1']);
    assert.deepEqual(r.out.needsSeen, [{ id: 'AC1', image: IMAGE, want: WANT, next: `node "${CLI}" seen --id AC1 --text "<what the image shows>"` }]);
    const s = section('AC1');
    assert.deepEqual({ result: s.result, image: s.image, want: s.want, imageSha: s.imageSha, seen: s.seen, intact: s.intact }, { result: 'waiting', image: IMAGE, want: WANT, imageSha: sha256File(image), seen: null, intact: true });
    assert.match(s.body, /^image: out\/kpi\.png\nwant: .*\nimage-sha256: [0-9a-f]{64}\n```/m);
  });

  // Waiting / fail
  it('should write result fail and leave needsSeen empty when the command that makes the image fails', async () => {
    const { r, section } = await waitingRun({ plan: imagePlan('', { expect: 'wrote somewhere/else.png' }) });
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.needsSeen, []);
    assert.deepEqual(r.out.failed.map(f => f.id), ['AC1']);
    assert.equal(section('AC1').result, 'fail');
  });

  // Waiting / edge
  it('should exit 0 with an empty needsSeen when the run has no image item', async () => {
    const s = await opened();
    const r = await s.cli(['run', '--only', 'Flag1']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.deepEqual(r.out.needsSeen, []);
  });

  // Empty / happy
  it('should fail the item with why image is empty when the image file has 0 bytes', async () => {
    const { r, section } = await waitingRun({ plan: imagePlan('--empty') });
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.failed, [{ id: 'AC1', why: [`image ${IMAGE} is empty`] }]);
    assert.deepEqual(r.out.needsSeen, []);
    const s = section('AC1');
    assert.equal(s.result, 'fail');
    assert.match(s.body, /^why: image out\/kpi\.png is empty$/m);
  });

  // Empty / fail
  it('should not call the image empty when the file has bytes or is missing', async () => {
    const { r } = await waitingRun({ plan: imagePlan('1 1') });
    assert.deepEqual(r.out.needsSeen.map(x => x.id), ['AC1']);
    const m = await waitingRun({ plan: imagePlan('', { run: 'node tool.mjs', expect: '/^x=true$/m' }) });
    assert.deepEqual(m.r.out.failed, [{ id: 'AC1', why: [`image ${IMAGE} was not made by the run`] }]);
  });

  // Empty / edge
  it('should keep an empty image passing when VERIFY_IMAGE_SEEN_ENABLED is false', async () => {
    const { r } = await waitingRun({ flags: { VERIFY_IMAGE_SEEN_ENABLED: 'false' }, plan: imagePlan('--empty') });
    assert.equal(r.code, 0, JSON.stringify(r.out));
  });
});

describe('seen after the image was read', () => {
  // Seen / happy
  it('should rewrite the section with result pass and seen inside the hashed body when this session read the current image', async () => {
    const s = await waitingRun();
    s.read();
    const r = await s.cli(['seen', '--id', 'AC1', '--text', SEEN]);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.deepEqual(r.out, { ok: true, id: 'AC1', result: 'pass', verifyFile: s.file });
    const sec = s.section('AC1');
    assert.deepEqual([sec.result, sec.seen, sec.want, sec.imageSha, sec.intact], ['pass', SEEN, WANT, sha256File(s.image), true]);
    assert.match(sec.body, /^image: out\/kpi\.png\nwant: .*\nimage-sha256: [0-9a-f]{64}\nseen: a solid blue tile/m);
    const st = await s.cli(['status']);
    assert.equal(st.code, 0, JSON.stringify(st.out));
    assert.deepEqual(st.out.staleSeen, []);
    assert.deepEqual(st.out.items.find(i => i.id === 'AC1'), { id: 'AC1', result: 'pass', intact: true });
  });

  // Seen / fail
  it('should refuse seen when the id has no image entry, is not in the plan, or its section is missing, failed or edited', async () => {
    const s = await opened();
    s.read();
    assert.match((await s.cli(['seen', '--id', 'AC1', '--text', SEEN])).out.errors.join(), /AC1: no section in .*demo\.md: run it first/);
    await s.cli(['run']);
    assert.match((await s.cli(['seen', '--id', 'Flag1', '--text', SEEN])).out.errors.join(), /Flag1 has no image entry in the plan/);
    assert.match((await s.cli(['seen', '--id', 'ZZ', '--text', SEEN])).out.errors.join(), /ZZ has no image entry in the plan/);
    writeFileSync(s.file, readFileSync(s.file, 'utf8').replace('result: waiting', 'result: pass'));
    const r = await s.cli(['seen', '--id', 'AC1', '--text', SEEN]);
    assert.equal(r.code, 1);
    assert.match(r.out.errors.join(), /AC1: the section in .* was edited by hand/);
    const f = await waitingRun({ plan: imagePlan('--empty') });
    f.read();
    assert.match((await f.cli(['seen', '--id', 'AC1', '--text', SEEN])).out.errors.join(), /AC1: result is fail, not waiting or pass/);
  });

  // Seen / edge
  it('should replace an old seen and exit 2 when --text or --id is missing', async () => {
    const s = await waitingRun();
    s.read();
    assert.equal((await s.cli(['seen', '--id', 'AC1', '--text', SEEN])).code, 0);
    const again = 'still a solid blue tile, now checked at full zoom';
    assert.equal((await s.cli(['seen', '--id', 'AC1', '--text', again])).code, 0);
    assert.equal(s.section('AC1').seen, again);
    assert.equal(readFileSync(s.file, 'utf8').match(/^seen: /gm).length, 1);
    for (const argv of [['seen', '--id', 'AC1'], ['seen', '--text', SEEN]]) {
      const r = await s.cli(argv);
      assert.equal(r.code, 2, argv.join(' '));
      assert.match(r.out.errors.join(), /seen needs --id ID --text "<what the image shows>"/);
    }
  });

  // Read / fail
  it('should refuse seen when only another session or an older file was read', async () => {
    const s = await waitingRun();
    s.read('other-session');
    appendRead(s.run, { session: SESSION, path: IMAGE, sha256: 'ab'.repeat(32), time: 't' });
    const r = await s.cli(['seen', '--id', 'AC1', '--text', SEEN]);
    assert.equal(r.code, 1);
    assert.match(r.out.errors.join(), /AC1: this session has no Read of out\/kpi\.png as it is now/);
    assert.equal(s.section('AC1').result, 'waiting');
  });

  // Read / edge
  it('should refuse seen and name the rerun when the image changed after the run', async () => {
    const s = await waitingRun();
    writeFileSync(s.image, 'changed');
    s.read();
    const r = await s.cli(['seen', '--id', 'AC1', '--text', SEEN]);
    assert.equal(r.code, 1);
    assert.match(r.out.errors.join(), /AC1: image out\/kpi\.png changed since the run: run --only AC1 again/);
    rmSync(s.image);
    assert.match((await s.cli(['seen', '--id', 'AC1', '--text', SEEN])).out.errors.join(), /image out\/kpi\.png changed since the run/);
  });

  // NoRecord / fail
  it('should exit 1 and name the Read tool, the hook and the flag when there is no Read record', async () => {
    const s = await waitingRun();
    const r = await s.cli(['seen', '--id', 'AC1', '--text', SEEN]);
    assert.equal(r.code, 1);
    assert.ok(r.out.errors.some(e => e.includes(seenFix(IMAGE))), r.out.errors.join());
  });

  // NoRecord / edge
  it('should exit 1 with no session id or with VERIFY_IMAGE_SEEN_ENABLED false when seen is asked', async () => {
    const s = await waitingRun();
    s.read();
    const r = await s.cli(['seen', '--id', 'AC1', '--text', SEEN, '--slug', SLUG], { CLAUDE_CODE_SESSION_ID: '' });
    assert.equal(r.code, 1);
    assert.match(r.out.errors.join(), /AC1: no session id: CLAUDE_CODE_SESSION_ID is not set, so no Read record of this session can be found/);
    const off = await s.cli(['seen', '--id', 'AC1', '--text', SEEN], { VERIFY_IMAGE_SEEN_ENABLED: 'false' });
    assert.equal(off.code, 1);
    assert.match(off.out.errors.join(), /seen is off: VERIFY_IMAGE_SEEN_ENABLED=false/);
  });

  // Read / happy
  it('should accept seen when the Read record is the one the hook writes', async () => {
    const s = await waitingRun();
    s.read();
    assert.equal((await s.cli(['seen', '--id', 'AC1', '--text', SEEN])).code, 0);
  });

  // SeenText / fail
  it('should refuse a bare word, a short text and the want as seen when the image was read', async () => {
    const s = await waitingRun();
    s.read();
    for (const [text, re] of [['ok', /bare word/], ['Looks good.', /bare word/], ['blue tile', /fewer than 20/], [WANT, /same as want/], [WANT.toUpperCase(), /same as want/]]) {
      const r = await s.cli(['seen', '--id', 'AC1', '--text', text]);
      assert.equal(r.code, 1, text);
      assert.match(r.out.errors.join(), re, text);
    }
    assert.equal(s.section('AC1').result, 'waiting');
  });

  // SeenText / happy
  it('should accept a text of exactly 20 characters when it is not a bare word or the want', async () => {
    const s = await waitingRun();
    s.read();
    assert.equal((await s.cli(['seen', '--id', 'AC1', '--text', 'blue tile, no labels'])).code, 0);
  });

  // SeenText / edge
  it('should list the text error and the missing Read together when both are wrong', async () => {
    const s = await waitingRun();
    const r = await s.cli(['seen', '--id', 'AC1', '--text', 'done']);
    assert.equal(r.code, 1);
    assert.equal(r.out.errors.length, 2, r.out.errors.join());
  });
});

describe('stale seen', () => {
  const passed = async () => {
    const s = await waitingRun();
    s.read();
    assert.equal((await s.cli(['seen', '--id', 'AC1', '--text', SEEN])).code, 0);
    return s;
  };

  // Stale / happy
  it('should put the item back to waiting, list it in staleSeen and exit 1 when the image changed after seen', async () => {
    const s = await passed();
    writeFileSync(s.image, 'edited');
    const st = await s.cli(['status']);
    assert.equal(st.code, 1);
    assert.deepEqual(st.out.staleSeen, [{ id: 'AC1', image: IMAGE, next: `node "${CLI}" run --only AC1` }]);
    const sec = s.section('AC1');
    assert.deepEqual([sec.result, sec.seen, sec.intact], ['waiting', null, true]);
    assert.deepEqual(st.out.items.find(i => i.id === 'AC1'), { id: 'AC1', result: 'waiting', intact: true });
  });

  // Stale / fail
  it('should keep the pass and an empty staleSeen when the image did not change', async () => {
    const s = await passed();
    const st = await s.cli(['status']);
    assert.equal(st.code, 0);
    assert.deepEqual(st.out.staleSeen, []);
    assert.equal(s.section('AC1').result, 'pass');
  });

  // Stale / edge
  it('should drop seen on a rerun and report a deleted image on close when the image is made again or removed', async () => {
    const s = await passed();
    const r = await s.cli(['run', '--only', 'AC1']);
    assert.equal(r.code, 1);
    assert.deepEqual([s.section('AC1').result, s.section('AC1').seen], ['waiting', null]);
    s.read();
    assert.equal((await s.cli(['seen', '--id', 'AC1', '--text', SEEN])).code, 0);
    rmSync(s.image);
    const c = await s.cli(['close']);
    assert.equal(c.code, 1);
    assert.match(c.out.errors.join(), /AC1: image out\/kpi\.png changed since seen: back to waiting/);
    assert.equal(s.section('AC1').result, 'waiting');
  });
});

describe('stale seen on a hand-edited section', () => {
  // Stale / edge
  it('should leave a hand-edited image section alone and list no staleSeen when the image changed', async () => {
    const s = await waitingRun();
    s.read();
    assert.equal((await s.cli(['seen', '--id', 'AC1', '--text', SEEN])).code, 0);
    writeFileSync(s.file, readFileSync(s.file, 'utf8').replace(`seen: ${SEEN}`, 'seen: changed by hand after the look'));
    const before = readFileSync(s.file, 'utf8');
    writeFileSync(s.image, 'edited');
    const st = await s.cli(['status']);
    assert.deepEqual(st.out.staleSeen, []);
    assert.deepEqual(st.out.errors, ['product files changed since open: out/kpi.png'], 'a hand-edited section does not vouch for the image');
    assert.deepEqual(st.out.items.find(i => i.id === 'AC1'), { id: 'AC1', result: 'pass', intact: false });
    assert.equal(readFileSync(s.file, 'utf8'), before, 'the file is not rewritten');
  });
});

describe('product check after the run', () => {
  // Stale / edge
  it('should still report a product file as changed when plan.json names it as an image after the run', async () => {
    const s = await waitingRun();
    s.read();
    assert.equal((await s.cli(['seen', '--id', 'AC1', '--text', SEEN])).code, 0);
    writeFileSync(join(s.repo, 'tool.mjs'), 'console.log("x=true"); // changed\n');
    const plan = imagePlan();
    plan.items[1] = { ...plan.items[1], image: 'tool.mjs', want: 'anything at all written here' };
    writeFileSync(join(s.run, 'plan.json'), JSON.stringify(plan));
    const st = await s.cli(['status']);
    assert.equal(st.code, 1);
    assert.match(st.out.errors.join(), /product files changed since open: tool\.mjs/);
    const c = await s.cli(['close']);
    assert.match(c.out.errors.join(), /product files changed since open: tool\.mjs/);
  });

  // Stale / edge
  it('should keep the image a run made and seen out of the change list and report it when it changed after the run', async () => {
    const s = await waitingRun();
    assert.deepEqual((await s.cli(['status'])).out.errors, [], 'a waiting image from the last run is run output');
    writeFileSync(s.image, 'edited after the run');
    assert.match((await s.cli(['status'])).out.errors.join(), /product files changed since open: out\/kpi\.png/);
  });
});

describe('image section written with the flag off', () => {
  // Flag / edge
  it('should report an image section with no image-sha256 and exit 1 when status and close run with the flag on', async () => {
    const s = await opened({ flags: { VERIFY_IMAGE_SEEN_ENABLED: 'false' } });
    assert.equal((await s.cli(['run'])).code, 0);
    const on = { VERIFY_IMAGE_SEEN_ENABLED: 'true' };
    const st = await s.cli(['status'], on);
    assert.equal(st.code, 1);
    assert.ok(st.out.errors.includes(`AC1: the section of image ${IMAGE} has no image-sha256: line (written with VERIFY_IMAGE_SEEN_ENABLED=false): run --only AC1 again with the flag on, Read the image, then seen`), st.out.errors.join());
    const c = await s.cli(['close'], on);
    assert.equal(c.code, 1);
    assert.match(c.out.errors.join(), /AC1: the section of image out\/kpi\.png has no image-sha256: line/);
  });

  // Flag / edge
  it('should report nothing about image-sha256 when status runs with the flag off', async () => {
    const s = await opened({ flags: { VERIFY_IMAGE_SEEN_ENABLED: 'false' } });
    await s.cli(['run']);
    const st = await s.cli(['status']);
    assert.doesNotMatch(st.out.errors.join(), /image-sha256/);
    assert.equal(st.out.staleSeen, undefined);
  });
});

describe('image seen flag', () => {
  // Flag / happy
  it('should refuse an image entry with no want when VERIFY_IMAGE_SEEN_ENABLED is unset', async () => {
    const plan = imagePlan();
    delete plan.items[0].want;
    const s = await opened({ plan });
    const r = await s.cli(['plan']);
    assert.equal(r.code, 1);
    assert.match(r.out.errors.join(), /AC1: image needs want/);
  });

  // Flag / edge
  it('should pass an image item with no want and no seen when VERIFY_IMAGE_SEEN_ENABLED is false', async () => {
    const plan = imagePlan();
    delete plan.items[0].want;
    const s = await opened({ plan, flags: { VERIFY_IMAGE_SEEN_ENABLED: 'false' } });
    assert.equal((await s.cli(['plan'])).code, 0);
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.deepEqual(r.out.passed, ['AC1', 'Flag1']);
    assert.equal(r.out.needsSeen, undefined);
    const sec = s.section('AC1');
    assert.deepEqual([sec.result, sec.want, sec.imageSha], ['pass', null, null]);
    writeFileSync(s.image, 'edited');
    assert.equal((await s.cli(['status'])).out.staleSeen, undefined);
  });

  // Flag / fail
  it('should exit 2 naming the flag and value for every command when VERIFY_IMAGE_SEEN_ENABLED is invalid', async () => {
    const s = await waitingRun();
    for (const argv of [['open', '--slug', SLUG], ['claims', '--base', 'main'], ['plan'], ['run'], ['seen', '--id', 'AC1', '--text', SEEN], ['record', '--id', 'AC1', '--from', 'x', '--exit', '0'], ['status'], ['close']]) {
      const r = await s.cli(argv, { VERIFY_IMAGE_SEEN_ENABLED: 'maybe' });
      assert.equal(r.code, 2, argv[0]);
      assert.deepEqual(r.out.errors, ['VERIFY_IMAGE_SEEN_ENABLED=maybe is not valid: use true or false'], argv[0]);
    }
  });
});
