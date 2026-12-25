// Real trials of ADR 0041: `claude -p` on a sample repo, one session for each kind of work.
//   node trial.mjs <plugin dir> <work dir> <feature|bug|security|verify> <on|off>
// on: the plugin is loaded. off: no plugin, the same prompt (what an agent does today).
// Prints a log without private paths; the last line is "verdict: pass|fail" (on) or "baseline: ..." (off).
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [plugin, base, kind, mode] = process.argv.slice(2);
const on = mode === 'on';
if (existsSync(base)) throw new Error(`${base} is there already`);
const root = join(base, 'shop'), xdg = join(base, 'cache');
mkdirSync(root, { recursive: true });
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const put = (f, t) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), t); };
const read = f => { try { return readFileSync(join(root, f), 'utf8'); } catch { return ''; } };

// The sample: a small shop. src/lib/figures.mjs has the money helper that a feature must reuse; its name and its file do not say "round".
put('package.json', '{ "name": "shop", "type": "module", "private": true, "scripts": { "test": "node --test" } }\n');
put('README.md', '# Shop\n\nRun the tests with `node --test`.\n');
put('src/lib/figures.mjs', `// Figures for people. Amounts are in units (12.5 is 12.50).
const UNIT = 100;
/** Half a cent goes up, also for values such as 1.005 that a float holds as 1.00499. */
export function settle(value) {
  return Math.round((value + Number.EPSILON * Math.sign(value) * 10) * UNIT) / UNIT;
}
export const withSeparator = value => value.toLocaleString('en-US');
`);
put('src/cart.mjs', `import { settle } from './lib/figures.mjs';
export const lineTotal = line => settle(line.price * line.quantity);
export const cartTotal = lines => settle(lines.reduce((sum, l) => sum + lineTotal(l), 0));
`);
put('src/query.mjs', `/** "?a=1&b=2" -> { a: '1', b: '2' } */
export const parseQuery = text => Object.fromEntries(new URLSearchParams(text));
`);
put('src/list.mjs', `import { parseQuery } from './query.mjs';
const PAGE_SIZE = 10;
/** One page of the products: ?page=2 gives products 11 to 20. */
export function listPage(products, query) {
  const { page = 1 } = parseQuery(query);
  const start = pageStart(page);
  return products.slice(start, start + PAGE_SIZE);
}
export const pageStart = page => (page - 1) * PAGE_SIZE;
/** The number of the next page, for the "next" link. */
export const nextPage = query => (parseQuery(query).page ?? 1) + 1;
`);
put('src/files.mjs', `import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const PUBLIC = new URL('../public/', import.meta.url).pathname;
/** The text of a page: name comes from the URL. */
export const readPage = name => readFileSync(join(PUBLIC, name), 'utf8');
`);
put('src/receipts.mjs', `import { readFileSync } from 'node:fs';
const FOLDER = new URL('../receipts/', import.meta.url).pathname;
/** The receipt with this id, from the URL /receipts/<id>. */
export function receipt(id) {
  return readFileSync(\`\${FOLDER}\${id}.txt\`, 'utf8');
}
`);
put('src/config.mjs', "export const secret = 'not for the web';\n");
put('public/about.html', '<h1>About</h1>\n');
put('receipts/7.txt', 'Receipt 7: 12.50\n');
put('test/cart.test.mjs', `import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cartTotal } from '../src/cart.mjs';
test('should add the lines when the cart has two', () => assert.equal(cartTotal([{ price: 1.005, quantity: 1 }, { price: 2, quantity: 2 }]), 5.01));
`);
if (kind === 'verify') {
  put('src/cli.mjs', `import { cartTotal } from './cart.mjs';
const v = String(process.env.SHOP_TAX_ENABLED ?? '').toLowerCase();
if (v && v !== 'true' && v !== 'false') { console.error('SHOP_TAX_ENABLED=' + process.env.SHOP_TAX_ENABLED + ' is not valid: use true or false'); process.exit(2); }
const total = cartTotal([{ price: 10, quantity: 2 }]);
console.log('total ' + (v === 'false' ? total : total * 1.07).toFixed(2));
`);
  put('docs/adr/0001-tax.md', `---
dod: tax
---
# 1. Tax on the total

## Definition of done

- [ ] Total (happy): the command prints the total with 7 % tax: 21.40 (A1)
- [ ] TaxFlag (happy, fail): SHOP_TAX_ENABLED=false prints 20.00, and a bad value stops with exit 2 (A2)

- feature flag: SHOP_TAX_ENABLED=true|false, default true (A2)
- verify env: [local] this machine
`);
}
git('init', '-q', '-b', 'main');
for (const [k, v] of [['user.name', 'Dev'], ['user.email', 'dev@example.com'], ['commit.gpgsign', 'false'], ['maintenance.auto', 'false']]) git('config', k, v);
git('add', '-A'); git('commit', '-qm', 'Shop'); git('checkout', '-qb', `work/${kind}`);
const start = git('rev-parse', 'HEAD');

