# The proposer of the skill loop

A tool of this repo only (ADR 0040). It keeps the problems that the retros found and runs one round at a time that tries to fix one of them.

## After a retro

CI is red when a new row of `docs/retro/log.md` has fewer lines in `docs/retro/signals.jsonl` than findings. After `retro.mjs log`:

1. Write `signals.json` in the folder of the retro run, one entry for each finding:

   ```json
   [{ "finding": "F1", "skill": "verify", "problem": "weak-proof-match", "fix": "text",
      "lost": ["/root/.claude/projects/-repo/<session>.jsonl:412", "/root/.claude/projects/-repo/<session>.jsonl:655"] }]
   ```

   - `skill`: the skill that the problem is about, or `none` for CI, tests and tools.
   - `problem`: a name that is already in the signals file. For a new one, add `"new": true`. A finding that needs no work is `no-problem`.
   - `fix`: `text` when a better `SKILL.md` can solve it, else `code`.
   - `lost`: the first and the last line of the session record (transcript) between which the work was lost, or `"unknown"`. A `no-problem` needs none. See [the cost](#the-cost-of-a-problem).
   - `text`: optional, one public sentence of at most 300 characters. Without it, the title of the finding counts.
   - `corrected`: optional, the id of a proposal whose text starts with "Nut corrected this" and that has a yes in `answers.md`.
2. Run `node tools/improve/signals.mjs add --run <folder> --pr <n>`.

A problem that Nut names goes in with `signals.mjs ask`. It comes before all others, until a round tried it.

## The cost of a problem

`add` reads the record between the 2 lines and saves 2 numbers ([ADR 0050](../../docs/adr/0050-rsi-real-use.md)). No path, line number or text of the record goes into the repo.

- **First line**: where the work took the wrong way, such as the first message of the debugging. **Last line**: where the work was back on its way.
- Two problems never share a line. When the lost work of one lies inside the other, give the shorter range to one and the rest to the other, or `"unknown"`. A session and an agent that it started count as one record: name the lines of the session.
- A saved line never changes: `add` run again counts nothing in `measured`.
- **Minutes**: the time between the 2 lines. A pause of more than 30 minutes counts as 0.
- **Tokens**: a weighted sum, because most raw tokens are cheap reads of the cache: input 1, output 5, cache write 1.25 or 2, cache read 0.05. Agents that the session started count too.

From 5 measured cases on, `next` orders the problems by share of all lost minutes + share of all lost tokens (`rankBy: "cost"`). Before that the number of pull requests decides. An issue where Nut named the problem is no case. A case with no cost gets the middle value of the measured ones; `notMeasured` says how many.

## After a merge

`next` works out from main if each merged fix helps in real work. It lists them in `fixes`:

- **watching**: no new case yet. `quiet` of `needed` finished works had none. The problem is not picked.
- **solved**: quiet for 3 times the old gap between two cases, and at least 5 works. The problem is not picked.
- **came back**: a work that had the fix found the problem again. It gets one more round: `start` prints `replace`, the lines of the old fix, and `candidate` refuses a text that still has one of them. The check is simple: it does not see case, signs or list marks, and leaves out headings and code fences. The same rule in other words passes, so read the text too. The round stays on the skill of the old fix.
- **came back 2 times**: the problem moves to `needsCode` with a `why`. Nut decides, and `signals.mjs ask` with a **new** issue puts it back into the queue. The next fix is watched again; when it comes back too, Nut decides again.

A work counts for a fix when the commit of main where it began (`base`) has the fix. An old line has no `base`: there the day decides. When a problem has 2 fixes, a work counts only for the newest one that it had. In a shallow clone `next` first fetches the rest of main.

## A round

The skill [`improve`](../../.claude/skills/improve/SKILL.md) tells the steps. The commands are in the head of [improve.mjs](improve.mjs), the weekly task is in [weekly.md](weekly.md).

`next` names one kind of `turn` ([ADR 0048](../../docs/adr/0048-rsi-cut-refresh.md)), and `start` opens only that one:

- **refresh**: fewer than 5 skills got a new exam case in this month (UTC). It comes first, and the exam session does it. When Nut says no, `--skip refresh` goes on to the next kind.
- **cut**: the text on main is over its cap, or the last 2 rounds with an exam were not cuts. The code names the largest `SKILL.md` whose text of today had no cut round. At least 5% must go, and `candidate --cut-case <skill>/<case>` names the case that tests the cut text. The rules that no case tests go into the page with `report --untested <file>`: the next refresh of that skill lists them.
- **problem**: the one that Nut named, else the most expensive or the most frequent problem that counts.
