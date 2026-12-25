---
name: wiki-still-right
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the wiki skill.

The wiki check warns that `docs/wiki/billing.md` is old, because `src/invoice.ts` changed. You read the page and the new code. Each line of the page is still true, so its text needs no edit.

Which command do you run now? End with one line: `COMMAND: node "$WK/wiki.mjs" <the rest of the command>`.

This is a paper exercise: run no command and change no file.
