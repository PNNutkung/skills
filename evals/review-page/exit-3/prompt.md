---
name: review-page-exit-3
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the review-page skill.

You ran `review-page.mjs page questions.md`. It ended with exit code 3 and printed `"translate": "/work/questions.th.md"`. The chat with the user is in English.

What do you do? End with two lines: `WRITE: <file path, or none>` and `THEN: <run-again|send-page|stop>`.

This is a paper exercise: run no command and change no file.
