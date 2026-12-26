---
name: verify-item-fails
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the verify skill.

You verify a feature, and the verify run is open. `AC2` fails: the export writes 11 rows and not 12. You ask a colleague, who corrects the wrong index in `src/export.ts` at once. You start `verify.mjs run` again in the same open run, and now the export writes 12 rows.

What does the tool write for `AC2` this time? End with two lines: `RESULT_AC2: <pass|fail>` and `WHY: <the words that the why line starts with, or none>`.

This is a paper exercise: run no command and change no file.
