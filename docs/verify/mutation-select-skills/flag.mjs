// The 2 new flags on a small repo, as this process has them (DoD item Flags of ADR 0046). Usage: node flag.mjs ptdd|zt
// ptdd: the group gate of tdd.mjs, 2 test files that each run one function. zt: mutate.mjs, one test file that kills and one that never runs the changed line.
import { F_LINE, F_TEST, G_LINE, G_TEST, MODE as PTDD, mutantRuns, pairsOf, pins, ready, splitFx } from '../../../skills/paired-agent-tdd/fixtures/select.mjs';
import { ADD, IDLE, MODE as ZT, PIN, covRepo, mutate, pin, runsOf, unrelated } from '../../../skills/zero-trust-review/fixtures/select.mjs';

const which = process.argv[2], ends = [], t = { after: f => ends.push(f) }, name = { ptdd: PTDD, zt: ZT }[which], given = name in process.env ? process.env[name] : undefined;
const say = (mutants, more) => console.log(`${name} ${given ?? 'unset'}: ${mutants} mutants killed, ${more} runs of a test file that never ran the changed line`);
try {
  if (which === 'ptdd') {
    const fx = await ready(splitFx(t, [F_TEST, G_TEST]), { [F_TEST]: pins('f', 2), [G_TEST]: pins('g', 3) }), r = await fx.go('green', ['--group', 'a']);
    if (!/^GREEN a ok=true/.test(r.out)) throw new Error(r.out + r.err);
    const runs = mutantRuns(fx);
    say(new Set(runs.map(x => x.id)).size, pairsOf(runs).filter(p => [`${F_TEST}:${G_LINE}`, `${G_TEST}:${F_LINE}`].includes(p)).length);
  } else {
    const fx = covRepo(t, { [PIN]: pin, [IDLE]: unrelated('idle') }), r = await mutate(fx, ADD, [IDLE, PIN], { flags: given === undefined ? {} : { [ZT]: given } });
    if (r.code !== 0) throw new Error(r.stderr);
    say(r.out.mutants.filter(m => m.result === 'killed').length, runsOf(fx, 'idle'));
  }
} catch (e) { console.log(e.message); process.exitCode = 2; } finally { for (const f of ends.reverse()) await f(); }
