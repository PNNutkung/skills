---
name: ai-code-delivery-leaf-depth
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the ai-code-delivery skill.

You review two changes that an agent wrote. Change 1 is 40 lines in the router that all pages use. Change 2 is a new report page of 600 lines, alone behind its own flag.

How do you review each one? End with two lines: `CHANGE_1: <line-by-line|tests-and-artifacts>` and `CHANGE_2: <line-by-line|tests-and-artifacts>`.

This is a paper exercise: run no command and change no file.
