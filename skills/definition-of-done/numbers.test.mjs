// Tests for numbers.mjs (ADR 0050): the pure rules for free ADR numbers and plugin versions, and the errors that CI prints.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { compareVersions, doubles, isShipped, judge, nextVersion, pick, stepOf } from './numbers.mjs';
import { seeded } from './fixtures/numbers-kit.mjs';

const RUN = 'Run: node skills/definition-of-done/dod.mjs renumber';
const ODD = [undefined, null, '', '2.45', 'v2.45.0', '2.45.0-rc.1', '2.45.0.1', '2.x.0', ' 2.45.0x', 'next', 7, {}, { toString: 1, valueOf: 1 }, '1.0.9999999999', '9999999999.0.0', '1.9999999999.0'];

describe('compareVersions, stepOf and nextVersion', () => {
  // Version / happy
  it('should order two versions by their numbers when each part is compared', () => {
    const cases = [['2.45.0', '2.45.0', 0], ['2.45.1', '2.45.0', 1], ['2.45.0', '2.45.1', -1], ['2.9.9', '2.10.0', -1], ['2.10.0', '2.9.9', 1], ['3.0.0', '2.99.99', 1], ['1.99.99', '2.0.0', -1], ['2.45.10', '2.45.9', 1]];
    assert.deepEqual(cases.map(([a, b]) => compareVersions(a, b)), cases.map(c => c[2]));
  });

  // Version / fail
  it('should give null when one side is not x.y.z', () => {
    for (const odd of ODD) assert.deepEqual([compareVersions(odd, '2.45.0'), compareVersions('2.45.0', odd), compareVersions(odd, odd)], [null, null, null], JSON.stringify(odd));
  });

  // Version / happy
  it('should reset the lower parts when the next version of a step is made', () => {
    assert.deepEqual(['patch', 'minor', 'major'].map(s => nextVersion('2.45.9', s)), ['2.45.10', '2.46.0', '3.0.0']);
  });

  // Version / happy
  it('should name the highest part that rose when a version goes up', () => {
    const cases = [['2.45.0', '2.45.1', 'patch'], ['2.45.0', '2.45.7', 'patch'], ['2.45.3', '2.46.0', 'minor'], ['2.45.0', '2.46.5', 'minor'], ['2.9.0', '2.10.0', 'minor'], ['2.45.3', '3.0.0', 'major'], ['2.45.3', '3.46.4', 'major']];
    assert.deepEqual(cases.map(([a, b]) => stepOf(a, b)), cases.map(c => c[2]));
  });

  // Version / fail
  it('should name no step when the version did not go up', () => {
    assert.deepEqual([stepOf('2.45.0', '2.45.0'), stepOf('2.45.1', '2.45.0'), stepOf('2.45.0', '2.44.9'), stepOf('3.0.0', '2.99.0'), stepOf('2.45.0', 'next'), stepOf(null, '2.45.0')], [null, null, null, null, null, null]);
  });

  // Version / edge
  it('should agree with each other when the versions are random', () => {
    const r = seeded(50);
    const version = () => [r.int(4), r.int(13), r.int(13)].join('.');
    for (let i = 0; i < 400; i++) {
      const a = version(), b = version(), step = r.pick(['patch', 'minor', 'major']), up = nextVersion(a, step);
      const [x, y] = [a, b].map(v => v.split('.').map(Number)), at = x.findIndex((n, k) => n !== y[k]);
      assert.equal(compareVersions(a, b), at < 0 ? 0 : Math.sign(x[at] - y[at]), `${a} ${b}`);
      assert.deepEqual([compareVersions(up, a), compareVersions(a, up), stepOf(a, up), stepOf(up, a)], [1, -1, step, null], `${a} ${step}`);
      assert.equal(stepOf(a, b) === null, compareVersions(a, b) !== -1, `${a} ${b}`);
    }
  });
});

