// The profile of a real run (ADR 0052): the same command on the code before the change and on this code, in ABBA order with a warm-up. Only the time can fail an item:
// slower by the statistics and by more than 20% and more than 50 ms, in two rounds one after the other. CPU time and memory are shown next to it. A slower Node command names its functions.
import { mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { judgedBase, readBaseline } from './baseline.mjs';
import { judge } from './expect.mjs';
import { meter } from './meter.mjs';
import { DIRECTION, median, runsNeeded, uTest } from './perf.mjs';
import { baseRef, noBase, withWorktree } from './perfrun.mjs';
import { errorLine, runCommand } from './runner.mjs';
import { withService } from './users.mjs';

const RATIO = 1.2, GAP_MS = 50, TOP = 3;
const NOT_CODE = new Set(['(idle)', '(program)', '(garbage collector)', '(root)']);

/** Times in ms of both sides -> { slow, p, direction }. */
export function slower(before, after, pMax) {
  const p = uTest(before, after, DIRECTION.slower).p, faster = uTest(before, after, DIRECTION.faster).p;
  const b = median(before), a = median(after);
  const direction = p < pMax && p < faster ? DIRECTION.slower : faster < pMax && faster < p ? DIRECTION.faster : null;
  return { slow: direction === DIRECTION.slower && a > b * RATIO && a - b > GAP_MS, p, direction };
}

/** What the section says about the time: a real difference can be under the limit that fails an item. */
export const timeText = v => (v.direction === DIRECTION.slower && !v.slow ? 'slower, but within the limit' : v.direction ?? 'no measurable difference');

/** The functions with the most time of their own in .cpuprofile objects: [{ name, ms }], largest first. */
export function hotFunctions(profiles, top = TOP) {
  const sum = new Map();
  for (const p of profiles) {
    const nodes = new Map(p.nodes.map(n => [n.id, n.callFrame]));
    p.samples.forEach((id, i) => {
      const f = nodes.get(id);
      if (!f || NOT_CODE.has(f.functionName)) return;
      const key = `${f.url}\n${f.functionName}`;
      sum.set(key, (sum.get(key) ?? 0) + p.timeDeltas[i] / 1000);
    });
  }
  return [...sum].map(([k, ms]) => ({ name: k.split('\n')[1] || '(anonymous)', ms })).sort((a, b) => b.ms - a.ms).slice(0, top);
}

const shown = list => list.map(f => `${f.name} ${Math.round(f.ms)} ms`).join(', ') || 'none';

/** The hot functions of one more run of a side with --cpu-prof; [] when no Node process wrote a profile. */
async function functionsOf(side, dir, opts) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const env = { ...opts.env, NODE_OPTIONS: `${opts.env.NODE_OPTIONS ?? ''} --cpu-prof --cpu-prof-dir=${JSON.stringify(dir)}`.trim() };
  await side.once(cmd => runCommand(cmd, { cwd: side.cwd, env, timeoutSec: opts.timeoutSec }));
  const read = f => { try { return [JSON.parse(readFileSync(join(dir, f), 'utf8'))]; } catch { return []; } };
  return hotFunctions(readdirSync(dir).flatMap(read));
}

const span = (label, unit, before, after) => `${label} ${before ? `${Math.round(median(before))} ${unit} -> ` : ''}${Math.round(median(after))} ${unit}`;

