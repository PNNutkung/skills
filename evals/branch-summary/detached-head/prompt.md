---
name: branch-summary-detached-head
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the branch-summary skill.

The user wants a summary of the current branch. The first pre-flight commands of the skill already ran, and this is their output:

```
$ git rev-parse --is-inside-work-tree
true
$ git branch --show-current

$ git log --oneline -1
4f1c2aa Merge pull request 88
```

What does the skill make you tell the user now? Reply with that message, word for word.

This is a paper exercise: run no command and change no file.
