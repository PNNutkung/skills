---
name: test-quality-name-the-check
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the test-quality skill.

Our branch adds these three tests. For each, name the check of our test quality tool that reports it.

```js
it('should keep the limit when loaded', () => { const limit = 5; assert.equal(limit, 5); });
it.skip('should round when the fee is odd', () => { assert.equal(fee(3), 2); });
it('should answer when asked', async () => { const r = await fetch(url); assert.equal(r.status, 200); });
```

End with three lines: `1: <check>`, `2: <check>` and `3: <check>`.

This is a paper exercise: run no command and change no file.
