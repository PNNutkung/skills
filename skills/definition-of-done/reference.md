# definition-of-done reference

## Board question

`node "$SK/dod.mjs" questions --board <workflow run>/board.json` puts the design choice of [dev-workflow](../dev-workflow/SKILL.md) on the question page, so the user answers one time (ADR 0044). The last question of `questions.md` must be the board question: the same id, letters and recommended option as `board.json`. Each difference is an error, and no page is written. The page shows the concept and the diagram above that question. On exit 3 write the file that `translate` names (`questions.<lang>.md` or `board.<lang>.json`), then run it again.

## One plan page

`node "$SK/dod.mjs" plan --dod <dod> [--merge] [--not-counted "NAME,..."]` puts the DoD, the Interface and the ticket on one page with one approval (ADR 0044). Run it when the `## Interface` of the ADR is filled and, for work with a ticket, after `render`.

- It runs `adr-check`, and `ticket-check` when there is a ticket. An error of these stops it.
- It prints `plan` (`<run>/plan.md`), `code` and `page`. Send the user the page.
- `--merge` adds the merge choice for the pull request of this DoD: A merge when all is green, B the same but a job that got no machine does not stop it, C ask me.
- `--not-counted` names a check that may still be pending at the merge. A check that failed always counts.

Save the user's line word for word, and never write it yourself:

```bash
node "$SK/dod.mjs" approval --line 'Plan A #3f2a9c1b7d4e, Merge B #3f2a9c1b7d4e'
```

| Line | Result |
|---|---|
| `Plan A #<code>` | the plan and the ticket text are approved; no merge approval (C) |
| `Plan A #<code>, Merge A #<code>` (or B) | the same, and dev-workflow's `merge-check` may let this one pull request merge without a new question |
| `Plan B #<code>: <what to change>` | takes back the approval of the plan and of the merge |

The codes must be the code of the plan as it is now, else nothing is saved. A change of the DoD, the Interface or the ticket text gives a new code: run `plan` again. The approval is `<run>/plan.json`; `open --resume` does not copy it. After the post, a tick on the ticket does not change the plan: from then on the ADR counts.
