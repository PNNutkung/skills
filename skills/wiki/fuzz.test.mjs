// Fuzz tests of the pure wiki code (ADR 0038) with seeded random input, so a failure repeats.
//   node --test skills/wiki/fuzz.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from '../../hooks/zt-guard.mjs';
import { unwrap } from '../../hooks/wait-guard.mjs';
import { buildIndex, globMatch, pageErrors, parsePage, writePage } from './format.mjs';
import { lintPage } from './lint.mjs';
import { findPrivate } from './private.mjs';
import { readLine } from './pushes.mjs';

const rng = seed => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (r, list) => list[Math.floor(r() * list.length)];
const mix = (r, atoms, max) => Array.from({ length: Math.floor(r() * max) }, () => pick(r, atoms)).join('');
const TEXT = ['a', 'B', '7', ' ', ':', '#', '"', "'", '\\', '[', ']', '{', '}', ',', '-', '---', '\n', '\t', 'ก', 'ำ', '😀', '/', '.', '@', '=', '_', '*', '`', '|', '<!--', '-->'];
const PRIVATE_BITS = [...TEXT, 'ghp_', 'password', 'token', '/home/', '/Users/', '/mnt/', 'project-files', 'claude.ai', 'https://', 'corp.io', 'eyJ', '-----BEGIN ', 'PRIVATE KEY', '\r\n'];
const SHELL = ['git', ' ', 'push', 'commit', 'gh', 'pr', 'create', '-C', '-c', 'cd', ';', '&&', '||', '|', '&', '(', ')', '{', '}', '$(', '`', '"', "'", '\\', '\n', '<<EOF', '>', 'bash', '-c', 'eval', 'env', 'sudo', ':', 'a', 'refs/tags/', '--tags', '-d', '#', '='];

// Private / edge
test('should give sorted unique lines inside the text when the text is random', () => {
  const r = rng(1);
  for (let i = 0; i < 1500; i++) {
    const text = mix(r, PRIVATE_BITS, 40);
    const found = findPrivate(text);
    const lines = found.map(f => f.line);
    assert.deepEqual(lines, [...lines].sort((a, b) => a - b), JSON.stringify(text));
    assert.ok(lines.every(n => Number.isInteger(n) && n >= 1 && n <= text.split('\n').length), JSON.stringify(text));
    assert.equal(new Set(found.map(f => `${f.line} ${f.kind}`)).size, found.length, JSON.stringify(text));
    assert.ok(found.every(f => Object.keys(f).sort().join() === 'kind,line'));
  }
});

// Push / edge
test('should give the same shape and never throw when the shell line is random', () => {
  const r = rng(2);
  for (let i = 0; i < 2000; i++) {
    const line = mix(r, SHELL, 30);
    const out = readLine(line, { parse, unwrap });
    assert.deepEqual(Object.keys(out).sort(), ['branch', 'commit', 'commits', 'deletes', 'dir', 'pr', 'push', 'tags', 'targets'], JSON.stringify(line));
    for (const k of ['push', 'commit', 'pr', 'deletes', 'tags']) assert.equal(typeof out[k], 'boolean', JSON.stringify(line));
    assert.ok(out.push || (!out.deletes && !out.tags && (out.pr || out.branch === null)), JSON.stringify(line));
  }
});

// Topic / edge
test('should give back data and body when random values are written and parsed', () => {
  const r = rng(3);
  for (let i = 0; i < 1500; i++) {
    const data = { title: mix(r, TEXT, 12), summary: mix(r, TEXT, 12), covers: Array.from({ length: Math.floor(r() * 4) }, () => mix(r, TEXT, 8)) };
    const body = mix(r, TEXT, 30);
    const page = parsePage(writePage(data, body));
    assert.deepEqual(page.data, data, JSON.stringify([data, body]));
    assert.equal(page.body.trim(), body.trim(), JSON.stringify([data, body]));
  }
});

// Sources / edge
test('should give findings with a line in the file and never throw when a page is random', () => {
  const r = rng(4);
  const atoms = [...PRIVATE_BITS, '## Traps\n', '- ', '[x](a.md)', '```\n', '<<<<<<< ', '>>>>>>> ', 'round 1', 'None.'];
  const files = ['docs/wiki/a.md', 'docs/wiki/log/a.md', 'docs/wiki/experiments/a.md', 'docs/wiki/index.md', 'docs/wiki/README.md'];
  for (let i = 0; i < 1000; i++) {
    const text = (r() < 0.5 ? '---\ntype: topic\n---\n' : '') + mix(r, atoms, 40);
    const { errors, warnings } = lintPage({ file: pick(r, files), text, exists: () => r() < 0.5 });
    for (const f of [...errors, ...warnings]) assert.ok(f.line >= 1 && f.line <= text.split('\n').length && f.kind && f.message, JSON.stringify([text, f]));
    assert.doesNotThrow(() => pageErrors('note', parsePage(text).data, parsePage(text).body), JSON.stringify(text));
  }
});

// Find / edge
test('should match a plain path with itself and its folder when the path is random', () => {
  const r = rng(5);
  const part = () => `x${mix(r, ['a', '.', '-', '_', ' ', 'ก', '+', '(', ')', '$', '^', '|'], 6)}`;
  for (let i = 0; i < 500; i++) {
    const folder = part(), path = `${folder}/${part()}`;
    assert.equal(globMatch(path, path), true, path);
    assert.equal(globMatch(folder, path), true, path);
    assert.equal(globMatch(`${folder}z`, path), false, path);
  }
});

// Index / edge
test('should give the same index when random pages are shuffled', () => {
  const r = rng(6);
  for (let i = 0; i < 200; i++) {
    const pages = Array.from({ length: Math.floor(r() * 30) }, (_, n) => r() < 0.5
      ? { file: `t${n}.md`, data: { type: 'topic', summary: mix(r, ['a', ' ', 'ก'], 8), covers: ['x'] } }
      : { file: `experiments/e${n}.md`, data: { type: 'experiment', id: `e${n}`, date: `2026-01-0${1 + Math.floor(r() * 3)}` } });
    const shuffled = pages.map(p => [r(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    assert.equal(buildIndex(shuffled), buildIndex(pages), JSON.stringify(pages));
  }
});
