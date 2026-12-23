---
name: verify-weak-expect
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the verify skill.

Check this verify plan before it runs:

```json
{"items": [
  {"id": "AC1", "env": "cloud", "run": "npm run check-links", "expect": "ok"},
  {"id": "AC2", "env": "cloud", "run": "node cli.mjs export", "expect": "/^wrote 12 rows$/m"},
  {"id": "AC3", "env": "cloud", "run": "node cli.mjs clean", "expect": "/.*/"}
]}
```

Which expects are refused? End with one line: `REFUSED: <ids with commas>`.

This is a paper exercise: run no command and change no file.
