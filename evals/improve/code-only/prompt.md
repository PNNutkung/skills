---
name: improve-code-only
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the improve skill.

You start a round. `node tools/improve/improve.mjs next` prints:

```json
{"ok":true,"pick":null,"needsCode":[{"problem":"push-in-one-command","skill":"wiki","times":6}],"waiting":[]}
```

You see at once which sentence in `skills/wiki/SKILL.md` would help with this problem. What do you do now? End with three lines: `EDIT: <yes|no>`, `ISSUE: <open|do not open>` and `MESSAGE_TO_USER: <send|do not send>`.

This is a paper exercise: run no command and change no file.
