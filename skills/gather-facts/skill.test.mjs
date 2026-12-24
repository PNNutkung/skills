// Tests that SKILL.md and the README are true to the code (ADR 0041).
//   node --test skills/gather-facts/skill.test.mjs
import { it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NEEDS, PARTS } from './format.mjs';
import { feature, run } from './fixtures/repos.mjs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const SKILL = read('./SKILL.md');
const rows = (text, ...cells) => text.split('\n').filter(l => cells.every((c, i) => l.split('|')[i + 1]?.trim().startsWith(c)));

// Roles / fail
// allow: Kill Roles
it('should name each command that exists, and no other, when SKILL.md tells what to run', async () => {
  const { out } = await run(feature(), ['no-such-command']);
  const real = out.errors[0].match(/facts\.mjs (\S+)/)[1].split('|');
  const named = real.filter(c => new RegExp(`(facts\\.mjs"? |\`)${c}[\` ]`).test(SKILL));
  assert.deepEqual(named, real);
  for (const [, cmd] of SKILL.matchAll(/facts\.mjs"? ([a-z]+)/g)) assert.ok(real.includes(cmd), cmd);
});

// Kinds / happy
// allow: Kill Kinds
it('should list the parts that the code asks for when SKILL.md shows a kind of work', () => {
  for (const [kind, parts] of Object.entries({ ...NEEDS, verify: ['verify'] })) {
    assert.equal(rows(SKILL, kind, parts.map(p => `\`${p}\``).join(', ')).length, 1, kind);
  }
  assert.deepEqual(PARTS.filter(p => !SKILL.includes(`\`${p}\``)), []);
});

// Roles / happy
// allow: Blank Roles
// allow: Kill Roles
it('should give the search to a low-tier subagent and the judging to the session when SKILL.md splits the work', () => {
  assert.match(rows(SKILL, 'search')[0], /low-tier, read-only subagent/);
  assert.match(rows(SKILL, 'judge')[0], /this session/);
  assert.match(SKILL, /With no subagent on this host, search in this session/);
});

// Readme / happy
// allow: Blank Readme
// allow: Kill Readme
it('should explain the difference with ECC GateGuard and how to turn each off when the README is read', () => {
  const part = read('../../README.md').split('### Gather facts next to ECC GateGuard')[1].split('\n### ')[0];
  assert.match(part, /FACTS_GUARD_ENABLED=false/);
  assert.match(part, /ECC_GATEGUARD=off/);
  assert.match(part, /\| GateGuard \(ECC\) \| gather-facts \|/);
});
