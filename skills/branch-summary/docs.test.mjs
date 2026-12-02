// Keeps SKILL.md small, report-format.md word for word what left SKILL.md, the build-report gate in step with report-format.md,
// and evals.json in shape (docs/adr/0006-branch-summary-split.md).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test, { describe } from 'node:test';

import * as report from './build-report.mjs';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const SKILL_BYTES_MAX = 16000;
const SKILL_BYTES_WARN = 15000; // a warning only: the budget shows before it is gone (retro P10)
const skill = read('./SKILL.md');
const original = read('./fixtures/skill-sections-3-5.orig.md');
const formatText = () => read('./report-format.md');

// The cap check, as a pure function so its failing branch is tested too.
function capProblem(text) {
  const bytes = Buffer.byteLength(text, 'utf8');
  return bytes <= SKILL_BYTES_MAX ? null : `SKILL.md is ${bytes} bytes, over 16,000: move long text into report-format.md`;
}

// The file-kinds block as it was in SKILL.md Section 2 before it moved to report-format.md (retro P10), frozen here word for word.
const FILE_KINDS_ORIG = "### Handling new, deleted, renamed, binary, generated, and non-code files\n\n- **Renamed/moved files**: The `--stat -M` output shows `old_path => new_path`. Treat these as moves, not add+delete. Note the rename and only analyze content changes (if any) within the file.\n\n- **New files** (added on the branch): There is no \"before\" to diff. Use the Read tool to read the full file and summarize its purpose, public API, and how it integrates with existing code. If the new file exceeds 500 lines, read only the first 200 lines plus class/function signatures (use the Grep tool to find `def`, `class`, `function`, `export` declaration patterns). Summarize structure rather than reading line-by-line.\n\n- **Deleted files**: The file no longer exists on disk. Use `git show <base>:<file>` via the Bash tool to retrieve the original content and explain why it was removed (merged elsewhere, obsolete, replaced by another file). If the deleted file exceeds 500 lines, read only the first 100 lines and any class/function signatures to understand its purpose. Focus on explaining why it was removed, not documenting its full contents.\n\n- **Binary files and lock files** (images, compiled assets, `package-lock.json`, `poetry.lock`, `*.pyc`): Do not attempt to read or diff these. Simply note that they changed and, for lock files, mention whether dependencies were added or removed based on the corresponding manifest file (e.g., `requirements.txt`, `package.json`).\n\n- **Generated/vendored code**: Detect by path patterns (`*_generated.*`, `*_pb2.py`, `*_pb2_grpc.py`, `vendor/`, `__snapshots__/`, `*.gen.go`, `*.gen.ts`, `node_modules/`). Treat like binary files: note that they changed, identify the source (e.g., \"regenerated from `*.proto`\"), skip detailed analysis.\n\n- **Submodule changes**: `--stat` shows these as `Subproject commit` lines. Note the submodule name and the old/new commit SHAs. Do not attempt to read or diff submodule contents. Summarize as: \"`<submodule>` updated from `<old-sha>` to `<new-sha>`\".\n\n- **Non-code files** (config, YAML, Dockerfile, requirements.txt, CI files, documentation): Group these separately as \"Configuration and Documentation\" rather than forcing them into module groups. Apply a lighter analysis: what changed, why, and any risk (e.g., new dependency version, changed environment variable, loosened security config).\n";

// The warn level, as a pure function: a message between the warn level and the cap, else null (over the cap is capProblem's).
function capWarning(text) {
  const bytes = Buffer.byteLength(text, 'utf8');
  return bytes > SKILL_BYTES_WARN && bytes <= SKILL_BYTES_MAX ? `SKILL.md is ${bytes} bytes, over the 15,000 warn level (cap 16,000): move the next long text into report-format.md` : null;
}

// The lines of `orig` that are not in `target`, in order: each line must be found after the one before it.
function lostLines(orig, target) {
  const want = orig.split('\n');
  const have = target.split('\n');
  const lost = [];
  let at = 0;
  for (const line of want) {
    const k = have.indexOf(line, at);
    if (k < 0) lost.push(line);
    else at = k + 1;
  }
  return lost;
}

test('should keep SKILL.md at most 16,000 bytes when the skill is loaded (Cap, CapTest)', () => {
  const problem = capProblem(skill);
  assert.equal(problem, null, problem ?? '');
});

test('should fail with a message naming report-format.md when SKILL.md is over 16,000 bytes (CapTest)', () => {
  assert.equal(capProblem('x'.repeat(16001)), 'SKILL.md is 16001 bytes, over 16,000: move long text into report-format.md');
});

