// ADR 0053: the agent names of the zero-trust-review workflow: the installed reviewers first, then the plugin's code-reviewer, then the short name.
// Canned agents, no git. Run: node --test workflow.names.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'workflow.js'), 'utf8');
const wf = new (Object.getPrototypeOf(async () => {}).constructor)('agent', 'parallel', 'pipeline', 'phase', 'log', 'args', 'budget', `${SRC.replace('export ', '')}\n//# sourceURL=${new URL('./workflow.js', import.meta.url).href}`);
const pipeline = (items, ...stages) => Promise.all(items.map(async (it, i) => { try { let v = it; for (const s of stages) v = await s(v, it, i); return v; } catch { return null; } }));
const parallel = ts => Promise.all(ts.map(async t => { try { return await t(); } catch { return null; } }));
const grp = (id, file, agentType) => ({ id, label: id, files: [file], lines: 100, points: [13], agentType });
const ARGS = {
  base: 'origin/main', head: 'a'.repeat(40), repo: '/repo', scratch: '/scratch', runDir: '/tmp/zt-test', skillDir: '/skill', facts: 'none', mode: 'standard',
  points: { always: [1], fired: [13], skipped: [] }, groups: [grp('py', 'a.py', 'python-reviewer'), grp('web', 'web/x.tsx', 'typescript-reviewer')],
};
const finding = file => ({ title: `leak in ${file}`, points: [13], severity: 'high', file, startLine: 1, endLine: 2, hazard: 'h', failureScenario: 's', evidence: 'e', quote: 'q', verifiedBy: 'read', anchorable: true });
const VERDICT = { real: 'yes', severity: 'high', inScope: true, reasoning: 'r', proof: { mode: 'read', ref: 'r1', quote: 'q' } };

/** installed: the agent types the fake host knows; fail(label, n) may return an Error to throw on the n-th try of a label */
async function play(installed, fail, args = ARGS) {
  const tried = [], started = [], count = {};
  const agent = async (prompt, o) => {
    tried.push({ label: o.label, type: o.agentType });
    count[o.label] = (count[o.label] || 0) + 1;
    const err = fail && fail(o.label, count[o.label], o.agentType);
    if (err) throw err;
    if (!installed.includes(o.agentType)) throw new Error(`agent({agentType}): agent type '${o.agentType}' not found. Available agents: general-purpose`);
    started.push({ label: o.label, type: o.agentType, effort: o.effort });
    if (o.label === 'py') return { findings: [finding('a.py')], notApplicable: [], questions: [] };
    if (o.label === 'web') return { findings: [finding('web/x.tsx')], notApplicable: [], questions: [] };
    return VERDICT;
  };
  const out = await wf(agent, parallel, pipeline, () => {}, () => {}, args, {});
  const typeOfGroup = id => started.filter(c => c.label === id).map(c => c.type);
  /** the types of the refute and reproduce agents of the finding of a file */
  const verifiers = file => {
    const id = out.clusters.find(c => c.file === file).id;
    return started.filter(c => c.label === `refute:${id}` || c.label === `reproduce:${id}`).map(c => c.type);
  };
  return { out, tried, started, typeOfGroup, verifiers };
}
const ALL = ['python-reviewer', 'typescript-reviewer', 'pnnutkung-skills:code-reviewer', 'code-reviewer'];

// ZtAgents / happy
// allow: Blank ZtAgents
// allow: Kill ZtAgents
test('should review and verify each group with its language reviewer when both are installed', async () => {
  const r = await play(ALL);
  assert.deepEqual([r.typeOfGroup('py'), r.typeOfGroup('web')], [['python-reviewer'], ['typescript-reviewer']]);
  assert.deepEqual([r.verifiers('a.py'), r.verifiers('web/x.tsx')], [['python-reviewer', 'python-reviewer'], ['typescript-reviewer', 'typescript-reviewer']]);
  assert.equal(r.tried.length, r.started.length);
});

// ZtAgents / edge
// allow: Blank ZtAgents
test('should use the plugin code-reviewer only for the language whose reviewer is missing when one is installed', async () => {
  const r = await play(['python-reviewer', 'pnnutkung-skills:code-reviewer', 'code-reviewer']);
  assert.deepEqual([r.typeOfGroup('py'), r.typeOfGroup('web')], [['python-reviewer'], ['pnnutkung-skills:code-reviewer']]);
  assert.deepEqual(r.verifiers('web/x.tsx'), ['pnnutkung-skills:code-reviewer', 'pnnutkung-skills:code-reviewer']);
  assert.deepEqual(r.out.notReviewed, []);
});

// AgentLost / happy
// allow: Blank AgentLost
test('should fall back to the short code-reviewer when neither a language reviewer nor the plugin is installed', async () => {
  const r = await play(['code-reviewer']);
  assert.deepEqual([r.typeOfGroup('py'), r.typeOfGroup('web')], [['code-reviewer'], ['code-reviewer']]);
  assert.deepEqual(r.out.notReviewed, []);
  assert.deepEqual([r.out.stats.agentsByNode.reviewer, r.out.stats.total], [2, 6]);
});

// ZtAgents / fail
// allow: Blank ZtAgents
test('should name every tried reviewer when none of the names is installed', async () => {
  const r = await play(['general-purpose']);
  const f = r.out.run.failed.find(x => x.id === 'py');
  assert.ok(f, JSON.stringify(r.out.run.failed));
  assert.match(f.reason, /(?<![\w-])python-reviewer(?![\w-])/);
  assert.match(f.reason, /(?<![\w-])pnnutkung-skills:code-reviewer(?![\w-])/);
  assert.match(f.reason, /(?<![\w:-])code-reviewer(?![\w-])/);
  assert.equal(r.out.stats.total, 0);
});

// AgentLost / edge
// allow: Blank AgentLost
test('should retry the same reviewer name when the start fails with another error', async () => {
  const r = await play(['pnnutkung-skills:code-reviewer'], (label, n) => (n !== 2 ? null : label === 'py' ? new Error('gateway stall') : label === 'web' ? 'a plain text error' : null));
  assert.deepEqual(r.tried.filter(c => c.label === 'py').map(c => c.type), ['python-reviewer', 'pnnutkung-skills:code-reviewer', 'pnnutkung-skills:code-reviewer']);
  assert.deepEqual(r.typeOfGroup('py'), ['pnnutkung-skills:code-reviewer']);
});

// ZtAgents / edge
// allow: Blank ZtAgents
test('should start a reviewer that is not in the list by its own name when the user has one', async () => {
  const r = await play(['go-reviewer', ...ALL], null, { ...ARGS, agentCap: 50, groups: [grp('py', 'a.py', 'go-reviewer')] });
  assert.deepEqual(r.typeOfGroup('py'), ['go-reviewer']);
});

// AgentLost / edge
// allow: Blank AgentLost
test('should try the next name when the host throws a plain object that says the type is not found', async () => {
  const r = await play(ALL, (label, n, type) => (type === 'python-reviewer' ? { message: `agent type '${type}' not found` } : null));
  assert.deepEqual(r.typeOfGroup('py'), ['pnnutkung-skills:code-reviewer']);
  assert.deepEqual(r.started.filter(c => !c.effort), [], 'each agent has an effort');
});

// ZtName / edge
// allow: Blank ZtName
test('should say how to resume by name and where the notes are when a review job fails', async () => {
  const r = await play(['none']);
  assert.match(r.out.postmortemMd, /resume with `Workflow\(\{name, resumeFromRunId\}\)` and unchanged args; read \S*py\S* and \S+\/dying\/py\.md first\./);
});
