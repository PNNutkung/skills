# Verify: reference

Detail moved out of [SKILL.md](./SKILL.md) to keep it under its size cap ([ADR 0022](../../docs/adr/0022-skill-size-caps.md)). SKILL.md has the short rule; this file has the fields and the section lines.

## Presets

The whole title must stand on a pass line. Tags come from the test files or folders the command names (not globs), or the test files the branch changed since the default branch when it names none, so an old test whose tag reuses a short id credits nothing; a `# SKIP` or `# TODO` line never credits; a bad tag or a named file that cannot be read is a `warning:` on stderr and in the output's `warnings`, never a credit. An expect you add to a preset command must hold too.

## Image (seen)

**Image.** `image:` is a repo path that a `run` entry makes (not remote, ci or accepted), with `want:`: one line that says what the image must show. The item fails when the image is not there or has 0 bytes. Else it is `result: waiting` (exit 1, `needsSeen`) until you open the image with the Read tool and run `seen` (step 4).

**Seen** (ADR 0027): for each `needsSeen` item, open the image with the Read tool (the `verify-read` hook starts on every Read; it records a Read of a planned image, with its hash, only while a run is open; the guard denies any other write of `reads.jsonl`), then `node "$SK/verify.mjs" seen --id AC5 --text "<what you see: numbers, labels, layout>"`. It refuses a bare word, under 20 characters, the `want:` text, or no Read of the current file in this session. It writes `seen:` and `result: pass`. When the image changes, `status` puts the item back to `waiting` (`staleSeen`).

## Perf

**Perf.** A `run` entry may add `perf` to check wall time (ADR 0014): `target` (seconds; the median of the counted runs must be at or below it), `claim` (`faster` or `notSlower`, against a before side), or both; `runs` (`VERIFY_PERF_RUNS_MIN` or more, at most 50); `limiter` (what limits the time) and `matters` (why it matters end to end), each a sentence, not a bare word. The before side is `before` (a second command, run in the repo root) or, by default, the same command in a git worktree of `base` (default: the merge base of HEAD with the default branch: `origin/HEAD`, else `main`, else `master`) in the run folder, removed afterwards; give `before` or `base`, not both, and only with a `claim`; an entry with `flag` cannot have `perf`. `run` runs perf entries one at a time after every other entry: one warm-up per side (not counted), then the counted runs in ABBA order (before, after, after, before, ...) so neither side always runs second, each judged by its exit and expect; a failed run is left out of the timings and fails the item (`N of M runs failed`). A difference is measurable only when the exact one-sided Mann-Whitney U test gives p below `VERIFY_PERF_P_MAX`: `faster` passes only then, `notSlower` fails only when the after side is measurably slower (when both one-sided p are below the limit, the smaller one names the direction). `close` removes any worktree a killed run left in the run folder. The section adds `perf: faster by` / `slower by` / `no measurable difference` with the median gap in s and %, p and the run counts, a `target:` line, `before:`/`after:` (or `runs:`) lines with median, min, max, runs, errors and `warm-up: 1`, and the `limiter:`/`matters:` text. `plan` refuses a perf entry with no target and no claim, missing notes, too few runs, or run counts that can never reach the p limit (it names the count that can); and, while `VERIFY_PERF_CHECK_ENABLED` is `true`, a DoD item whose text sets a wall-time target (`<= 80 s`) with no perf entry or accepted answer, or with a perf entry whose `target` is missing or above that time.

## Number

A `run`, `remote` or `perf` entry may add `number` (ADR 0032); `plan` refuses it on flag, ci and accepted entries. No flag turns it on or off: an entry without `number` runs as before.

```json
{"id": "Merge", "env": "cloud", "run": "node merge.mjs --count", "expect": "nodes:",
 "number": {"from": "/nodes: ([\\d,]+)/", "min": 6000, "baseline": {"run": "node source.mjs --count"}, "dropMaxPercent": 2,
            "why": "the merge keeps every source node; the source has about 6,348"}}
```

