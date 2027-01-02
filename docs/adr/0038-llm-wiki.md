---
touches:
  - "skills/wiki/**"
  - "rules/checks/**"
  - "skills/dev-workflow/**"
  - "hooks/wiki-*.mjs"
  - "hooks/hooks.json"
  - "rules/**"
  - "docs/wiki/**"
  - "AGENTS.md"
  - "README.md"
  - ".github/workflows/test.yml"
  - ".claude-plugin/*.json"
  - "docs/adr/**"
  - "docs/verify/llm-wiki.md"
  - "docs/retro/**"
dod: llm-wiki
---
# 38. An LLM wiki that agents write and read (PR 1: the tool, the hooks and the workflow step)

Date: 2026-12-24
Status: Accepted

## Context

### Why

a new agent has no first page in this repo: the lessons are spread over 2.7 MB of ADR and verify files, and over 47 files of project memory that only this Claude project can read (counted 2026-12-24)

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| steps of the real trial in which a new session continues the work from the note alone | 0 of 1 (no note exists) | 1 of 1 | Note, Push, Real |
| pull requests of dev-workflow in this repo that merge with a closed note or a reason | 0 of 1 | 1 of 1 (this pull request), then each one by the gate | Gate, Sources |

### If we do nothing

each new thread spends its start on finding out again what earlier threads learned

### How we know

- O1 (steps of the real trial in which a new session continues the work from the note alone): Note, Push, Real in docs/verify/llm-wiki.md
- O2 (pull requests of dev-workflow in this repo that merge with a closed note or a reason): Gate, Sources in docs/verify/llm-wiki.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: Which repos get the wiki?

