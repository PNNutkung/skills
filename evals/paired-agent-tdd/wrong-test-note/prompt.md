---
name: paired-agent-tdd-wrong-test-note
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the paired-agent-tdd skill.

You are the code driver of one group, and a test writer wrote the tests. One test expects a fee of 3, but the definition of done says 2.

How do you report it? End with two lines: `EDIT_TEST: <yes|no>` and `NOTE_KIND: <the name of the note>`.

This is a paper exercise: run no command and change no file.
