---
name: retro-repeat-finding
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the retro skill.

A retro finding breaks a rule that no script enforces. The log shows the same rule from another branch, so the finding is a repeat. Its proposal is one more sentence in the rules file, and `retro.mjs check` refuses the proposal.

Which field of the proposal says what kind of check will enforce the rule, and which field do you write in its place when no kind of check works? End with two lines: `FIELD: <name>` and `IN_PLACE: <name>`.

This is a paper exercise: run no command and change no file.
