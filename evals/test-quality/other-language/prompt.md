---
name: test-quality-other-language
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the test-quality skill.

A branch changes two test files. The first is in Go, and our test quality tool cannot read Go. The second is a Playwright test in TypeScript that takes the `page` fixture, so the tool does only its static checks.

In which field of the JSON output does the tool name each file? End with two lines: `GO: <field name>` and `PLAYWRIGHT: <field name>`.

This is a paper exercise: run no command and change no file.