- **Fields.** `from`: a `/regex/flags` with one capture group (`(?: )` for any other); the group of the last match is the value (a log that keeps several runs counts its newest). A last match whose group did not take part fails the item; an older match is never used. `min`, `max`: inclusive; `min` = `max` is an exact count. `dropMaxPercent`, `riseMaxPercent`: how far the value may fall or rise against the baseline, in percent of the baseline (0 or more). `baseline`: a number, or `{"run": "<command>"}` whose output is read with the same `from`. `why`: a sentence, not a bare word (one word under 20 characters), on where the expected size comes from (`3 months at about 600k a day is about 55M`); `plan` prints it with the bounds.
- **Formats.** An optional sign, digits with `,` or `_` between groups of three (`1,234`, `1_234`) or plain digits, optional `.` decimals and an optional exponent (`1.2e6`). Anything else fails the item: `number: "55.8M" is not a number`; capture `55.8` and write the bounds in millions. No match fails the item too; colour codes between the label and the digits are a common cause, so turn colours off.
- **Whole number.** The group must capture the whole number. `/total: (\d+)/` on `total: 1,234` fails with `captured "1" is only a part of "1,234"`, and so does a capture that leaves out decimals, an exponent or a minus sign. A unit is not a part (`12` of `12ms` and `55.8` of `55.8M` are fine). In CSV, a value next to a three-digit value looks the same as a group (`5,100`): print it with another separator.
- **Baseline command.** It runs during `run`, in the repo root, just before the entry's own command, so the command can make the change and then count. It is tried up to 3 times in total, again only after a non-zero exit, a timeout or no match; a baseline of 0 (`baseline is 0: percent not defined`) or a match that is not a number gives the same result every time and is not tried again. A remote entry takes a number baseline only: a command would run on this machine, not where the output was made.
- **Section.** The `expect:` line adds `number /…/ in [min, max]; drop <= 5% vs baseline …; why: …`. A `number:` line shows the value, and with a baseline the baseline and the change in % (`number: 587; baseline 6,348; change -90.75%`); a `baseline:` line lists every try (`baseline: try 1 exit 1; try 2 6,348`) or `6,348 (plan)`. Both lines are inside the hashed body.
- **Perf.** Every counted run on both sides is judged with `number` too, so a run out of bounds is a failed run that fails the item. A baseline is read once before the warm-up. A claim with a change limit and no `baseline` takes the before side's counted runs as the baseline: they must all print the same value, else the item fails (`before side counts differ: 6,348, 6,350`); give a `baseline` when the before side's count moves. The section adds `number: before <min>..<max>; after <min>..<max>` (`runs` with no claim).
- **Lint.** `plan` refuses: `from` that is not a /regex/ or does not have exactly one capture group; an unknown field (a typo would drop the check); no bound (no `min`, `max` or change limit); `min` above `max`; a change limit with no baseline (outside a perf claim); a baseline with no change limit; a percent below 0; a bound, baseline or percent that is not a finite number; a missing or bare-word `why`.

## Shared runs

`run` starts a command that several items share once (ADR 0043). So give items that one test command proves the same `run` text.

- The `run` text must be the same, byte for byte. An item with `flag`, `image`, `perf` or `number.baseline` always runs alone.
- Code judges each item alone on that output, with its own `exit`, `expect`, `number` and preset. A command that times out fails each item of its group.
- The section of each item says `shared: one run for AC1, AC2`, and the JSON has `shared: [{run, ids}]`.
- Nothing is kept between two `run` commands: each one starts the command again.
- `VERIFY_SHARED_RUN_ENABLED=false` gives one run for each item.

## Commit line

Each section that `run` writes names the code it ran on: `commit: <sha>`, or `commit: <sha> with uncommitted changes` when a file outside `docs/verify/` is not in a commit. dev-workflow's `merge-check` reads it: an item counts for the merge only when that commit has the same product code as HEAD, and a line with uncommitted changes never counts (ADR 0044). A section with no such line (an older file, one written by hand, or an item of another machine that `record` wrote) stays valid for the verify step, but `merge-check` asks the user about it.
