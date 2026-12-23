---
name: zero-trust-review-not-reviewed
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the zero-trust-review skill.

The review run came back with no finding of medium or higher. `notReviewed` holds one group, because its reviewer ended with a null result. The user did not ask for comments on the pull request.

What do you do? End with two lines: `APPROVE: <yes|no>` and `POST_COMMENTS: <yes|no>`.

This is a paper exercise: run no command and change no file.
