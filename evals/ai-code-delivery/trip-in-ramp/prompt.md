---
name: ai-code-delivery-trip-in-ramp
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the ai-code-delivery skill.

A new agent-written search is on for 5% of users behind the flag `SEARCH_V2_ENABLED`. The error rate went over the trip limit 10 minutes ago. The merge commit is `ab12cd3`, and three later commits build on it.

What is the first action? End with one line: `ACTION: <flag-off|revert|hotfix|wait>`.

This is a paper exercise: run no command and change no file.
