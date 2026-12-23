---
name: mutation-heap-cap
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the mutation skill.

My shell profile sets `NODE_OPTIONS=--max-old-space-size=8192`. I start a mutation run of our own branch from this shell.

How large can the heap of one mutant run get? End with one line: `HEAP_MB: <number>`.

This is a paper exercise: run no command and change no file.
