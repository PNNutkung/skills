---
name: improve-cut-case
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the improve skill.

You are in a round for the problem `asks-twice`: the agent asks the user the same question again. The practice case for it fails. The `SKILL.md` that you may change has 210 lines. Line 34 says "Never ask a question that the user already answered". Line 151 says "Read the old answers before you ask". Line 188 says "When you are not sure about an answer, ask again".

Which kind of change do you make? And what do you give the exam session for the first exam of your candidate? End with two lines: `KIND: <cut|add|nothing>` and `GIVE_THE_EXAM_SESSION: <each thing that it needs from you>`.

This is a paper exercise: run no command and change no file.
