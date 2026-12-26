---
name: verify-accepted-miss
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the verify skill.

`AC6` asks for a cold start under 2 s. It takes 2.6 s. The user wrote in answer `A6`: "2.6 s is fine for now". You put `"accepted": "A6"` and the field that says the goal was not reached into the plan entry. The item proves the outcome `O2`, and all other items of `O2` passed.

Which result line does the tool write for `AC6`, and which status does `O2` get? End with two lines: `LINE: <the full result line>` and `O2: <status>`.

This is a paper exercise: run no command and change no file.
