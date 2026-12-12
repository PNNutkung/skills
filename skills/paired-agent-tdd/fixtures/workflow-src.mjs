// Loads workflow.js the way the Workflow runtime runs it: its body (without `export`) as an async function of the runtime names. The sourceURL comment
// names the real file, so V8 coverage (node --test --experimental-test-coverage) reports workflow.js and the test-quality branch check sees its lines.
// The blank-source run of that check (ADR 0028 A24) stubs each source module a test imports; workflow.js is read as text, not imported, so in that run
// (TQ_STUB_ROOT holds the file, TQ_STUB_FILES unset or naming it) the Workflow is a stub that throws TQ_STUB, as an imported module's export would.
import { readFileSync } from 'node:fs';
import { delimiter, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const WORKFLOW_PATH = fileURLToPath(new URL('../workflow.js', import.meta.url));
export const WORKFLOW_SRC = readFileSync(WORKFLOW_PATH, 'utf8');
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;

const stubbed = ({ TQ_STUB_ROOT: root, TQ_STUB_FILES: files } = process.env) =>
  !!root && WORKFLOW_PATH.startsWith(root + sep) && (!files || files.split(delimiter).includes(WORKFLOW_PATH));
const stub = async () => { throw Object.assign(new Error(`TQ_STUB: ${WORKFLOW_PATH} is a stub in the test-quality blank-source run`), { code: 'TQ_STUB' }); };

/** A fresh Workflow function: (agent, parallel, pipeline, phase, log, args, budget) -> the run's result. */
export const loadWorkflow = () => (stubbed() ? stub : new AsyncFunction('agent', 'parallel', 'pipeline', 'phase', 'log', 'args', 'budget',
  `${WORKFLOW_SRC.replace('export ', '')}\n//# sourceURL=${pathToFileURL(WORKFLOW_PATH).href}`));
