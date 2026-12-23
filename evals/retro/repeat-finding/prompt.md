---
name: retro-repeat-finding
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the retro skill.

A retro finding breaks a rule that no script enforces. The log shows the same rule from another branch, so the finding is a repeat. Its proposal is one more sentence in the rules file, and `retro.mjs check` refuses the proposal.

Which field must you add to the proposal? End with one line: `FIELD: <level|options|recommended|labels>`.

This is a paper exercise: run no command and change no file.
