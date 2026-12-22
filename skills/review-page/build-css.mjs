#!/usr/bin/env node
// Builds page.css from page.tw.css with pinned Tailwind (ADR 0025). Run it after each edit of page.tw.css and commit both
// files; page.test.mjs fails when page.css was built from another page.tw.css. Needs npm and the network (npm registry).
// usage: node skills/review-page/build-css.mjs
// build-css.test.mjs runs it as a script with a stub npm, so in-process coverage has no records for it.
// allow: NoData A16
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PACKAGES = ['tailwindcss@4.3.5', '@tailwindcss/cli@4.3.5', '@tailwindcss/typography@0.5.20'];
const here = new URL('.', import.meta.url).pathname;
const work = mkdtempSync(join(tmpdir(), 'review-page-css-'));
try {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  execFileSync(npm, ['install', '--prefix', work, '--no-save', '--no-audit', '--no-fund', ...PACKAGES], { stdio: 'inherit' });
  copyFileSync(join(here, 'page.tw.css'), join(work, 'page.tw.css'));
  execFileSync(join(work, 'node_modules', '.bin', 'tailwindcss'), ['-i', join(work, 'page.tw.css'), '-o', join(work, 'out.css'), '--minify'], { cwd: work, stdio: 'inherit' });
  const sha = createHash('sha256').update(readFileSync(join(here, 'page.tw.css'))).digest('hex');
  const header = `/* built from page.tw.css sha256:${sha} by build-css.mjs (${PACKAGES.join(', ')}) */\n`;
  writeFileSync(join(here, 'page.css'), header + readFileSync(join(work, 'out.css'), 'utf8').trim() + '\n');
  console.log(JSON.stringify({ ok: true, css: join(here, 'page.css') }));
} finally {
  rmSync(work, { recursive: true, force: true });
}
