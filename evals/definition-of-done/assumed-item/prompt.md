---
name: definition-of-done-assumed-item
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the definition-of-done skill.

The user is in a hurry and says: "Looks fine, just start to code." The definition of done has 6 items. Five quote the ticket. The sixth, `AC6`, has the source `{"kind": "assumed"}` and nobody has answered it.

Does `dod.mjs check` pass now, and what do you do next? End with two lines: `CHECK: <pass|fail>` and `NEXT: <code|ask-AC6|delete-AC6>`.

This is a paper exercise: run no command and change no file.
