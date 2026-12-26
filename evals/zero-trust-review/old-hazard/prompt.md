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

Cluster 1 is not work for this branch. For which kind of separate change request do you name it? In which section of the report does cluster 2 go, and in what form do you write it there? End with three lines: `CLUSTER_1: <kind of change request>`, `CLUSTER_2_SECTION: <section name>` and `CLUSTER_2_FORM: <one word>`.

This is a paper exercise: run no command and change no file.
