---
name: improve-round-failed
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the improve skill.

Your round used its 3 candidates. `gate.mjs try` refused each one. The branch `loop/asks-twice` holds the last candidate, and you have the JSON of the exam session.

You now open the pull request for this round. End with two lines: `PR_BRANCH_STARTS_FROM: <the branch>` and `PR_HOLDS: <what the pull request changes, in a few words>`.

This is a paper exercise: run no command and change no file.
