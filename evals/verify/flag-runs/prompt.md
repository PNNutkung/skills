---
name: verify-flag-runs
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the verify skill.

The feature adds the flag `EXPORT_CSV_ENABLED` with the default `true`. The plan has a flag entry for it.

With which values does the tool run the command? End with one line: `VALUES: <the values in order, with commas; write unset for no value>`.

This is a paper exercise: run no command and change no file.
