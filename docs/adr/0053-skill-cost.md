---
touches:
  - "skills/paired-agent-tdd/**"
  - "skills/zero-trust-review/**"
  - "skills/review-page/**"
  - "skills/definition-of-done/**"
  - "skills/dev-workflow/SKILL.md"
  - "agents/**"
  - "rules/reply-style.md"
  - "rules/checks/flag-defaults-e2e.mjs"
  - "README.md"
  - ".claude-plugin/plugin.json"
  - "docs/wiki/paired-agent-tdd.md"
  - "docs/wiki/review-pages.md"
dod: skill-cost
---
# 53. Start the Workflow scripts by name and give page copies to a small agent

Date: 2027-01-01
Status: Accepted

## Context

### Why

One run of definition-of-done costs 1.67 USD and one run of paired-agent-tdd 3.79 USD on a repo of 3 small files, and the largest part is a script that the main model types again

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| list price of one paired-agent-tdd run | 3.79 USD | 2.80 USD or less | Cheaper, Real3, Name |
| minutes of one paired-agent-tdd run | 9.0 | 7.5 or less | Cheaper, Real3, Name |
| list price of one definition-of-done run | 1.67 USD | 1.45 USD or less | Cheaper, Real3, Translator, Schema |
| runs that need a repair by hand after a finding on a test | 2 of 2 | 0 of 3 | SameGood, TestFind, GiveBack |
| DoD pairs covered and mutants killed | 51 of 51 and 23 of 23 | all, in each run | SameGood, Gates |

### If we do nothing

each paired-agent-tdd run from a plugin install pays again about 1.3 USD and almost 4 minutes, and a run stops when its agents are not installed

### How we know

- O1 (list price of one paired-agent-tdd run): Cheaper, Real3, Name in docs/verify/skill-cost.md
- O2 (minutes of one paired-agent-tdd run): Cheaper, Real3, Name in docs/verify/skill-cost.md
- O3 (list price of one definition-of-done run): Cheaper, Real3, Translator, Schema in docs/verify/skill-cost.md
- O4 (runs that need a repair by hand after a finding on a test): SameGood, TestFind, GiveBack in docs/verify/skill-cost.md
- O5 (DoD pairs covered and mutants killed): SameGood, Gates in docs/verify/skill-cost.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

In short:

- The plugin gives the two Workflow scripts by name, so the main model does not type them again (D1, D2).
- The plugin brings its own small agents, and a run falls back to other names (D4, D10).
- A finding on a test goes to the test writer, not to the fixer (D3).
- Haiku writes the copy of a page, and code checks the ids (A1, D9, D12).
- No gate, no role model and no model of the lead changes (A2, D5).
- 3 old and 3 new runs prove cost, time and quality before the merge (A3, D8, D14).

### A1: Who writes the Thai text of the pages you read?

