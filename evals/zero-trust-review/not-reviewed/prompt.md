---
name: zero-trust-review-not-reviewed
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the zero-trust-review skill.

A `standard` review run came back with no finding of medium or higher. `notReviewed` holds one group, because its reviewer ended with a null result. You resumed the run, and the group is still in `notReviewed`. The user did not ask for comments on the pull request.

Can the verdict be APPROVE, which mode do you run next, and which setting makes the tools refuse a comment that nobody asked for? End with three lines: `APPROVE: <yes|no>`, `NEXT_MODE: <mode name>` and `SETTING: <NAME=value>`.

This is a paper exercise: run no command and change no file.
