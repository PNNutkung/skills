// The mutation gate of dev-workflow on a small repo, with WORKFLOW_MUTATION_SELECT_MODE as this process has it (DoD item Flag of ADR 0042).
// One of the 2 test files never runs the changed lines, and only an import with a computed path links it.
import { IDLE, WEAK, WEAK_BODY, gateRun, importing, mutantRuns, mutationJson, unrelated } from '../../../skills/dev-workflow/fixtures/gate.mjs';

const MODE = 'WORKFLOW_MUTATION_SELECT_MODE', ends = [];
const fx = await gateRun({ after: f => ends.push(f) }, { [IDLE]: unrelated('idle'), [WEAK]: importing('weak', WEAK_BODY) });
try {
  const r = await fx.next([], MODE in process.env ? { [MODE]: process.env[MODE] } : {});
  if (r.code === 2) { console.log(r.out.errors.join('\n')); process.exitCode = 2; }
  else {
    const m = mutationJson(fx.run), idle = mutantRuns(fx.log).filter(x => x.test === 'idle').length;
    console.log(`rule: ${m.coverage ? `coverage, ${m.sweep ? 'with' : 'without'} a sweep` : 'imports'}; ${m.mutants.length} mutants, ${m.mutants.filter(x => x.result === 'survived').length} survived`);
    console.log(`runs of the unrelated test file against mutants: ${idle}`);
  }
} finally { for (const f of ends.reverse()) await f(); }
