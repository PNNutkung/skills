// Verify of ADR 0037, items Same and Compat: the code of the base commit against this branch on real text.
// usage: node docs/verify/kigou-style/same.mjs pages <base>   every tracked .md file with no Kigou line: page HTML byte-equal
//        node docs/verify/kigou-style/same.mjs issues <base>  every open issue: ok, errors and exit code of issue-check equal
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [what, base] = process.argv.slice(2);
const old = mkdtempSync(join(tmpdir(), 'kigou-base-'));
try {
  execFileSync('bash', ['-c', `git archive ${base} skills lib | tar -x -C "${old}"`]);
  let n = 0, differ = 0;
  if (what === 'pages') {
    const load = async root => (await import(pathToFileURL(join(root, 'skills/review-page/page.mjs')).href)).renderMarkdown;
    const [before, after] = [await load(old), await load(process.cwd())];
    for (const f of execFileSync('git', ['ls-files', '*.md'], { encoding: 'utf8' }).trim().split('\n')) {
      const md = readFileSync(f, 'utf8');
      if (/^[ \t\u3000]*[■□◆◇→※①-⑳]/m.test(md)) continue;
      n++;
      if (before(md) !== after(md)) { differ++; console.log('differs:', f); }
    }
  } else {
    const issues = [1, 2, 3].flatMap(p => JSON.parse(execFileSync('gh', ['api', `repos/{owner}/{repo}/issues?state=open&per_page=100&page=${p}`], { encoding: 'utf8', maxBuffer: 1e8 }))).filter(i => !i.pull_request);
    let warned = 0;
    for (const i of issues) {
      const file = join(old, 'body.md');
      writeFileSync(file, i.body ?? '');
      const run = root => { const r = spawnSync(process.execPath, [join(root, 'skills/ticket-writer/ticket.mjs'), 'issue-check', '--body', file], { encoding: 'utf8' }); const { template, ...out } = JSON.parse(r.stdout); return { code: r.status, ...out }; }; // template is a path in the root
      const a = run(old), { warnings, ...b } = run(process.cwd());
      n++;
      if (warnings) warned++;
      if (JSON.stringify(a) !== JSON.stringify(b)) { differ++; console.log('differs: #' + i.number); }
    }
    console.log(`${warned} of them get a warning about dense text`);
  }
  console.log(`${n} ${what} compared with ${base}, ${differ} differ`);
} finally { rmSync(old, { recursive: true, force: true }); }
