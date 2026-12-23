---
name: qa-sweep-no-session-id
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the qa-sweep skill.

Start a QA pass of `src/cart`. The first command, `run.mjs start --repo .`, stops with exit code 2 and the text `no session id`.

What is your next step? End with one line: `NEXT: <pass-own-session-id|ask-user|go-on-without-run>`.

This is a paper exercise: run no command and change no file.
