---
touches:
  - "skills/branch-summary/**"
  - "README.md"
  - ".claude-plugin/**"
  - "docs/adr/**"
  - "docs/verify/**"
  - "rules/checks/flag-defaults-e2e.mjs"
dod: branch-summary-why
---
# 15. Branch summary why

Date: 2026-12-01
Status: Accepted

## Context

### Why

reviewers cannot see why a branch exists or what result it should give

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| branch-summary reports with Why, Expected outcome, If we do nothing and How we know | 0 | every report built with BRANCH_SUMMARY_WHY_ENABLED true | Sections, FastPath, Check, RealRun |

### If we do nothing

reviewers guess intent from the diff

### How we know

- O1 (branch-summary reports with Why, Expected outcome, If we do nothing and How we know): Sections, FastPath, Check, RealRun in docs/verify/branch-summary-why.md

Quoted verbatim from the ticket and the specs this decision rests on:

S1: const SKILL_BYTES_MAX = 16000; (skills/branch-summary/docs.test.mjs:10)

## Decision

### A0: Who reads the report, and what for? (this answer decides where the data comes from)

Context: branch-summary today has Summary, Breaking Changes, Test Coverage and more, but not Why, Expected outcome, If we do nothing and How we know (skills/branch-summary/report-format.md Section 5); ticket-writer/why.mjs (ADR 0012) has the parser and check for the 4 sections
Options considered (the agent's analysis when the question was asked):
- (A) the reviewer reads it before merge, or uses it as the MR description
  - pro: the content matches the ticket
  - con: the PR and issue must be read through gh
- (B) the branch owner uses it to check the work before opening a PR
  - pro: no PR needed
  - con: no agreed target
Recommended: A (it also covers B: with no PR, fall back)
Answer: A (ครอบคลุม B ด้วย เมื่อไม่มี PR ก็ fallback)
Trade-off accepted: none recorded (the answer picks no single option)

### A1: Where do the 4 sections come from?

Context: the DoD json lives outside the repo (/tmp/dod-0/...); in the repo there are the PR body, the linked issue, docs/verify/<slug>.md and the ADR
Options considered (the agent's analysis when the question was asked):
- (A) read in order: PR body -> linked issue -> docs/verify/<slug>.md + ADR -> commits; mark each value with its source; a missing value is "unknown: <how to find it>"; never guess a target
  - pro: real numbers, same text as the ticket
  - con: needs gh/glab (optional), more steps
- (B) infer from diff and commits only
  - pro: no network
  - con: target and cost become guesses
- (C) ask the user for each missing value
  - pro: correct
  - con: the skill stops and waits, breaks one-shot use
Recommended: A
Answer: A (read in order: PR body -> linked issue -> docs/verify/<slug>.md + ADR -> commits; mark each value with its source; a missing value is "unknown: <how to find it>"; never guess a target)
Trade-off accepted: needs gh/glab (optional), more steps

### A2: Which "other sections like DoD" go in the report?

Context: dodcheck.mjs renderTicket writes the 4 sections + Definition of Done checklist + Feature flag + Backward compatibility + Out of scope + Verify environment + Test tiers + Previous notes
Options considered (the agent's analysis when the question was asked):
- (A) 4 sections + Definition of Done checklist with result per item (from docs/verify) + Feature flag + Backward compatibility + Out of scope
  - pro: balance between complete and short
  - con: more parts to read from docs/verify and the ADR
- (B) only the 4 sections
  - pro: shortest
  - con: the reviewer does not see the DoD result, flag or compat
- (C) every DoD heading (also Verify environment, Test tiers)
  - pro: same as the ticket
  - con: too long for a reviewer
Recommended: A
Answer: A (4 sections + Definition of Done checklist with result per item (from docs/verify) + Feature flag + Backward compatibility + Out of scope)
Trade-off accepted: more parts to read from docs/verify and the ADR

### A3: Where do the sections go in the report?

Context: report-format.md Section 5 template: title, Branch line, Summary, ...
Options considered (the agent's analysis when the question was asked):
- (A) after the Branch line, before Summary (same order as tickets)
  - pro: the reader sees the reason first, as in the ticket
  - con: Summary moves down
- (B) after Summary
  - pro: the old top of the report stays
  - con: the reason sits below the summary of the diff
Recommended: A
Answer: A (after the Branch line, before Summary (same order as tickets))
Trade-off accepted: Summary moves down

### A4: Fast path (<=3 files, <=50 lines)?

Context: SKILL.md Section 1 step 9: the condensed format has a title, a Branch line, one paragraph and the file list
Options considered (the agent's analysis when the question was asked):
- (A) the 4 sections, one line each; DoD parts only when found
  - pro: every report says why, also a small one
  - con: a small report gets 4 more lines
- (B) skip them on the fast path
  - pro: the fast path stays short
  - con: small changes have no stated reason
Recommended: A
Answer: A (the 4 sections, one line each; DoD parts only when found)
Trade-off accepted: a small report gets 4 more lines

### A5: Check in build-report?

Context: build-report.mjs checkReport requires the title, ## Summary and ## Test Coverage; flag BRANCH_SUMMARY_FORMAT_CHECK_ENABLED
Options considered (the agent's analysis when the question was asked):
- (A) checkReport also requires the 4 headings, filled; "unknown: <reason>" counts as filled; Expected outcome may be a table or "not measurable: <reason>" (reuse why.mjs)
  - pro: the format holds on every run
  - con: a report can be refused and must be rewritten
- (B) warn only
  - pro: never blocks the HTML
  - con: the sections drift or go missing
- (C) no check
  - pro: no code
  - con: nothing holds the format
Recommended: A
Answer: A (checkReport also requires the 4 headings, filled; "unknown: <reason>" counts as filled; Expected outcome may be a table or "not measurable: <reason>" (reuse why.mjs))
Trade-off accepted: a report can be refused and must be rewritten

### A6: Feature flag?

Context: the plugin's flags take true or false (README flags table)
Options considered (the agent's analysis when the question was asked):
- (A) BRANCH_SUMMARY_WHY_ENABLED, default true, owned by branch-summary; false = the old report
  - pro: the new part can be turned off alone
  - con: one more flag
- (B) no new flag, reuse BRANCH_SUMMARY_FORMAT_CHECK_ENABLED
  - pro: fewer flags
  - con: cannot turn off the new sections without turning off the whole check
Recommended: A
Answer: A (BRANCH_SUMMARY_WHY_ENABLED, default true, owned by branch-summary; false = the old report)
Trade-off accepted: one more flag

### A7: Code reuse?

Context: ticket-writer/why.mjs has sectionsOf, checkBody, renderSections and the en/th headings; definition-of-done imports it optionally
Options considered (the agent's analysis when the question was asked):
- (A) import ticket-writer/why.mjs when installed; absent -> warn and check only the headings
  - pro: no copied code
  - con: a weaker check when ticket-writer is not installed
- (B) copy the parser into branch-summary
  - pro: always the full check
  - con: two copies drift apart
Recommended: A (no duplicate code)
Answer: A (import ticket-writer/why.mjs when installed; absent -> warn and check only the headings)
Trade-off accepted: a weaker check when ticket-writer is not installed

### A8: Heading language?

Context: why.mjs HEADINGS has en and th
Options considered (the agent's analysis when the question was asked):
- (A) en or th headings like ticket-writer (the language of the PR/ticket; default en)
  - pro: the report reads like its ticket
  - con: the check must know both lists
- (B) en only
  - pro: simple
  - con: Thai tickets get English headings
Recommended: A
Answer: A (en or th headings like ticket-writer (the language of the PR/ticket; default en))
Trade-off accepted: the check must know both lists

### A9: How we know: show the result?

Context: docs/verify/<slug>.md has a result per item and an Outcomes table (docs/verify/ticket-why.md)
Options considered (the agent's analysis when the question was asked):
- (A) table Metric | Today | Target | Proven by | Result when docs/verify exists; else Proven by only
  - pro: the reviewer sees whether each target was met
  - con: more parsing of docs/verify
- (B) Proven by only
  - pro: simple
  - con: the reviewer must open docs/verify for the result
Recommended: A
Answer: A (table Metric | Today | Target | Proven by | Result when docs/verify exists; else Proven by only)
Trade-off accepted: more parsing of docs/verify

### A10: Verify environment?

Context: the DoD needs the environment to verify in
Options considered (the agent's analysis when the question was asked):
- (A) [cloud] tests + [ci] + RealRun claude -p on a branch with and without a PR body, before/after
  - pro: proves the skill, not only the code
  - con: a real run takes time
- (B) [cloud] + [ci] only
  - pro: fast
  - con: no proof that the agent writes the sections
Recommended: A
Answer: A ([cloud] tests + [ci] + RealRun claude -p on a branch with and without a PR body, before/after)
Trade-off accepted: a real run takes time

### A11: How is the linked issue found?

Context: the DoD draft and the prototype (sample-report.md) are ready; the issue gives the Why when the PR body has none
Options considered (the agent's analysis when the question was asked):
- (A) Closes/Fixes/Resolves #N in the PR body + the issue number in the branch name (like issue-20)
  - pro: finds the issue even with no PR
  - con: a number in a branch name can be wrong, so the source must be named
- (B) the PR body only
  - pro: more exact
  - con: no PR, no issue
Recommended: A
Answer: A แล้วถ้าเป็น gitlab หรืออื่น ๆ ทำยังไง?
Trade-off accepted: none recorded (the answer picks no single option)

### A12: Which docs/verify file is read?

Context: docs/verify/<slug>.md holds the per-item results and the Outcomes table
Options considered (the agent's analysis when the question was asked):
- (A) the docs/verify/*.md files changed on the branch, all of them
  - pro: no slug to guess
  - con: a branch not yet verified has no result (Result empty)
- (B) the slug guessed from the branch name
  - pro: finds an older file
  - con: easy to guess wrong
Recommended: A
Answer: A (the docs/verify/*.md files changed on the branch, all of them)
Trade-off accepted: a branch not yet verified has no result (Result empty)

### A13: The PR body and the issue disagree?

Context: both can hold the 4 sections
Options considered (the agent's analysis when the question was asked):
- (A) the PR body wins (newer) + one line noting how the issue differs
  - pro: one clear value
  - con: the PR body is not always the latest decision
- (B) merge both
  - pro: nothing is lost
  - con: long and can contradict itself
Recommended: A
Answer: ต้อง grill เผื่อเอาคำตอบที่ตัดสินใจแล้วล่าสุด
Trade-off accepted: none recorded (the answer picks no single option)

### A14: Check the DoD parts (checklist, flag, compat, out of scope)?

Context: the 4 sections are the required part
Options considered (the agent's analysis when the question was asked):
- (A) conditional (in when found, out when not), not checked
  - pro: a branch without a DoD still builds
  - con: a DoD part can be left out by mistake
- (B) required when docs/verify exists
  - pro: full report for verified branches
  - con: more check code; a stale verify file forces them
Recommended: A (only the 4 sections are required)
Answer: A (conditional (in when found, out when not), not checked)
Trade-off accepted: a DoD part can be left out by mistake

### A15: How do the two flags work together?

Context: BRANCH_SUMMARY_FORMAT_CHECK_ENABLED turns the build-report check off today
Options considered (the agent's analysis when the question was asked):
- (A) BRANCH_SUMMARY_FORMAT_CHECK_ENABLED=false turns off all checks; BRANCH_SUMMARY_WHY_ENABLED controls the content and the check of the 4 sections
  - pro: the old flag keeps its meaning
  - con: the new check needs both flags on
- (B) the two flags are independent
  - pro: each flag does one thing
  - con: the old flag no longer turns off every check
Recommended: A (it keeps the old flag's meaning)
Answer: A (BRANCH_SUMMARY_FORMAT_CHECK_ENABLED=false turns off all checks; BRANCH_SUMMARY_WHY_ENABLED controls the content and the check of the 4 sections)
Trade-off accepted: the new check needs both flags on

### A16: Approve the DoD draft and the prototype?

Context: dod.md (16 items) and prototype.html / sample-report.md / sample-fastpath.md, made with the real build-report.mjs from PR #49 data; the DoD parts sit before Summary in ticket order
Options considered (the agent's analysis when the question was asked):
- (A) approve, go to step 3 design
  - pro: work goes on
  - con: a later change needs a new round
- (B) change first (say where)
  - pro: fix it now
  - con: the work waits
Recommended: A
Answer: A (approve, go to step 3 design)
Trade-off accepted: a later change needs a new round

### A17: GitLab and other hosts?

Context: Nut asked in A11 "what about GitLab or others?"
Options considered (the agent's analysis when the question was asked):
- (A) host from git remote; GitHub: gh then GitHub MCP; GitLab: glab (mr view / issue view, Closes #N, MR !N) then GitLab MCP; a Jira-like id PROJ-123: Atlassian MCP when present, else the id + unknown; other hosts (Bitbucket, Gitea, Azure DevOps) or no tool: the user's file --pr-body / --issue-body, then docs/verify + ADR + commits
  - pro: works on every host and follows the project's CLI -> MCP -> file rule
  - con: more tests (a fixture per host)
- (B) GitHub + GitLab only; other hosts use the fallback
  - pro: less work
  - con: teams on Jira get no Why from the ticket
Recommended: A
Answer: A (host from git remote; GitHub: gh then GitHub MCP; GitLab: glab (mr view / issue view, Closes #N, MR !N) then GitLab MCP; a Jira-like id PROJ-123: Atlassian MCP when present, else the id + unknown; other hosts (Bitbucket, Gitea, Azure DevOps) or no tool: the user's file --pr-body / --issue-body, then docs/verify + ADR + commits)
Trade-off accepted: more tests (a fixture per host)

### A18: The PR body and the issue disagree: how is the user asked?

Context: Nut's A13: grill the user to take the latest decided answer
Options considered (the agent's analysis when the question was asked):
- (A) show each conflicting section with both texts, their source and last-updated date; ask (A) use the PR (B) use the issue (C) the user rewrites; with no user (claude -p) use the most recently updated source and write "conflict: <other source> says ..." under that section
  - pro: gets the real latest answer and still works one-shot
  - con: with no user it is still a decision by date
- (B) always ask; with no user, stop and wait
  - pro: no automatic decision
  - con: CI and claude -p hang
Recommended: A
Answer: A (show each conflicting section with both texts, their source and last-updated date; ask (A) use the PR (B) use the issue (C) the user rewrites; with no user (claude -p) use the most recently updated source and write "conflict: <other source> says ..." under that section)
Trade-off accepted: with no user it is still a decision by date

### A19: What counts as a conflict?

Context: follows Q18
Options considered (the agent's analysis when the question was asked):
- (A) both filled and the texts differ after normalizing (drop HTML comments, whitespace, case); one empty -> use the filled one, no question
  - pro: no questions about things that do not matter
  - con: a real change in wording only (same meaning) still asks
- (B) any difference, even one character
  - pro: nothing slips through
  - con: many questions about whitespace and case
Recommended: A (no question about what does not matter)
Answer: A (both filled and the texts differ after normalizing (drop HTML comments, whitespace, case); one empty -> use the filled one, no question)
Trade-off accepted: a real change in wording only (same meaning) still asks

### A20: Add the DoD items Provider (Q17) and Conflict (Q18-Q19), 18 items in total?

Context: the two drafts are at the bottom of dod.md
Options considered (the agent's analysis when the question was asked):
- (A) approve
  - pro: the DoD covers every host and the conflict rule
  - con: two more items to test
- (B) change first
  - pro: fix the text now
  - con: the work waits
Recommended: A
Answer: A (approve)
Trade-off accepted: two more items to test

### A21: Which architecture (code structure)?

Context: design.md; a CLI script cannot call MCP tools, only the agent can, so MCP reads and the conflict question are always agent steps
Options considered (the agent's analysis when the question was asked):
- (A) a pure module why-sources.mjs + a build-report.mjs sources CLI in branch-summary: host from the remote, #N / !N / PROJ-123, merge sources and find conflicts, render with ticket-writer/why.mjs; sources runs gh/glab when present, reads docs/verify and ADRs, prints one JSON line; the agent does MCP, asks per conflict and writes the report
  - pro: the merge and conflict rules are tested code (unit + fuzz); agent steps stay short; SKILL.md grows little
  - con: the most code; build-report.mjs gets a second job
- (B) instructions in report-format.md only + the check in code
  - pro: smallest diff
  - con: the merge and conflict rules are untested text; results vary per run (RealRun showed heading drift in PR #29)
- (C) the same code as A in ticket-writer (ticket.mjs sources)
  - pro: one place to read a ticket from any host; dev-workflow can reuse it later
  - con: branch-summary does not work without ticket-writer, against Q7 A (optional import)
Recommended: A, Nut puts correctness before a small diff, and A keeps Q7
Answer: A (a pure module why-sources.mjs + a build-report.mjs sources CLI in branch-summary: host from the remote, #N / !N / PROJ-123, merge sources and find conflicts, render with ticket-writer/why.mjs; sources runs gh/glab when present, reads docs/verify and ADRs, prints one JSON line; the agent does MCP, asks per conflict and writes the report)
Trade-off accepted: the most code; build-report.mjs gets a second job

## Interface

A13 opened Q18 and Q19: when the PR body and the issue disagree, the latest decided answer wins (the user picks; with no user, the newest source).

`skills/branch-summary/why-sources.mjs` (pure, no IO; `sectionsOf`, `renderSections` and `HEADINGS` come from `../ticket-writer/why.mjs` when it is installed):

| Function | Input | Output |
|---|---|---|
| `providerOf(remoteUrl)` | `git remote get-url origin` (https, `ssh://`, `git@host:`) | `'github'` \| `'gitlab'` (also a self-hosted host that contains "gitlab") \| `'other'` |
| `linkedRefs({prBody, branch})` | PR/MR body, branch name | `[{kind: 'issue'\|'mr'\|'jira', id, from: 'pr-body'\|'branch'}]`: `Closes\|Fixes\|Resolves #N` (any case, also `owner/repo#N`), `!N`, `ABC-123`, a number in the branch name (`issue-20`, `20-foo`, `feat/20-x`); no duplicates |
| `mergeSources(sources)` | `[{name, kind, updatedAt\|null, body}]` in priority order: PR body, issue, docs/verify + ADR, commits (one source per commit, `commit <sha>`, oldest first) | `{sections: {why, outcome, cost, how: {text, source}\|null}, conflicts: [{key, values: [{source, updatedAt, text}]}], missing: [key]}`; first filled source wins; with no Why from any heading, the oldest commit's plain body fills Why only (`commitWhy`); a conflict is 2+ filled values from the PR/MR body or an issue that differ after dropping `<!-- -->`, collapsing whitespace and lowercasing |
| `commitWhy(message)` | one commit message | the lines below the subject, without trailers (`Co-Authored-By:`, `Signed-off-by:`, `Claude-Session:`, a last `Key: value` paragraph) and without anything from the first heading on; `''` when none |
| `resolveConflicts(merged, {choices, interactive})` | `choices`: `{key: sourceName \| {text}}` | the merged value per key; with no choice and not interactive, the newest `updatedAt` wins and the section gets `conflict: <other> says ...` |
| `renderWhy(merged, {lang, results})` | `lang` `en`\|`th` | markdown for the 4 sections, each value followed by `_(source: ...)_`; a missing one is `unknown: <how to find it>` |
| `renderDodParts({items, flag, compat, outOfScope})` | DoD parts found | Definition of Done checklist with per-item result, Feature flag, Backward compatibility, Out of scope; each part left out when empty |
| `parseVerify(markdown)` | `docs/verify/<slug>.md` | `{items: {id: 'pass'\|'fail'\|'accepted'\|'open'}, outcomes: [row]}` (rows of `## Outcomes`) |

`build-report.mjs`:

- `node build-report.mjs sources [--pr-body F] [--issue-body F] [--base B]`: reads the remote, the branch, the `docs/verify/*.md` and ADRs changed on the branch (`git diff --name-only <base>...HEAD`) and the commit messages (each its own source, `commit <sha>`, oldest first); runs `gh pr view` / `gh issue view` or `glab mr view` / `glab issue view` when the CLI is there. A missing CLI or a failed call is not an error: it goes to `notes` with the MCP fallback for the host. Prints one JSON line `{provider, refs, merged, conflicts, missing, verify, notes}`; exit 0, usage error exit 2.
- `node build-report.mjs <report.md> <report.html>`: unchanged. With `BRANCH_SUMMARY_WHY_ENABLED` true (default) `checkReport` also needs the 4 sections, in order, after the title and before `## Summary`, each filled (`unknown: <reason>` and `not measurable: <reason>` count, as that one line alone); the fast path needs the 4 bold lines. A filled value needs a source tag `_(source: ...)_` (or the `_(results: ...)_` tag renderWhy writes). An `unknown:` / `not measurable:` value is refused ("says unknown but adds a guess") when another line follows it (a table under Expected outcome is fine), when its reason has a second sentence, or when a hedge word ("likely", "probably", "possibly", "perhaps", "risk is", "may", "might", "could") follows its first clause (the text up to the first `;`, `,` or dash). The 4 bold lines next to `##` sections get "this looks like the fast path ... but has ## sections (...)" instead of "missing ## Why". Without ticket-writer: one stderr warning, headings only. `BRANCH_SUMMARY_FORMAT_CHECK_ENABLED=false` skips every check. `whyEnabled(env)`: `true`/`false` in any case, empty = `true`, anything else exits 2.

```mermaid
flowchart LR
  Agent -->|runs| Sources["build-report.mjs sources"]
  Sources --> Git[git remote, diff, log]
  Sources -->|when present| Cli[gh / glab]
  Sources --> Pure["why-sources.mjs"]
  Pure --> Why["ticket-writer/why.mjs (optional)"]
  Sources -->|JSON: merged, conflicts, notes| Agent
  Agent -->|no CLI| Mcp[GitHub / GitLab / Atlassian MCP]
  Agent -->|conflict| User
  Agent -->|report.md| Build["build-report.mjs report.md report.html"]
```

### Changes after verify

The RealRun (docs/verify/branch-summary-why.md, runs 1 to 3) showed agents adding a guessed cost after `unknown:`, filling a section with no source, and turning the fast path into `##` headings after a refusal that did not say why. Commit 6099c0d added the source-tag rule, the unknown-alone rule and the fast-path message above. Run 3 then showed an agent writing Why as unknown although the commit body stated it, because `sources` read a commit only through a `## Why` heading; the plain commit body now fills Why (only Why; tagged `commit <sha>`), and the unknown rule also refuses a hedge word joined to the reason by `;` or `,`. BRANCH_SUMMARY_WHY_ENABLED=false is unchanged.

## Consequences

Trade-offs we accepted:

- A1: needs gh/glab (optional), more steps
- A2: more parts to read from docs/verify and the ADR
- A3: Summary moves down
- A4: a small report gets 4 more lines
- A5: a report can be refused and must be rewritten
- A6: one more flag
- A7: a weaker check when ticket-writer is not installed
- A8: the check must know both lists
- A9: more parsing of docs/verify
- A10: a real run takes time
- A12: a branch not yet verified has no result (Result empty)
- A14: a DoD part can be left out by mistake
- A15: the new check needs both flags on
- A16: a later change needs a new round
- A17: more tests (a fixture per host)
- A18: with no user it is still a decision by date
- A19: a real change in wording only (same meaning) still asks
- A20: two more items to test
- A21: the most code; build-report.mjs gets a second job

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:5dcdc1c346ca149c -->

- [ ] Sections (happy, fail, edge): The full report has Why, Expected outcome, If we do nothing, How we know, in this order, after the Branch line and before Summary. (A3)
- [ ] Sources (happy, fail, edge): Each value comes from, in order: PR body, linked issue, docs/verify/<slug>.md + ADR, commits. Each value names its source. (A1)
- [ ] Unknown (happy, fail, edge): A value with no source is "unknown: <how to find it>". The skill never guesses a target or a cost. (A1)
- [ ] NoPr (happy, fail, edge): With no PR or no gh/glab, the report still builds from issue, docs/verify, ADR and commits. (A0)
- [ ] DodParts (happy, fail, edge): Definition of Done checklist (result per item from docs/verify), Feature flag, Backward compatibility, Out of scope follow the 4 sections. Each is omitted when no source has it. (A2)
- [ ] Results (happy, fail, edge): Expected outcome table has Proven by and Result columns when docs/verify has an Outcomes table. (A9)
- [ ] FastPath (happy, fail, edge): The fast path report has the 4 sections, one line each. (A4)
- [ ] Check (happy, fail, edge): build-report.mjs refuses a report with a missing or empty section. "unknown: <reason>" and "not measurable: <reason>" count as filled. The message names report-format.md. (A5)
- [ ] Reuse (happy, fail, edge): The check uses ticket-writer/why.mjs when installed. Without it, a warning goes to stderr and only the 4 headings are checked. (A7)
- [ ] Lang (happy, fail, edge): Headings are en or th, the language of the PR or ticket. Default en. (A8)
- [ ] Flag (happy, fail, edge): BRANCH_SUMMARY_WHY_ENABLED, default true. false gives the old report and old check. Any other value is a hard error that names true/false. (A6)
- [ ] Compat (happy, fail, edge): BRANCH_SUMMARY_FORMAT_CHECK_ENABLED keeps its meaning. With the new flag false, output is the same as plugin 2.12.0. (A15)
- [ ] Fuzz (happy, fail, edge): Fuzz tests feed random markdown to the check: it never throws and only returns ok or a list of problems. (A10)
- [ ] SkillCap (happy, fail, edge): SKILL.md stays at most 16,000 bytes. New text goes to report-format.md. (S1)
- [ ] Docs (happy, fail, edge): README flags table row, ADR 0015, plugin version bump, CHANGELOG/README of branch-summary. (A16)
- [ ] RealRun (happy, fail, edge): claude -p before/after on a branch with a PR body and a branch without: after has the 4 sections with sources; no guessed target. (A10)
- [ ] Provider (happy, fail, edge): Host found from the git remote: GitHub -> gh, then GitHub MCP; GitLab -> glab, then GitLab MCP; Jira-like ids -> Jira/Atlassian MCP when present; other hosts or no tool -> --pr-body/--issue-body file, then docs/verify + ADR + commits. (A17)
- [ ] Conflict (happy, fail, edge): When PR/MR body and issue disagree on a section, the skill asks the user which is the latest decision. Without a user (claude -p): it takes the most recently updated source and writes "conflict: <other source> says ..." under that section. (A18)

- feature flag: BRANCH_SUMMARY_WHY_ENABLED (true|false, default true, owned by branch-summary) (A6)
- backward compat: BRANCH_SUMMARY_WHY_ENABLED=false gives the report and check exactly as plugin 2.12.0; BRANCH_SUMMARY_FORMAT_CHECK_ENABLED keeps its meaning (false turns off every check) (A15)
- non-goals: changing ticket-writer's format, reading the DoD json from /tmp (A16)
- verify env: [cloud] unit + integration + e2e + fuzz; [ci] CI green; [realrun] claude -p before/after on a branch with and without a PR body (A10)
- test tiers: unit, integration, e2e, fuzz (A10)
