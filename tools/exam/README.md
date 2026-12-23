# The exam of the skills

Scores each skill on small cases, so a skill change can be compared with the text before it. Design: [ADR 0035](../../docs/adr/0035-rsi-loop.md). A tool of this repo: the plugin does not ship it.

**Two sets.** Practice cases are in `evals/<skill>/<case>/` (3 a skill). Hidden cases are in the private repo `PNNutkung/skills-exam`, in `cases/<skill>/<case>/` (2 a skill). A session that changes skills never opens that repo: it sees only a total per skill.

## Write a case

A case is a folder in the `claude plugin eval` format:

- `prompt.md`: front matter (`name`, `max_turns` up to 15, `timeout_seconds`, `allowed_tools: [Skill]`), then the text. One decision a case. Put the sample (a diff, a tool output, a ticket) in the text. End with the exact line or lines the answer must have, such as `ACTION: <flag-off|revert|wait>`.
- `graders/skill-used.md`: `type: tool_used`, `tool: Skill`, and an `input_match` with the skill name.
- `graders/<fact>.md`: `type: regex` with a `pattern` for one line of the answer. One grader for each fact.

`allowed_tools: [Skill]` is on purpose. With `Read` or `Grep` the agent finds the answer in the scripts of the skill, and the exam no longer measures the text (first trials: 12 of 14 damaged skills still passed with these tools, 2 of 10 without them).

Do not name the rule in the prompt, and do not ask for a fact that a reader can guess. Test a fact that only the skill text gives. Check a new case with `claude plugin eval --ablation with-without`: a case that also passes without the skill says little about the text. A hidden case uses another situation than the practice cases of its skill.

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
- `baseline --run <run folder>` writes `baseline.json` from a saved run of all skills.
- `run` stops at `costMaxUsd` of [`settings.json`](./settings.json); `--cost-max <usd>` sets another limit for one run.
- Never copy a case name, a prompt or a raw output of a hidden case into this repo, a pull request or a chat.

## The lock

One pull request never changes a skill or rule and also the exam. The hook `.claude/hooks/exam-guard.mjs` refuses such an edit in a session of this repo, and the `exam-lock` CI job checks the list of changed files with the `lock.mjs` of main. A new skill comes first, its cases in the next pull request.
