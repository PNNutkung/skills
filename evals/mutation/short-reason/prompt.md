---
name: mutation-short-reason
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the mutation skill.

A judge who did not write the code marks a survivor as equivalent with `addMarks`. The tool refuses the mark, because the reason is too short.

How many characters must a reason have at least? End with one line: `MIN_CHARS: <number>`.

This is a paper exercise: run no command and change no file.