test('should count bytes, not characters, and pass at exactly 16,000 bytes when the text is at the cap (CapTest)', () => {
  assert.equal(capProblem('x'.repeat(16000)), null);
  assert.match(capProblem('é'.repeat(8001)), /^SKILL\.md is 16002 bytes/);
});

test('should print a warning, not fail, when SKILL.md is over the 15,000-byte warn level', (t) => {
  const warning = capWarning(skill);
  if (warning) { t.diagnostic(`warning: ${warning}`); process.emitWarning(warning, 'SkillSizeWarning'); }
  assert.equal(capProblem(skill), null);
});

test('should return a warning only when SKILL.md is between 15,001 and 16,000 bytes', () => {
  assert.equal(capWarning('x'.repeat(15000)), null);
  assert.equal(capWarning('x'.repeat(15001)), 'SKILL.md is 15001 bytes, over the 15,000 warn level (cap 16,000): move the next long text into report-format.md');
  assert.match(capWarning('x'.repeat(16000)), /^SKILL\.md is 16000 bytes, over the 15,000 warn level/);
  assert.equal(capWarning('x'.repeat(16001)), null);
});

test('should hold the file-kinds block word for word in report-format.md and only a pointer to it in SKILL.md when the block moved', () => {
  const moved = FILE_KINDS_ORIG;
  assert.ok(moved.startsWith('### Handling new, deleted, renamed, binary, generated, and non-code files\n'), 'the frozen copy starts at the heading');
  assert.deepEqual(lostLines(moved, formatText()), []);
  for (const line of moved.split('\n').filter((l) => l.startsWith('- **'))) assert.ok(!skill.includes(line), `SKILL.md still holds ${line.slice(0, 40)}`);
  const head = skill.slice(0, skill.indexOf('## Section 3 -- Report format'));
  assert.match(head, /^### Handling new, deleted, renamed, binary, generated, and non-code files\n\n.*"File kinds" in `\$SK\/report-format\.md`/m);
});

test('should hold every line that left SKILL.md unchanged and in order when report-format.md is read (NoLoss)', () => {
  assert.ok(original.startsWith('## Section 3 -- Mermaid Diagram Generation\n'), 'the frozen copy starts at Section 3');
  assert.deepEqual(lostLines(original, formatText()), []);
});

test('should report the line when a moved line is dropped or reworded (NoLoss)', () => {
  const text = formatText();
  const dropped = text.replace(/^\| \*\*Low\*\* \|.*\n/m, '');
  assert.notEqual(dropped, text, 'the Low severity row is in report-format.md');
  assert.equal(lostLines(original, dropped).length, 1);
  assert.match(lostLines(original, dropped)[0], /^\| \*\*Low\*\* \|/);
  const reworded = text.replace('Generate **up to 5 diagrams**', 'Generate **up to 6 diagrams**');
  assert.deepEqual(lostLines(original, reworded), [original.split('\n')[2]]);
});

test('should report a line when two moved lines swap places (NoLoss)', () => {
  const lines = formatText().split('\n');
  const a = lines.indexOf('## Section 4 -- Workaround Detection');
  const b = lines.indexOf('## Section 5 -- Output Template');
  [lines[a], lines[b]] = [lines[b], lines[a]];
  assert.ok(lostLines(original, lines.join('\n')).length > 0);
});

test('should name report-format.md in a mandatory read step and drop the moved sections when SKILL.md is read (Split)', () => {
  assert.match(skill, /^## Section 3 -- Report format \(read before drafting\)$/m);
  const step = skill.slice(skill.indexOf('## Section 3 -- Report format'));
  assert.match(step, /Read `\$SK\/report-format\.md`/);
  for (const part of [/Mermaid/, /workaround/i, /severity/i, /template/i, /omission rule/i, /output format/i, /output destination/i, /HTML report/]) {
    assert.match(step, part, String(part));
  }
  assert.match(skill, /BRANCH_SUMMARY_FORMAT_CHECK_ENABLED/);
  for (const gone of ['## Section 4 -- Workaround Detection', '## Section 5 -- Output Template', '### Template', '# <short-brief-title-describing-the-changes>']) {
    assert.ok(!skill.includes(gone), `SKILL.md still holds ${gone}`);
  }
});

test('should point the fast path and the breaking-change rule at report-format.md when Sections 0-2 name a moved part (Split)', () => {
  const head = skill.slice(0, skill.indexOf('## Section 3 -- Report format'));
  assert.ok(!/\bSection [345]\b/.test(head.replace(/Section 3 below/g, '')), 'no reference to a moved section number');
  assert.ok(!/template below/.test(head));
  for (const line of head.split('\n').filter((l) => /template|omission rule/i.test(l))) {
    assert.match(line, /report-format\.md/, line);
  }
  assert.match(head.split('\n').slice(0, 15).join('\n'), /report-format\.md/, 'the read is named before Section 0');
});

test('should start report-format.md with a header and then Section 3 when the file is read (Split)', () => {
  const text = formatText();
  assert.match(text, /^# /);
  assert.ok(text.indexOf('## Section 3 -- Mermaid Diagram Generation') > 0);
});

test('should find each heading the gate requires in report-format.md when the gate and the doc are compared (Gate)', () => {
  const text = formatText();
  assert.ok(Array.isArray(report.REQUIRED_HEADINGS) && report.REQUIRED_HEADINGS.length === 3, 'REQUIRED_HEADINGS is exported');
  for (const h of report.REQUIRED_HEADINGS) {
    if (h.level === 1) assert.match(text, /^# <short-brief-title/m, `${h.label}: the template's own title line`);
    else assert.ok(text.split('\n').includes(h.label), `${h.label} is in report-format.md`);
  }
  assert.deepEqual(report.REQUIRED_HEADINGS.map((h) => h.label), ['# <title>', '## Summary', '## Test Coverage']);
});

test('should parse with two or more cases that expect the required sections, the read and the fast path when evals.json is read (Evals)', () => {
  const evals = JSON.parse(read('./evals.json'));
  assert.ok(Array.isArray(evals) && evals.length >= 2 && evals.length <= 4, String(evals.length));
  for (const e of evals) {
    assert.deepEqual(e.skills, ['branch-summary']);
    assert.equal(typeof e.query, 'string');
    assert.ok(e.query.length > 0);
    assert.ok(Array.isArray(e.files));
    assert.ok(Array.isArray(e.expected_behavior) && e.expected_behavior.length > 0);
    for (const b of e.expected_behavior) assert.equal(typeof b, 'string');
  }
  const all = evals.flatMap((e) => e.expected_behavior).join('\n');
  for (const want of [/report-format\.md/, /## Summary/, /## Test Coverage/, /title/i, /fast path|condensed/i]) assert.match(all, want, String(want));
});

// --- ADR 0015: the why sections are documented where the agent reads them ---

const repoFile = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const WHY_EN = ['Why', 'Expected outcome', 'If we do nothing', 'How we know'];
const WHY_TH = ['ทำไม (Why)', 'ผลที่คาดหวัง (Expected outcome)', 'ถ้าไม่ทำจะเสียอะไร (If we do nothing)', 'รู้ได้อย่างไรว่าสำเร็จ (How we know)'];

describe('SkillCap', () => {
  test('should keep SKILL.md under the cap and point to the sources command when the why step is added', () => {
    assert.equal(capProblem(skill), null);
    assert.match(skill, /build-report\.mjs" sources/);
    assert.match(skill, /"Why sections" in `report-format\.md`/);
  });
});

describe('Docs', () => {
  test('should hold every why heading in the template and the fast path when report-format.md is read', () => {
    const text = formatText();
    const tpl = text.slice(text.indexOf('### Template'));
    let at = tpl.indexOf('**Branch**: `<current-branch>`');
    for (const h of WHY_EN) {
      const next = tpl.indexOf(`\n## ${h}\n`, at);
      assert.ok(next > at, `## ${h} after the Branch line, in order`);
      at = next;
    }
    assert.ok(tpl.indexOf('\n## Summary\n') > at, 'the 4 sections come before ## Summary');
    for (const h of WHY_EN) assert.ok(text.includes(`**${h}**:`), `fast path line **${h}**:`);
    for (const h of WHY_TH) assert.ok(text.includes(h), h);
    for (const h of ['## Definition of Done', '## Feature flag', '## Backward compatibility', '## Out of scope']) assert.ok(tpl.includes(h), h);
  });

  test('should describe the sources order, the CLI, the MCP fallback per host, conflicts and the unknown rule when report-format.md is read', () => {
    const text = formatText();
    const sub = text.slice(text.indexOf('### Why sections'), text.indexOf('### Template'));
    for (const want of [/build-report\.mjs" sources/, /GitHub MCP/, /GitLab MCP/, /Atlassian MCP/, /--pr-body/, /--issue-body/, /\(A\) use the PR {2}\(B\) use the issue {2}\(C\) I write it/,
      /conflict: <other source> says/, /unknown: <how to find it>/, /not measurable: <reason>/, /BRANCH_SUMMARY_WHY_ENABLED=false/, /most recently updated/]) assert.match(sub, want, String(want));
    const order = ['the PR or MR body', 'the linked issues', 'the `docs/verify/*.md` files and the ADRs', 'the commit messages'].map((x) => sub.indexOf(x));
    assert.ok(order.every((x, i) => x > 0 && (i === 0 || x > order[i - 1])), String(order));
  });

  test('should list the why flag in the README flags table when the docs are read', () => {
    const readme = repoFile('README.md');
    const row = readme.split('\n').find((l) => l.startsWith('| `BRANCH_SUMMARY_WHY_ENABLED` |'));
    assert.ok(row, 'README flags row');
    assert.match(row, /\| `true` \\\| `false` \| `true` \|/);
    assert.match(row, /ADR 0015/);
  });

  test('should have an eval that expects the 4 why sections with sources when evals.json is read', () => {
    const evals = JSON.parse(read('./evals.json'));
    const all = evals.flatMap((e) => e.expected_behavior).join('\n');
    for (const want of [/build-report\.mjs sources/, /Why, Expected outcome, If we do nothing and How we know/, /unknown:/, /source/]) assert.match(all, want, String(want));
  });
});

// --- RealRun fixes: the fast path has no ## sections, every filled why value names its source, an unknown line stands alone ---

const fastBlock = (text) => {
  const at = text.indexOf('**Fast path**');
  const open = text.indexOf('```\n', at) + 4;
  return text.slice(open, text.indexOf('```', open));
};

describe('FastPath', () => {
  test('should tell the agent to write no ## section when report-format.md and SKILL.md describe the fast path', () => {
    const text = formatText();
    const para = text.slice(text.indexOf('**Fast path**'), text.indexOf('### Template'));
    assert.match(para, /no `##` section/);
    assert.match(para, /## Summary/);
    const step = skill.slice(skill.indexOf('9. **Small change fast path**'), skill.indexOf('For the fast path:'));
    assert.match(step, /no `##` section/);
  });

  test('should pass the build check when the fast-path lines of report-format.md are written as a report', () => {
    const md = '# T\n**Branch**: `b` | **Base**: `main` | **Files**: 1\n' + fastBlock(formatText()) + '\nOne paragraph.\n';
    assert.deepEqual(report.checkReport(md, { why: true }), { ok: true, missing: [], problems: [] });
  });
});

describe('Sources', () => {
  test('should say a plain commit body fills only Why, tagged with its sha, when report-format.md lists the sources', () => {
    const text = formatText();
    const sub = text.slice(text.indexOf('**Sources, in this order**'), text.indexOf('Run `node "$SK/build-report.mjs" sources'));
    assert.match(sub, /commit body/);
    assert.match(sub, /only Why/i);
    assert.match(sub, /commit <sha>/);
  });

  test('should say the build refuses a filled section without a source tag when report-format.md is read', () => {
    const sub = formatText().slice(formatText().indexOf('### Why sections'), formatText().indexOf('### Template'));
    assert.match(sub, /refuses a filled section .*without .*_\(source: \.\.\.\)_/);
  });

  test('should pass the build check when the why part of the template in report-format.md is written as a report', () => {
    const text = formatText();
    const tpl = text.slice(text.indexOf('```markdown\n# <short-brief') + 12);
    const why = tpl.slice(0, tpl.indexOf('## Definition of Done'));
    const md = why + '## Summary\n\nx\n\n## Test Coverage\n\nx\n';
    assert.deepEqual(report.checkReport(md, { why: true }), { ok: true, missing: [], problems: [] });
  });
});

describe('Unknown', () => {
  test('should say an unknown line holds only its reason when report-format.md states the unknown rule', () => {
    const text = formatText();
    const rule = text.slice(text.indexOf('**Unknown rule**'));
    assert.match(rule.slice(0, rule.indexOf('\n')), /only that line/);
    assert.match(rule.slice(0, rule.indexOf('\n')), /says unknown but adds a guess/);
  });

  test('should name the guess words the build check refuses after the first clause when report-format.md states the unknown rule', () => {
    const text = formatText();
    const rule = text.slice(text.indexOf('**Unknown rule**'));
    const para = rule.slice(0, rule.indexOf('\n'));
    assert.match(para, /first clause/);
    for (const w of ['likely', 'probably', 'risk is', 'may', 'might', 'could']) assert.ok(para.includes(`"${w}"`), w);
  });
});
