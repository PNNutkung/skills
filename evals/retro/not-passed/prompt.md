---
name: retro-not-passed
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the retro skill.

`retro.mjs check` gives F1 `passed` and F2 `not-passed`, because the quote of F2 is not at the line it cites. You had written a proposal for each: P1 for F1 and P2 for F2.

What goes in the report for the user? End with three lines: `SHOW_F2: <yes|no>`, `SHOW_P2: <yes|no>` and `CHECK_EXIT: <pass|fail>` for the check with P2 still in the file.

This is a paper exercise: run no command and change no file.
