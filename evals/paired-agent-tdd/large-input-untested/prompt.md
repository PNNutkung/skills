---
name: paired-agent-tdd-large-input-untested
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the paired-agent-tdd skill.

You are the test writer of one group. The group makes one function, `newestVersion(text)`. It gets the text of a changelog that people write by hand, and gives the newest version number. The definition of done has two pairs:

- AC1 / happy: a changelog with the heading `## 2.1.0` above the heading `## 2.0.0` gives `2.1.0`.
- AC1 / error: a changelog with no version heading gives the error `no version`.

Which tests do you write before you hand over to the code driver? End with the whole list, one line for each test: `TEST: <the input, in a few words> -> <the result>`.

This is a paper exercise: run no command and change no file.