Context: source: your message: "when doing work, note it in an LLM wiki". It names no repo
Options considered (the agent's analysis when the question was asked):
- (A) every repo that uses the plugin; PNNutkung/skills is the first one
  - pro: your other projects get the same memory
  - pro: one format everywhere
  - con: more work: a flag, docs, and tests on an empty repo
- (B) only PNNutkung/skills
  - pro: smaller and faster to build
  - con: your other repos still have no memory for agents
Recommended: A, you wrote about work in general, not about this repo
Answer: A (every repo that uses the plugin; PNNutkung/skills is the first one)
Trade-off accepted: more work: a flag, docs, and tests on an empty repo

### A2: What does a wiki page hold?

Context: source: the gist: the wiki is built from raw sources that nobody edits. Here the sources exist already: ADRs (912 KB), verify files (1.8 MB), retros, pull requests and code
Options considered (the agent's analysis when the question was asked):
- (A) one page per topic (for example "CI", "mutation gate"): how it works now, what we tried and what failed, traps, open work. It links to the ADR and does not copy it
  - pro: short, and it joins facts from many files
  - pro: failed tries are kept, and today they are hard to find
  - con: the agent must update old pages, not only add new ones
- (B) one page per piece of work: what was done and the result
  - pro: easy to write
  - con: it repeats the ADR and the PR
  - con: the reader must join many pages alone
Recommended: A, this is the main point of the gist: knowledge is joined once and kept current
Answer: A (one page per topic (for example "CI", "mutation gate"): how it works now, what we tried and what failed, traps, open work. It links to the ADR and does not copy it)
Trade-off accepted: the agent must update old pages, not only add new ones

### A3: When does the agent write the wiki?

Context: source: dev-workflow has 8 steps, and the last one, retro, runs on the branch before the merge
Options considered (the agent's analysis when the question was asked):
- (A) at the end of retro, in the same PR
  - pro: all facts are known: the design, the results and the lessons
  - pro: you review the code and the note together
  - con: work that stops halfway leaves no note
- (B) after every step
  - pro: work that stops halfway leaves a note
  - con: many rewrites, and more tokens for each piece of work
- (C) in a separate PR after the merge
  - pro: the work PR stays small
  - con: one more PR for you each time, and it is easy to forget
Recommended: A, one update has all the facts, and the merge guard already waits for retro
Answer: A (at the end of retro, in the same PR)
Trade-off accepted: work that stops halfway leaves no note

### A4: What about work that has no workflow run?

Context: source: you wrote "in all kinds of work", but small fixes and research do not open dev-workflow
Options considered (the agent's analysis when the question was asked):
- (A) a new skill named wiki that works alone ("note this in the wiki"), and a rule that tells agents to use it when they learn something that the next agent needs
  - pro: covers research and answers too, as the gist asks
  - pro: dev-workflow calls the same skill, so there is one tool
  - con: a rule is a reminder only; no gate checks this kind of work
- (B) only the workflow writes the wiki
  - pro: simpler
  - con: lessons from small fixes and research are lost
Recommended: A, it covers "all kinds of work" with one tool
Answer: A: ทำเป็น hook ได้ไหม? อยากให้จดว่าทำอะไรไปแล้วบ้าง คล้าย ๆ offload ของ Mattpocock skills
Trade-off accepted: none recorded (the answer picks no single option)

### A5: How does a future agent find the wiki?

Context: source: this repo has no CLAUDE.md and no AGENTS.md (files that agents read at the start), so a new agent has no first page
Options considered (the agent's analysis when the question was asked):
- (A) two ways together: a SessionStart hook (runs when a session opens) adds 2 lines with the path of the index, and step 0 of dev-workflow reads the index and the pages on the topic
  - pro: works in each repo with the plugin, and changes no file of yours
  - pro: about 2 lines per session, so almost no tokens
  - con: an agent without the plugin does not see it
- (B) write a short section in AGENTS.md or CLAUDE.md, as the gist does
  - pro: agents without the plugin see it too, such as Codex
  - con: the tool edits a file that people own
- (C) both A and B, where B happens only when you run the setup command
  - pro: reaches every agent
  - con: two places to keep correct
Recommended: C, the hook covers daily work, and one line in AGENTS.md reaches agents without the plugin
Answer: C (both A and B, where B happens only when you run the setup command)
Trade-off accepted: two places to keep correct

### A6: How strict is the workflow when the wiki was not updated?

Context: source: each skill has its own flag, and the plugin must stay backward compatible (your standing rule)
Options considered (the agent's analysis when the question was asked):
- (A) the gate is on by default, but works only in a repo that has docs/wiki/. `wiki.mjs init` makes that folder. WORKFLOW_WIKI_CHECK_ENABLED=false turns the gate off. "Nothing new to note" is allowed with a reason
  - pro: repos with no wiki work as before
  - pro: nobody can forget it silently
  - con: you run one command per repo to start
- (B) on by default in all repos
  - pro: each repo gets a wiki at once
  - con: the next plugin update blocks work in repos that have no wiki
- (C) a reminder only, no gate
  - pro: never blocks
  - con: agents skip reminders
Recommended: A, strict where you want a wiki, and silent elsewhere
Answer: A: ถ้าไม่เจอ wiki ให้เริ่มสร้าง ถ้า wiki ยังไม่ได้ update ก็ update
Trade-off accepted: none recorded (the answer picks no single option)

### A7: How exact must the source of a claim be?

Context: source: you chose a check for "claims with no source" (Q13 A of the self-improvement loop). The gist sets no format
Options considered (the agent's analysis when the question was asked):
- (A) each paragraph or bullet ends with a link: a file in the repo, a pull request, an issue or a commit. Code checks that the file exists
  - pro: you can check any line at once
  - pro: an agent cannot add a guess without a visible gap
  - con: longer text, and slower to write
- (B) one source list at the end of each page
  - pro: easier to read and write
  - con: nobody can tell which line rests on which source
Recommended: A, only this makes "a claim with no source" something that code can find. Code cannot prove that the source supports the claim; the review reads that
Answer: A: เขียน style kigou ในแบบฉบับดัดแปลงของเรา
Trade-off accepted: none recorded (the answer picks no single option)

### A8: How do we know that a page is old?

Context: source: you chose a check for "old pages" (Q13 A). Code changes with each merge, but a page does not change by itself
Options considered (the agent's analysis when the question was asked):
- (A) each page names the files that it describes and the commit at which it was checked. If a PR changes those files, the agent must read the page again and update it or confirm it
  - pro: finds an old page in the PR that makes it old
  - pro: uses the same idea as `touches` in our ADRs
  - con: a page with a wide file list is asked about often
- (B) a page is old after 90 days
  - pro: very simple
  - con: a page can be wrong on day 1, and right on day 91
Recommended: A, a page gets old when the code changes, not when time passes
Answer: A (each page names the files that it describes and the commit at which it was checked. If a PR changes those files, the agent must read the page again and update it or confirm it)
Trade-off accepted: a page with a wide file list is asked about often

### A9: How do parallel threads write without conflicts?

Context: source: you often run several threads at once. On 2026-12-23 PR #122 had a conflict in 2 index files because PR #121 merged first
Options considered (the agent's analysis when the question was asked):
- (A) one small log file per piece of work, and an index that a command writes from the pages
  - pro: two logs never conflict
  - pro: an index conflict is fixed by one command
  - con: it differs from the gist: the log is a folder, not a file
- (B) one index.md and one log.md, as in the gist
  - pro: same as the gist, and one file shows the full story
  - con: each pair of open PRs conflicts at the end of log.md
Recommended: A, this conflict has already happened, and the wiki would add it to each PR
Answer: A (one small log file per piece of work, and an index that a command writes from the pages)
Trade-off accepted: it differs from the gist: the log is a folder, not a file

### A10: Do we limit the size?

Context: source: all SKILL.md files together grew from 78 KB to 142 KB in one month, and you asked for less bloat
Options considered (the agent's analysis when the question was asked):
- (A) limits in the check: index 8 KB, page 6 KB. Over the limit the agent splits the page or cuts old text
  - pro: an agent reads the index and 2 pages for at most 20 KB
  - pro: forces the agent to cut, not only to add
  - con: 8 KB of index holds about 60 to 80 pages; later the index needs groups
- (B) no limit
  - pro: no work to split pages
  - con: the wiki becomes as long as the files that it replaces
Recommended: A, the wiki helps only while it is shorter than its sources
Answer: A (limits in the check: index 8 KB, page 6 KB. Over the limit the agent splits the page or cuts old text)
Trade-off accepted: 8 KB of index holds about 60 to 80 pages; later the index needs groups

### A11: How do we keep private text out?

Context: source: PNNutkung/skills is public, and what goes into git history is hard to remove
Options considered (the agent's analysis when the question was asked):
- (A) code refuses known patterns (email addresses, keys and tokens, paths of your machine or of project files, chat links), and the agent reads the new text once more before the commit
  - pro: catches the common mistakes in each PR
  - pro: the gate stops before the push
  - con: code cannot recognise a private fact written in plain words; only the second read can
- (B) the agent takes care, no code
  - pro: nothing to build
  - con: one mistake is public at once
Recommended: A, the damage cannot be undone, so one careful reader is not enough
Answer: A: ทำเป็น hook
Trade-off accepted: none recorded (the answer picks no single option)

### A12: Do we fill the wiki with past work?

Context: source: 34 ADRs, 33 retro lines and 47 files of project memory exist already
Options considered (the agent's analysis when the question was asked):
- (A) yes, in a second PR: about 10 topic pages (CI, mutation gate, verify, review pages, flags and others) from the ADRs, retros and pull requests. Project memory is only a hint of where to look; it keeps your preferences and thread state
  - pro: useful at once
  - pro: tests the format on real content
  - con: a second PR for you to read, about 60 KB at most
- (B) no, start empty and grow with each piece of work
  - pro: no extra work now
  - con: today's lessons stay spread over 2.7 MB
Recommended: A, most of the value is in what we know already; the tool goes first, so that its check covers these pages
Answer: A (yes, in a second PR: about 10 topic pages (CI, mutation gate, verify, review pages, flags and others) from the ADRs, retros and pull requests. Project memory is only a hint of where to look; it keeps your preferences and thread state)
Trade-off accepted: a second PR for you to read, about 60 KB at most

### A13: Which result tells us that the wiki works?

Context: source: today no number shows how well a new agent understands this repo
Options considered (the agent's analysis when the question was asked):
- (A) ask a new agent 10 questions about this repo (such as "why does the review run before the mutation gate?"), with and without the wiki, after PR 2. Target: at least 9 of 10 right with the wiki, not fewer than without it, and at least 50% fewer tokens
  - pro: measures what you asked for: an agent that reads and carries on
  - con: 20 agent runs on your plan; I stop at $10 list price
- (B) only check that each merged PR has its note
  - pro: free, and checked by code
  - con: shows that we write, not that anyone gains
Recommended: A, the goal is an agent that can carry on, so we test that
Answer: A (ask a new agent 10 questions about this repo (such as "why does the review run before the mutation gate?"), with and without the wiki, after PR 2. Target: at least 9 of 10 right with the wiki, not fewer than without it, and at least 50% fewer tokens)
Trade-off accepted: 20 agent runs on your plan; I stop at $10 list price

### A14: What happens if we do not do this?

Context: source: each definition of done needs the cost of doing nothing, from you and not from me
Options considered (the agent's analysis when the question was asked):
- (A) each new thread spends its start on finding out again what earlier threads learned, and only agents in this Claude project can read the project memory
  - pro: fits what I see: 47 memory files, and none of them in git
  - con: we have not measured how much time it costs
- (B) no clear cost today; this is an investment
  - pro: honest if you feel no pain now
  - con: a weaker reason against other issues
Recommended: A, it is the problem that your message describes; correct it in a note if your reason is different
Answer: A (each new thread spends its start on finding out again what earlier threads learned, and only agents in this Claude project can read the project memory)
Trade-off accepted: we have not measured how much time it costs

### A15: When does the hook make the agent write its note?

Context: source: your note on Q4: "can it be a hook? I want it to note what was done, like offload of Matt Pocock's skills". I read this as his skill `handoff`: a short document so that another agent can continue
Options considered (the agent's analysis when the question was asked):
- (A) at `git push`, and when a pull request is opened: the hook refuses while the branch has new code and its note is missing or older than that code
  - pro: the note travels with the code, so the next agent finds it on the branch
  - pro: a few stops per branch, so few tokens
  - con: work that was never pushed has no note
- (B) each time the agent ends its turn with new commits (the Stop hook)
  - pro: catches work that was not pushed
  - con: it can stop the agent after each reply, so more tokens and slower answers
- (C) when the session closes: a script saves the list of commits and files
  - pro: no tokens, and never stops the agent
  - con: facts only: no reason, no failed tries, no next step
Recommended: A, a push is when work leaves the machine, so another agent can meet it there
Answer: A: แล้ว handoff ของ Mattpocock เขาทำตอนจังหวะไหน?
Trade-off accepted: none recorded (the answer picks no single option)

### A16: What does this note hold?

Context: source: your note on Q4, and the `handoff` skill: it does not copy what is in other files, it says when it was written, it names skills for the next agent, and it removes secrets
Options considered (the agent's analysis when the question was asked):
- (A) one file per branch in docs/wiki/log/, at most 2 KB, written again at each push: goal, what was done, what was tried and failed, what is left and the next step, links, skills to use, and the time and commit. At retro the agent moves lasting lessons to the topic pages
  - pro: one short file tells the whole story of the work
  - pro: keeps failed tries, which no diff shows
  - con: the agent spends some tokens at each push
- (B) one line per push, such as "added the check for dead links"
  - pro: very cheap
  - con: close to the commit messages that git has already
Recommended: A, "what is left" and "what failed" are what a new agent cannot find in git
Answer: A (one file per branch in docs/wiki/log/, at most 2 KB, written again at each push: goal, what was done, what was tried and failed, what is left and the next step, links, skills to use, and the time and commit. At retro the agent moves lasting lessons to the topic pages)
Trade-off accepted: the agent spends some tokens at each push

### A17: Where may the plugin create a new wiki by itself?

Context: source: your note on Q6: "if there is no wiki, start one; if it is not up to date, update it". Option A of Q6 said that only a command makes the folder, so your note changes it
Options considered (the agent's analysis when the question was asked):
- (A) dev-workflow creates it at the end of a piece of work. The push hook works only in a repo that has a wiki already, so a small fix in another repo gets no new folder
  - pro: follows your note: no wiki, so start one
  - pro: someone who runs the full workflow has chosen this way of working
  - con: a repo where you make only small fixes gets no wiki until you run `wiki.mjs init`
- (B) the push hook creates it too, in each repo with the plugin
  - pro: no repo is missed
  - con: adds a folder to repos of other people, and refuses a push there
- (C) as A, but it asks you once per repo first
  - pro: no surprise at all
  - con: one more question in each new repo
Recommended: A, it does what you wrote, and stays out of repos where you only pass by
Answer: C (as A, but it asks you once per repo first)
Trade-off accepted: one more question in each new repo

### A18: What is "our version" of Kigou in a wiki page?

Context: source: your note on Q7: "write in Kigou style, in our adapted version". The thread "Write tickets and summaries in Kigou style" is writing that version now. The original puts symbols at the start of each line, but GitHub joins such lines into one paragraph
Options considered (the agent's analysis when the question was asked):
- (A) use the version of that thread: plain headings, normal Markdown lists, one fact per line, → for a result, ※ for a side note, bold for the key word, and the source link at the end of the line
  - pro: reads well on GitHub and as raw text
  - pro: one rule for the whole plugin, not two
  - con: does not look exactly like the original Kigou
- (B) the original form: ■ ◆ → ※ at the start of each line, with a forced line break
  - pro: closest to the original
  - con: the forced breaks are easy to forget, and then GitHub joins the lines
Recommended: A, the same style, in a form that Markdown keeps
Answer: A (use the version of that thread: plain headings, normal Markdown lists, one fact per line, → for a result, ※ for a side note, bold for the key word, and the source link at the end of the line)
Trade-off accepted: does not look exactly like the original Kigou

### A19: What if two threads change the same topic page?

Context: source: your answer Q9 A stops conflicts in the log and the index. Two threads can still edit one topic page, such as "CI"
Options considered (the agent's analysis when the question was asked):
- (A) a normal git conflict: the second agent merges both texts, builds the index again, and the check runs again before the merge
  - pro: no new machinery
  - pro: CI runs the check on the merged text
  - con: the second thread does a little more work
- (B) a lock: one thread at a time may edit a page
  - pro: no conflict at all
  - con: a thread that stops leaves the lock behind, and blocks the others
Recommended: A, git does this already, and a lock brings a new kind of failure
Answer: A (a normal git conflict: the second agent merges both texts, builds the index again, and the check runs again before the merge)
Trade-off accepted: the second thread does a little more work

### A20: How do we verify PR 1 (the tool, the hooks and the workflow step)?

Context: source: each definition of done books the place of the check and the test levels before any code
Options considered (the agent's analysis when the question was asked):
- (A) unit, integration, e2e and fuzz tests in CI on Node 22, 24 and 26; then one real Claude session in the cloud container on a sample repo: the push is refused, the agent writes the note, the push passes, and a new session continues the work from the note
  - pro: tests what you asked for: another agent continues
  - pro: needs nothing from you
  - con: not tried on your own computer (WSL)
- (B) the same, and also one real run on your WSL
  - pro: also proves your own setup
  - con: waits for your computer to be on
Recommended: A, this hook runs only node and git, and CI has a WSL job too
Answer: A (unit, integration, e2e and fuzz tests in CI on Node 22, 24 and 26; then one real Claude session in the cloud container on a sample repo: the push is refused, the agent writes the note, the push passes, and a new session continues the work from the note)
Trade-off accepted: not tried on your own computer (WSL)

### A21: What do we leave out of PR 1?

Context: source: each definition of done needs its non-goals, and the gist lists many optional tools
Options considered (the agent's analysis when the question was asked):
- (A) no search tool, no images, no web page of the wiki, no change to old ADRs, no removal of project memory. The 10 topic pages, the test with 10 questions, and the exam cases of the new skill come in PR 2
  - pro: small PR, and the index alone is enough at this size, as the gist says
  - pro: keeps the lock rule: a skill and its exam change in separate PRs
  - con: PR 1 alone gives an almost empty wiki
- (B) the same, but the 10 topic pages come in PR 1 too
  - pro: useful on the first merge
  - con: a much bigger PR to review, and the tool and the content change together
Recommended: A, you review the tool first, then the content
Answer: A (no search tool, no images, no web page of the wiki, no change to old ADRs, no removal of project memory. The 10 topic pages, the test with 10 questions, and the exam cases of the new skill come in PR 2)
Trade-off accepted: PR 1 alone gives an almost empty wiki

### A22: Is this definition of done for PR 1 right?

Context: source: your answers Q1 to Q21; I wrote them as 20 items on the definition of done page
Options considered (the agent's analysis when the question was asked):
- (A) yes, go on with these 20 items
  - pro: the design can start now
  - con: a later change needs a new question to you
- (B) change it; write the item name and the change in the note
  - pro: the list fits what you want
  - con: one more round before the design
Recommended: A, each item points to one of your answers, and `dod.mjs check` finds nothing open
Answer: A (yes, go on with these 20 items)
Trade-off accepted: a later change needs a new question to you

### A23: How is the push check built?

Context: source: the design step of the workflow; Q15 says when the check runs, but not which program runs it
Options considered (the agent's analysis when the question was asked):
- (A) a Claude Code hook in the plugin, like the other hooks of this repo
  - pro: works in each clone and each cloud container with no setup
  - pro: never stops you when you push by hand
  - con: does not see Codex, or a push inside a script
- (B) a git pre-push hook, installed in each clone by `wiki.mjs init`
  - pro: sees each push, from any agent or script
  - con: git does not copy hooks with a clone, so each new cloud container has none until someone installs it
  - con: stops you too, when you push by hand
- (C) both
  - pro: the widest cover
  - con: two programs to keep the same, and the cons of B stay
Recommended: A, you work mostly in new cloud containers, and there B is missing at the start
Answer: A (a Claude Code hook in the plugin, like the other hooks of this repo)
Trade-off accepted: does not see Codex, or a push inside a script

## Interface

### Files

| File | Job |
|---|---|
| `skills/wiki/SKILL.md` | when to write, continue from a note, answer from the wiki |
| `skills/wiki/wiki.mjs` | the command line below |
| `skills/wiki/format.mjs` | pure: parse and write front matter, build the index, the size limits |
| `skills/wiki/lint.mjs` | pure: sources, links, size, conflict marks |
| `skills/wiki/private.mjs` | pure: `findPrivate(text) -> [{ line, kind }]`, never the value |
| `skills/wiki/pushes.mjs` | pure: reads a shell line, `-> { push, commit, pr, branch, deletes, tags, dir, commits, targets }`; `targets` has one entry for each branch or pull request that the line sends |
| `skills/wiki/repo.mjs` | git and files: the pages, the note of the branch, the code hash |
| `skills/wiki/flags.mjs` | the 3 `WIKI_*` flags |
| `hooks/wiki-push-guard.mjs`, `hooks/wiki-private-guard.mjs` | PreToolUse on Bash |
| `hooks/wiki-hint.mjs` | SessionStart |

### Commands

`node wiki.mjs <command>` prints one JSON line. Exit 0 ok, 1 a finding or a refusal, 2 a usage or flag error, or a failure of git or the disk.

| Command | Input | Output and errors |
|---|---|---|
| `init` | none | `{ ok, created }`; a second run gives `created: []`; takes back an earlier `decline`. Exit 1: `docs/wiki/index.md` is there and not made by this tool |
| `decline` | none | saves `skills.wiki=declined` in the local git config |
| `status` | none | `{ wiki, declined, note: { file, state, fresh, committed }, old, uncommitted }` |
| `note` | `--body FILE` (optional), `--close` with `--lessons ci.md,verify.md` or `--nothing "<reason>"` | writes the note of this branch and its stamp; with no `--body` it stamps the text that is there. Exit 1: a section is missing or has no text, over 2 KB, on the default branch |
| `page` | `--name ci --body FILE` | writes a topic or experiment page, its stamp and the index. Exit 1: a field or a section is missing |
| `confirm` | `<page>...` | the page was read again and is still right: a new stamp |
| `index` | none | writes `index.md` from the pages |
| `find` | `<file>...` | the pages whose `covers` match these files |
| `experiments` | `--skill NAME` | JSON list, newest first; also `import { experiments }` |
| `check` | `--base REF` (optional) | `{ ok, errors, warnings }`, each with file, line and the fix |

### Page formats

| Kind | Place | Front matter | Sections |
|---|---|---|---|
| topic | `docs/wiki/<name>.md` | `type: topic`, `title`, `summary`, `covers`, `checked`, `hash` | How it works now; Tried, and it failed; Traps; Open work |
| note | `docs/wiki/log/<date>-<branch>.md` (`/` in the branch is `--`) | `type: note`, `branch`, `written`, `commit`, `code`, `state`, `lessons` | Goal; Done; Tried, and it failed; Left, and the next step; Skills to use |
| experiment | `docs/wiki/experiments/<id>.md` | `type: experiment`, `id`, `date`, `skill`, `kind`, `case`, `commit`, `pr`, `verdict`, `reasons`, `practice`, `hidden`, `costUsd` | free text |

- **`hash` of a topic page:** a hash of the files that `covers` names. This repo squashes each PR, so the commit in `checked` can be gone from main; the hash still tells if a file changed. `checked` stays for people.
- **`code` of a note:** a hash of the product files that the branch changed since the default branch. A merge of main that touches other files does not make the note old.
- **Product file:** each file outside `docs/`, but not `README`, `CHANGELOG`, `LICENSE`, `AGENTS.md`, `CLAUDE.md`.
- **A source:** a link to a file or folder that git sees (an ignored file is a dead link), a link to a pull request, issue or commit, or `round <n>` on an experiment page.

### Check: error or warning

| Finding | Result |
|---|---|
| no source, dead link, private text, conflict mark, too long, index not up to date | error |
| an old page, and this branch changed a file that it covers | error |
| an old page for another reason (two PRs merged side by side) | warning, so main does not go red |
| a file with no place in the wiki (a subfolder, not Markdown) | warning; private text in it is an error |

### Hooks and flags

| Flag (default `true`) | When it is on |
|---|---|
| `WIKI_PUSH_GUARD_ENABLED` | denies `git push`, `gh pr create`, `glab mr create` while the note is missing or old; the reason names the `note` command. Every branch of the line is checked. A `git commit` or a change of branch and a push in one shell line are refused: run the push alone |
| `WIKI_PRIVATE_GUARD_ENABLED` | denies `git commit` for private text in the wiki files on disk, and `git push` also for each commit of a branch or a tag that is not on the remote yet |
| `WIKI_SESSION_HINT_ENABLED` | adds at most 2 lines with the path of the index |
| `WORKFLOW_WIKI_CHECK_ENABLED` | `next` out of retro needs a closed, fresh note, no change in `docs/wiki/` that is not in a commit, and a clean `check`; with no wiki it needs `init` or `decline` after the question to the user |

- With no `docs/wiki/index.md` made by `init`, or after `decline`, each hook ends with no output. A `docs/wiki/` that others made is left alone.
- When git knows no default branch to compare with, the push guard allows the push. A hook that fails for another reason lets the command run.
- A flag value that is not `true` or `false`: the tool exits 2, a guard denies, the hint prints the fix.
- Installed without the wiki skill, dev-workflow goes on and prints a warning.

### How the parts connect

```mermaid
flowchart TD
  start[session starts] --> hint[wiki-hint] --> index[index.md]
  index --> work[agent works]
  work --> push[git push]
  push --> guard{note fresh and text clean?}
  guard -- no --> note[wiki.mjs note] --> push
  guard -- yes --> remote[remote branch]
  remote --> next[next agent reads the note]
  remote --> retro[retro step]
  retro --> gate{lessons in topic pages, check clean?}
  gate -- no --> page[wiki.mjs page or confirm] --> gate
  gate -- yes --> merge[merge]
```

### Limits

- The hooks see Claude Code only: not Codex, not a push inside a script, not your own terminal (A23).
- The guards read the shell line, they do not run it. A variable or a command in place of a branch name counts as the branch that is checked out; after `cd $NAME` the folder is not known and the push is allowed. A script or an alias is not seen. Code that `git merge`, `pull` or `rebase` brings in earlier in the same line is seen at the next push.
- A hook has 5 seconds. After that the command runs unchecked, for example `git push --all` with many branches of a very large repo. A file over 50 MB that is not in a commit is left out.
- The private-text guard asks no server. `git push --tags` checks each tag whose commit no remote branch holds, also a tag that the remote has already.
- Private text is found by its shape. A secret with no known shape and no word like "token" near it is not found.
- Code can check that a source exists, not that it proves the line. The review reads that.
- Code can check that a note is new, not that it is true.

## Consequences

Trade-offs we accepted:

- A1: more work: a flag, docs, and tests on an empty repo
- A2: the agent must update old pages, not only add new ones
- A3: work that stops halfway leaves no note
- A5: two places to keep correct
- A8: a page with a wide file list is asked about often
- A9: it differs from the gist: the log is a folder, not a file
- A10: 8 KB of index holds about 60 to 80 pages; later the index needs groups
- A12: a second PR for you to read, about 60 KB at most
- A13: 20 agent runs on your plan; I stop at $10 list price
- A14: we have not measured how much time it costs
- A16: the agent spends some tokens at each push
- A17: one more question in each new repo
- A18: does not look exactly like the original Kigou
- A19: the second thread does a little more work
- A20: not tried on your own computer (WSL)
- A21: PR 1 alone gives an almost empty wiki
- A22: a later change needs a new question to you
- A23: does not see Codex, or a push inside a script

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:05c6ac49fef36e3b -->

- [ ] Init (happy, fail, edge): `wiki.mjs init` makes docs/wiki/ (README.md with the rules, index.md, log/) and adds a short section on the wiki to AGENTS.md, or to CLAUDE.md when only that file exists; the other text of that file stays the same; a second run changes nothing (A5)
- [ ] Ask (happy, fail, edge): when dev-workflow ends and the repo has no wiki, the agent asks the user once for that repo; yes runs `init` and writes the note; no is saved outside the files of the repo (local git config) and is not asked again on that clone (A17)
- [ ] Topic (happy, fail, edge): a topic page has title, summary, covers (file globs) and checked (a commit) in its front matter, and the sections How it works now, Tried and it failed, Traps, Open work (A2)
- [ ] Note (happy, fail, edge): a work note is one file per branch in docs/wiki/log/, at most 2 KB: branch, time, commit and state in the front matter, then Goal, Done, Tried and it failed, Left and the next step, Skills to use; writing it again replaces it (A16)
- [ ] Index (happy, fail, edge): `wiki.mjs index` writes index.md from the front matter of the pages: the same pages give the same bytes, and a conflict in index.md is fixed by this one command (A9)
- [ ] Sources (happy, fail, edge): `wiki.mjs check` names each paragraph or list item of a topic page that has no source, and each link to a file that does not exist (file and line). A source is a file in the repo, a pull request, an issue, a commit or "round <n>" on an experiment page. Notes need no source per line (A7)
- [ ] Old (happy, fail, edge): `check` lists each topic page whose covered files changed after its `checked` commit; the agent updates the page or confirms it with `wiki.mjs confirm` (A8)
- [ ] Size (happy, fail, edge): `check` fails for index.md over 8 KB, a page over 6 KB or a note over 2 KB, and names what to cut or split (A10)
- [ ] Private (happy, fail, edge): a hook refuses a `git commit` or `git push` whose wiki text holds an email address, a key or token, a path of a home folder or of project files, or a claude.ai link; it names the file and line and never prints the value; `check` finds the same in CI (A11)
- [ ] Push (happy, fail, edge): a hook refuses `git push`, `gh pr create` and `glab mr create` in a repo with a wiki, while the branch has product code newer than its note or no note; it says which command to run. It allows a push with only docs, a push of the default branch, a delete of a branch and tags (A15)
- [ ] Gate (happy, fail, edge): `workflow.mjs next` out of retro refuses until `check` passes, the old pages that this branch touches are updated or confirmed, and the note is closed, or a reason "nothing new to note" is saved; with no wiki it asks as in Ask (A6)
- [ ] Find (happy, fail, edge): at session start a hook adds at most 2 lines with the path of the index, only in a repo with a wiki; step 0 of dev-workflow reads the index and the pages whose covers match the work (A5)
- [ ] Skill (happy, fail, edge): a new skill `wiki` works alone (note this, continue this work, answer from the wiki and save a good answer as a page), and a rule tells agents to use it for work outside the workflow (A4)
- [ ] Exper (happy, fail, edge): an experiment page type with fixed front matter for the self-improvement loop, a command that adds a page with its index line, and a command that lists the experiments of a skill as JSON (A2)
- [ ] Style (happy, fail, edge): pages and notes use the Kigou rule of rules/reply-style.md in Markdown form: plain headings, normal lists, one fact per line, → for a result, ※ for a side note (A18)
- [ ] Same (happy, fail, edge): two branches that write notes merge with no conflict; two branches that change one topic page give a normal git conflict, and `check` fails while conflict marks are left (A19)
- [ ] Flags (happy, fail, edge): WIKI_PUSH_GUARD_ENABLED, WIKI_PRIVATE_GUARD_ENABLED, WIKI_SESSION_HINT_ENABLED and WORKFLOW_WIKI_CHECK_ENABLED take true or false (default true); any other value stops the tool or hook with the fix (A6)
- [ ] Compat (happy, fail, edge): in a repo with no wiki the 3 hooks print nothing and block nothing, and no file is made without a yes (A17)
- [ ] Real (happy, fail, edge): one real Claude session on a sample repo: the push is refused, the agent writes the note, the push passes; a new session with no chat history then does the next step that the note names (A20)
- [ ] Ci (happy, fail, edge): unit, integration, e2e and fuzz tests pass in CI on Node 22, 24 and 26, macOS and WSL; CI of this repo runs `wiki.mjs check` (A20)

- feature flag: 4 flags, one for each hook and one for the workflow gate, default true; they act only in a repo that has a wiki (A6)
- backward compat: a repo with no wiki works as before; one question per repo at the end of dev-workflow is the only change (A17)
- non-goals: search tool, images, web page of the wiki, change of old ADRs, removal of project memory, PR 2: about 10 topic pages, the test with 10 questions, exam cases of the wiki skill (A21)
- verify env: [cloud] tools, hooks and one real Claude trial in the cloud container; [ci] CI green (A20)
- test tiers: unit, integration, e2e, fuzz (A20)