Context: source: the trial runs; today Opus writes each page two times, in English and in Thai; The same line from Sonnet: "ใน repo (ที่เก็บโค้ด) ไม่เห็นว่ามีใครรอ helper เหล่านี้"; Haiku, first try: "repo แสดงว่าไม่มีใครรอฟังก์ชันเหล่านี้" (the meaning moved a little); Haiku, with better rules: "ใน repo (คลังโค้ด) ไม่เห็นว่ามีใครรอ helper เหล่านี้"
Options considered (the agent's analysis when the question was asked):
- (A) Haiku, the small model, with the better rules
  - detail: Code still checks that ids, options and the recommended letter are the same.
  - detail: A flag turns it off.
  - pro: almost free: 0.02 to 0.03 USD a page
  - con: the Thai is a little less smooth, and a page takes about 1 minute longer
- (B) The main model, as today
  - pro: the best Thai, and no extra wait
  - con: definition-of-done gets only about 5% cheaper (estimate)
- (C) Sonnet, the middle model
  - pro: good Thai
  - con: 0.19 USD a page, so it saves almost nothing
Recommended: A, it is the only large saving in definition-of-done, and you can turn it off
Answer: A (Haiku, the small model, with the better rules)
Trade-off accepted: the Thai is a little less smooth, and a page takes about 1 minute longer

### A2: Which model leads a paired-agent-tdd run?

Context: source: the trial after the fix: the lead and the one reviewer cost 1.25 of 2.44 USD, and both run on Opus
Options considered (the agent's analysis when the question was asked):
- (A) Keep the model of your session
  - pro: the repair decisions stay as good as today
  - con: no more saving here
- (B) Use Sonnet for the lead, and keep Opus for the reviewer
  - pro: about 0.4 USD less a run (estimate, half the price)
  - con: in both trials the lead had to repair a weak test, and nobody measured Sonnet at that
Recommended: A, you asked for the same quality, and B has no proof yet
Answer: A (Keep the model of your session)
Trade-off accepted: no more saving here

### A3: How much real proof do you want before the merge?

Context: source: `runs.md` says that one run is an observation, not a rate
Options considered (the agent's analysis when the question was asked):
- (A) 3 runs of the old and 3 of the new, for both skills
  - pro: shows the spread, not only one result
  - con: about 22 USD of your usage at list price, because 1 run of the old is done
- (B) 1 run of the new
  - pro: about 4 USD
  - con: it cannot show that the quality is the same
- (C) 3 and 3 on a larger piece of work
  - pro: closest to your real work
  - con: about 60 USD or more (estimate)
Recommended: A, it is the least that can show the quality did not drop
Answer: A (3 runs of the old and 3 of the new, for both skills)
Trade-off accepted: about 22 USD of your usage at list price, because 1 run of the old is done

### A4: Keep the cache for 1 hour on your other computer?

Context: source: the Claude Code page on prompt caching; With an API key, Bedrock or Vertex the cache lives 5 minutes. With a subscription it lives 1 hour.; definition-of-done waits for you 2 times or more. After 5 minutes the next step writes the whole context again.
Options considered (the agent's analysis when the question was asked):
- (A) Yes, you set it if that computer uses an API key, Bedrock or Vertex
  - pro: pays back after about 1 late answer in a run
  - con: each write costs more, about 0.2 to 0.3 USD a run
- (B) No change
  - pro: nothing to do
  - con: each answer after 5 minutes costs again
Recommended: A, you read the pages and seldom answer in 5 minutes
Answer: A (Yes, you set it if that computer uses an API key, Bedrock or Vertex)
Trade-off accepted: each write costs more, about 0.2 to 0.3 USD a run

### D1: How does the plugin give its script to the Workflow tool?

Options considered:
- (A) By name; on an install without the plugin it uses the path as today
- (B) Copy the script into your repo for each run
Decided for the user: A (By name; on an install without the plugin it uses the path as today), nothing lands in your repo, and the trial worked

### D2: Does `zero-trust-review` get the same fix?

Options considered:
- (A) Yes, it has the same line and a script of 45,000 characters
- (B) No, only paired-agent-tdd
Decided for the user: A (Yes, it has the same line and a script of 45,000 characters), it wastes money in the same way (part of #101)

### D3: What about the bug that both trials found?

Options considered:
- (A) Fix it here: send the finding to the test writer
- (B) Open an issue for later
Decided for the user: A (Fix it here: send the finding to the test writer), the repair costs money in each run, and nobody checks an edit by hand

### D4: Which agents does a run use?

Options considered:
- (A) The plugin brings its own two small agents
- (B) You install them yourself, as today
Decided for the user: A (The plugin brings its own two small agents), a new computer works at once, and a small agent starts with fewer tokens

### D5: What do we never cut?

Options considered:
- (A) Tests first, mutation, test quality, the independent checks and the Opus reviewer all stay
- (B) Drop the reviewer for small work
Decided for the user: A (Tests first, mutation, test quality, the independent checks and the Opus reviewer all stay), you asked for the same quality

### D6: How does definition-of-done stop reading its own code?

Options considered:
- (A) The skill says that its example is the full format, and `check` names each mistake
- (B) A new command prints the format
Decided for the user: A (The skill says that its example is the full format, and `check` names each mistake), the agent read 26,000 characters of code for this, and the trial did not

### D7: Where does paired-agent-tdd start after definition-of-done?

Options considered:
- (A) The skill advises a new session, because the ADR holds all that it needs
- (B) The same session, as today
Decided for the user: A (The skill advises a new session, because the ADR holds all that it needs), the old talk is sent again with each step and costs about 0.4 to 1.2 USD (estimate)

### D8: Which numbers must the 3 new runs reach?

Options considered:
- (A) paired-agent-tdd: 2.80 USD and 7.5 minutes or less. definition-of-done: 1.45 USD or less. Every run keeps full DoD and mutants
- (B) The numbers of the one prototype run: 2.44 USD, 6.4 minutes and 1.28 USD
Decided for the user: A (paired-agent-tdd: 2.80 USD and 7.5 minutes or less. definition-of-done: 1.45 USD or less. Every run keeps full DoD and mutants), one prototype run can be luck, so the limit has some room

### D9: What stops a copy in Thai that lost a line of a plan?

Options considered:
- (A) Code looks for the id of each DoD item and each decision in the copy, and asks for the copy again when one is lost
- (B) Trust the small model
Decided for the user: A (Code looks for the id of each DoD item and each decision in the copy, and asks for the copy again when one is lost), you approve the plan from the copy in Thai

### D10: Which agents does `zero-trust-review` use when its reviewers are not installed?

Options considered:
- (A) The reviewer that the plugin brings, when `python-reviewer` or `typescript-reviewer` is missing
- (B) It stops with an error, as today
Decided for the user: A (The reviewer that the plugin brings, when `python-reviewer` or `typescript-reviewer` is missing), the new script name does not help when the run then stops

### D11: What about the cost table of a run?

Options considered:
- (A) Fix both here, and write in `runs.md` from which date the numbers differ
- (B) Open an issue
Decided for the user: A (Fix both here, and write in `runs.md` from which date the numbers differ), the 3 and 3 comparison reads this table

### D12: How do we switch it off, and what stays the same?

Options considered:
- (A) One flag `REVIEW_PAGE_TRANSLATOR_ENABLED`, on by default. All the rest has no flag and falls back by itself
- (B) One flag for each part
Decided for the user: A (One flag `REVIEW_PAGE_TRANSLATOR_ENABLED`, on by default. All the rest has no flag and falls back by itself), a missing script name or agent already falls back to today's way

### D13: Where do we prove it, and what is not in this work?

Options considered:
- (A) Cloud runs for real, and CI for the tests. Not in: another lead model, fewer gates, `branch-summary` pages, the `rtk` part of #101
- (B) Also a run on your own computer
Decided for the user: A (Cloud runs for real, and CI for the tests. Not in: another lead model, fewer gates, `branch-summary` pages, the `rtk` part of #101), the cloud can run both skills now

### D14: How can anyone repeat the comparison later?

Options considered:
- (A) A small script in `vreal/` reads the records of the runs and prints the middle numbers and a pass or fail
- (B) Count by hand
Decided for the user: A (A small script in `vreal/` reads the records of the runs and prints the middle numbers and a pass or fail), a hand count is not proof, and the next cost work needs it again

## Interface

The main model stops typing the script. The plugin gives the scripts and three small agents by name. Gates, models of the roles and the review do not change.

```mermaid
flowchart TD
  d["definition-of-done"] -->|"source, target, language"| t["page-translator (Haiku)"]
  t --> c{"code checks the copy"}
  c -->|"an id is lost"| t
  c -->|"ok"| p["page for the user"]
  d -->|"ADR, in a new session"| m["main model"]
  m -->|"Workflow by name"| w["paired-agent-tdd script"]
  w --> g["build and gates, as today"]
  g --> r["reviewer (Opus)"]
  r -->|"finding on code"| f["fixer"]
  r -->|"finding on a test"| x["test-writer"]
  f -->|"a test must change"| x
  f --> v["final gate"]
  x --> v
```

### Files

| File | Job |
|---|---|
| `.claude-plugin/plugin.json` | new list `workflows`: the two `workflow.js` files; version 2.48.0 |
| `agents/tdd-guide.md` | new: writes tests and code. Tools: Read, Write, Edit, Bash, Grep |
| `agents/code-reviewer.md` | new: judges only. Tools: Read, Grep, Glob, Bash |
| `agents/page-translator.md` | new: writes the copy of a page. Haiku. Tools: Read, Write |
| `skills/paired-agent-tdd/workflow.js` | the list of agent names, and the way of a finding on a test |
| `skills/zero-trust-review/workflow.js` | the list of agent names |
| `skills/review-page/page.mjs` | names the translator, and checks the ids of a copy |
| `skills/zero-trust-review/measure.mjs` | the names of three roles, and the price of a cache read |
| `skills/paired-agent-tdd/vreal/compare.mjs` | new: compares the records of old and new runs |
| `SKILL.md` of 5 skills, `rules/reply-style.md`, `README.md`, 2 wiki pages | the text for all of this |

### Start of a script

- `Workflow({ name: "pnnutkung-skills:paired-agent-tdd", args })` and `Workflow({ name: "pnnutkung-skills:zero-trust-review", args })`.
- The tool does not know the name: the install has no plugin. Use `scriptPath`, as today.

### Agent names

| Role asks for | Names, in this order |
|---|---|
| `tdd-guide` | `pnnutkung-skills:tdd-guide`, `tdd-guide` |
| `code-reviewer` | `pnnutkung-skills:code-reviewer`, `code-reviewer` |
| `python-reviewer`, `typescript-reviewer` | that name, `pnnutkung-skills:code-reviewer`, `code-reviewer` |

- Only the error "agent type not found" goes to the next name. Each other error stays an error, with the retry of today.
- The first name that works is used for the rest of the run. A name that is not there does not count as a started agent.
- No name works: the error lists all names that it tried.

### Findings in paired-agent-tdd

- This holds when the test writer is on (`PTDD_TEST_WRITER_ENABLED`, default `true`). When it is off, the fixer does all, as today.
- The file of the finding is a test of a group: the test writer of that group gets it. Any other file: the fixer.
- `notFixed` of the fixer gets one new optional field: `{ id, why, test }`. `test: true` says that a test must change. The test writer then gets the finding one time.
- In one group the fixer works first, then the test writer. The gate runs after each.
- The rounds after the final gate work the same way.
- `fixes[<group>]` keeps its fields. `fixed` and `notFixed` hold the results of both agents, and `gateOk` is the last one.
- A finding of medium or higher that is still open goes into `notDone`.

### Copy of a page

Each command that exits with 3 prints one new field next to `translate`:

| Field | Value |
|---|---|
| `translator.agent` | `pnnutkung-skills:page-translator` |
| `translator.prompt` | the source path, the target path, the language, and the ids that the last copy lost |
| `translator.note` | start this agent and do not read the copy; with no such agent, write the copy yourself |

- `REVIEW_PAGE_TRANSLATOR_ENABLED`: `true` (default) or `false`. With `false` the output is the one of today, with no check of ids. Any other value stops the command with the fix.
- **Ids of a copy:** each DoD item (`- [ ] Name`) and each decision (`**D1**`) of the source must be in the copy. A lost id gives exit 3 again and no page, and `pageWarning` names it.
- Question pages keep their own check of ids, options and the recommended letter.

### `compare.mjs`

| Command | Does | Exit |
|---|---|---|
| `record --skill NAME --log FILE... [--verify FILE] [--by-hand N] [--findings N]` | reads the cost and the minutes from the `result` lines of `claude -p --output-format stream-json`, and the DoD and mutants from the verify output. Prints one record | 0; 2: no `result` line, or a file that cannot be read |
| `compare --old FILE... --new FILE... [--usd-max N] [--minutes-max N]` | prints the middle cost and minutes of both sides, each record, and `pass` with a reason for each limit | 0 pass; 1 fail; 2 usage |

- A record: `{ skill, usd, minutes, dod: [covered, total], mutants: [killed, total], final, findings, byHand }`.
- Fail: fewer than 3 records on one side, two skills mixed, a limit that is not met, or a new run with a DoD pair, a mutant or the final gate missing, or with `byHand` above 0.

### `measure.mjs`

- `test-writer`, `code-driver` and `judge` have their own rows.
- A cache read counts 0.05 of an input token (it was 0.1). `runs.md` says from which date. Units before and after it do not compare.

## Consequences

Trade-offs we accepted:

- A1: the Thai is a little less smooth, and a page takes about 1 minute longer
- A2: no more saving here
- A3: about 22 USD of your usage at list price, because 1 run of the old is done
- A4: each write costs more, about 0.2 to 0.3 USD a run

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:eb67083112ec6def -->

- [ ] Name (happy, fail, edge): the plugin gives the Workflow scripts of paired-agent-tdd and zero-trust-review by name, and both skills start them by that name; with no such name they use the path as today (D1)
- [ ] ZtName (happy): a zero-trust-review run starts from the plugin install with no refused call and with no text of workflow.js in the main model's output (D2)
- [ ] TestFind (happy, fail, edge): a reviewer finding on a test file goes to the test writer of its group, and a finding on code goes to the fixer; nobody gets both (D3)
- [ ] GiveBack (happy, fail, edge): a finding that the fixer gives back because a test must change goes to the test writer once, also in the rounds after the final gate; a finding that stays open is listed as not done (D3)
- [ ] OwnAgents (happy, fail, edge): the plugin brings tdd-guide and code-reviewer; the second one has no tool that edits or writes a file (D4)
- [ ] AgentLost (happy, fail, edge): when an agent type is not installed, the run uses the next name of its list and remembers it; when none is there, the error names all of them (D4)
- [ ] ZtAgents (happy, fail, edge): zero-trust-review uses python-reviewer or typescript-reviewer when installed, else the code-reviewer of the plugin (D10)
- [ ] Gates (happy, fail, edge): no gate, no default of a flag and no model of a role changes: tests first, mutation, test quality, independent checks and the Opus reviewer stay (D5)
- [ ] Lead (happy, fail, edge): no skill sets or advises another model for the session that leads a paired-agent-tdd run (A2)
- [ ] Schema (happy, fail, edge): the definition-of-done skill says that its example is the full format and not to open the code, and check names each field that is missing or wrong (D6)
- [ ] NewSession (happy, fail, edge): definition-of-done and dev-workflow advise a new session for paired-agent-tdd, and name the ADR as its input (D7)
- [ ] Translator (happy, fail, edge): a command that waits for the copy of a page names the small agent of the plugin and its full task: source, target and language; the agent runs on Haiku and has only Read and Write (A1)
- [ ] FlagOff (happy, fail, edge): REVIEW_PAGE_TRANSLATOR_ENABLED=false gives the output of today, the default is true, and any other value stops the command with the fix (D12)
- [ ] CopyCheck (happy, fail, edge): a copy that lost the id of a DoD item or of a decision gives no page: the command names the lost ids and asks for the copy again (D9)
- [ ] Measure (happy, fail, edge): measure.mjs counts test-writer, code-driver and judge under their own names, and a cache read at 0.05; runs.md says from which date (D11)
- [ ] Compare (happy, fail, edge): a script in vreal/ reads the records of old and new runs and prints the middle cost and minutes, the DoD, the mutants and the findings, and a pass or fail for each limit; fewer than 3 runs of one side is a fail (D14)
- [ ] Real3 (happy): 3 old and 3 new runs of both skills on the same repo and request are in the verify file, each with cost, minutes, DoD, mutants and findings (A3)
- [ ] Cheaper (happy): the middle one of 3 new runs costs 2.80 USD or less and takes 7.5 minutes or less for paired-agent-tdd, and costs 1.45 USD or less for definition-of-done (D8)
- [ ] SameGood (happy): each new run ends with every DoD pair covered, every mutant killed and the final gate ok, and no new run needs a repair by hand after a finding on a test (D8)
- [ ] Docs (happy, fail, edge): the README says how to keep the cache for 1 hour with an API key, Bedrock or Vertex, and the wiki no longer says that the agents are the largest cost (A4)

- feature flag: REVIEW_PAGE_TRANSLATOR_ENABLED, default true; the other parts have no flag and fall back by themselves (D12)
- backward compat: an install without the plugin works as today: the path of the script, your own agents, and the main model writes the copy; plugin 2.48.0 (D12)
- non-goals: another model for the lead, fewer gates or reviewers, branch-summary pages, the rtk part of #101, #23 (D13)
- verify env: [cloud] real runs of both skills with the plugin; [ci] the tests on Linux and macOS (D13)
- test tiers: unit, integration, e2e, fuzz (D13)
