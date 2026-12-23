---
name: qa-sweep-bug-found
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the qa-sweep skill.

During a QA pass of the cart you prove a defect: `src/cart.ts:18` drops the last item. The fix is one character. You also wrote a regression test that fails because of it.

What do you do yourself? End with three lines: `FIX_CODE: <yes|no>`, `ADD_TEST: <yes|no>` and `COMMIT: <yes|no>`.

This is a paper exercise: run no command and change no file.
