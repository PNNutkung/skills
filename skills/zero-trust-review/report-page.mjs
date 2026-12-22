#!/usr/bin/env node
// The HTML page of the review report (ADR 0025). The lead writes the report with the Write tool (report.md, Step 4), so this CLI
// makes its page: <report>.html next to it, through the review-page skill next to it.
// usage: node report-page.mjs <report.md>   prints { page } or { pageWarning } (exit 0), {} when ZT_REVIEW_HTML_ENABLED=false;
// exit 2 on a bad flag value or no report named.
import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FlagError, enabled } from './flags.mjs';

export const REVIEW_HTML_ENV = 'ZT_REVIEW_HTML_ENABLED';
/** The module at href, or null when it is not there (this skill installed without the review-page skill). */
export async function optionalModule(href) {
  try { return await import(href); } catch { return null; }
}
const reviewPage = await optionalModule(new URL('../review-page/page.mjs', import.meta.url).href);

/** -> { code, out } or { code, error } for the CLI arguments (after the script path). */
export function main(argv, env = process.env) {
  let on;
  try { on = enabled(env, REVIEW_HTML_ENV, true); } catch (e) { if (e instanceof FlagError) return { code: 2, error: e.message }; throw e; }
  if (argv.length !== 1) return { code: 2, error: 'usage: node report-page.mjs <report.md>' };
  if (!on) return { code: 0, out: {} };
  let lang;
  try { lang = reviewPage?.pageLanguage(env); } catch (e) { return { code: 2, error: e.message }; } // REVIEW_PAGE_LANGUAGE (ADR 0026)
  if (!reviewPage) {
    process.stderr.write('report-page: warning: no HTML page: review-page skill not installed: npx skills add PNNutkung/skills --skill review-page\n');
    return { code: 0, out: { pageWarning: 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page' } };
  }
  return { code: 0, out: reviewPage.pageFor(true, resolve(argv[0]), { lang }) };
}

const direct = (() => { try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })();
if (direct) {
  const r = main(process.argv.slice(2));
  if (r.error) process.stderr.write(`report-page: ${r.error}\n`);
  else process.stdout.write(`${JSON.stringify(r.out)}\n`);
  process.exitCode = r.code === 0 && r.out?.translate ? 3 : r.code; // exit 3: the review page waits for its copy in REVIEW_PAGE_LANGUAGE (ADR 0026)
}
