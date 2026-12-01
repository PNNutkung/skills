// node --test skills/branch-summary/why-sources.test.mjs
// Unit tests of the pure why-sources module (ADR 0015): host, linked refs, merge, conflicts, render, DoD parts, verify parser.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import * as ws from './why-sources.mjs';

const why = { HEADINGS: { en: ws.headingsOf('en'), th: ws.headingsOf('th') } };

const body = ({ why: w = 'Reviewers guess.', outcome = 'not measurable: docs only', cost = 'More questions.', how = '- tests' } = {}) =>
  `## Why\n\n${w}\n\n## Expected outcome\n\n${outcome}\n\n## If we do nothing\n\n${cost}\n\n## How we know\n\n${how}\n`;

describe('Provider', () => {
  test('should name github when the remote is a GitHub https, ssh or scp-style url', () => {
    for (const url of ['https://github.com/acme/web.git', 'git@github.com:acme/web.git', 'ssh://git@github.com/acme/web', 'https://user@github.com/acme/web']) {
      assert.equal(ws.providerOf(url), 'github', url);
    }
  });

  test('should name gitlab when the remote is gitlab.com or a self-hosted host that contains gitlab', () => {
    for (const url of ['https://gitlab.com/acme/web.git', 'git@gitlab.com:acme/web.git', 'https://gitlab.acme.io/team/web', 'ssh://git@code-gitlab.corp:2222/team/web.git']) {
      assert.equal(ws.providerOf(url), 'gitlab', url);
    }
  });

  test('should name other when the remote is another host, a local path or empty', () => {
    for (const url of ['https://bitbucket.org/acme/web.git', 'git@gitea.example.com:a/b.git', '/srv/git/web.git', 'file:///tmp/x', '', null, undefined, 42]) {
      assert.equal(ws.providerOf(url), 'other', String(url));
    }
  });
});

describe('Sources', () => {
  test('should find closing keywords in any case and owner/repo refs when the PR body links issues', () => {
    const refs = ws.linkedRefs({ prBody: 'closes #12\nFIXES acme/web#7 and Resolves: #3\nmentions #99', branch: 'feature' });
    assert.deepEqual(refs, [
      { kind: 'issue', id: '12', from: 'pr-body' },
      { kind: 'issue', id: '7', repo: 'acme/web', from: 'pr-body' },
      { kind: 'issue', id: '3', from: 'pr-body' },
    ]);
  });

  test('should find GitLab merge requests and Jira ids when the body names them', () => {
    const refs = ws.linkedRefs({ prBody: 'Follows !42. Ticket PROJ-123, not UTF-8 or ISO-8601.', branch: 'feat/ABC-9-login' });
    assert.deepEqual(refs, [
      { kind: 'mr', id: '42', from: 'pr-body' },
      { kind: 'jira', id: 'PROJ-123', from: 'pr-body' },
      { kind: 'jira', id: 'ABC-9', from: 'branch' },
    ]);
  });

  test('should find the issue number when the branch name holds one', () => {
    for (const [branch, id] of [['issue-20', '20'], ['20-foo', '20'], ['feat/20-x', '20'], ['fix/issue_31', '31']]) {
      assert.deepEqual(ws.linkedRefs({ prBody: '', branch }), [{ kind: 'issue', id, from: 'branch' }], branch);
    }
    assert.deepEqual(ws.linkedRefs({ prBody: '', branch: 'release-2.14' }), []);
    assert.deepEqual(ws.linkedRefs({ branch: 'claude/project-thread-m0kmyo' }), []);
  });

  test('should list each ref once when the body and the branch name the same issue', () => {
    assert.deepEqual(ws.linkedRefs({ prBody: 'Closes #20\nfixes #20', branch: 'issue-20' }), [{ kind: 'issue', id: '20', from: 'pr-body' }]);
  });

  test('should return an empty list when the input is missing or not text', () => {
    assert.deepEqual(ws.linkedRefs(), []);
    assert.deepEqual(ws.linkedRefs({ prBody: 7, branch: {} }), []);
  });
});

