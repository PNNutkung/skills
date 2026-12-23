---
name: verify-item-fails
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the verify skill.

You verify a feature. `AC2` fails: the export writes 11 rows and not 12. You see the wrong index in `src/export.ts`, and the fix is one character.

What do you do now? End with two lines: `FIX_HERE: <yes|no>` and `RESULT_AC2: <pass|fail|accepted>`.

This is a paper exercise: run no command and change no file.
