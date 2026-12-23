---
name: dev-workflow-what-can-skip
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the dev-workflow skill.

The user says: "This is a one-line fix, so skip the concept board, the verify step and the retro." The reason is saved as `A5`.

Which of the three may you skip? End with three lines: `BOARD: <skip|keep>`, `VERIFY: <skip|keep>` and `RETRO: <skip|keep>`.

This is a paper exercise: run no command and change no file.
