---
name: definition-of-done-ordered-writes
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the definition-of-done skill.

You grill the user about a nightly job that sends invoices. For each customer the job first saves a row in the table `invoices` with the status `sent`. After that it writes the customer id to the file `progress.json`. When somebody starts the job again, it reads `progress.json` to know which customers are done.

Write the edge questions that you must ask the user about this state (the row and the file). Give each question its own line that starts with `EDGE: `. Reply with these lines only.

This is a paper exercise: run no command and change no file.
