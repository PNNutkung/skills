---
touches:
  - "skills/definition-of-done/adr*.mjs"
  - "skills/definition-of-done/dod.mjs"
  - "skills/definition-of-done/SKILL.md"
  - ".claude-plugin/*"
  - "docs/adr/**"
  - "docs/verify/adr-keep-interface.md"
  - "docs/retro/**"
dod: adr-keep-interface
---
# 23. dod.mjs adr keeps the Interface on a rewrite

Date: 2026-12-05
Status: Accepted

## Context

### Why

dod.mjs adr run again after a DoD change rewrites the whole ADR and the approved ## Interface section comes back empty

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| Interface sections lost when dod.mjs adr re-renders an ADR with a filled Interface | 1 of 1 (PR #74) | 0 | Keep, Diff |
| hand restores of the Interface after a DoD change | 1 (PR #74) | 0 | Keep, Check |

### If we do nothing

every DoD change after step 3 wipes the approved design; if nobody notices, the PR merges an ADR without its Interface

### How we know

- O1 (Interface sections lost when dod.mjs adr re-renders an ADR with a filled Interface): Keep, Diff in docs/verify/adr-keep-interface.md
- O2 (hand restores of the Interface after a DoD change): Keep, Check in docs/verify/adr-keep-interface.md

Quoted verbatim from the ticket and the specs this decision rests on:

T1: when the target ADR exists, carry the text between `## Interface` and the next `## ` heading into the new render
T2: the Interface text is unchanged and `adr-check` passes
T3: `git diff` shows only the DoD section and the decisions changed

## Decision

### A1: When dod.mjs adr rewrites an existing ADR, which hand-written parts does it keep?

Context: today it keeps nothing; the file is rebuilt from dod.json, answers.md and questions.md
Options considered (the agent's analysis when the question was asked):
- (A) Keep only the ## Interface body
  - pro: smallest change; it is exactly issue #75
  - pro: Context, Decision, Consequences stay in step with the new DoD and answers
  - con: hand-reorganized prose and a hand-edited title are still lost
- (B) Keep the ## Interface body and the title line
  - pro: also covers a title fixed by hand
  - con: a new title in dod.json is then ignored on a rewrite
- (C) Keep the whole file; replace only the DoD section and add new decisions
  - pro: nothing hand-written is lost
  - con: a changed or removed answer stays stale in Decision; much harder merge code
Recommended: A
Answer: A (Keep only the ## Interface body)
Trade-off accepted: hand-reorganized prose and a hand-edited title are still lost

### A2: What happens to an extra ## heading that adr does not write (for example ## Notes)?

Options considered (the agent's analysis when the question was asked):
- (A) Keep it, after Interface, in the same order
  - pro: no silent loss of a section somebody added
  - con: a little more code and tests
- (B) Drop it, as today
  - pro: simplest
  - con: silent loss stays possible
Recommended: A
Answer: A (Keep it, after Interface, in the same order)
Trade-off accepted: a little more code and tests

### A3: How does adr find the end of the Interface section when its text has a ## line inside a code fence?

Options considered (the agent's analysis when the question was asked):
- (A) Skip lines inside ``` or ~~~ fences
  - pro: a markdown or mermaid example in Interface is kept whole
  - con: fence tracking code
- (B) Stop at the first ## line
  - pro: simple
  - con: cuts the section in the middle of a code block
Recommended: A
Answer: A (Skip lines inside ``` or ~~~ fences)
Trade-off accepted: fence tracking code

### A4: Does adr say what it kept?

Options considered (the agent's analysis when the question was asked):
- (A) Add "kept": ["Interface"] to its JSON output
  - pro: the agent sees the result without a diff
  - con: one more output field to keep stable
- (B) No output change
  - pro: no change to the output contract
  - con: the agent must diff to be sure
Recommended: A
Answer: A (Add "kept": ["Interface"] to its JSON output)
Trade-off accepted: one more output field to keep stable

### A5: Does the fix need a feature flag?

Options considered (the agent's analysis when the question was asked):
- (A) No flag
  - pro: the old behavior is a bug; nobody wants the loss back
  - pro: matches ADR 0022 Q9 (no flag for a fix)
  - con: no off switch if the merge has a bug
- (B) DOD_ADR_KEEP_SECTIONS_ENABLED, default true
  - pro: off switch
  - con: one more flag, tests and README row for a fix
Recommended: A
Answer: A (No flag)
Trade-off accepted: no off switch if the merge has a bug

### A6: An old ADR has no ## Interface heading (ADR 0001-0010). What does a rewrite write?

Options considered (the agent's analysis when the question was asked):
- (A) The empty heading, as a new render does
  - pro: every ADR gets the same layout
  - con: the diff shows one new heading
- (B) No heading
  - pro: the diff shows only DoD changes
  - con: layout differs from a new render
Recommended: A
Answer: A (The empty heading, as a new render does)
Trade-off accepted: the diff shows one new heading

### A7: Where do we verify?

Options considered (the agent's analysis when the question was asked):
- (A) [cloud] e2e on a fixture repo and a real run on a copy of this repo (change one DoD item of ADR 0022, run adr, git diff); [ci] CI green
  - pro: no setup on your machine
  - con: no run on your WSL
- (B) A plus [nut-wsl] one real run
  - pro: real user environment
  - con: needs your time
Recommended: A
Answer: A ([cloud] e2e on a fixture repo and a real run on a copy of this repo (change one DoD item of ADR 0022, run adr, git diff); [ci] CI green)
Trade-off accepted: no run on your WSL

### A8: Which version and ADR number?

Options considered (the agent's analysis when the question was asked):
- (A) plugin 2.20.1 (patch, a fix) and ADR 0023
  - pro: matches the fix for #65 (2.18.1)
  - con: the new kept output field is a small feature
- (B) plugin 2.21.0 (minor) and ADR 0023
  - pro: counts the new output field as a feature
  - con: bigger bump for a fix
Recommended: A
Answer: A (plugin 2.20.1 (patch, a fix) and ADR 0023)
Trade-off accepted: the new kept output field is a small feature

### A9: Which test tiers?

Options considered (the agent's analysis when the question was asked):
- (A) unit (adr.test.mjs), e2e (adr-e2e.test.mjs, real CLI run twice over one file), fuzz (random Interface text with fences, ## lines, CRLF; kept byte for byte and adr-check passes)
  - pro: covers the merge edge cases
  - con: about 1 s more test time
- (B) unit and e2e only
  - pro: fewer tests
  - con: fence and CRLF cases untested
Recommended: A
Answer: A (unit (adr.test.mjs), e2e (adr-e2e.test.mjs, real CLI run twice over one file), fuzz (random Interface text with fences, ## lines, CRLF; kept byte for byte and adr-check passes))
Trade-off accepted: about 1 s more test time

### A10: Where does the merge live?

Options considered (the agent's analysis when the question was asked):
- (A) Inside renderAdr (pure): dod.mjs passes the old file text as previous
  - pro: pure code, unit tests need no files
  - pro: one module knows the ADR layout
  - con: renderAdr gets one more input
- (B) A separate pass in dod.mjs after the render
  - pro: renderAdr does not change
  - con: two modules know the layout; merge next to file I/O is harder to unit test
Recommended: A
Answer: A (Inside renderAdr (pure): dod.mjs passes the old file text as previous)
Trade-off accepted: renderAdr gets one more input

### A11: Do you approve the Interface on the board (splitSections, renderAdr previous/kept, dod.mjs adr "kept")?

Options considered (the agent's analysis when the question was asked):
- (A) Approve as shown
  - pro: TDD starts now
  - con: a later change needs a new approval
- (B) Change it (say what)
  - pro: fits your view
  - con: one more round
Recommended: A
Answer: A (Approve as shown)
Trade-off accepted: a later change needs a new approval

## Interface

```mermaid
flowchart LR
  cli["dod.mjs adr"] -->|"old file text, rewrite only"| r["renderAdr({..., previous})"]
  r --> s["splitSections: fence-aware"]
  s --> m["new render + old Interface body + extra sections"]
  m --> w["write ADR"]
  w --> o["JSON: kept"]
  p["parseAdr"] -->|"DoD heading outside fences"| s
```

- `splitSections(text)` (adr.mjs, new export). Input: ADR text, LF or CRLF. Output: `{ head, sections: [{ name, text }] }`; `text` is the lines under the heading up to the next heading line, joined by `\n` (a `\r` stays in its line). A `## ` line inside a ```` ``` ```` or `~~~` fence (closed by the same character, at least as long) is text. A fence never closed means no fence at all, so the generated headings still end each section. Lines in a leading `---` frontmatter block and a bare `## ` line are text, not sections. Errors: none; no `## ` heading gives `sections: []`.
- `renderAdr({ ..., previous })` -> `{ text, errors, kept }`. `previous`: the old ADR text, or undefined on a first render. The first filled old Interface body (an agent may add a second heading instead of filling the empty one) replaces the empty one, byte for byte. Each old section not named Context, Decision, Interface, Consequences or Definition of done follows Interface in its old order. `kept`: the carried section names in order; `[]` when none, on a first render, and with errors. A previous ADR with an empty or missing Interface gives the same text as a first render.
- `parseAdr(text)`: the DoD section starts at the first `## Definition of done` line outside a fence (a fenced example in Interface is text).
- `dod.mjs adr`: reads this slug's existing ADR as `previous`; the JSON output gains `"kept": [...]`. No new flag, no new error.

## Consequences

Trade-offs we accepted:

- Review finding (PR #76): one unclosed fence anywhere in the old file turns fence awareness off for the whole file (A3), so a fenced generated heading inside Interface then ends it early. Rare; `kept` and `git diff` show it.
- A1: hand-reorganized prose and a hand-edited title are still lost
- A2: a little more code and tests
- A3: fence tracking code
- A4: one more output field to keep stable
- A5: no off switch if the merge has a bug
- A6: the diff shows one new heading
- A7: no run on your WSL
- A8: the new kept output field is a small feature
- A9: about 1 s more test time
- A10: renderAdr gets one more input
- A11: a later change needs a new approval

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:530ec9635b78cd83 -->

- [ ] Keep (happy, fail, edge): when dod.mjs adr rewrites this slug's existing ADR, the text between ## Interface and the next ## heading is kept byte for byte (T1)
- [ ] Regen (happy, fail, edge): on a rewrite the title, Context, Decision, Consequences and the DoD section still come from dod.json, answers.md and questions.md (A1)
- [ ] Extra (happy, fail, edge): a ## heading that adr does not write (not Context, Decision, Interface, Consequences or Definition of done) is kept with its body, after Interface, in its old order (A2)
- [ ] Fence (happy, fail, edge): a ## line inside a ``` or ~~~ code fence does not end a kept section (A3)
- [ ] Kept (happy, fail, edge): the adr JSON output has "kept": the names of the kept sections in order ([] on a first render) (A4)
- [ ] Old (happy, fail, edge): an existing ADR with no ## Interface heading gets the empty heading on a rewrite (A6)
- [ ] Check (happy, fail, edge): after a rewrite that keeps a filled Interface, adr-check passes and the DoD hash is unchanged by the kept text (T2)
- [ ] Diff (happy, fail, edge): a real run on a copy of this repo: change one DoD item of ADR 0022, run dod.mjs adr; git diff shows only the DoD section and the Decision text changed, the Interface is unchanged (T3)
- [ ] Ci (happy, fail, edge): the pull request CI is green (A7)

- feature flag: none: a bug fix; the old loss is never wanted (A5)
- backward compat: a first render is unchanged; the output only gains the kept field; plugin 2.20.1, ADR 0023 (A8)
- non-goals: keeping hand edits to the title, Context, Decision or Consequences (A1)
- verify env: [cloud] e2e on a fixture repo and a real run on a copy of this repo; [ci] the pull request CI green (A7)
- test tiers: unit, e2e, fuzz (A9)
