// e2e (ADR 0027): the real CLI (`node verify.mjs`) and the real hook (`node hooks/verify-read.mjs`, fed a PostToolUse JSON for a Read)
// on a fixture git repo whose plan makes a real PNG. One flow per scenario, so the file stays fast.
// flags: defaults (the first test sets no VERIFY_ flag)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OLD_RULES, IMAGE, SHOT, SLUG, WANT, imagePlan, makeRepo } from './fixture.mjs';
import { markedSections } from './marker.mjs';
import { sectionFields } from './section.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const CLI = join(HERE, 'verify.mjs');
const HOOK = join(HERE, '..', '..', 'hooks', 'verify-read.mjs');
const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('VERIFY_') && k !== 'NODE_TEST_CONTEXT'));
clean.REVIEW_PAGE_LANGUAGE = 'en';
const SEEN = 'a solid blue tile, 64 by 32 pixels, with no text';
const PNG_MAGIC = '89504e470d0a1a0a';

function fixture() {
  const fx = makeRepo({ files: { 'shot.mjs': SHOT } });
  const session = `e2e-img-${Math.random().toString(16).slice(2)}`;
  const env = { ...clean, VERIFY_FACTS_CHECK_ENABLED: 'false', ...OLD_RULES, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: session };
  const cli = (args, extra = {}) => {
    const r = spawnSync(process.execPath, [CLI, ...args], { cwd: fx.repo, env: { ...env, ...extra }, encoding: 'utf8' });
    const out = JSON.parse(r.stdout.trim().split('\n').pop() || '{}');
    assert.equal(out.ok, r.status === 0, `${args.join(' ')}: ok ${out.ok} with exit ${r.status}`);
    return { code: r.status, out };
  };
  // the JSON Claude Code gives a PostToolUse hook after a Read
  const hookRead = (file_path, extra = {}) => spawnSync(process.execPath, [HOOK], {
    input: JSON.stringify({ session_id: session, transcript_path: '/dev/null', cwd: fx.repo, hook_event_name: 'PostToolUse', tool_name: 'Read', tool_input: { file_path }, tool_response: { type: 'image' } }),
    env: { ...env, ...extra }, encoding: 'utf8',
  });
  const section = id => { const s = markedSections(readFileSync(join(fx.repo, 'docs', 'verify', `${SLUG}.md`), 'utf8')).get(id); return { ...sectionFields(s.body), intact: s.intact }; };
  return { ...fx, cli, hookRead, section, image: join(fx.repo, IMAGE) };
}

describe('image item from run to seen', () => {
  // Real / happy
  it('should wait after run, refuse seen before the Read, pass after a hooked Read, and go back to waiting when the image changes', () => {
    const fx = fixture();
    const o = fx.cli(['open', '--slug', SLUG]);
    assert.equal(o.code, 0, JSON.stringify(o.out));
    writeFileSync(join(o.out.run, 'plan.json'), JSON.stringify(imagePlan()));
    assert.equal(fx.cli(['plan']).code, 0);

    // Waiting / happy
    const r = fx.cli(['run']);
    assert.equal(r.code, 1, JSON.stringify(r.out));
    assert.deepEqual(r.out.failed, []);
    assert.deepEqual(r.out.needsSeen, [{ id: 'AC1', image: IMAGE, want: WANT, next: `node "${CLI}" seen --id AC1 --text "<what the image shows>"` }]);
    assert.equal(readFileSync(fx.image).subarray(0, 8).toString('hex'), PNG_MAGIC, 'the run made a real PNG');
    assert.equal(fx.section('AC1').result, 'waiting');

    // NoRecord / fail: seen before the Read is refused
    const before = fx.cli(['seen', '--id', 'AC1', '--text', SEEN]);
    assert.equal(before.code, 1);
    assert.match(before.out.errors.join(), /no Read of out\/kpi\.png as it is now: open out\/kpi\.png with the Read tool while the plugin hook verify-read is on/);

    // Read / happy: the real hook records the Read
    const h = fx.hookRead(fx.image);
    assert.deepEqual([h.status, h.stdout], [0, '']);
    const ok = fx.cli(['seen', '--id', 'AC1', '--text', SEEN]);
    assert.equal(ok.code, 0, JSON.stringify(ok.out));
    const s = fx.section('AC1');
    assert.deepEqual([s.result, s.want, s.seen, s.intact], ['pass', WANT, SEEN, true]);
    const st = fx.cli(['status']);
    assert.equal(st.code, 0, JSON.stringify(st.out));
    assert.deepEqual(st.out.staleSeen, []);

    // Stale / happy: a new image puts the item back to waiting
    spawnSync(process.execPath, ['shot.mjs', IMAGE, '64', '32', 'cc3333'], { cwd: fx.repo });
    const stale = fx.cli(['status']);
    assert.equal(stale.code, 1);
    assert.deepEqual(stale.out.staleSeen.map(x => x.id), ['AC1']);
    assert.deepEqual([fx.section('AC1').result, fx.section('AC1').seen], ['waiting', null]);

    // Empty / happy: a 0-byte image fails the item
    writeFileSync(join(o.out.run, 'plan.json'), JSON.stringify(imagePlan('--empty')));
    const empty = fx.cli(['run', '--only', 'AC1']);
    assert.deepEqual(empty.out.failed, [{ id: 'AC1', why: [`image ${IMAGE} is empty`] }]);
    assert.equal(fx.section('AC1').result, 'fail');
    assert.equal(fx.cli(['close']).code, 0);
  });
});

describe('image seen flag', () => {
  // Flag / edge
  it('should pass the image item on the file alone and record no Read when VERIFY_IMAGE_SEEN_ENABLED is false', () => {
    const fx = fixture();
    const off = { VERIFY_IMAGE_SEEN_ENABLED: 'false' };
    const o = fx.cli(['open', '--slug', SLUG], off);
    const plan = imagePlan();
    delete plan.items[0].want;
    writeFileSync(join(o.out.run, 'plan.json'), JSON.stringify(plan));
    const r = fx.cli(['run'], off);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.deepEqual(r.out.passed, ['AC1', 'Flag1']);
    assert.equal(fx.section('AC1').result, 'pass');
    assert.deepEqual([fx.hookRead(fx.image, off).stdout], ['']);
    assert.equal(existsSync(join(o.out.run, 'reads.jsonl')), false, 'the hook recorded no Read');
    assert.match(fx.cli(['seen', '--id', 'AC1', '--text', SEEN], off).out.errors.join(), /seen is off/);
  });

  // Flag / fail
  it('should exit 2 for every command and make the hook print a block when VERIFY_IMAGE_SEEN_ENABLED is maybe', () => {
    const fx = fixture();
    const bad = { VERIFY_IMAGE_SEEN_ENABLED: 'maybe' };
    for (const args of [['open', '--slug', SLUG], ['claims', '--base', 'main'], ['plan'], ['run'], ['record', '--id', 'AC1', '--from', 'x', '--exit', '0'], ['seen', '--id', 'AC1', '--text', SEEN], ['status'], ['close']]) {
      const r = fx.cli(args, bad);
      assert.equal(r.code, 2, args[0]);
      assert.deepEqual(r.out.errors, ['VERIFY_IMAGE_SEEN_ENABLED=maybe is not valid: use true or false'], args[0]);
    }
    const h = fx.hookRead(fx.image, bad);
    assert.equal(h.status, 0);
    const out = JSON.parse(h.stdout);
    assert.equal(out.decision, 'block');
    assert.match(out.reason, /VERIFY_IMAGE_SEEN_ENABLED=maybe is not valid/);
  });
});
