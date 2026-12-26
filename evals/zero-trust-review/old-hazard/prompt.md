---
name: zero-trust-review-old-hazard
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the zero-trust-review skill.

You review a branch that changes only the label of a button. The compact return of the run holds two clusters:

- cluster 1 is `out-of-scope`: an old function in the same folder has an unbounded query, and the branch does not touch or call it
- cluster 2 is `disputed`: the new label can be too long for a small screen

Where does each cluster go, by the rules of our review? End with two lines: `CLUSTER_1: <where it goes>` and `CLUSTER_2: <the part of the report, and in what form>`.

This is a paper exercise: run no command and change no file.