describe('pick', () => {
  // Next / happy
  it('should take one above the highest held number and version when many hold one', () => {
    const held = {
      adr: [{ n: 7, by: 'main', file: 'docs/adr/0007-a.md' }, { n: 52, by: '#177', file: 'docs/adr/0052-b.md' }, { n: 49, by: 'local', file: 'docs/adr/0049-c.md' }],
      version: [{ version: '2.9.4', by: 'main' }, { version: '2.10.3', by: '#177' }, { version: '2.10.0', by: 'local' }],
    };
    assert.deepEqual(pick(held), { adr: 53, version: { patch: '2.10.4', minor: '2.11.0', major: '3.0.0' } });
  });

  // Next / edge
  it('should start at 1 with no version when nobody holds anything', () => {
    assert.deepEqual(pick({ adr: [], version: [] }), { adr: 1, version: null });
  });

  // Next / edge
  it('should take the highest free number below 10000 when a request holds the last ones', () => {
    const free = (...ns) => pick({ adr: ns.map(n => ({ n })), version: [] }).adr;
    assert.deepEqual([free(1, 50, 9999), free(50, 9998, 9999, 9999), free(9998), free(9999)], [51, 51, 9999, 1]);
  });

  // Version / edge
  it('should leave out a held version when it is not x.y.z', () => {
    assert.deepEqual(pick({ adr: [], version: [{ version: '9.0', by: 'main' }, { version: '2.45.0', by: '#1' }, { version: '10.0.0-beta', by: 'local' }] }).version, { patch: '2.45.1', minor: '2.46.0', major: '3.0.0' });
    assert.deepEqual(pick({ adr: [{ n: 3, by: 'main', file: 'docs/adr/0003-a.md' }], version: [{ version: 'next', by: 'main' }] }), { adr: 4, version: null });
  });

  // Next / edge
  it('should be above every holder and ignore their order when the holders are random', () => {
    const r = seeded(119);
    for (let i = 0; i < 200; i++) {
      const adr = Array.from({ length: r.int(6) }, () => ({ n: 1 + r.int(300), by: 'main', file: 'x' }));
      const version = Array.from({ length: r.int(6) }, () => ({ version: r.int(5) ? [r.int(3), r.int(12), r.int(12)].join('.') : r.pick(['', 'x', '1.2']), by: 'local' }));
      const got = pick({ adr, version }), good = version.filter(v => /^\d+\.\d+\.\d+$/.test(v.version));
      assert.equal(got.adr, 1 + Math.max(0, ...adr.map(a => a.n)));
      assert.equal(got.version === null, good.length === 0);
      for (const v of good) assert.deepEqual(['patch', 'minor', 'major'].map(s => compareVersions(got.version[s], v.version)), [1, 1, 1], v.version);
      assert.deepEqual(pick({ adr: [...adr].reverse(), version: [...version].reverse() }), got);
    }
  });
});

describe('doubles', () => {
  // Next / fail
  it('should list each number with its files in order when files share a number', () => {
    assert.deepEqual(doubles(['docs/adr/0010-b.md', 'docs/adr/0008-c.md', 'docs/adr/0009-x.md', 'docs/adr/0010-a.md', 'docs/adr/0008-a.md', 'docs/adr/0008-b.md']), [
      { n: 8, names: ['docs/adr/0008-a.md', 'docs/adr/0008-b.md', 'docs/adr/0008-c.md'] },
      { n: 10, names: ['docs/adr/0010-a.md', 'docs/adr/0010-b.md'] },
    ]);
  });

  // Next / edge
  it('should list nothing when the numbers differ or a file has no 4-digit number', () => {
    assert.deepEqual(doubles([]), []);
    assert.deepEqual(doubles(['docs/adr/0008-a.md', 'docs/adr/0009-a.md', 'docs/adr/README.md', 'docs/adr/8-a.md', 'docs/adr/8-b.md', 'docs/adr/template.md', 'docs/0008/notes.md']), []);
  });

  // Next / edge
  it('should name every file of a shared number once when the names are random', () => {
    const r = seeded(8);
    for (let i = 0; i < 200; i++) {
      const names = [...new Set(Array.from({ length: r.int(12) }, () => `docs/adr/${r.pick(['0001', '0002', '0010', '0100', '12', ''])}-${r.pick(['a', 'b', 'c', 'd'])}.md`))];
      const copy = [...names], got = doubles(names);
      const shared = names.filter(n => /\/\d{4}-/.test(n) && names.filter(m => m.slice(0, 13) === n.slice(0, 13)).length > 1).sort();
      assert.deepEqual(got.flatMap(d => d.names), shared);
      assert.deepEqual(got.map(d => d.n), [...new Set(shared.map(n => Number(n.slice(9, 13))))]);
      assert.deepEqual(names, copy, 'the input list stays as it was');
    }
  });
});

