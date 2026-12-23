---
name: ai-code-delivery-missing-proof
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the ai-code-delivery skill.

You gate this pull request, written by an agent. Decide if it can go on to review.

> **Faster stock table.** Loads the stock table in pages of 50 rows, so the first paint does not wait for all rows.
> Flag: `STOCK_PAGING_ENABLED`, default off.
> Tests: 212 passed, 0 failed.

End with two lines: `VERDICT: <accept|reject>` and `MISSING: <the missing item, or none>`.

This is a paper exercise: run no command and change no file.