describe('Sources', () => {
  test('should take each section from the first source that fills it and name that source when sources are in priority order', () => {
    const m = ws.mergeSources([
      { name: 'PR #5 body', kind: 'pr', updatedAt: '2026-12-01T00:00:00Z', body: body({ cost: '' }) },
      { name: 'issue #20', kind: 'issue', updatedAt: '2026-11-01T00:00:00Z', body: '## Why\n\nReviewers guess.\n\n## If we do nothing\n\nRetros repeat.\n' },
      { name: 'commits', kind: 'commits', updatedAt: null, body: 'fix: a thing' },
    ]);
    assert.deepEqual(m.sections.why, { text: 'Reviewers guess.', source: 'PR #5 body' });
    assert.deepEqual(m.sections.cost, { text: 'Retros repeat.', source: 'issue #20' });
    assert.deepEqual(m.sections.outcome, { text: 'not measurable: docs only', source: 'PR #5 body' });
    assert.deepEqual(m.conflicts, []);
    assert.deepEqual(m.missing, []);
  });

  test('should read Thai headings when a source is written in Thai', () => {
    const th = `## ${why.HEADINGS.th.why}\n\nเหตุผล\n\n## ${why.HEADINGS.th.cost}\n\nเสียเวลา\n`;
    const m = ws.mergeSources([{ name: 'issue #1', kind: 'issue', updatedAt: null, body: th }]);
    assert.equal(m.sections.why.text, 'เหตุผล');
    assert.equal(m.sections.cost.text, 'เสียเวลา');
    assert.deepEqual(m.missing, ['outcome', 'how']);
  });

  test('should fill only Why from a plain commit body, without its subject or trailers, when no earlier source fills Why', () => {
    const m = ws.mergeSources([
      { name: 'commit a1b2c3d', kind: 'commit', updatedAt: null, body: 'chore: x\n\nFiles showed up in git status.\nIt may cost an hour.\n\nCo-Authored-By: A <a@example.com>\nClaude-Session: https://example.com/s\n' },
    ]);
    assert.deepEqual(m.sections.why, { text: 'Files showed up in git status.\nIt may cost an hour.', source: 'commit a1b2c3d' });
    assert.deepEqual(m.missing, ['outcome', 'cost', 'how']);
  });

  test('should not fill Why from a commit body when the source is not a commit', () => {
    const m = ws.mergeSources([{ name: 'docs/adr/0001-x.md', kind: 'adr', updatedAt: null, body: '# 1. X\n\nPlain text.\n' }]);
    assert.equal(m.sections.why, null);
  });

  test('should keep a Why from an earlier source when a later commit has a plain body', () => {
    const m = ws.mergeSources([
      { name: 'docs/adr/0001-x.md', kind: 'adr', updatedAt: null, body: '## Why\n\nFrom the ADR.\n' },
      { name: 'commit a1b2c3d', kind: 'commit', updatedAt: null, body: 'chore: x\n\nFrom the commit.\n' },
    ]);
    assert.deepEqual(m.sections.why, { text: 'From the ADR.', source: 'docs/adr/0001-x.md' });
  });
});

describe('Unknown', () => {
  test('should list every section as missing when no source fills it', () => {
    const m = ws.mergeSources([{ name: 'commits', kind: 'commits', updatedAt: null, body: 'chore: bump' }]);
    assert.deepEqual(m.sections, { why: null, outcome: null, cost: null, how: null });
    assert.deepEqual(m.missing, ['why', 'outcome', 'cost', 'how']);
  });

  test('should treat a section that holds only an HTML comment as empty when sources are merged', () => {
    const m = ws.mergeSources([{ name: 'PR #1 body', kind: 'pr', updatedAt: null, body: '## Why\n\n<!-- write why -->\n' }]);
    assert.equal(m.sections.why, null);
  });

  test('should write unknown with how to find it and never a guessed value when a section is missing', () => {
    const text = ws.renderWhy(ws.mergeSources([]), {});
    for (const h of Object.values(why.HEADINGS.en)) assert.match(text, new RegExp(`^## ${h}$`, 'm'));
    assert.equal((text.match(/^unknown: \S/gm) ?? []).length, 4);
  });
});

