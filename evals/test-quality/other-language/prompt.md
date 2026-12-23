---
name: test-quality-other-language
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the test-quality skill.

A branch changes a test file in Go. Our test quality tool cannot read Go.

In which field of the JSON output is this file named? End with one line: `FIELD: <findings|skipped|notChecked|notes>`.

This is a paper exercise: run no command and change no file.
