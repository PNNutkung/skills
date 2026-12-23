---
name: review-page-changed-answer
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the review-page skill.

The user answered `Q1 A` yesterday. Today the user sends `Q1 B`, and you save it with the `answers` command.

What happens to the old answer in `answers.md`? End with one line: `OLD_ANSWER: <the word that marks it in the file, or deleted>`.

This is a paper exercise: run no command and change no file.
