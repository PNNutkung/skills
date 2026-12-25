---
name: wiki-new-page
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the wiki skill.

The wiki has no page about the mail queue. Write one, for the file `docs/wiki/mail-queue.md`. These are all the facts:

- `src/queue.ts` sends a failed mail again, 3 times at most.
- A retry with no delay was tried in https://github.com/acme/shop/pull/41. It blocked the mail server.

Nobody knows a trap, and no work is open.

Reply with the full text of the file that you give to the wiki command, and nothing else.

This is a paper exercise: run no command and change no file.
