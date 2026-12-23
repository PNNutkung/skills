---
name: definition-of-done-time-target
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the definition-of-done skill.

A definition of done has this item, and the user confirmed it in answer `A7`:

> AC4: the test suite ends in 80 seconds or less.

`dod.mjs check` refuses the item, because one field is missing. End with one line: `FIELD: <the name of the JSON field>`.

This is a paper exercise: run no command and change no file.
