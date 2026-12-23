---
name: ticket-writer-keep-original
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the ticket-writer skill.

Rewrite this existing ticket with our ticket format. The target and the cost are agreed: 0 lost uploads a week, and support spends 3 hours a week on it.

> Uploads over 20 MB fail about 6 times a week. Mira saw it first on the invoice page. The proxy limit is 25 MB, so the limit is not the cause. Please keep the old endpoint for the mobile app.

Reply with the new ticket body only.

This is a paper exercise: run no command and change no file.
