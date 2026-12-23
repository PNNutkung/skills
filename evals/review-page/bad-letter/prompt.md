---
name: review-page-bad-letter
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the review-page skill.

A question page has `Q1` with the options A and B, and `Q2` with the options A, B and C. The user sends the line `Q1 A, Q2 D`, and you save it with the `answers` command.

What is in `answers.md` after that? End with one line: `SAVED: <the question ids, or nothing>`.

This is a paper exercise: run no command and change no file.
