---
name: paired-agent-tdd-is-it-done
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the paired-agent-tdd skill.

`tdd.mjs verify` printed: `dod` covered 12 of 12, `final: true`, `unfixed: []`, `notDone: []`, and `overridden: ["G2 green gate"]`. The user asks: "Is it done?"

End with two lines: `DONE: <yes|no>` and `BECAUSE: <the field that decides it>`.

This is a paper exercise: run no command and change no file.
