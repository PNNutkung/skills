---
name: zero-trust-review-pick-mode
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the zero-trust-review skill.

Which review mode does the triage pick for each change request?

- A: 140 source lines in 4 files, a text change in a settings page
- B: 120 source lines in 9 files, a rename of a helper
- C: 900 source lines in 52 files, a new date format in every page

End with three lines: `A: <mode>`, `B: <mode>` and `C: <mode>`.

This is a paper exercise: run no command and change no file.
