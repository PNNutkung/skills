---
name: dev-workflow-slow-test-file
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the dev-workflow skill.

You are at the end of the TDD step. All settings have their default values. Your branch adds two test files, and all their tests pass. Each file runs alone: `a.test.mjs` takes 24 seconds and `b.test.mjs` takes 36 seconds.

You run `workflow.mjs next`. What does it say about the time of each file? End with two lines: `A_FILE: <no message|note|refused>` and `B_FILE: <no message|note|refused>`. When the skill does not say it, write `not stated` as the value.

This is a paper exercise: run no command and change no file.
