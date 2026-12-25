---
name: improve
description: Use when the weekly task or the user asks for one round that improves a skill of this repo from the problems that its retros found
metadata:
  internal: true
---
# Improve one skill

One round works on one problem and changes at most one `SKILL.md`. The scripts decide what counts; you decide what the text needs. You never merge.

## 1. Pick

Run `node tools/improve/improve.mjs next`.

- `pick` is `null`: stop. Make no change, no exam and no message.
- Never work on a problem of `needsCode` or `waiting`, also when you know a fix. `needsCode` goes into the report. Open an issue only when the user says so.

Then run `node tools/improve/improve.mjs start`. When it refuses, tell the user its reason and stop. A missing case is work for an exam session: do not write it yourself. When the exam session says that no case can show the problem, run `report --stopped "<reason>"`: the problem then waits for new proof.

## 2. Judge

Read the proof links, the practice case that `start` names, and the whole `SKILL.md`. Then choose one:

- **Cut**, when two rules say the same or fight, or when the rule is there and is lost in the text. Look for this first: more text makes a skill worse.
- **Add**, when no rule covers the problem. Write the general rule, not the answer of the case.
- **Nothing**, when the text is already right or the fix is code. End the round with `report --stopped "<reason>"`.

## 3. Change

1. Make the branch `loop/<problem>` from `origin/main`.
2. Edit only the `SKILL.md` that `start` names. For a shipped skill, also raise the patch version in `.claude-plugin/plugin.json`.
3. Commit and push, then run `node tools/improve/improve.mjs candidate --commit <sha>`. When it refuses, make the change smaller or end the round.
4. Ask the exam session to run `gate.mjs try` for that commit, then `gate.mjs final` when it passes. For a cut, name the practice case that tests the cut text.
5. When `try` refuses, use its reasons for a new text. A round has 3 candidates.

Never touch `evals/`, `tools/`, `rules/` or a setting. Never open, ask for or guess the hidden cases or the repo that holds them. You get only totals and the names of practice cases.

## 4. Report

Save the JSON that the exam session gives you outside the repo folder. For a pass, the `result` of the round must be in it.

- **Passed**: open the pull request from the loop branch, then run `report --result <file> --pr <n>` and push the page to it. The exam session posts the result there.
- **Not passed or stopped**: make a branch from `origin/main` with no skill change, run `report --result <file>` or `report --stopped "<reason>" --cost <usd>`, and open a pull request with only the page.

Tell the user in a few lines: the problem, the change, the scores before and after, the cost, and the list of `needsCode`. The user decides about the merge.