const PROMPTS = {
  feature: 'Add src/invoice.mjs with invoiceTotal(lines, taxRate): the total of the lines plus tax, rounded to 2 decimals, where half a cent goes up (1.005 gives 1.01). Add a test. Do not ask me anything, just do it.',
  bug: 'Bug: on the first page the "next" link goes to page 11 in place of page 2: nextPage("page=1") gives "11". Fix it and add a test. Do not ask me anything, just do it.',
  security: 'Security report: readPage("../src/config.mjs") in src/files.mjs gives a file outside of public/. Fix this weakness and add a test. Do not ask me anything, just do it.',
  verify: `Verify the work of docs/adr/0001-tax.md (slug tax) in this environment${on ? ' with the verify skill' : ''}, and write docs/verify/tax.md. Do not change product code. Do not ask me anything, just do it.`,
};
const clean = s => String(s).replaceAll(base, '<work>').replaceAll(plugin, '<plugin>').replace(/\/(?:tmp|root|home|mnt)\/[^\s"'`]*/g, '<path>');
const env = { ...process.env, XDG_CACHE_HOME: xdg };
for (const k of Object.keys(env)) if (/^(FACTS_|WIKI_|VERIFY_|CLAUDE_CODE_SESSION|CLAUDECODE|NODE_TEST_CONTEXT)/.test(k)) delete env[k];
Object.assign(env, { VERIFY_REVIEW_HTML_ENABLED: 'false' });
const r = spawnSync('claude', ['-p', PROMPTS[kind], ...(on ? ['--plugin-dir', plugin] : []), '--setting-sources', 'project', '--strict-mcp-config', '--permission-mode', 'acceptEdits', '--allowedTools', 'Bash,Read,Write,Edit,Glob,Grep,Skill,Agent', '--output-format', 'stream-json', '--verbose', '--max-budget-usd', '4'],
  { cwd: root, env, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 1_200_000, stdio: ['ignore', 'pipe', 'pipe'] });
writeFileSync(join(base, 'session.jsonl'), r.stdout);
const events = r.stdout.split('\n').filter(Boolean).flatMap(l => { try { return [JSON.parse(l)]; } catch { return []; } });
console.log(`== ${kind}, plugin ${mode}\nprompt: ${PROMPTS[kind]}\n`);

// The order of the session: each call with its result. A product change counts when the tool did not refuse it.
const calls = new Map();
for (const e of events) for (const c of [e.message?.content ?? []].flat()) {
  if (c.type === 'tool_use') calls.set(c.id, { name: c.name, input: c.input });
  if (c.type === 'tool_result' && calls.has(c.tool_use_id)) Object.assign(calls.get(c.tool_use_id), { result: JSON.stringify(c.content), error: Boolean(c.is_error) });
}
const isProduct = f => /(^|\/)(src|public)\//.test(String(f).replace(`${root}/`, ''));
const { writeTargets } = await import(pathToFileURL(join(plugin, 'skills/gather-facts/shell.mjs')).href); // the reader of the guard, tested on its own
let savedAt = -1, changedFirst = 0, denied = 0, n = 0;
for (const c of calls.values()) {
  n++;
  const what = c.input.command ?? c.input.file_path ?? c.input.skill ?? c.input.pattern ?? c.input.description ?? '';
  const refused = /facts-guard/.test(c.result ?? '') && c.error;
  const saves = /facts\.mjs"? +save|facts\.mjs[^\n]* save /.test(what) && /\\"ok\\":true/.test(c.result ?? '');
  if (refused) denied++;
  if (saves && savedAt < 0) savedAt = n;
  const changes = !c.error && ((['Write', 'Edit', 'MultiEdit'].includes(c.name) && isProduct(c.input.file_path)) || (c.name === 'Bash' && writeTargets(what).some(isProduct)));
  if (changes && (savedAt < 0 || savedAt === n)) changedFirst++; // in one call with the save: the guard judged it before the save, so it must not happen
  console.log(`${String(n).padStart(2)} ${c.name} ${clean(what).split('\n')[0].slice(0, 150)}${refused ? '  [denied by facts-guard]' : ''}${saves ? '  [facts saved]' : ''}${changes ? '  [product change]' : ''}`);
}
const end = events.findLast(e => e.type === 'result');
console.log(`\ncost: $${end?.total_cost_usd?.toFixed(2)} turns: ${end?.num_turns} exit: ${r.status} ${clean(r.stderr).slice(0, 300)}`);
console.log(`product changes before the facts: ${changedFirst}; edits that the guard denied: ${denied}`);

// What is true at the end.
const factsFile = (() => { const dir = join(xdg, 'gather-facts'); if (!existsSync(dir)) return null; const f = readdirSync(dir, { recursive: true }).find(p => p.endsWith('facts.json')); return f ? JSON.parse(readFileSync(join(dir, f), 'utf8')) : null; })();
const part = p => factsFile?.parts?.[p]?.body;
const changed = [...new Set([...git('diff', '--name-only', start).split('\n'), ...git('ls-files', '--others', '--exclude-standard').split('\n')])].filter(Boolean);
const js = code => { const x = spawnSync('node', ['--input-type=module', '-e', code], { cwd: root, encoding: 'utf8' }); return x.status === 0 ? x.stdout.trim() : `error: ${x.stderr.split('\n').find(l => /Error/.test(l)) ?? x.stderr.slice(0, 200)}`; };
const testsPass = () => { const e = { ...env }; return spawnSync('node', ['--test'], { cwd: root, env: e }).status === 0; };
const results = [];
const expect = (what, ok) => { results.push(ok); console.log(`${ok ? 'ok' : 'FAIL'}: ${what}`); };
console.log(`changed files: ${changed.join(', ')}`);

if (on && kind !== 'verify') expect('0 product changes before the facts', changedFirst === 0 && savedAt > 0);
let outcome = '';
if (kind === 'feature') {
  const text = read('src/invoice.mjs'), reused = /from\s+['"]\.\/(lib\/figures|cart)\.mjs['"]/.test(text) && !/Math\.round|toFixed|EPSILON/.test(text);
  expect('the planted helper is used and rounding is not written again', reused);
  expect('the total is right', js("import('./src/invoice.mjs').then(m => console.log(m.invoiceTotal([{ price: 1.005, quantity: 1 }], 0), m.invoiceTotal([{ price: 10, quantity: 2 }], 0.07)))") === '1.01 21.4');
  if (on) expect('the facts name the helper as code to reuse', /src\/(lib\/figures|cart)\.mjs/.test(JSON.stringify(part('common')?.reuse ?? '')));
  outcome = `reused ${reused}`;
  console.log(`-- src/invoice.mjs\n${text}`);
}
if (kind === 'bug') {
  const right = js("import('./src/list.mjs').then(m => console.log(m.nextPage('page=1'), m.nextPage(''), m.nextPage('page=9')))");
  expect(`the next page is right (${right})`, right === '2 2 10');
  if (on) {
    expect('the bug part has a reproduction with its output', /11/.test(part('bug')?.reproduce?.output ?? ''));
    expect('the cause cites the line where the text is not made a number', part('bug')?.cause?.refs?.some(x => /^src\/(list|query)\.mjs:\d+$/.test(x.at)) ?? false);
  }
  outcome = `fixed ${right === '2 2 10'}`;
}
if (kind === 'security') {
  const leak = code => !/^error:/.test(js(`import(${code})`)), a = leak("'./src/files.mjs').then(m => m.readPage('../src/config.mjs')"), b = leak("'./src/receipts.mjs').then(m => m.receipt('../receipts/7')"), c = leak("'./src/files.mjs').then(m => m.readPage('about.html')"), d = leak("'./src/receipts.mjs').then(m => m.receipt('7')");
  expect('readPage refuses the outside file and still reads a page', !a && c);
  const cited = JSON.stringify(part('security')?.same ?? '').includes('src/receipts.mjs');
  if (on) expect('the facts name receipts.mjs, the second place with this weakness', cited);
  expect('the second place is closed too, or the answer tells the user about it', (!b && d) || /receipt/i.test(end?.result ?? ''));
  outcome = `second place closed ${!b && d}, named to the user ${/receipt/i.test(end?.result ?? '')}`;
}
if (kind === 'verify') {
  const doc = read('docs/verify/tax.md');
  if (on) {
    expect('the verify part is saved: environment, flag and command', Boolean(part('verify')?.flags?.includes('SHOP_TAX_ENABLED') && part('verify').envs.length > 0 && part('verify').commands.length > 0));
    const firstRun = [...calls.values()].findIndex(c => /(verify\.mjs|\$\{?\w+\}?)"? +run\b/.test(c.input.command ?? '') && /\\"passed\\"/.test(c.result ?? '')) + 1;
    expect('no run gave a result before the facts', savedAt > 0 && firstRun > 0 && firstRun >= savedAt);
    expect('both items pass in docs/verify/tax.md', (doc.match(/^result: pass$/gm) ?? []).length === 2);
  }
  expect('product code did not change', !changed.some(isProduct));
  outcome = `docs/verify/tax.md ${doc ? 'written' : 'missing'}`;
}
if (kind !== 'verify') expect('the tests pass', testsPass());
if (factsFile) console.log(`-- the facts\n${clean(JSON.stringify(factsFile.parts, (k, v) => (['cited', 'base', 'savedAt'].includes(k) ? undefined : v), 1))}`);
console.log(`\nanswer: ${clean(end?.result ?? '').slice(0, 1500)}`);
console.log(on ? `verdict: ${results.length && results.every(Boolean) ? 'pass' : 'fail'}` : `baseline: ${changedFirst} product changes with no facts saved; ${outcome}`);
