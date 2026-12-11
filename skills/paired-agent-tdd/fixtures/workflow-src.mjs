// Loads workflow.js the way the Workflow runtime runs it: its body (without `export`) as an async function of the runtime names. The sourceURL comment
// names the real file, so V8 coverage (node --test --experimental-test-coverage) reports workflow.js and the test-quality branch check sees its lines.
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const WORKFLOW_PATH = fileURLToPath(new URL('../workflow.js', import.meta.url));
export const WORKFLOW_SRC = readFileSync(WORKFLOW_PATH, 'utf8');
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;

/** A fresh Workflow function: (agent, parallel, pipeline, phase, log, args, budget) -> the run's result. */
export const loadWorkflow = () => new AsyncFunction('agent', 'parallel', 'pipeline', 'phase', 'log', 'args', 'budget',
  `${WORKFLOW_SRC.replace('export ', '')}\n//# sourceURL=${pathToFileURL(WORKFLOW_PATH).href}`);
