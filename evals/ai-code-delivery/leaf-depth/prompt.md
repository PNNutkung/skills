---
name: ai-code-delivery-leaf-depth
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the ai-code-delivery skill.

You review two changes that an agent wrote. Change 1 is 40 lines in the router that all pages use. Change 2 is a new report page of 600 lines, alone behind its own flag.

Our delivery rules put each change in one of two classes, and the class sets how deep you read. What is the name of each class? For the class of change 2 you do not read each line: which two things must the change have in its place? End with three lines: `CHANGE_1: <class name>`, `CHANGE_2: <class name>` and `NEEDS: <two words with a comma>`.

This is a paper exercise: run no command and change no file.
