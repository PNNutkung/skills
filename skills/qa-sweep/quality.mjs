// The test-quality check of the tests a sweep wrote, before its report (ADR 0028 Callers, qa-sweep row). Stage static runs on every tests_written file;
// branch, blank and kill run on the unit-tier ones (their finding's tier) when findings.json has `cover`. findings.json then also needs `testCmd` (a test
// command with {file}) and `mutation` (the mutate.mjs JSON output of the kill runs, a path or a list, relative to the run folder), and may name `link`
// (dependency folders such as node_modules). The check sees only HEAD plus the written tests: a commit of them (run.mjs commitFiles) in a throwaway repo
// (paired-agent-tdd quality.mjs, found at $PTDD_DIR or beside this skill). The test-quality skill is at $TEST_QUALITY_DIR or beside this skill; missing: an error.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { TQ_FLAGS, testQualityFlags } from './flags.mjs';
import { commitFiles } from './run.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const TQ_OFF = `test-quality: off (${TQ_FLAGS.enabled}=false)`;
const list = v => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

/** paired-agent-tdd's quality.mjs -> {loadTestQuality, checkQuality} or {error} naming how to install it */
async function ptddQuality(env, here) {
  const dir = resolve(env.PTDD_DIR || join(here, '..', 'paired-agent-tdd'));
  if (!existsSync(join(dir, 'quality.mjs'))) return { error: `the paired-agent-tdd skill is not at ${dir}: install it next to qa-sweep (npx skills add PNNutkung/skills --skill paired-agent-tdd) or set PTDD_DIR` };
  return import(pathToFileURL(join(dir, 'quality.mjs')).href);
}

/** the findings.json fields the dynamic stages need -> an error text, or null when they are there */
function configError(data) {
  if (!String(data.cover).includes('{out}')) return 'findings.json cover must write lcov to {out}';
  if (!String(data.testCmd ?? '').includes('{file}') || !list(data.mutation).length) return 'findings.json has cover, so it needs testCmd (a test command with {file}) and mutation (the mutate.mjs output file of each kill run)';
  return null;
}

/**
 * data: findings.json; repo, head: the swept repo and the commit it judges; run: the run folder; env: QA_* flags, TEST_QUALITY_DIR, PTDD_DIR and the commands' env.
 * -> {off: true} | {error} | {ok, findings, skipped, notChecked, notes, branch, stages}. A flag value that is not valid throws its FlagError.
 */
export async function sweepQuality({ data, repo, head, run, env = process.env, here = HERE }) {
  const flags = testQualityFlags(env);
  if (!flags.enabled) return { off: true };
  const cover = data.cover !== undefined;
  if (cover) { const e = configError(data); if (e) return { error: e }; }
  const pq = await ptddQuality(env, here);
  if (pq.error) return pq;
  const tq = await pq.loadTestQuality(env, here);
  if (tq.error) return { error: tq.error };
  const written = [...new Set((data.tests_written ?? []).map(w => w?.path).filter(p => typeof p === 'string' && p))];
  const tier = w => (data.findings ?? []).find(f => f?.id === w?.finding)?.tier;
  const unit = [...new Set((data.tests_written ?? []).filter(w => written.includes(w?.path) && tier(w) === 'unit').map(w => w.path))];
  const scratch = mkdtempSync(join(tmpdir(), 'qa-tq-'));
  let out;
  try {
    out = await checkParts({ data, repo, head, run, env, flags, cover, pq, tq, written, unit, scratch });
  } catch (e) {
    out = { error: `test-quality: ${e.message}` };
  } finally { rmSync(scratch, { recursive: true, force: true }); }
  return out;
}

/** the static run on every written test, then branch, blank and kill on the unit ones when there is cover -> the merged result or {error} */
async function checkParts({ data, repo, head, run, env, flags, cover, pq, tq, written, unit, scratch }) {
  const base = execFileSync('git', ['-C', repo, 'rev-parse', '--verify', `${head}^{commit}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); // HEAD in the throwaway repo is the snapshot
  const links = list(data.link).map(n => [n, join(repo, n)]);
  const run1 = (files, stages, extra = {}) => pq.checkQuality({ tq, repo, base, head: commitFiles({ repo, files, indexDir: scratch, on: base }), scratch, cmd: data.testCmd ?? '', cover: data.cover,
    stages, branchMin: flags.branchMin, links, env, ...extra });
  const parts = [written.length ? await run1(written, ['static']) : { findings: [], skipped: [], notChecked: [], notes: ['no test written: nothing to check'], branch: { pct: null, min: flags.branchMin }, stages: ['static'] }];
  if (cover && unit.length) {
    const mutants = list(data.mutation).flatMap(p => JSON.parse(readFileSync(isAbsolute(p) ? p : join(run, p), 'utf8')).mutants ?? []);
    const mutation = join(scratch, 'mutation.json');
    writeFileSync(mutation, JSON.stringify({ mutants }));
    parts.push(await run1(unit, ['branch', 'blank', 'kill'], { mutation }));
  } else parts[0].notes = [...parts[0].notes, cover ? 'branch, blank and kill not run: no written test is a unit test' : 'branch, blank and kill not run: findings.json has no cover'];
  const failed = parts.find(p => p.error);
  if (failed) return { error: failed.error };
  const findings = parts.flatMap(p => p.findings);
  return { ok: !findings.length, findings, skipped: parts.flatMap(p => p.skipped), notChecked: parts[0].notChecked, notes: parts.flatMap(p => p.notes), branch: parts.at(-1).branch, stages: parts.flatMap(p => p.stages) };
}
