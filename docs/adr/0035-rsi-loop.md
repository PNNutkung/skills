---
touches:
  - "evals/**"
  - "tools/exam/**"
  - ".claude/settings.json"
  - ".claude/hooks/exam-guard*.mjs"
  - ".github/workflows/exam-lock.yml"
  - "docs/adr/**"
dod: rsi-loop
---
# 35. An exam for the skills, and a lock on it (RSI loop, PR 1)

Date: 2026-12-23
Status: Accepted

## Context

### Why

retro proposes changes to skills, but no number shows if a change made a skill better or worse

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| skills with an eval that really runs | 0 of 14 | 14 of 14 | Cases, Hidden, Run, Baseline |
| skills damaged on purpose that the exam catches | 0 of 5 (no exam) | 5 of 5 | Catch |

### If we do nothing

skills keep growing (78 KB to 142 KB in one month) and nobody knows which rule helps, so each session pays for text that may do nothing

### How we know

- O1 (skills with an eval that really runs): Cases, Hidden, Run, Baseline in docs/verify/rsi-loop.md
- O2 (skills damaged on purpose that the exam catches): Catch in docs/verify/rsi-loop.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: What may the agent change by itself?

Context: source: your message: "the proposer is an agent that adjusts the proposer or retro itself; I approve"
Options considered (the agent's analysis when the question was asked):
- (A) skills, rules, prompts, and also the proposer and retro, from the first run; you approve every PR
  - pro: this is what you wrote
  - pro: the loop can fix its own weak points
  - con: a bad proposer change shows only in later proposals, so it needs its own check (Q4)
- (B) skills and rules first; proposer and retro after 5 loop PRs were merged with no revert
  - pro: easier to see what caused a result
  - con: not recursive in the first weeks
Recommended: A, it matches your words, and you still approve every PR
Answer: A (skills, rules, prompts, and also the proposer and retro, from the first run; you approve every PR)
Trade-off accepted: a bad proposer change shows only in later proposals, so it needs its own check (Q4)

### A2: Where does the loop live?

Context: source: the plugin in this repo ships to every user; your message says "the dev of this skill"
Options considered (the agent's analysis when the question was asked):
- (A) inside this repo only (.claude/skills/improve and tools/), not in the plugin; no flag, because users never get it
  - pro: no change for plugin users, so backward compatible
  - pro: smaller work
  - con: other repos cannot use it yet
- (B) a new skill in the plugin, off by default
  - pro: any repo can use it
  - con: much more work before we know that the loop helps
Recommended: A, prove it on this repo first; we can ship it later
Answer: A (inside this repo only (.claude/skills/improve and tools/), not in the plugin; no flag, because users never get it)
Trade-off accepted: other repos cannot use it yet

### A3: Which tool runs the eval?

Context: source: 57 cases sit in evals.json in 10 of 14 skills, but no script runs them. I tested `claude plugin eval` today and it works
Options considered (the agent's analysis when the question was asked):
- (A) `claude plugin eval` (official) plus a small script of ours that runs old and new and compares them
  - pro: tested today: a good skill got 1.0, a copy with its rules cut out got 0.5
  - pro: isolated runs, a cost cap and JSON output already exist
  - con: it has no old-vs-new mode and no held-out set, so we write those
  - con: our 57 cases need a new format
- (B) our own runner that reads evals.json
  - pro: no format change
  - con: we must build isolation, cost caps and graders ourselves
Recommended: A, the hard parts exist already, and the test today showed that it catches a damaged skill
Answer: A (`claude plugin eval` (official) plus a small script of ours that runs old and new and compares them)
Trade-off accepted: it has no old-vs-new mode and no held-out set, so we write those; our 57 cases need a new format

### A4: What counts as "better"?

Context: source: your message: "if better and no regression, then merge"; papers show that a gain on known cases is often lost on new ones (arXiv 2609.39148: only 5 of 21 kept all of it)
Options considered (the agent's analysis when the question was asked):
- (A) two ways to pass. Add: the score on practice cases goes up by more than the noise, and held-out does not go down. Cut: scores stay the same and the text gets shorter. In both, no single case that always passed may now fail. 3 runs per case. A proposer or retro change must also find the known problems in saved old signals at least as well as before
  - pro: stops lucky results
  - pro: shorter text can win too
  - con: some small real gains will be refused
- (B) one total score from quality, tokens and size
  - pro: one number, easy to plot
  - con: a big saving can hide a quality loss
Recommended: A, a total score can hide a regression, and you asked for none
Answer: A (two ways to pass. Add: the score on practice cases goes up by more than the noise, and held-out does not go down. Cut: scores stay the same and the text gets shorter. In both, no single case that always passed may now fail. 3 runs per case. A proposer or retro change must also find the known problems in saved old signals at least as well as before)
Trade-off accepted: some small real gains will be refused

### A5: Where do we keep the held-out set (the hidden exam)?

Context: source: this repo is public, and every agent that works here can read all of it
Options considered (the agent's analysis when the question was asked):
- (A) a new private repo that is not attached to this project; the gate gives back only the total score, not the case text
  - pro: the proposer cannot see the cases in its session
  - pro: history and versions like any repo
  - con: you must approve the new repo
  - con: an agent on your own computer with your GitHub login could still open it, so a hook must refuse it too
- (B) in this repo, in a folder that a hook protects from edits
  - pro: simple
  - con: agents can read it, and so can everyone
Recommended: A, forbidding edits is not enough; reading the exam also spoils it
Answer: A (a new private repo that is not attached to this project; the gate gives back only the total score, not the case text)
Trade-off accepted: you must approve the new repo; an agent on your own computer with your GitHub login could still open it, so a hook must refuse it too

### A6: How do we stop the agent from editing eval, gate or held-out?

Context: source: your guardrail 1. Today the main branch needs 0 approvals, and the agent uses your GitHub account, so GitHub cannot tell you apart
Options considered (the agent's analysis when the question was asked):
- (A) a hook refuses the edit in the session, and a CI check, run from the main version, fails a PR that changes a skill and a protected file together; eval changes go in their own PR
  - pro: no new account
  - pro: the PR cannot change the check that judges it
  - con: CI turns red, but whoever can merge as you could still merge
- (B) A, plus a separate GitHub account for the agent and your required review on protected files
  - pro: GitHub itself blocks the merge
  - con: you must set up an account and change how all threads push
Recommended: A, it works from day one with no setup by you; B can follow
Answer: A (a hook refuses the edit in the session, and a CI check, run from the main version, fails a PR that changes a skill and a protected file together; eval changes go in their own PR)
Trade-off accepted: CI turns red, but whoever can merge as you could still merge

### A7: Where does the gate run, and who pays?

Context: source: each eval run is a real model call. My small case cost about $0.06 per run
Options considered (the agent's analysis when the question was asked):
- (A) GitHub Actions, started by hand or by the loop, only for branches of this repo, with a key that has a spending limit
  - pro: the agent cannot change the result
  - pro: results stay in the PR
  - con: you must create a key and store it as a secret
  - con: it costs money: about $8 per round for small cases, more for big skills (an estimate)
- (B) a separate Claude session on your plan
  - pro: no key to create
  - con: an agent writes the result down, so trust is lower
  - con: it uses your plan's limit
Recommended: A, the gate is only worth having if the proposer cannot touch its result
Answer: B (a separate Claude session on your plan)
Trade-off accepted: an agent writes the result down, so trust is lower; it uses your plan's limit

### A8: Which signals does the proposer read?

Context: source: your list: transcripts, PR comments, failed CI, work that people had to fix. The retro skill collects the first three today
Options considered (the agent's analysis when the question was asked):
- (A) all four. We add "a person fixed it after the agent". Transcripts are read only during a retro, and only a short redacted finding is kept
  - pro: covers your list
  - pro: reuses the retro skill
  - con: cloud transcripts vanish with the container, so a retro that is skipped loses its signal
- (B) only PR comments, CI and fixes; no transcripts
  - pro: no private text at all
  - con: misses the moments when you corrected the agent in chat
Recommended: A, your corrections in chat are the best signal that we have
Answer: A (all four. We add "a person fixed it after the agent". Transcripts are read only during a retro, and only a short redacted finding is kept)
Trade-off accepted: cloud transcripts vanish with the container, so a retro that is skipped loses its signal

### A9: When does the loop run?

Context: source: 31 retro rows in about one month, so there is new signal every week
Options considered (the agent's analysis when the question was asked):
- (A) weekly, and also when you ask; it stops by itself when there is no new signal
  - pro: at most one PR a week to read
  - pro: enough signal per round
  - con: a problem can wait up to 7 days
- (B) after every merge
  - pro: fast reaction
  - con: about one PR for each PR, and little signal in each
- (C) only when you ask
  - pro: full control
  - con: it is easy to forget, then the loop stops
Recommended: A, it fits the amount of signal and your reading time
Answer: A (weekly, and also when you ask; it stops by itself when there is no new signal)
Trade-off accepted: a problem can wait up to 7 days

### A10: What is the limit of one round?

Context: source: your guardrail 3: rounds per run, tokens and diff size
Options considered (the agent's analysis when the question was asked):
- (A) at most 3 candidates, 1 PR, 1 skill or rule file, 60 changed lines, $20 of eval; at a limit the round stops and reports
  - pro: a PR you can read in a few minutes
  - pro: a single cause for each result
  - con: a big redesign does not fit and goes through the normal workflow
- (B) at most 5 candidates, 3 PRs, 200 changed lines, $60
  - pro: faster change
  - con: harder to review, and harder to see what helped
Recommended: A, small steps are easy to judge and to revert; we can raise the numbers later
Answer: A (at most 3 candidates, 1 PR, 1 skill or rule file, 60 changed lines, $20 of eval; at a limit the round stops and reports)
Trade-off accepted: a big redesign does not fit and goes through the normal workflow

### A11: How do we stop the skills from growing?

Context: source: your guardrail 4. In one month SKILL.md text grew from 78 KB (6 skills) to 142 KB (14 skills), and rules from 8 KB to 49 KB. Today only each file has a cap, not the total
Options considered (the agent's analysis when the question was asked):
- (A) every 3rd round is a "cut" round: remove one rule, run the eval, and propose the cut if the score holds. Also a cap on the total that can only go down unless you approve
  - pro: proves which rules do nothing
  - con: a rule with no eval case looks useless, so such a rule may only be reported, not cut
- (B) only a cap on the total: add one line, remove one line
  - pro: simple, no extra eval cost
  - con: it does not show which line is safe to remove
Recommended: A, the eval can answer which rule is dead; a cap alone cannot
Answer: A (every 3rd round is a "cut" round: remove one rule, run the eval, and propose the cut if the score holds. Also a cap on the total that can only go down unless you approve)
Trade-off accepted: a rule with no eval case looks useless, so such a rule may only be reported, not cut

### A12: Who writes new eval cases, and when?

Context: source: your guardrails 1 and 5 pull against each other: the set must be refreshed, but the agent may not edit it
Options considered (the agent's analysis when the question was asked):
- (A) each month a separate session, not the proposer, drafts cases from real failures. You approve each one. New cases go to held-out, and the oldest held-out cases move to the practice set
  - pro: cases come from real problems
  - pro: you keep control
  - con: about 5 to 10 cases a month for you to read
- (B) you write every case
  - pro: the cleanest split
  - con: much work for you, so it may stop
Recommended: A, you approve, but you do not have to write
Answer: A (each month a separate session, not the proposer, drafts cases from real failures. You approve each one. New cases go to held-out, and the oldest held-out cases move to the practice set)
Trade-off accepted: about 5 to 10 cases a month for you to read

### A13: Where does the LLM Wiki (the memory of the loop) live?

Context: source: your question on memory. The pattern is raw sources, Markdown pages that the LLM writes, and rules for them. Today the project memory is a list of notes outside git
Options considered (the agent's analysis when the question was asked):
- (A) docs/wiki/ in this repo, changed by PR: an index, a log, pages per topic, and one page per experiment (tried, score, kept or not). A check finds dead links, claims with no source, and old pages. No private text. The project memory stays for your preferences and thread state
  - pro: reviewed and revertable like code
  - pro: every agent and tool can read it
  - con: public, so a check for private text is needed
- (B) a private repo
  - pro: private notes are possible
  - con: one more repo to attach to each session
- (C) the GitHub Wiki tab
  - pro: ready to use
  - con: no PR and no review, so guardrail 2 does not hold
Recommended: A, it gives you review and revert with no new system; held-out text never goes there
Answer: A (docs/wiki/ in this repo, changed by PR: an index, a log, pages per topic, and one page per experiment (tried, score, kept or not). A check finds dead links, claims with no source, and old pages. No private text. The project memory stays for your preferences and thread state)
Trade-off accepted: public, so a check for private text is needed

### A14: What is a "version", and how do we roll back?

Context: source: your guardrail 2. Today the plugin has one version (2.33.0) and each PR becomes one commit
Options considered (the agent's analysis when the question was asked):
- (A) one loop PR = one commit = one plugin version, and the eval result file names the commit and a hash of each skill. If a later eval shows a drop, the loop opens a revert PR and you approve it
  - pro: uses what we have
  - pro: each score points to exact text
  - con: a revert waits for you
- (B) also a version number in each SKILL.md
  - pro: easy to see per skill
  - con: one more number to keep correct in 14 files
Recommended: A, the hash gives a version per skill for free
Answer: A (one loop PR = one commit = one plugin version, and the eval result file names the commit and a hash of each skill. If a later eval shows a drop, the loop opens a revert PR and you approve it)
Trade-off accepted: a revert waits for you

### A15: In what order do we build it?

Context: source: your message: eval matters most, and guardrails must exist from day one
Options considered (the agent's analysis when the question was asked):
- (A) PR 1: eval, baseline, held-out and the lock. PR 2: the gate, old against new, with budget. PR 3: signals, proposer and wiki. PR 4: cut rounds and refresh
  - pro: nothing proposes a change before the exam and the lock exist
  - con: the first automatic proposal comes only in PR 3
- (B) a thin version of all parts in one PR for one skill, then widen
  - pro: you see the full loop early
  - con: the lock and the gate would be thin just when they matter
Recommended: A, it follows your order: measure first, then change
Answer: A (PR 1: eval, baseline, held-out and the lock. PR 2: the gate, old against new, with budget. PR 3: signals, proposer and wiki. PR 4: cut rounds and refresh)
Trade-off accepted: the first automatic proposal comes only in PR 3

### A16: Which result tells us that this work succeeded?

Context: source: today: 0 skills with an eval that runs; 110 approved retro proposals and no number that shows if they helped
Options considered (the agent's analysis when the question was asked):
- (A) PR 1: 14 of 14 skills have cases that run, and the gate catches 5 of 5 skills that we damage on purpose. After 4 weekly rounds: every merged loop PR has a before and after score, and the total text is not bigger than at the start
  - pro: tests the exam itself, not only the skill
  - con: we need about a month to see the second half
- (B) only the 5 skills that you use most, same checks
  - pro: cheaper and faster
  - con: the other 9 can get worse and nobody sees it
Recommended: A, a change in one skill can hurt another, so each skill needs at least a small exam
Answer: A (PR 1: 14 of 14 skills have cases that run, and the gate catches 5 of 5 skills that we damage on purpose. After 4 weekly rounds: every merged loop PR has a before and after score, and the total text is not bigger than at the start)
Trade-off accepted: we need about a month to see the second half

### A17: How do we trust a score that an agent writes down?

Context: source: you chose Q7 B: the gate runs in a separate Claude session, not in GitHub Actions. That session is an agent too
Options considered (the agent's analysis when the question was asked):
- (A) the gate session runs one fixed script and may not change any skill. The script saves the full raw output and the commit hash in the private repo; the PR gets a short table. A check reads the table and refuses it when the hash is not the PR's newest skill text
  - pro: an old score cannot be used for new text
  - pro: you can open the raw output
  - con: an agent that cheats on purpose could still write a false file; this stops mistakes, not a determined cheat
- (B) A, and you run the same script on your computer for one PR in four, chosen at random
  - pro: a false score would be found
  - con: about 10 minutes of your time each month, and Claude Code on your computer
Recommended: A, the raw output and the hash stop the likely errors, and you still approve each PR; B can be added if a score ever looks strange
Answer: A (the gate session runs one fixed script and may not change any skill. The script saves the full raw output and the commit hash in the private repo; the PR gets a short table. A check reads the table and refuses it when the hash is not the PR's newest skill text)
Trade-off accepted: an agent that cheats on purpose could still write a false file; this stops mistakes, not a determined cheat

### A18: Who makes the private repo and its first hidden cases?

Context: source: you chose Q5 A: a new private repo for the held-out set
Options considered (the agent's analysis when the question was asked):
- (A) I create PNNutkung/skills-exam as a private repo. A separate session writes the hidden cases, and you approve them on a page
  - pro: almost no work for you
  - pro: this thread does not see the cases
  - con: you must read about 28 short cases once
- (B) you create the repo, and the separate session fills it
  - pro: you control the settings yourself
  - con: one more manual step before we can start
Recommended: A, choosing A is also your approval to create that one private repo
Answer: A (I create PNNutkung/skills-exam as a private repo. A separate session writes the hidden cases, and you approve them on a page)
Trade-off accepted: you must read about 28 short cases once

### A19: Which model takes the exam?

Context: source: `claude plugin eval` used claude-sonnet-5-6 in my test, because I named no model. The same case cost $0.06 per run on Sonnet and $0.12 on Opus 5.6, and both passed
Options considered (the agent's analysis when the question was asked):
- (A) the model that you use for real work (Opus 5.6), with the name fixed; a new model means a new baseline first
  - pro: measures what you really get
  - con: about 2 times the usage of Sonnet
- (B) Sonnet 5.6 for all runs
  - pro: cheaper, so more runs
  - con: a skill could get better for Sonnet and worse for the model you use
Recommended: A, we want better skills for your real work, and a round still fits in $20 at list price (my estimate is about $16)
Answer: A (the model that you use for real work (Opus 5.6), with the name fixed; a new model means a new baseline first)
Trade-off accepted: about 2 times the usage of Sonnet

### A20: How big is one exam case?

Context: source: some skills run for an hour with many agents (paired-agent-tdd, zero-trust-review). The median retro row used 56 million tokens
Options considered (the agent's analysis when the question was asked):
- (A) small cases: one decision each, at most 15 turns, on a tiny sample repo (example: does it ask before it guesses?). Each skill gets 3 practice and 2 hidden cases
  - pro: cheap and quick
  - pro: a failure points to one rule
  - con: does not see problems that appear only in a long run; retro and signals must catch those
- (B) small cases, plus one full run per big skill each month
  - pro: sees long-run problems too
  - con: one full run can use more than all small cases together
Recommended: A, we need many cheap repeats first; a monthly full run can come after PR 4
Answer: A (small cases: one decision each, at most 15 turns, on a tiny sample repo (example: does it ask before it guesses?). Each skill gets 3 practice and 2 hidden cases)
Trade-off accepted: does not see problems that appear only in a long run; retro and signals must catch those

### A21: What if the gate cannot finish?

Context: source: the gate uses your plan, so it can hit the usage limit. Two rounds could also start at the same time
Options considered (the agent's analysis when the question was asked):
- (A) not a pass. A partial result, an empty case folder or a missing private repo all stop the round with a clear message; the next run does only the missing cases. A second round started at the same time is refused
  - pro: safe by default
  - con: a round can be late by a few hours
- (B) use the cases that did finish, if at least 80% are done
  - pro: fewer delays
  - con: the missing 20% may hold the regression
Recommended: A, a late round costs little, but a false pass spoils the baseline
Answer: A (not a pass. A partial result, an empty case folder or a missing private repo all stop the round with a clear message; the next run does only the missing cases. A second round started at the same time is refused)
Trade-off accepted: a round can be late by a few hours

### A22: Where do we test this work, and how?

Context: source: each definition of done needs a place to verify and the kinds of test
Options considered (the agent's analysis when the question was asked):
- (A) CI: unit, integration, end-to-end and fuzz tests with a fake `claude` program, no model cost. Cloud container: one real run for each PR, with 5 skills that we damage on purpose. [cloud] and [ci] are the two booked places
  - pro: free in CI
  - pro: real proof before each merge
  - con: the fake program can differ from the real one, so the real run is needed at each PR
- (B) A, and also one real run on your computer (WSL)
  - pro: shows that it works for you locally
  - con: needs your time in every PR
Recommended: A, the loop runs in the cloud, so the cloud is the place that must work
Answer: A (CI: unit, integration, end-to-end and fuzz tests with a fake `claude` program, no model cost. Cloud container: one real run for each PR, with 5 skills that we damage on purpose. [cloud] and [ci] are the two booked places)
Trade-off accepted: the fake program can differ from the real one, so the real run is needed at each PR

### A23: What do we leave out?

Context: source: your message does not list limits; a loop like this can grow without end
Options considered (the agent's analysis when the question was asked):
- (A) no automatic merge; no other repos; no training of models; no NixOS; no change to the 57 old cases, which stay until new cases replace them; no dashboard, only a table in the wiki
  - pro: small and clear
  - con: you read numbers in a table, not in a chart
- (B) the same list, but with a chart page of scores over time
  - pro: easy to see the trend
  - con: more work before there is any data to show
Recommended: A, a chart is useful only after some weeks of data
Answer: A (no automatic merge; no other repos; no training of models; no NixOS; no change to the 57 old cases, which stay until new cases replace them; no dashboard, only a table in the wiki)
Trade-off accepted: you read numbers in a table, not in a chart

### A24: What happens if we do not do this?

Context: source: every definition of done needs the cost of doing nothing, from you and not from me
Options considered (the agent's analysis when the question was asked):
- (A) skills keep growing (78 KB to 142 KB in one month) and nobody knows which rule helps, so each session pays for text that may do nothing
  - pro: rests on numbers that we measured
  - con: it does not say how much time you lose
- (B) no clear cost today; this is an investment for later
  - pro: honest if you feel no pain now
  - con: a weaker reason when we choose between this and other issues
Recommended: A, the growth is measured, and it goes on with each PR
Answer: A (skills keep growing (78 KB to 142 KB in one month) and nobody knows which rule helps, so each session pays for text that may do nothing)
Trade-off accepted: it does not say how much time you lose

### A25: Is this definition of done for PR 1 right?

Context: source: your answers Q1 to Q24; I wrote them as 14 items on the DoD page
Options considered (the agent's analysis when the question was asked):
- (A) yes, build PR 1 with these 14 items
  - pro: work can go on to the design
  - con: a later change needs a new check of the list
- (B) change something, I write it in the note
  - pro: the list fits what you want
  - con: one more round before the build
Recommended: A, every item comes from one of your answers
Answer: A (yes, build PR 1 with these 14 items)
Trade-off accepted: a later change needs a new check of the list

### A26: How much do we spend on the first baseline?

Context: source: Q10 limits a normal round to $20. The baseline is a one-time run over all 14 skills: 70 cases, 3 runs each, 210 runs. One small run on Opus 5.6 cost $0.12 at list price
Options considered (the agent's analysis when the question was asked):
- (A) one full run, about $25 at list price (my estimate), stop at $40; then repeat only the cases that did not give the same result 3 times
  - pro: the start score covers all skills
  - pro: shows which cases are unstable
  - con: uses a visible part of your plan's limit once
- (B) stay under $20 for each day, and spread the baseline over 2 or 3 days
  - pro: less risk to hit the limit while you work
  - con: PR 1 takes longer
Recommended: A, it is a one-time cost, and a run that hits the limit can go on later with only the missing cases
Answer: A (one full run, about $25 at list price (my estimate), stop at $40; then repeat only the cases that did not give the same result 3 times)
Trade-off accepted: uses a visible part of your plan's limit once

### A27: Which design runs the exam?

Context: source: step 3 of your process: you choose from 2 or 3 designs before the code. My test today used design A by hand, and it worked
Options considered (the agent's analysis when the question was asked):
- (A) build a temporary folder for each run: the skill text from any commit, plus the practice and hidden cases, then run the exam there
  - pro: the old and the new text get the same exam
  - pro: hidden cases never enter the repo folder
  - con: a little more code
- (B) run in the repo folder itself, and copy the hidden cases in for the run
  - pro: less code
  - con: a hidden case can be committed by mistake
  - con: an old commit has no new cases, so old and new are hard to compare
Recommended: A, it keeps the exam secret and makes the compare fair
Answer: A (build a temporary folder for each run: the skill text from any commit, plus the practice and hidden cases, then run the exam there)
Trade-off accepted: a little more code

### A28: May the sample be in the text of the case, and not in a sample repo?

Context: source: Q20 says "on a tiny sample repo". In 14 first trials the agent could read files, and 12 damaged skills still passed, because the agent found the answer in the scripts of the skill
Options considered (the agent's analysis when the question was asked):
- (A) the sample is in the prompt, and the case may use only the Skill tool
  - pro: the score depends on the skill text only
  - con: does not test how the agent reads a real repo
- (B) keep a sample repo for each case
  - pro: closer to real work
  - con: the agent can read other files, so the score does not measure the skill text
Recommended: A, with files to read the exam found only 2 of 14 damaged skills
Answer: A (the sample is in the prompt, and the case may use only the Skill tool)
Trade-off accepted: does not test how the agent reads a real repo

### A29: Does one failed run count as a worse skill?

Context: source: the independent review of PR #122; 3 runs a case can differ by chance when the text did not change
Options considered (the agent's analysis when the question was asked):
- (A) a score must move by more than one failed run, and by more than the noise
  - pro: no false alarm from one bad run
  - con: a damage that fails only one run is not found
- (B) any fall is worse
  - pro: finds the smallest damage
  - con: an unchanged skill can be called worse
Recommended: A, one failed run happens by chance
Answer: A (a score must move by more than one failed run, and by more than the noise)
Trade-off accepted: a damage that fails only one run is not found

### A30: Does the score count only the runs that passed?

Context: source: the first real exam found 4 of 5 damaged skills; the damaged mutation skill failed half of the runs of one case and still got part of the points
Options considered (the agent's analysis when the question was asked):
- (A) count only the runs that passed; a run that is partly right is a failed run
  - pro: the same unit as the rule of Q29, and the raw results stay valid
  - con: does not show how much of an answer was right
- (B) keep the points for partly right runs, and accept 4 of 5
  - pro: nothing changes
  - con: misses the target of 5 of 5
- (C) use another damage in place of the fifth
  - pro: quick
  - con: the weak point of the score stays
Recommended: A, it fits the rule that more than one failed run is worse
Answer: A (count only the runs that passed; a run that is partly right is a failed run)
Trade-off accepted: does not show how much of an answer was right

## Interface

PR 1 adds a tool of this repo in `tools/exam/`. It is not in the plugin manifest. The gate of PR 2 and the loop of PR 3 call the same commands.

```mermaid
flowchart LR
  git["skills/ and rules/ of commit X"] --> build[temporary folder]
  practice["evals/: practice cases"] --> build
  hidden["skills-exam/cases: hidden cases"] --> build
  build --> eval["claude plugin eval, 3 runs per case"]
  eval --> raw["skills-exam/results/X: raw output"]
  eval --> table["score table: commit, skill hashes, model"]
  table --> compare["exam.mjs compare"]
  baseline["tools/exam/baseline.json"] --> compare
```

**Files**

| Path | What it is |
|---|---|
| `evals/<skill>/<case>/` | practice cases in the `claude plugin eval` format (`prompt.md`, `graders/*.md`); the sample is in the prompt, and the agent has only the Skill tool |
| `tools/exam/settings.json` | `model`, `runsPerCase` 3, `maxTurns` 15, `practiceMin` 3, `hiddenCount` 2, `costMaxUsd` 20, `examRepo`, `judged` globs, `locked` globs |
| `tools/exam/baseline.json` | the start scores |
| `tools/exam/damage.json` | 5 damages: a skill file, the text to cut, and the id |
| `skills-exam/cases/<skill>/<case>/` | hidden cases (private repo) |
| `skills-exam/results/<commit>/` | raw output of each run (private repo) |

**`node tools/exam/exam.mjs <command>`**: prints one JSON line. Exit 0 ok, 1 the check or the exam did not pass, 2 a usage or settings error, 3 the result is not complete.

| Command | Input | Output | Errors |
|---|---|---|---|
| `open [--hidden <folder>]` | the current branch; `--hidden` is the local clone of skills-exam | marks the branch as an exam branch, in the local git config only | the branch already changes a judged file |
| `close` | the current branch | removes the mark | none |
| `check [--hidden <folder>]` | the case folders | `{ok, errors, warnings, skills}` | fewer than 3 practice or 2 hidden cases, no grader, over 15 turns. A skill that is not in the baseline yet is a warning, so a pull request can add a skill first and its cases later |
| `run --commit <sha> [--skill <name>] [--hidden <folder>] [--damage <id>] [--cost-max <usd>]` | any commit | a run folder and the score table. Hidden cases show as one total per skill | not complete (exit 3): cost limit, usage limit, run error, empty folder, hidden folder not readable. The next `run` with the same input does only the missing cases. Another run is open: refused with its process id; a lock of a dead process is taken over |
| `save --run <folder>` | a complete run | copies the raw output to `skills-exam/results/<commit>/` and commits there | the hidden folder is missing or has other changes |
| `baseline --run <folder>` | a complete run of all skills, saved | writes `baseline.json` | a skill is missing, or the run used a damage |
| `compare --run <folder>` | a run and `baseline.json` | per skill `higher`, `same` or `lower`, and the noise used | another model, Claude Code minor version or set of cases than the baseline |
| `table-check --file <table.json>` | a table and the current files | `{ok, stale: [skill]}` | a skill hash is not the hash of the current text |

**Score table (`table.json`)**: `{version, commit, model, claudeVersion, damage, complete, costUsd, skills: {<name>: {hash, caseHash, noise, practice: {score, runs, unstable, cases}, hidden: {score, runs, noise}}}}`. `caseHash` covers the cases, and `compare` refuses two tables whose cases differ. `hash` is a SHA-256 over the paths and bytes of the skill folder and `rules/*.md`, without tests, fixtures and `evals.json`.

**Score**: the score of a case is the part of its runs that passed. A run that is only partly right did not pass. The score of a side is the mean of its cases.

**Noise**: a case is `unstable` when its 3 runs differ. `lower` means that the practice or the hidden score fell by more than the noise of the baseline and by more than the weight of one run, or that a case that passed 3 of 3 now passes 0 or 1 of 3. The noise of a side is the mean change of its cases between the first and the second set, with no minus signs, and 0 when no case is unstable. The weight of one run is 1 / the number of runs: one failed run is never a proof.

**Lock**

| Part | Rule |
|---|---|
| `.claude/hooks/exam-guard.mjs` (PreToolUse, this repo only) | on a branch with no exam mark: deny an edit of a `locked` path. On an exam branch: deny an edit of a `judged` path. Without `open --hidden`: deny a clone, an attach or a read of skills-exam. An edit in another work tree of this repo counts for the branch of that tree. Each deny names the allowed next step |
| `tools/exam/lock.mjs` | pure: `verdict(files, settings) -> {ok, judged, locked}`; not ok when both lists have a file |
| `.github/workflows/exam-lock.yml` | runs on `pull_request_target`, so GitHub takes the workflow and `lock.mjs` from main. It reads only the list of changed files, never checks out or runs code of the pull request, and has read permission only |

`judged`: `skills/**` and `rules/*.md`. `locked`: `evals/**`, `tools/exam/**`, `.claude/hooks/exam-guard*.mjs`, `.claude/settings.json`, `.github/workflows/exam-lock.yml`.

**Not covered**: the agent uses the same GitHub account as the user, so the lock stops mistakes, not an agent that wants to get around it. The CI check is active only after this pull request is on main.

## Consequences

Trade-offs we accepted:

- A1: a bad proposer change shows only in later proposals, so it needs its own check (Q4)
- A2: other repos cannot use it yet
- A3: it has no old-vs-new mode and no held-out set, so we write those; our 57 cases need a new format
- A4: some small real gains will be refused
- A5: you must approve the new repo; an agent on your own computer with your GitHub login could still open it, so a hook must refuse it too
- A6: CI turns red, but whoever can merge as you could still merge
- A7: an agent writes the result down, so trust is lower; it uses your plan's limit
- A8: cloud transcripts vanish with the container, so a retro that is skipped loses its signal
- A9: a problem can wait up to 7 days
- A10: a big redesign does not fit and goes through the normal workflow
- A11: a rule with no eval case looks useless, so such a rule may only be reported, not cut
- A12: about 5 to 10 cases a month for you to read
- A13: public, so a check for private text is needed
- A14: a revert waits for you
- A15: the first automatic proposal comes only in PR 3
- A16: we need about a month to see the second half
- A17: an agent that cheats on purpose could still write a false file; this stops mistakes, not a determined cheat
- A18: you must read about 28 short cases once
- A19: about 2 times the usage of Sonnet
- A20: does not see problems that appear only in a long run; retro and signals must catch those
- A21: a round can be late by a few hours
- A22: the fake program can differ from the real one, so the real run is needed at each PR
- A23: you read numbers in a table, not in a chart
- A24: it does not say how much time you lose
- A25: a later change needs a new check of the list
- A26: uses a visible part of your plan's limit once
- A27: a little more code
- A28: does not test how the agent reads a real repo
- A29: a damage that fails only one run is not found
- A30: does not show how much of an answer was right

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:6bdfd489eee6bf88 -->

- [ ] Cases (happy, fail, edge): each of the 14 skills has at least 3 practice cases in evals/ that claude plugin eval loads; a check names each skill with fewer (A16)
- [ ] Small (happy, fail, edge): each case tests one decision, has at most 15 turns and holds its sample in the prompt, with only the Skill tool; the check refuses a case over 15 turns or with no grader (A28)
- [ ] Hidden (happy, fail, edge): each skill has 2 hidden cases in the private repo PNNutkung/skills-exam, written by a separate session and approved by the user; no hidden text is in this repo, its pull requests or this thread (A18)
- [ ] Run (happy, fail, edge): one command runs practice and hidden cases for one commit with claude plugin eval, 3 runs per case, and prints a score per skill; for hidden cases it prints totals only, never a case name or text (A3)
- [ ] Model (happy, fail, edge): the exam model name is fixed in one settings file (claude-opus-5-6); each result records the model and the Claude Code version, and a compare with another model is refused (A19)
- [ ] Baseline (happy, fail, edge): a baseline result exists for all 14 skills on one commit, with the commit, a hash of each skill folder and the scores (A14)
- [ ] Proof (happy, fail, edge): the full raw output is saved in skills-exam and the short table names the commit and the skill hashes; a check refuses a table whose hash is not the current text of that skill (A17)
- [ ] Partial (happy, fail, edge): a partial result, an empty case folder, a run error or a private repo that cannot be read is never a pass: the command stops, names what is missing, and the next run does only the missing cases (A21)
- [ ] Busy (happy, fail, edge): a second run started while one is open is refused with a clear message; a lock left by a dead run does not block for ever (A21)
- [ ] LockHook (happy, fail, edge): in a session of this repo, a hook refuses an edit of an eval, gate or lock file on a branch that is not an exam branch, refuses a skill edit on an exam branch, and refuses to open skills-exam outside an exam session (A6)
- [ ] LockCi (happy, fail, edge): a CI check taken from main, not from the pull request, turns red when one pull request changes a skill or rule and also an eval, gate or lock file (A6)
- [ ] Catch (happy, fail, edge): 5 skills that we damage on purpose, one at a time, each score lower than the baseline (5 of 5), and an unchanged copy is not reported as worse (A16)
- [ ] NoShip (happy, fail, edge): the plugin gives users no new skill, hook or flag, and the 57 old cases in evals.json stay as they are (A2)
- [ ] CiFree (happy, fail, edge): CI tests all of this with a fake claude program, and no CI job calls a model (A22)

- feature flag: none: a tool of this repo only, users never get it (A2)
- backward compat: no change for plugin users; the old evals.json files stay (A2)
- non-goals: the gate that compares old and new (PR 2), proposer, signals and wiki (PR 3), cut rounds and refresh (PR 4), automatic merge, other repos, a dashboard, NixOS (A23)
- verify env: [cloud] one real exam run in the cloud container with 5 damaged skills; [ci] CI green with the fake claude (A22)
- test tiers: unit, integration, e2e, fuzz (A22)
