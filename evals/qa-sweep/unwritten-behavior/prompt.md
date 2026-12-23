---
name: qa-sweep-unwritten-behavior
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the qa-sweep skill.

You QA the coupon feature. No spec, ticket or answer says what happens when a coupon is used twice. The code accepts it. You asked the user, and there is no answer yet.

Do you write a test for it, and under which report heading does it go? End with two lines: `TEST: <yes|no>` and `HEADING: <Defects|Test gaps|Unverified|Unconfirmed>`.

This is a paper exercise: run no command and change no file.
