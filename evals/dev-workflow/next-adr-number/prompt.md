---
name: dev-workflow-next-adr-number
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the dev-workflow skill.

You are at the lock step and are about to write the ADR. On the default branch the newest ADR is `0041` and the plugin version is `3.4.0`. An open pull request adds ADR `0042` and plugin version `3.5.0`. Our change is a new feature too.

End with two lines: `ADR: <number>` and `VERSION: <version>`.

This is a paper exercise: run no command and change no file.