/** -> { pass, why, extra } for one local run entry. deps: { repo, runDir, env, timeoutSec, runsMin, pMax, titles, read }. */
export async function runProfile(e, { repo, runDir, env, timeoutSec, runsMin, pMax, titles, read = meter }) {
  if (e.profile?.once) return { pass: true, why: [], extra: [`profile: ran once: ${e.profile.once}`] };
  const runs = Math.max(runsMin, runsNeeded(pMax));
  // the old side shows only that its command works; the number is about the new code
  const old = { ...e, number: undefined, run: e.profile?.before ?? e.run };
  const makeSide = (entry, cwd) => {
    const s = { cwd, ms: [], cpu: [], mem: [], bad: [], count: 0 };
    s.once = run => withService(e.service, { cwd, env }, () => run(entry.run));
    s.measure = async count => {
      s.count++;
      let r, why;
      try {
        let base;
        r = await s.once(async c => {
          if (entry.number?.baseline !== undefined) base = await readBaseline(entry.number, { cwd, env, timeoutSec }); // it can ask the service
          return read(c, { cwd, env, timeoutSec });
        });
        why = judge(entry, r, { titles, baseline: judgedBase(base) }).why;
      } catch (err) { r = { output: err.message }; why = [err.message]; }
      if (why.length) s.bad.push((r.code !== (entry.exit ?? 0) && errorLine(r.output)) || why[0]);
      else if (count) { s.ms.push(r.ms); s.mem.push(r.peakMb); s.cpu.push(r.cpuMs); }
    };
    return s;
  };
  const compare = async (before, none) => {
    const after = makeSide(e, repo);
    if (before) { await before.measure(false); if (before.bad.length) { none = before.bad[0]; before = null; } }
    await after.measure(false);
    const round = async () => {
      for (const s of [before, after]) if (s) Object.assign(s, { ms: [], cpu: [], mem: [] });
      for (let i = 0; i < runs; i++) for (const s of i % 2 ? [after, before] : [before, after]) await s?.measure(true);
    };
    const gap = () => `slower: ${Math.round(median(before.ms))} ms before, ${Math.round(median(after.ms))} ms now`;
    const rounds = [];
    await round();
    // other work on the machine can slow one side for a moment: a slower round runs again, and the second one counts
    if (before && !before.bad.length && !after.bad.length && slower(before.ms, after.ms, pMax).slow) {
      const first = [before, after].map(({ ms, cpu, mem }) => ({ ms, cpu, mem }));
      rounds.push(`first round: ${gap()}`);
      await round();
      if (before.bad.length) { // what the first round proved stays true
        rounds.push(`second round: not measured, so the first one counts: ${before.bad[0]}`);
        Object.assign(before, first[0], { bad: [] });
        Object.assign(after, first[1]);
      }
    }
    if (before?.bad.length) { none = before.bad[0]; before = null; }
    if (after.bad.length) return { pass: false, why: [`the command fails when it runs again: ${after.bad[0]} (${after.bad.length} of ${after.count} runs): profile: { "once": "<why it cannot run again>" } when that is right`], extra: [] };
    const v = before && slower(before.ms, after.ms, pMax);
    const how = !v ? '' : ` (${timeText(v)})`;
    const extra = [`profile: ${span('time', 'ms', before?.ms, after.ms)}${how}; ${span('cpu', 'ms', before?.cpu, after.cpu)}; ${span('memory', 'MB', before?.mem, after.mem)}; ${before ? `${runs} + ` : ''}${runs} runs`];
    extra.push(...rounds);
    if (!before) extra.push(`before: none (${none})`);
    if (!v?.slow) return { pass: true, why: [], extra };
    const [was, now] = [await functionsOf(before, join(runDir, `prof-${e.id}-before`), { env, timeoutSec }), await functionsOf(after, join(runDir, `prof-${e.id}-after`), { env, timeoutSec })];
    extra.push(now.length ? `slow functions: before ${shown(was)}; after ${shown(now)}` : 'slow functions: none can be named: only a Node command writes them');
    if (e.accept?.slower) return { pass: true, why: [], extra: [...extra, `slower accepted: ${e.accept.slower}`] };
    return { pass: false, why: [gap()], extra };
  };
  try {
    return await withWorktree(repo, join(runDir, `profile-${e.id}-base`), baseRef(repo, {}), async dir => {
      if (e.profile?.prepare) {
        const r = await runCommand(e.profile.prepare, { cwd: dir, env, timeoutSec });
        if (r.code !== 0) return compare(null, `prepare failed: ${errorLine(r.output)}`);
      }
      return compare(makeSide(old, dir));
    });
  } catch (err) { return compare(null, noBase(err)); }
}
