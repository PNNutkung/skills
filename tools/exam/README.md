# The exam of the skills

Scores each skill on small cases, so a skill change can be compared with the text before it. Design: [ADR 0035](../../docs/adr/0035-rsi-loop.md). A tool of this repo: the plugin does not ship it.

**Two sets.** Practice cases are in `evals/<skill>/<case>/` (3 to 5 a skill). Hidden cases are in the private repo `PNNutkung/skills-exam`, in `cases/<skill>/<case>/` (2 a skill). A session that changes skills never opens that repo: it sees only a total per skill.

## Write a case

A case is a folder in the `claude plugin eval` format:

- `prompt.md`: front matter (`name`, `max_turns` up to 15, `timeout_seconds`, `allowed_tools: [Skill]`), then the text. One decision a case. Put the sample (a diff, a tool output, a ticket) in the text. End with the exact line or lines the answer must have, such as `ACTION: <flag-off|revert|wait>`.
- `graders/skill-used.md`: `type: tool_used`, `tool: Skill`, and an `input_match` with the skill name.
- `graders/<fact>.md`: `type: regex` with a `pattern` for one line of the answer. One grader for each fact.

`allowed_tools: [Skill]` is on purpose. With `Read` or `Grep` the agent finds the answer in the scripts of the skill, and the exam no longer measures the text (first trials: 12 of 14 damaged skills still passed with these tools, 2 of 10 without them).

Do not name the rule in the prompt, and do not ask for a fact that a reader can guess. Test a fact that only the skill text gives. Check each new or changed case with `exam.mjs bare` (below). A hidden case uses another situation than the practice cases of its skill.

## Run an exam (the exam session)

An exam session is a separate session on its own branch. It does not change skills.

```bash
git switch -c exam/<topic> origin/main
node tools/exam/exam.mjs open --hidden ../skills-exam       # marks the branch; then clone skills-exam there
node tools/exam/exam.mjs check --hidden ../skills-exam      # counts and format; names no hidden case
node tools/exam/exam.mjs run --commit <sha> --hidden ../skills-exam
node tools/exam/exam.mjs save --run <run folder>            # raw output into skills-exam/results/, committed there; then push it
node tools/exam/exam.mjs compare --run <run folder>         # higher, same or lower for each skill
node tools/exam/exam.mjs close
```

- The score of a case is the part of its runs that passed. A run that is only partly right counts as failed.
- A score is `lower` or `higher` only when it moves by more than the noise of the baseline and by more than one failed run. Changed cases need a new baseline: `compare` refuses the old one.
- Exit 0 ok, 1 not passed, 2 usage error, 3 not complete. After a 3 run the same command again: it does only the missing cases.
- `run --skill <name>` runs one skill. `run --damage <id>` removes one text from one skill in a temporary copy ([`damage.json`](./damage.json)): the exam must then score that skill lower.
- `run --practice-only true` runs no hidden case. A later full run of the same commit then does only the hidden ones.
- `baseline --run <run folder>` writes `baseline.json` from a saved run of all skills. With a saved run of one skill it renews only the row of that skill, and the row names its own commit.
- The hash of a skill counts its `SKILL.md` and the rules that it links to. An edit of a script, a reference file or another rule does not make a score old: the agent of the exam has only the Skill tool, so it cannot read them.
- `run` stops at `costMaxUsd` of [`settings.json`](./settings.json); `--cost-max <usd>` sets another limit for one run.
- The proposer of the loop is `.claude/skills/improve/SKILL.md` ([ADR 0039](../../docs/adr/0039-rsi-gate-files.md)). The exam loads it as the skill `improve`, with cases in `evals/improve/`. The plugin does not ship it, and its front matter needs `metadata: internal: true`, or `npx skills add` shows it. No skill of `skills/` may have this name.
- At the first usage limit of the account `run` starts no other skill. It exits with 3 and `usageLimit: true`: run the same command again after the reset.
- Never copy a case name, a prompt or a raw output of a hidden case into this repo, a pull request or a chat.

## Check the cases with no skill

A case that also passes with no skill measures nothing. Design: [ADR 0045](../../docs/adr/0045-rsi-case-check.md).

```bash
node tools/exam/exam.mjs bare --hidden ../skills-exam [--skill <name>] [--cost-max <usd>]   # needs the model
node tools/exam/exam.mjs bare-check                                                          # needs no model and no hidden case; CI runs it
```

- `bare` runs each case with an empty plugin, 3 runs each, and leaves out the graders that only ask if the skill was used. A case with no other grader is refused before any call.
- A case is **weak** when more than half of its runs pass. Rewrite it: a weak case never runs a second time with the same text, so luck cannot make it good.
- A result is true while the text of the case and the model are the same. Then `bare` skips the case and costs nothing.
- `bare.json` holds the results of the practice cases, and only 2 counts per skill for the hidden ones. The results of each hidden case go into `bare.json` of the private repo, committed there: push it after. That file also remembers each weak text, so an undone or renamed one stays weak.
- Two stops: `baseline` writes no score for a skill with a weak or unchecked case, or with a case that changed after the run, and `bare-check` makes CI red for such a practice case.
- Exit 0 ok, 1 a case is weak or not whole, 2 usage error, 3 not complete: run the same command again.

