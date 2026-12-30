// Which items of a verify run share one start of their command (ADR 0043). Pure: verify.mjs starts the commands.
import { KIND } from './plan.mjs';

/** true for a local run entry whose output says all there is to judge; a flag, image, perf, service or baseline entry needs its own run. */
export const canShare = e => e.kind === KIND.run && [e.flag, e.image, e.perf, e.service, e.number?.baseline].every(x => x === undefined);

/** The entries in groups that start their command once: entries that may share and have the same run text, byte for byte. on = false: no sharing. */
export function runGroups(entries, on) {
  const groups = [], byRun = new Map();
  for (const e of entries) {
    const share = on && canShare(e);
    const group = share && byRun.get(e.run);
    if (group) { group.push(e); continue; }
    groups.push([e]);
    if (share) byRun.set(e.run, groups.at(-1));
  }
  return groups;
}
