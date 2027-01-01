---
name: zero-trust-review
description: "Principal-Staff-Engineer-level code review of the current branch diff against its target branch, using a 30-point production-hazard checklist (security, OOM, indexing, dual-writes, cancellation, async leaks, cache stampedes, K8s drains, LLM safeguards, feature-flag parity, test flakiness), tiered and cost-capped (quick/standard/deep). Cites every finding as a blob permalink on the review host (GitLab, GitHub, or any git host), emits applyable multi-line code suggestions for a given line range (\"suggest a fix for lines 42 to 58\"), and writes the report to the OS temp directory. Use for \"zero-trust review\", \"strict review\", \"grill this MR\", \"grill this PR\", \"principal engineer review\", \"production readiness review\", \"suggest a fix for lines X to Y\", or when a reviewer must assume nothing and protect production."
---

# Zero-Trust Review

Strict review of **only the branch diff against the target branch**. Assume nothing; ambiguity, omission and unstated assumptions are blockers until proven otherwise. A hazard in untouched code is **not** a finding unless the diff newly routes traffic through it; say so instead of padding.

It runs as an **execution graph** ([`graph.mjs`](./graph.mjs)) executed by [`workflow.js`](./workflow.js). The lead gathers facts with plain code ([`triage.py`](./triage.py)); the 30-point audit lives in [`checklist.md`](./checklist.md) and agents Read only their own points. Related: `code-review` (standards + spec), `security-review` (escalate a real point 6 or 7 flaw). This skill owns **production-hazard and test-integrity review**.

**Requires:** Node 22+ (`graph.mjs`, `workflow.js`), python3 (`triage.py`, stdlib only), git, and a sandbox for probes (macOS `sandbox-exec` built in, Linux `bwrap`, or docker via `ZT_SANDBOX_IMAGE`); with none, probes are `unverifiable` and never run bare. Optional: the host CLI (`glab` GitLab, `gh` GitHub) plus `jq`, to read CR metadata and post. Without one: git-only, report only. Per-host commands: [`hosts.md`](./hosts.md).

**Terms:** *change request (CR)* = a GitLab merge request (MR) or GitHub pull request (PR); *lead* = the main session; *driver* = a finding agent (`reviewer`, `gap-reviewer`); *navigator* = a verifying agent (`verifier-*`); *finding* = one defect; *cluster* = findings merged by `dedupe`, the unit verified.