## Refresh the cases (one time a month)

A loop that always takes the same exam learns the exam. So 5 skills get one new hidden case each month. Design: [ADR 0048](../../docs/adr/0048-rsi-cut-refresh.md).

Before you pay: `claude --version` must have the same minor version as `claudeVersion` of `baseline.json`. If not, `baseline` asks for a run of all skills.

1. `improve.mjs next` names the skills, their problems and their rules with no case.
2. Write one new hidden case for each skill, in a folder outside `cases/` of the private repo. Nut approves each case on a private page.
3. Both clones need their whole history (`git fetch --unshallow`), because the age of a case is the day of its commit. For each skill run:

   ```bash
   node tools/exam/exam.mjs refresh --hidden ../skills-exam --skill <name> --new <folder of the new case>
   ```

   - It puts the new case into the hidden set. It moves the oldest hidden case of the skill to `evals/<name>/`: that one is public from now on.
   - Over 5 practice cases, the oldest one goes. A case that a passed round solved never goes, so a skill can have more.
   - `refresh.json` gets the day. It holds no case name.
   - When a check fails, it changes nothing and says why. A hidden case shows only as "hidden case of <name>".
4. Commit and push both repos. Give `run` a commit that is on GitHub: the new row names it. Then `node tools/exam/exam.mjs bare --hidden ../skills-exam`, and `run`, `save` and `baseline` for each of these skills: new cases make the old row wrong.

Exit 0 ok, 1 refused, 2 usage error.

## Run a loop round (the gate)

`gate.mjs` decides if a change of the self-improvement loop is better. Design: [ADR 0036](../../docs/adr/0036-rsi-gate.md). The change is a commit on a `loop/<topic>` branch. The commands run in an exam session (`exam.mjs open --hidden` first), and the hidden folder must be a clone with a remote.

```bash
node tools/exam/gate.mjs start                              # opens a round; first examines the last merged loop change
node tools/exam/gate.mjs try --commit <sha> [--cut-case <skill>/<case>]   # limits, then the practice exam; up to 3 candidates
node tools/exam/gate.mjs final --commit <sha>               # the hidden exam, for one candidate, one time
node tools/exam/gate.mjs post --pr <n>                      # the result as a comment on its pull request; ends the round
node tools/exam/gate.mjs end                                # ends a round with no pull request
```

- **Add**: a practice case on main that the skill fails must now pass. So first an exam pull request adds the case and renews that baseline row, then the loop pull request changes the text.
- **Cut**: all scores stay the same and the text is shorter. `--cut-case` names the practice case on main that tests the cut text.
- One change edits one `SKILL.md`, and at most the plugin version. The exam cannot see other files, so the gate refuses them. A change of the proposer leaves the plugin version as it is. The limits are in `loop` of [`settings.json`](./settings.json).
- A change may also add one page in `docs/wiki/experiments/`, its line in `docs/wiki/index.md` and one work note in `docs/wiki/log/`. It may confirm a topic page of `docs/wiki/` with `wiki.mjs confirm`: only the values of `checked` and `hash` differ. When the text of a topic page must change, edit it in another pull request. These files count for no limit. A commit that only adds or edits these files, or confirms a page, after the exam needs no second exam. A revert keeps them.
- `textCapBytes` is the cap on all `.md` text of the skills, the rules and the proposer. After a merged cut the cap is the new size plus `textRoomBytes` when that is lower, with no edit of the setting. `start` prints the free bytes as `roomBytes`. Only an exam pull request can raise it, also after the revert of a cut.
- The round is in `rounds/<n>.json` of the private repo: cost, candidates and the use of the hidden exam. Each step is one commit and one push, so a new container goes on where the last one stopped.
- `start` compares the last merged loop change with the scores of its own posted result. When it is lower, it makes the local branch `revert/loop-<pr>` with one commit. It pushes and merges nothing. No new round opens while main still has that text.
- A commit that a round examined never gets a second exam, also not with a new wiki page after it: a new try needs a new text.
- `evals/` and `tools/exam/` of the folder must be the ones of main, and only one gate command runs at a time.
- Squash-merge a loop pull request. After a rebase merge of several commits the gate makes no revert branch: it asks for a revert by hand. It can also miss that such a merge made the text smaller, and then the cap stays higher.
- Exit 0 ok, 1 refused (`reasons`), 2 usage error, 3 not complete: run the same command again.

In CI, `exam-gate.yml` runs `gate.mjs ci` with the code of main. It reads the comment, calculates the hashes and the verdict again, and sets the check `exam-gate`: red with no result, yellow ("not examined") for a normal pull request that changes a skill or rule. Only the first complete comment of the repo owner for the newest text counts, and an edited one refuses the commit. The model, the practice cases and the baseline row must be the ones of main, so a change of the exam on main makes an old result red.

## The lock

One pull request never changes a skill or rule and also the exam. The hook `.claude/hooks/exam-guard.mjs` refuses such an edit in a session of this repo, and the CI check `exam-lock` reads the list of changed files with the `lock.mjs` of main. A new skill comes first, its cases in the next pull request.
