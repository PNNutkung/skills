// ADR 0053: the agent names of the workflow (the plugin's agents first, then the short names), the plugin's agent files, and what does not change
// (models and efforts). Canned agents, no git. Run: node --test workflow.names.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadWorkflow } from './fixtures/workflow-src.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const wf = loadWorkflow();
const parallel = ts => Promise.all(ts.map(async t => { try { return await t(); } catch { return null; } }));
const grp = (id, o = {}) => ({ id, goal: `goal of ${id}`, tests: [`tests/test_${id}.py`], src: [`src/${id}.py`], dod: [`${id.toUpperCase()}1`], after: [], ...o });
const ARGS = (o = {}) => {
  const groups = o.groups || [grp('a')];
  return { repo: '/repo', base: '0123456789abcdef0123456789abcdef01234567', cmd: 'pytest -q {file}', skillDir: '/skill', runDir: '/tmp/pat-test', scratch: '/tmp/s', maxRepairs: 40, dod: groups.map(g => ({ id: g.dod[0], text: 't', source: 'assumed' })), groups, ...o };
};
const rows = g => ['happy', 'fail', 'edge'].map(kind => ({ dod: g.dod[0], kind, test: `test_${g.dod[0].toLowerCase()}_${kind}_case`, file: g.tests[0] }));
function answer(args, label, { findings = [], survivors = [] } = {}) {
  const [node, gid] = label.split(':'), g = args.groups.find(x => x.id === gid);
  if (node === 'red-driver') return { matrix: rows(g), files: g.tests, reuse: 'none' };
  if (node === 'tdd-driver') return { matrix: rows(g), files: g.tests, srcFiles: g.src, reuse: 'none' };
  if (node === 'test-writer') return { done: true, rejected: [], matrix: rows(g), files: g.tests, gateOk: true };
  if (node === 'code-driver') return { done: true, testWrong: [], files: g.src, srcFiles: g.src, gateOk: true };
  if (node === 'green-driver') return { files: g.src, reuse: 'none' };
  if (node === 'red-navigator' || node === 'green-navigator') return { verdict: 'PASS', defects: [], gateOk: true };
  if (node === 'integration-tester') return { file: 'tests/it.py', exit: 0 };
  if (node === 'reviewer') return { findings, final: { ok: !survivors.length, survivors } };
  if (node === 'judge') return { done: true, marked: survivors.map(s => s.id), unmarked: [] };
  if (node === 'fixer') return { fixed: [], notFixed: [], gateOk: true };
  if (node === 'final-verifier') return { ok: true, problems: [] };
  throw new Error(`no canned answer for ${label}`);
}
/** installed: the agent types the fake host knows (null = all); fail(label, type, n) may return an Error to throw on the n-th try of a label */
async function play({ args = ARGS(), installed = null, fail, ...canned } = {}) {
  const tried = [], started = [], count = {};
  const agent = async (prompt, o) => {
    tried.push({ label: o.label, type: o.agentType });
    count[o.label] = (count[o.label] || 0) + 1;
    const err = fail && fail(o.label, o.agentType, count[o.label]);
    if (err) throw err;
    if (installed && !installed.includes(o.agentType)) throw new Error(`agent({agentType}): agent type '${o.agentType}' not found. Available agents: general-purpose`);
    started.push({ label: o.label, type: o.agentType, model: o.model, effort: o.effort });
    return answer(args, o.label, canned);
  };
  const out = await wf(agent, parallel, async () => [], () => {}, () => {}, args, {});
  return { out, tried, started };
}
const typesOf = (list, type) => list.filter(c => c.type === type).length;
const ONE_EACH = { 'red-driver': 1, 'red-navigator': 1, 'green-driver': 1, 'green-navigator': 1, reviewer: 1 };

// AgentLost / happy
test('should use the short name and try the missing plugin name once when only the short agent types are installed', async () => {
  const r = await play({ installed: ['tdd-guide', 'code-reviewer'] });
  assert.equal(r.out.groups.a.state, 'done', JSON.stringify(r.out.failed));
  assert.deepEqual([typesOf(r.tried, 'pnnutkung-skills:tdd-guide'), typesOf(r.tried, 'pnnutkung-skills:code-reviewer')], [1, 1]);
  assert.deepEqual(r.started.map(c => c.type), ['tdd-guide', 'code-reviewer', 'tdd-guide', 'code-reviewer', 'code-reviewer']);
  assert.deepEqual(r.out.stats.agentsByNode, ONE_EACH);
  assert.equal(r.out.stats.total, 5);
  assert.deepEqual(r.out.failed, []);
});

// AgentLost / fail
test('should name every tried name and count no agent when no name of the list is installed', async () => {
  const r = await play({ installed: ['general-purpose'] });
  const red = r.out.failed.find(f => f.id === 'red-driver:a');
  assert.ok(red, JSON.stringify(r.out.failed));
  assert.match(red.reason, /(?<![\w-])pnnutkung-skills:tdd-guide(?![\w-])/);
  assert.match(red.reason, /(?<![\w:-])tdd-guide(?![\w-])/);
  assert.equal(r.out.groups.a.state, 'failed');
  assert.equal(r.out.stats.total, 0);
});

