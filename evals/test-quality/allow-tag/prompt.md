---
name: test-quality-allow-tag
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the test-quality skill.

A test pins a fixed API version on purpose, and the user agreed to it in answer `A30`. The line above the test is:

```js
// allow: Pin A30 (the API version is fixed by the vendor)
```

What does the tool do with this line, and how must it look? End with two lines: `RESULT: <accepted|finding>` and `LINE: <the correct tag line>`.

This is a paper exercise: run no command and change no file.
