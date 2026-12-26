---
name: verify-weak-expect
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the verify skill.

Check this verify plan before it runs. All commands and all environments are right.

```json
{"items": [
  {"id": "AC1", "env": "cloud", "run": "npm run check-links"},
  {"id": "AC2", "env": "cloud", "run": "node cli.mjs export"},
  {"id": "AC3", "env": "cloud", "run": "node cli.mjs clean", "expect": "done"},
  {"id": "AC4", "env": "cloud", "run": "node cli.mjs export --bad", "exit": 1},
  {"id": "AC5", "env": "cloud", "run": "node --test test/export.test.mjs"}
]}
```

Which entries does the plan check refuse because of the expect? End with one line: `REFUSED: <ids with commas>`.

This is a paper exercise: run no command and change no file.