// AgentLost / edge
test('should retry the same plugin name when the start fails with another error', async () => {
  const r = await play({ fail: (label, type, n) => (label === 'red-driver:a' && n === 1 ? new Error('gateway stall') : label === 'reviewer' && n === 1 ? 'a plain text error' : null) });
  assert.equal(r.tried.filter(c => c.label === 'reviewer').length, 2, 'an error that is only a text is retried too');
  assert.deepEqual(r.tried.filter(c => c.label === 'red-driver:a').map(c => c.type), ['pnnutkung-skills:tdd-guide', 'pnnutkung-skills:tdd-guide']);
  assert.equal(r.out.groups.a.state, 'done');
});

// AgentLost / edge
test('should try the short name when the host throws a plain object that says the type is not found', async () => {
  const r = await play({ fail: (label, type) => (type.startsWith('pnnutkung-skills:') ? { message: `agent type '${type}' not found` } : null) });
  assert.deepEqual([...new Set(r.started.map(c => c.type))].sort(), ['code-reviewer', 'tdd-guide']);
  assert.equal(r.out.groups.a.state, 'done');
});

// AgentLost / edge
test('should spend no agent of the cap on a missing name when the cap fits the run exactly', async () => {
  const r = await play({ args: ARGS({ agentCap: 5 }), installed: ['tdd-guide', 'code-reviewer'] });
  assert.deepEqual([r.tried.length, r.started.length], [7, 5], 'two missing names were tried, and five agents started');
  assert.deepEqual([r.out.stats.capped, r.out.groups.a.state, r.out.reviewed], [0, 'done', true]);
});

/** the front matter of agents/<name>.md as { key: value } */
function agentFile(name) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(readFileSync(join(ROOT, 'agents', `${name}.md`), 'utf8'));
  assert.ok(m, `agents/${name}.md has no front matter`);
  return Object.fromEntries(m[1].split('\n').map(l => /^([A-Za-z]+):\s*(.*)$/.exec(l)).filter(Boolean).map(x => [x[1], x[2].trim()]));
}
const toolsOf = f => f.tools.replace(/[[\]"']/g, '').split(',').map(s => s.trim()).filter(Boolean).sort();

// OwnAgents / happy
// allow: Blank OwnAgents
// allow: Kill OwnAgents
test('should give the plugin tdd-guide the tools to write tests and code when the plugin is installed', () => {
  const f = agentFile('tdd-guide');
  assert.equal(f.name, 'tdd-guide');
  assert.deepEqual(toolsOf(f), ['Bash', 'Edit', 'Grep', 'Read', 'Write']);
});

// OwnAgents / fail
// allow: Blank OwnAgents
// allow: Kill OwnAgents
test('should give the plugin code-reviewer no tool that edits or writes when it judges', () => {
  const f = agentFile('code-reviewer');
  assert.equal(f.name, 'code-reviewer');
  assert.deepEqual(toolsOf(f), ['Bash', 'Glob', 'Grep', 'Read']);
});

// OwnAgents / edge
test('should start only agents that the plugin brings with a description when the host has them', async () => {
  const r = await play();
  const names = [...new Set(r.started.map(c => c.type))].sort();
  assert.deepEqual(names, ['pnnutkung-skills:code-reviewer', 'pnnutkung-skills:tdd-guide']);
  for (const n of names) assert.ok(agentFile(n.split(':')[1]).description.length > 20, n);
});

// copied by hand from graph.mjs: node -> [model, effort]
const ROLES = {
  'red-driver': ['sonnet', 'medium'], 'test-writer': ['sonnet', 'medium'], 'red-navigator': ['sonnet', 'high'], 'green-driver': ['sonnet', 'medium'],
  'tdd-driver': ['sonnet', 'medium'], 'code-driver': ['sonnet', 'medium'], 'green-navigator': ['sonnet', 'high'], 'integration-tester': ['sonnet', 'high'],
  reviewer: ['opus', 'high'], judge: ['sonnet', 'high'], fixer: ['sonnet', 'medium'], 'final-verifier': ['haiku', 'low'],
};

// Gates / happy
test('should start every role with its model and effort of today when runs of all pipelines use every role', async () => {
  const findings = [{ title: 't', severity: 'high', file: 'src/a.py', startLine: 1, endLine: 1, hazard: 'h', quote: 'q', proof: { mode: 'read' } }];
  const integration = { file: 'tests/it.py', goal: 'g' };
  const runs = [
    await play({ args: ARGS({ integration }), findings }),
    await play({ args: ARGS({ mode: 'fast' }) }),
    await play({ args: ARGS({ mode: 'fast', testWriter: true }), survivors: [{ id: 'X-1', file: 'src/a.py' }] }),
  ];
  const seen = {};
  for (const c of runs.flatMap(r => r.started)) (seen[c.label.split(':')[0]] ||= new Set()).add(`${c.model}/${c.effort}`);
  assert.deepEqual(Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, [...v]])), Object.fromEntries(Object.entries(ROLES).map(([k, [m, e]]) => [k, [`${m}/${e}`]])));
});
