---
name: test-quality-branch-findings
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the test-quality skill.

The branch stage of our test quality tool reports one finding in each of these two repos:

- repo 1: the cover command writes an lcov file with line records only, no branch records
- repo 2: a changed source line has the comment `/* c8 ignore next */` above it

What is the name of the check in each finding? End with two lines: `REPO1: <check>` and `REPO2: <check>`.

This is a paper exercise: run no command and change no file.
