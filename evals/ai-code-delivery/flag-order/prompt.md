---
name: ai-code-delivery-flag-order
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the ai-code-delivery skill.

An agent will build a new checkout page. Its plan has these steps:

1. write the page and its API calls
2. create the feature flag and put the entry points behind it
3. fill in the pull request template
4. get lint and type checks green in CI

Put the steps in the order that our delivery rules ask for. End with one line: `ORDER: <4 numbers with commas>`.

This is a paper exercise: run no command and change no file.