Cost levers ([`runs.md`](./runs.md)): disjoint groups, gated points, plain-code dedupe, tiered verification, checkpoints, few agents. **Do not reach for `deep` or extra verifiers by reflex.** Blue/red (opt-in): [`probes.md`](./probes.md#bluered).

**Page language:** exit 3 means no HTML page yet: start the agent in `translator` with its `prompt` (no such agent: write the file in `translate`, in `REVIEW_PAGE_LANGUAGE`, default `th` in any chat), then run the same command again. Other documents stay English ([rule](../../rules/reply-style.md), ADR 0026).

**Reply style:** each technical term in English, then a short note in brackets in the user's language; ASD-STE100 sentences; Kigou layout ([rule](../../rules/reply-style.md)).

## Progress checklist

```
- [ ] 0 Triage: mode chosen, plan shown (confirm if > 25 agents)
- [ ] 1 Context: ticket, decisions, prior, scoped test + lint facts (host adapter below)
- [ ] 2 Run Workflow; read the compact return only
- [ ] 3 Cite permalinks (post only when asked); 3b suggestions
- [ ] 4 Report written to the temp dir, path printed, verdict set
```

## Modes

| Mode | Use when | Runs | Cost class |
|---|---|---|---|
| `quick` | < 150 source lines, <= 5 files | ONE reviewer, whole diff (35 calls); verifies critical/high only | ~3-6 agents |
| `standard` | default | reviewer per group, rolling pool of 6 (30 calls); full verification | ~10-20 agents |
| `deep` | > 1500 source lines, > 40 files, auth/payments/migrations, or asked | standard at effort high (45 calls) + test-auditor (scoped runs) + integration-probe (throwaway container; only if 13/18/21 fired) + opus critic + <= 3 gap reviewers | ~20-35 agents |
| `fast` | time matters, no auth/payments/migrations/security-critical code; opt-in | standard (30 calls) with a pool of 8, test groups folded to 3-8 (~1.5k lines each), ONE refuter per unit; no test-auditor, integration-probe, critic or gap reviewers | ~8-16 agents (planned) |

`triage.py` picks the mode (`standard` unless the quick or deep row matches; never `fast`); `--mode` overrides. Groups under 150 lines merge.

## Fast path (opt-in)

`triage.py --mode fast`; run `testprobe.mjs --flake 1`, `mutate.mjs --max 20 --budget 240 --rounds 1` and the lint concurrently, then the Workflow with `mode: "fast"` (recipe, trade-offs: [`probes.md`](./probes.md#fast-path)). **Not for** auth, payments, migrations or any change where a miss is costly: use `deep`.

## The graph

<!-- GENERATED:graph -->

```mermaid
graph TD
  triage["triage<br/>code"]
  probes["probes<br/>code"]
  reviewer["reviewer<br/>sonnet/medium · per group"]
  test-auditor["test-auditor<br/>sonnet/medium · gated"]
  integration-probe["integration-probe<br/>sonnet/medium · gated"]
  dedupe["dedupe<br/>code"]
  verifier-refute["verifier-refute<br/>sonnet/medium · per finding"]
  verifier-reproduce["verifier-reproduce<br/>sonnet/medium · per finding · gated"]
  defender["defender<br/>sonnet/medium · per finding · gated"]
  adjudicator["adjudicator<br/>opus/high · per finding · gated"]
  critic["critic<br/>opus/high · gated"]
  gap-reviewer["gap-reviewer<br/>sonnet/high · per gap · gated"]
  proofcheck["proofcheck<br/>code"]
  report["report<br/>code"]
  triage --> probes
  triage --> reviewer
  probes --> reviewer
  triage --> test-auditor
  probes --> test-auditor
  triage --> integration-probe
  probes --> integration-probe
  reviewer --> dedupe
  test-auditor --> dedupe
  integration-probe --> dedupe
  dedupe --> verifier-refute
  dedupe --> verifier-reproduce
  verifier-refute --> defender
  verifier-reproduce --> defender
  verifier-refute --> adjudicator
  verifier-reproduce --> adjudicator
  defender --> adjudicator
  adjudicator --> critic
  critic --> gap-reviewer
  gap-reviewer --> proofcheck
  proofcheck --> report
```

<!-- /GENERATED:graph -->

`node graph.mjs --check` fails on drift and prints the critical path; `--write` regenerates this diagram and the node table in `workflow.js`. Each node has its own model, effort and ponytail level. Protect: finders never wait on each other; verifiers hang off `dedupe`, never a reviewer; `verifier-reproduce` runs beside `verifier-refute`.

## Lead-only rule

The lead only coordinates (triage, facts, Workflow launch, report). It never reviews inline, reads the whole diff or re-verifies a finding itself; a one-line fix it fully understands is the only exception. Its context is re-billed each turn: use a fresh session; never paste raw agent output.

## The lead gathers deterministic facts

| Fact | Command (lead, ONCE) |
|---|---|
| `git diff --stat`, groups, points, mode, drift | `python3 triage.py --base origin/<target>` after `git fetch -q origin <target>` (a stale local base yields thousands of false files) |
| Changed tests, run for real | `node $SK/testprobe.mjs --repo . --base origin/<target> --head HEAD --scratch $SCRATCH/probe --cmd 'pytest -q {file}'` (pass-after, fail-before, flake; [`probes.md`](./probes.md)); never the whole suite |
| Mutants on the changed lines | `mutate.mjs`, same flags (+ `--kill-exits 1` for pytest): a surviving mutant is a test gap with a citable run |
| Lint | the project's linter on the changed files only, e.g. `pre-commit run --files <changed>`, `eslint <changed>`; never whole-repo (`--all-files`, `npm run lint`) |

Run probes and lint concurrently. Prepend the probe and mutation `summary` and one lint line to `facts` and pass it **verbatim** (reviewers see the first ~800 chars). Agents judge these facts; they never re-run them.

## Driver/navigator contract for review

The reviewer is the **driver**: it files findings for its group's points, told an independent navigator will try to refute each. Verifiers are **navigators**, always separate nodes: a model cannot grade its own finding. A navigator gets the finding and the same repo/diff facts, never another navigator's verdict; only the opus adjudicator sees both, and only on a split. Hard fence: findings only in the group's files, repo read-only, probes in `git archive` copies run only through the sandbox. One unit, one deliverable.

## Verification policy

| Severity | Verification | Cap |
|---|---|---|
| critical / high | `verifier-refute` + `verifier-reproduce` in parallel; `adjudicator` (opus) only if one says real and the other not | 25 each, 20 |
| medium | ONE `verifier-refute`; `verifier-reproduce` only on partial / unverifiable / null | 15 |
| low | no agent (~45k tokens each): `proofcheck.mjs` re-checks the finding's quote against the real code | - |
| nit | never verified: `unverified-nit` | - |

`quick` verifies critical/high only; each group verifies as soon as its review lands, in one rolling pool of 6 agents (8 in `fast`), no waves. **No guessing:** a medium+ needs a proof that ran, was read or was measured (`executed|read|log|metric|trace`), else it is `unproven`; `proofcheck` re-verifies every ref and quote ([`probes.md`](./probes.md)). Nothing >= medium: no verifier runs (`EARLY EXIT`). Dedupe is plain code: same file, lines within 3, similar title -> one cluster at the highest severity.

## Resilience

- The harness kills an agent silent for ~180 s and a retry restarts from zero, so every reviewer and auditor **checkpoints** through `note.mjs`; a dead or null agent is retried once, pointed at its checkpoint and dying note. Repo code runs only through `sandbox-run.mjs`. The run folder `$RUN` (status, tips, notes, ledgers, board, postmortem; all untrusted data) is in [`probes.md`](./probes.md).
- A **null result is never "no issues"**: it lands in `notReviewed` or is marked `unverified`; a non-empty `notReviewed` rules out `APPROVE`.
- **Resume** with `Workflow({ name, resumeFromRunId })` (or `scriptPath`, as you started it); completed agents come back cached only if their prompts are byte-identical, so keep `args` unchanged. Check the ck files first: half-done units hold findings.

- **Escalate:** re-run `deep` when a critical/high you will block on survives, or `notReviewed` stays non-empty after a resume. A different-probe `verifier-reproduce` only for a critical you BLOCK on.

## Tiering and iteration

Each node carries a tier (T0 code, T2 sonnet, T3 opus); table and rules R1-R6 are in [`tiering.md`](./tiering.md). Models, efforts and caps start as a guess: after each run append the line from `node measure.mjs <transcriptDir>` to [`runs.md`](./runs.md) and move one node only from those numbers. The critical path is the wall-clock floor; remove an edge to shorten it. Evals: [`evals.json`](./evals.json).

## Voice

Everything that reaches the review host and the report reads as this engineer's own review: direct, technical, specific. Never name, hint at or apologize for being an AI, model, assistant, bot or "automated" review. Read [`voice.md`](./voice.md) first.

## Step 0 — Triage

```bash
SK=${SK:-$HOME/.claude/skills/zero-trust-review}; CTX=$(mktemp -d)   # SK must be an absolute path
RUN=$(node $SK/note.mjs activate --name "$(basename "$PWD")-$(git rev-parse --short=8 HEAD)")   # private run dir in the OS temp dir + per-user marker. Tell the user: tail -f $RUN/status.jsonl
# host CLI -> $CTX/cr.json, set TARGET + SHA (glab mr view --output json | gh pr view --json ...); see hosts.md
TARGET=${TARGET:-main}; git fetch -q origin "$TARGET"
python3 $SK/triage.py --base "origin/$TARGET" --diff-dir "$RUN/diff" > "$CTX/triage.json"   # one patch per group: reviewers Read it instead of many git calls
node $SK/graph.mjs --plan <mode> <groups> 0 1 5 30   # args after mode: groups, expected critical, high, medium, low
```

Show the user a short summary (mode, groups with lines, fired vs skipped points, drift) and the plan. **Over 25 planned agents: confirm first** ([cap](./probes.md#agent-cap)). `--force-all` fires every gated point.

## Step 1 — Gather context

Only what agents cannot get themselves: the ticket (Jira, GitHub Issue, Linear, ...) or CR description saved to `$SCRATCH/ticket.md` (`ticket`; a missing one is itself a point-1 finding, review anyway); author-declared decisions to challenge (`decisions`, <= 1.5 KB); an earlier review to re-verify (`prior`, <= 1 KB); the probe summary and lint line for `facts`. Never read the diff yourself.

## Step 2 — Run

`mode: "plan"` (+ `as`) is a dry run: plan and prompt sizes, no agent spawned. Then:

```
Workflow({ name: "pnnutkung-skills:zero-trust-review", args: { ...triageJson, repo, sha, scratch, runDir: RUN, skillDir, ticket, decisions, prior, mode } })
```

An install without the plugin (the tool does not know the name): `scriptPath: "<skillDir>/workflow.js"` in place of `name`. Never read `workflow.js` or paste it into the call.

Then write the return's `boardMd` and `postmortemMd` verbatim to `$RUN/board.md` and `$RUN/postmortem.md` (the postmortem tells the next run what to do and not do). **Step 2b, no guessing:** save the return as `$RUN/return.json`, run `node $SK/proofcheck.mjs --ret $RUN/return.json --repo . --head <sha> --run $RUN`, and report from its adjusted clusters; it writes `$RUN/evidence.md` and `verified.json`. After Step 4 and any posting, `node $SK/note.mjs deactivate`.

`scratch` = the session scratchpad; `sha` defaults to triage `head`; agents Read their points from `checklist.md`. Read the **compact return** only: `{mode, counts, stats, notReviewed, clusters[{id,status,severity,file,startLine,endLine,points,anchorable,title,hazard,failureScenario,suggestedFix,replacement?,verdicts}], notApplicable, questions, unverified}`. Confirmed critical/high -> Critical Blockers; refuted -> one line; out-of-scope -> refactor CR; unverified/disputed -> Grilling as questions, never as facts.

## Step 3 — Point out the code on the review host

Cite each finding as `path:line` | permalink pinned to the reviewed SHA | finding. **Do not post** until the user asks to comment on the CR. `ZT_POST_GUARD=1` enforces it ([`posting.md`](./posting.md)). Before citing or posting, Read [`posting.md`](./posting.md): permalink format per host, anchorable or not, one inline comment per finding, voice.

## Step 3b — Suggest the fix for a line range, do not describe it

A mechanical fix is an **applyable suggestion block**, not prose; judgment calls stay prose. The reviewer's `replacement` is the block body (the lead writes no code). Before posting or reporting one, Read [`suggestions.md`](./suggestions.md): fence per host, span cap, verbatim lines, new side only.

## Step 4 — Write the report to the OS temp directory

Follow [`report.md`](./report.md): the path, the 8 sections and the verdict rule. Then `node "$SK/report-page.mjs" <report>` writes its HTML page next to it (`page`, ADR 0025; `ZT_REVIEW_HTML_ENABLED=false`: none); give the user that page, as an Artifact when the host has one. Print the report's absolute path as the last line.