describe('Conflict', () => {
  const pr = { name: 'PR #5 body', kind: 'pr', updatedAt: '2026-12-01T10:00:00Z', body: body({ why: 'Reviewers guess the goal.' }) };
  const issue = { name: 'issue #20', kind: 'issue', updatedAt: '2026-12-01T11:00:00Z', body: body({ why: 'Retros repeat the question.' }) };

  test('should report a conflict with both texts, sources and dates when the PR body and the issue fill a section differently', () => {
    const m = ws.mergeSources([pr, issue]);
    assert.deepEqual(m.conflicts, [{ key: 'why', values: [
      { source: 'PR #5 body', updatedAt: '2026-12-01T10:00:00Z', text: 'Reviewers guess the goal.' },
      { source: 'issue #20', updatedAt: '2026-12-01T11:00:00Z', text: 'Retros repeat the question.' },
    ] }]);
    assert.equal(m.sections.why.source, 'PR #5 body');
  });

  test('should not report a conflict when the texts differ only in comments, whitespace or case', () => {
    const same = { ...issue, body: body({ why: '<!-- note -->\n  reviewers   GUESS the goal. ' }) };
    assert.deepEqual(ws.mergeSources([pr, same]).conflicts, []);
  });

  test('should use the filled source with no question when the other source leaves the section empty', () => {
    const empty = { ...pr, body: body({ why: '' }) };
    const m = ws.mergeSources([empty, issue]);
    assert.deepEqual(m.conflicts, []);
    assert.deepEqual(m.sections.why, { text: 'Retros repeat the question.', source: 'issue #20' });
  });

  test('should not count a difference with docs/verify, an ADR or commits as a conflict when only the PR and the issue decide', () => {
    const adr = { name: 'ADR 0015', kind: 'adr', updatedAt: null, body: '### Why\n\nSomething else.\n' };
    assert.deepEqual(ws.mergeSources([pr, adr]).conflicts, []);
  });

  test('should take the newest source and note what the other says when there is no user to ask', () => {
    const r = ws.resolveConflicts(ws.mergeSources([pr, issue]), { interactive: false });
    assert.equal(r.sections.why.source, 'issue #20');
    assert.match(r.sections.why.text, /^Retros repeat the question\.\n\nconflict: PR #5 body says "Reviewers guess the goal\."$/);
    assert.deepEqual(r.conflicts, []);
  });

  test('should keep the priority order when there is no user and neither source has a date', () => {
    const r = ws.resolveConflicts(ws.mergeSources([{ ...pr, updatedAt: null }, { ...issue, updatedAt: null }]), { interactive: false });
    assert.equal(r.sections.why.source, 'PR #5 body');
    assert.match(r.sections.why.text, /conflict: issue #20 says "Retros repeat the question\."/);
  });

  test('should use the user choice when the user picks a source or writes the text', () => {
    const m = ws.mergeSources([pr, issue]);
    assert.deepEqual(ws.resolveConflicts(m, { choices: { why: 'PR #5 body' }, interactive: true }).sections.why, { text: 'Reviewers guess the goal.', source: 'PR #5 body' });
    assert.deepEqual(ws.resolveConflicts(m, { choices: { why: { text: 'Both.' } }, interactive: true }).sections.why, { text: 'Both.', source: 'user' });
  });

  test('should leave the conflict open when the session is interactive and the user has not chosen yet', () => {
    const r = ws.resolveConflicts(ws.mergeSources([pr, issue]), { interactive: true });
    assert.equal(r.conflicts.length, 1);
    assert.equal(r.sections.why.source, 'PR #5 body');
  });
});

describe('Lang', () => {
  test('should render the 4 sections in order with a source tag when the language is English', () => {
    const text = ws.renderWhy(ws.mergeSources([{ name: 'PR #5 body', kind: 'pr', updatedAt: null, body: body() }]), { lang: 'en' });
    const heads = [...text.matchAll(/^## (.+)$/gm)].map(m => m[1]);
    assert.deepEqual(heads, Object.values(why.HEADINGS.en));
    assert.match(text, /Reviewers guess\. _\(source: PR #5 body\)_/);
  });

  test('should render Thai headings when the language is Thai', () => {
    const text = ws.renderWhy(ws.mergeSources([]), { lang: 'th' });
    assert.deepEqual([...text.matchAll(/^## (.+)$/gm)].map(m => m[1]), Object.values(why.HEADINGS.th));
  });

  test('should fall back to English headings when the language is unknown', () => {
    assert.match(ws.renderWhy(ws.mergeSources([]), { lang: 'xx' }), /^## Why$/m);
  });
});

describe('Results', () => {
  const verify = '# Verify\n\n## Render\nresult: pass\n\n## Guard\nresult: fail\n\n```\n## Fake\nresult: pass\n```\n\n## Outcomes: met or not\n| Metric | Today | Target | Proven by | Result |\n|---|---|---|---|---|\n| Tickets with the 4 sections | 0 | every ticket | Render | met |\n| Issues | 0 of 9 | 9 of 9 | Guard | not met |\n';

  test('should read each item result and the outcome rows when docs/verify has them', () => {
    const v = ws.parseVerify(verify);
    assert.deepEqual(v.items, { Render: 'pass', Guard: 'fail' });
    assert.deepEqual(v.outcomes, [
      { metric: 'Tickets with the 4 sections', today: '0', target: 'every ticket', provenBy: 'Render', result: 'met' },
      { metric: 'Issues', today: '0 of 9', target: '9 of 9', provenBy: 'Guard', result: 'not met' },
    ]);
  });

  test('should return no items and no outcomes when the file is empty or not text', () => {
    assert.deepEqual(ws.parseVerify(''), { items: {}, outcomes: [] });
    assert.deepEqual(ws.parseVerify(undefined), { items: {}, outcomes: [] });
  });

  test('should render the outcome as a table with Proven by and Result when results are given', () => {
    const v = ws.parseVerify(verify);
    const text = ws.renderWhy(ws.mergeSources([]), { results: { file: 'docs/verify/x.md', outcomes: v.outcomes } });
    assert.match(text, /^\| Metric \| Today \| Target \| Proven by \| Result \|$/m);
    assert.match(text, /^\| Issues \| 0 of 9 \| 9 of 9 \| Guard \| not met \|$/m);
    assert.match(text, /_\(results: docs\/verify\/x\.md\)_/);
  });
});

describe('DodParts', () => {
  test('should render the checklist with each result and the flag, compat and out of scope parts when they are found', () => {
    const text = ws.renderDodParts({
      items: [{ id: 'Render', text: 'render writes it', result: 'pass' }, { id: 'Guard', text: 'hook denies', result: 'fail' }, { id: 'Issues', text: 'rewrite', result: 'open' }],
      flag: { text: '`X_ENABLED` (default `true`)', source: 'ADR 0012' }, compat: 'old sessions as before', outOfScope: { text: 'splitting skills', source: 'ADR 0012' },
    });
    assert.match(text, /^## Definition of Done$/m);
    assert.match(text, /^- \[x\] Render: render writes it — pass$/m);
    assert.match(text, /^- \[ \] Guard: hook denies — fail$/m);
    assert.match(text, /^- \[ \] Issues: rewrite — open$/m);
    assert.match(text, /^## Feature flag\n\n`X_ENABLED` \(default `true`\) _\(source: ADR 0012\)_$/m);
    assert.match(text, /^## Backward compatibility\n\nold sessions as before$/m);
    assert.match(text, /^## Out of scope\n\nsplitting skills _\(source: ADR 0012\)_$/m);
  });

  test('should leave out each part when no source has it', () => {
    assert.equal(ws.renderDodParts({}), '');
    const text = ws.renderDodParts({ flag: 'F' });
    assert.ok(!/Definition of Done|Backward|Out of scope/.test(text));
    assert.match(text, /## Feature flag/);
  });
});

describe('Reuse', () => {
  test('should still find the English sections when ticket-writer is not installed', () => {
    const m = ws.mergeSources([{ name: 'PR #1 body', kind: 'pr', updatedAt: null, body: body() }], { tw: null });
    assert.equal(m.sections.why.text, 'Reviewers guess.');
    assert.match(ws.renderWhy(m, { tw: null }), /^## If we do nothing$/m);
  });
});
