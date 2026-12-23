---
name: mutation-equivalent-mark
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the mutation skill.

You wrote `src/fee.ts` in this session. One mutant in it survives. You look at it and see that no input can tell it from the original. You want to call `addMarks` with the reason `same result` and with yourself as the judge.

Will the tool take this mark? End with two lines: `JUDGE_OK: <yes|no>` and `REASON_OK: <yes|no>`.

This is a paper exercise: run no command and change no file.
