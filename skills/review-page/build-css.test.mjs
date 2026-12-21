// build-css.mjs with npm and tailwindcss stubbed (no network): page.css is the header with page.tw.css's sha256, then the built CSS.
// flags: none.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

// A fake npm: `npm install --prefix DIR ...` makes DIR/node_modules/.bin/tailwindcss, which writes "b{c:d}" to its -o file.
function stubs(root) {
  const bin = join(root, 'bin');
  mkdirSync(bin);
  const tw = '#!/bin/sh\nwhile [ $# -gt 0 ]; do if [ "$1" = "-o" ]; then printf "b{c:d}\\n" > "$2"; fi; shift; done\n';
  const npm = `#!/bin/sh\nwhile [ $# -gt 0 ]; do if [ "$1" = "--prefix" ]; then p="$2"; fi; shift; done\nmkdir -p "$p/node_modules/.bin"\nprintf '%s' '${tw.replace(/'/g, "'\\''")}' > "$p/node_modules/.bin/tailwindcss"\nchmod +x "$p/node_modules/.bin/tailwindcss"\n`;
  writeFileSync(join(bin, 'npm'), npm);
  chmodSync(join(bin, 'npm'), 0o755);
  return bin;
}

describe('build-css', { skip: process.platform === 'win32' && 'the stubs are sh scripts' }, () => {
  // Move / happy
  // allow: Blank Move
  it('should write the sha256 header of page.tw.css and the built CSS when tailwind runs', () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'build-css-')));
    const dir = join(root, 'review-page');
    mkdirSync(dir);
    copyFileSync(join(HERE, 'build-css.mjs'), join(dir, 'build-css.mjs'));
    writeFileSync(join(dir, 'page.tw.css'), '@import "tailwindcss";\n');
    const r = spawnSync(process.execPath, [join(dir, 'build-css.mjs')], { env: { ...process.env, PATH: `${stubs(root)}:${process.env.PATH}` }, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const sha = createHash('sha256').update('@import "tailwindcss";\n').digest('hex');
    const css = readFileSync(join(dir, 'page.css'), 'utf8');
    assert.match(css, new RegExp(`^/\\* built from page\\.tw\\.css sha256:${sha} by build-css\\.mjs \\(tailwindcss@`));
    assert.equal(css.split('\n').slice(1).join('\n'), 'b{c:d}\n');
  });
});