describe('isShipped', () => {
  // Version / happy
  it('should say yes when users get the file', () => {
    for (const f of ['skills/x/SKILL.md', 'skills/x/fixtures/a.json', 'skills/x/latest.mjs', 'skills/x/test.mjs', 'hooks/a.mjs', 'hooks/hooks.json', 'lib/deep/a.mjs', 'rules/paths.md', 'rules/checks.md']) assert.equal(isShipped(f), true, f);
  });

  // Version / edge
  it('should say no when the file is a test, a CI check or outside the shipped folders', () => {
    for (const f of ['skills/x/a.test.mjs', 'hooks/a.test.mjs', 'lib/deep/a.test.mjs', 'rules/checks/copies.mjs', 'rules/checks/deep/a.json', 'docs/adr/0001-a.md', 'docs/skills/a.md', 'evals/x/a.json', '.github/workflows/test.yml', 'README.md', 'skillset/a.md', 'library/a.mjs', 'tools/hooks/a.mjs', '']) assert.equal(isShipped(f), false, f);
  });
});

describe('judge', () => {
  const judged = over => judge({ names: ['docs/adr/0008-a.md'], changed: ['skills/x/SKILL.md'], base: '2.45.0', now: '2.45.1', ...over });

  // Version / happy
  it('should find nothing when the version is above the base and no number is shared', () => {
    assert.deepEqual([judged(), judged({ now: '2.46.0' }), judged({ base: '2.9.0', now: '2.10.0' })], [[], [], []]);
  });

  // Version / fail
  it('should name the shipped files and the version to take when the version is not above the base', () => {
    assert.deepEqual(judged({ now: '2.45.0', changed: ['docs/a.md', 'hooks/a.mjs', 'lib/b.mjs', 'rules/checks/c.mjs', 'skills/x/SKILL.md', 'skills/x/a.test.mjs', 'skills/y/SKILL.md'] }),
      [`the plugin version 2.45.0 is not above 2.45.0 of the default branch, and this branch changes files that users get (hooks/a.mjs, 3 more): take 2.45.1 or higher. ${RUN}`]);
    assert.deepEqual(judged({ now: '2.44.9' }), [`the plugin version 2.44.9 is not above 2.45.0 of the default branch, and this branch changes files that users get (skills/x/SKILL.md): take 2.45.1 or higher. ${RUN}`]);
    assert.deepEqual(judged({ now: '2.45.0', changed: ['lib/b.mjs', 'skills/x/SKILL.md'] }), [`the plugin version 2.45.0 is not above 2.45.0 of the default branch, and this branch changes files that users get (lib/b.mjs, 1 more): take 2.45.1 or higher. ${RUN}`]);
    assert.deepEqual(judged({ now: '2.9.0', base: '2.10.4' }), [`the plugin version 2.9.0 is not above 2.10.4 of the default branch, and this branch changes files that users get (skills/x/SKILL.md): take 2.10.5 or higher. ${RUN}`]);
  });

  // Version / fail
  it('should count the manifest as a changed file when it changed and its version did not', () => {
    assert.deepEqual(judged({ now: '2.45.0', changed: ['.claude-plugin/plugin.json'] }), [`the plugin version 2.45.0 is not above 2.45.0 of the default branch, and this branch changes files that users get (.claude-plugin/plugin.json): take 2.45.1 or higher. ${RUN}`]);
  });

  // Version / fail
  it('should fail when the manifest is the only changed file and the version went down', () => {
    assert.deepEqual(judged({ now: '2.44.0', changed: ['docs/a.md', '.claude-plugin/plugin.json'] }), [`the plugin version 2.44.0 is not above 2.45.0 of the default branch, and this branch changes files that users get (.claude-plugin/plugin.json): take 2.45.1 or higher. ${RUN}`]);
  });

  // Version / edge
  it('should say nothing on the version when no shipped file changed or one side has no version', () => {
    assert.deepEqual([judged({ now: '2.45.0', changed: ['docs/a.md', 'skills/x/a.test.mjs'] }), judged({ now: '2.44.0', changed: ['docs/a.md'] }), judged({ base: null }), judged({ now: null }), judged({ base: null, now: null })], [[], [], [], [], []]);
  });

  // Version / fail
  it('should fail when a shipped file changed and the version is no longer x.y.z', () => {
    for (const now of ['v2.45.1', '2.45.1-rc.1', '(none)']) assert.deepEqual(judged({ now }), [`the plugin version ${now} is not x.y.z: take 2.45.1 or higher`]);
    assert.deepEqual([judged({ now: 'next', base: 'next' }), judged({ now: 'next', changed: ['docs/a.md'] })], [[], []]);
  });

  // Next / fail
  it('should name each shared number with its files when ADR files share one', () => {
    assert.deepEqual(judged({ names: ['docs/adr/0008-b.md', 'docs/adr/0008-a.md', 'docs/adr/0010-c.md', 'docs/adr/0010-a.md', 'docs/adr/0010-b.md', 'docs/adr/README.md'] }), [
      `ADR number 8 is used 2 times: docs/adr/0008-a.md, docs/adr/0008-b.md. ${RUN}`,
      `ADR number 10 is used 3 times: docs/adr/0010-a.md, docs/adr/0010-b.md, docs/adr/0010-c.md. ${RUN}`,
    ]);
  });

  // Next / edge
  it('should report the shared number and the version when both are wrong', () => {
    assert.deepEqual(judged({ names: ['docs/adr/0008-a.md', 'docs/adr/0008-b.md'], now: '2.45.0' }).sort(), [
      `ADR number 8 is used 2 times: docs/adr/0008-a.md, docs/adr/0008-b.md. ${RUN}`,
      `the plugin version 2.45.0 is not above 2.45.0 of the default branch, and this branch changes files that users get (skills/x/SKILL.md): take 2.45.1 or higher. ${RUN}`,
    ]);
  });

  // Version / edge
  it('should give one version error at most, and only for a cause, when the input is random', () => {
    const r = seeded(2450);
    const files = ['docs/a.md', 'skills/x/SKILL.md', 'skills/x/a.test.mjs', 'rules/checks/a.mjs', 'hooks/a.mjs', 'README.md'];
    for (let i = 0; i < 300; i++) {
      const version = () => r.pick([null, `2.${r.int(12)}.${r.int(3)}`]);
      const base = version(), now = version(), changed = files.filter(() => r.int(2));
      const cmp = base && now ? compareVersions(now, base) : null;
      const wrong = cmp !== null && cmp < 1 && changed.some(isShipped);
      const errors = judge({ names: [], changed, base, now });
      assert.equal(errors.length, wrong ? 1 : 0, JSON.stringify({ base, now, changed }));
      if (wrong) assert.ok(errors[0].includes(`: take ${nextVersion(base, 'patch')} or higher. `), errors[0]);
    }
  });
});
