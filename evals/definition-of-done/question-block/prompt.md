---
name: definition-of-done-question-block
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the definition-of-done skill.

You grill the user about a new "export as CSV" button. The ticket does not say what happens when the report has 0 rows. Today the page shows an empty table (`src/reports/table.ts:31`).

Write this one question as the block that you save in `questions.md`, as `Q3`. Reply with the block only.

This is a paper exercise: run no command and change no file.
