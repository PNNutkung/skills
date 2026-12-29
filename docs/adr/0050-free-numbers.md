---
touches:
  - "skills/definition-of-done/**"
  - "skills/dev-workflow/SKILL.md"
  - "hooks/dod-adr-sync.mjs"
  - "rules/checks/numbers*.mjs"
  - ".github/workflows/test.yml"
dod: free-numbers
---
# 50. Free ADR numbers and plugin versions, and a CI check for a clash

Date: 2026-12-29
Status: Accepted

## Context

### Why

two open pull requests take the same ADR number or plugin version, and the later one is repaired by hand; the ADR tools also changed ADR files and index rows of other work (PR #114)

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| ADR number clashes that reach the default branch | possible (no check) | 0: CI fails on a duplicate number | Double |
| ADR files or index rows of other work changed by the ADR tools | possible (ADR 0030 row, ADR 0031 file) | 0 | Row, Merge |
| hand renumbering after a clash | done by hand | 0: one command | Next, Adr, Renumber, Raise, Conflict |
| pull requests that change a skill and reach the default branch with an old plugin version | possible (no check) | 0: CI fails | Version, Red |

### If we do nothing

each clash costs a hand rename and can leave a broken link; on 25 December Nut had to write "Fix conflict" in 3 threads

### How we know

- O1 (ADR number clashes that reach the default branch): Double in docs/verify/free-numbers.md
- O2 (ADR files or index rows of other work changed by the ADR tools): Row, Merge in docs/verify/free-numbers.md
- O3 (hand renumbering after a clash): Next, Adr, Renumber, Raise, Conflict in docs/verify/free-numbers.md
- O4 (pull requests that change a skill and reach the default branch with an old plugin version): Version, Red in docs/verify/free-numbers.md

Quoted verbatim from the ticket and the specs this decision rests on:

T1: `dod.mjs adr` on a fixture with an open PR that holds the next number picks the one after it.
T2: with a fixture where an open pull request holds the next version, the tool gives the one after it.
T3: `dod.mjs adr` with a number writes that number in the file name, the header and the index, and refuses a number that is taken.
T4: `dod.mjs adr` on a fixture with a stale index row of another ADR leaves that row as it is.
T5: A merge commit that brings in another ADR leaves that ADR byte-equal to the merged side.
T6: A CI check fails on a fixture with two `0008-*.md` files.

## Decision

### A1: What does CI do when a pull request changes a skill but its plugin version is not above main?

Context: source: the comment on #119 says that CI names such a pull request; it does not say fail or warn
Options considered (the agent's analysis when the question was asked):
- (A) Red: the pull request cannot pass until the version goes up
  - detail: The message gives the exact version to take.
  - detail: A pull request with only docs, tests or CI tools is not checked.
  - pro: a doubled version cannot reach main by mistake
  - con: when another pull request merges first, this one needs one more push
- (B) Yellow: a warning only, CI stays green
  - pro: never stops a merge
  - con: a warning is easy to miss, and the version stays wrong
Recommended: A, merged pull requests that changed a skill since 2.19 all raised it, so red costs little
Answer: A (Red: the pull request cannot pass until the version goes up)
Trade-off accepted: when another pull request merges first, this one needs one more push

### A2: When another pull request takes your number first, does a command renumber your branch?

Context: source: the ticket counts hand renumbering after a clash, but it only asks to pick a free number at the start
Options considered (the agent's analysis when the question was asked):
- (A) Yes: one command moves your ADR to the next free number
  - detail: It changes the file name, the title, the index row and the links in your branch.
  - detail: It also raises the plugin version when main has the same or a higher one.
  - pro: no hand repair and no broken link
  - con: more code and tests in this pull request
- (B) No: the tool only tells the new number
  - pro: a smaller pull request
  - con: the agent still renames the file and each link by hand
Recommended: A, a late clash is the case that made you write in 3 threads on 25 December
Answer: A (Yes: one command moves your ADR to the next free number)
Trade-off accepted: more code and tests in this pull request

### A3: Is the list "Decided for you" (D1 to D8) right?

Context: source: the list in the box at the top of this page
Options considered (the agent's analysis when the question was asked):
- (A) Yes, use all 8
  - pro: work starts with no more questions
  - con: a choice that you did not read is used too
- (B) Change some of them
  - detail: Write the ids after the letter, for example `Q3 B: D3 B`.
  - pro: the list fits you
  - con: one more short round when a change opens a question
Recommended: A, each choice has a way back or changes nothing that works today
Answer: A (Yes, use all 8)
Trade-off accepted: a choice that you did not read is used too

The list that A3 accepts:

- D1 Flag: `DOD_FREE_NUMBERS_ENABLED`, default true. There is a way back.
- D2 GitHub cannot be read: take the number from main and the local folder, and say so. Work goes on offline.
- D3 Which number: one above the highest held one. A gap can be a number that someone still holds.
- D4 Hosts: GitHub and GitLab. The merge check already reads both.
- D5 Moved files: ADRs still follow the moves of the own branch, but not moves that a merge brings in.
- D6 Which change needs a new version: only files that users get (skills, hooks, lib, rules). Tests, docs and CI tools do not.
- D7 Old records: old ADRs and old index rows stay as they are.
- D8 Tests: unit, integration, e2e and fuzz, checked in the cloud container and in CI.

### A4: Where does the code that picks the numbers live?

Context: source: the ADR code is in the definition-of-done skill, and the CI checks are in rules/checks
Options considered (the agent's analysis when the question was asked):
- (A) In the definition-of-done skill, and CI calls the same code
  - detail: `dod.mjs numbers` prints the free ADR number and version.
  - detail: `dod.mjs adr` uses it without a new step.
  - pro: works in every repo that has the skill, also on GitLab
  - pro: the tool and CI can never disagree
  - con: the skill gets one more file
- (B) A script for this repo only, in rules/checks
  - pro: the skill stays as small as today
  - con: your other repos do not get it, and `dod.mjs adr` still picks a taken number
- (C) A robot on GitHub gives the numbers at the merge
  - pro: two pull requests can never hold the same number
  - con: it needs write access to main, and links to the ADR change after the review
Recommended: A, the clash starts in `dod.mjs adr`, so the fix belongs there
Answer: A (In the definition-of-done skill, and CI calls the same code)
Trade-off accepted: the skill gets one more file

## Interface

**Commands of `dod.mjs`.** `numbers` and `renumber` need no open DoD session.

| Command | What it does | Output (one JSON line) |
|---|---|---|
| `numbers [--repo DIR]` | reads the default branch, the local folder and the open pull requests; writes nothing | `{ ok, adr, version: { patch, minor, major } or null, held: { adr: [{ n, by }], version: [{ version, by }] }, unread? }` |
| `adr --dod FILE [--number N]` | as today, with the free number, or with N; writes only its own index row | the fields of today, plus `number` and `unread?` |
| `renumber [--repo DIR] [--slug SLUG]` | gives the branch free numbers after another pull request took them | `{ ok, adr: { from, to } or null, version: { from, to } or null, files, conflicts, unread? }` |

- `by` is `main` (the name of the default branch), `local`, or `#177` (`!177` on GitLab).
- `unread` is one text: what could not be read, and why. The numbers then come from the default branch and the local folder.
- The default branch is `origin/HEAD`, else `origin/main`, else `origin/master`, as it was last fetched. `numbers`, `adr` and `renumber` fetch it first; a fetch that fails goes to `unread`.
- `renumber` with no `--slug` takes the one ADR that the branch added. A number that nobody else holds stays. `adr: null` or `version: null` says that nothing had to change.

**What `renumber` changes**

1. It moves `NNNN-<slug>.md` to the new number and changes its title line. The Definition of done and the Interface of the ADR stay byte-equal, so an approved plan stays approved.
2. It writes the index row of this ADR, and no other row.
3. It changes the old file name and `ADR N` in lines that the branch added, in the files of the branch.
4. It raises the version in `.claude-plugin/plugin.json` by the step (patch, minor, major) that the branch took, and changes no other byte there.
5. In a merge that stopped on conflicts, it resolves the index when the branch changed only its own row, and the manifest when the branch changed only the version. It stages these two files. `conflicts` names each file that is still in conflict; it never commits.

**Modules**

| Module | New or changed | Input and output |
|---|---|---|
| `definition-of-done/numbers.mjs` | new, pure | `compareVersions(a, b)`, `stepOf(from, to)`, `nextVersion(version, step)`, `pick(held)`, `doubles(names)`, `isShipped(path)`, `judge({ names, changed, base, now })` -> a list of errors |
| `definition-of-done/claims.mjs` | new | `claims({ repo, gh, glab })` -> `{ adr, version, unread }`: what the default branch, the folder and each open pull request hold |
| `definition-of-done/renumber.mjs` | new | `renumber({ repo, slug, claims })` -> the output above |
| `definition-of-done/adr.mjs` | `upsertRow(readme, entry)` | the README with one row written; every other byte stays; no index yet: a new one |
| `definition-of-done/adrio.mjs` | `adrTarget(repo, slug, { number })`, `writeIndex(repo, { only })`, `stagedRenames(repo)` | in a merge, `stagedRenames` leaves out each rename that the merged side already has |
| `hooks/dod-adr-sync.mjs` | the row of each ADR that it changed | no other row |
| `rules/checks/numbers.mjs` | new, the CI check `[--root DIR] [--base REF]` | one JSON line `{ ok, errors }`; exit 0, 1 (a clash), 2 (a bad argument, or a base that is not there); it uses `numbers.mjs` of the skill |

**A shipped file** is one in `skills/`, `hooks/`, `lib/` or `rules/`, but not a test (`*.test.mjs`), not in `rules/checks/`. A changed `.claude-plugin/plugin.json` counts too, but a version that goes down always fails.

**Errors**

- `ADR number 50 is taken by #177 (docs/adr/0050-other.md): take 51, or leave --number out` (exit 1, nothing written)
- `ADR number 8 is used 2 times: docs/adr/0008-a.md, docs/adr/0008-b.md. Run: node skills/definition-of-done/dod.mjs renumber`
- `the plugin version 2.45.0 is not above 2.45.0 of the default branch, and this branch changes files that users get (skills/x/SKILL.md, 3 more): take 2.45.1 or higher. Run: node skills/definition-of-done/dod.mjs renumber`
- `the branch added 2 ADRs (a, b): name one with --slug` (exit 2)

**Flag.** `DOD_FREE_NUMBERS_ENABLED` (default `true`). `false`: `numbers`, `adr` and `renumber` look only at the local folder and start no network call. Another value: exit 2 with the fix. The own-row index, the merge fix and the CI check have no flag: they repair wrong behaviour.

**Known limit.** Two sessions that pick a number before either has pushed can still get the same one. CI on the second pull request catches it once the first one is merged and main is taken in, and `renumber` repairs it.

```mermaid
flowchart LR
  main["default branch"] --> claims["claims.mjs"]
  prs["open pull requests (gh or glab)"] --> claims
  folder["local folder"] --> claims
  claims --> numbers["dod.mjs numbers"]
  claims --> adr["dod.mjs adr"]
  claims --> renumber["dod.mjs renumber"]
  pure["numbers.mjs (rules)"] --> claims
  pure --> ci["rules/checks/numbers.mjs in CI"]
  ci -->|"clash"| renumber
```

## Consequences

Trade-offs we accepted:

- A1: when another pull request merges first, this one needs one more push
- A2: more code and tests in this pull request
- A3: a choice that you did not read is used too
- A4: the skill gets one more file

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:a79a573d2a342792 -->

- [ ] Next (happy, fail, edge): `dod.mjs numbers` prints the ADR number one above the highest one that the default branch, the local folder and the open pull requests hold, and in a repo with a plugin manifest the next patch, minor and major version above the highest held one; it names who holds what (T1)
- [ ] Version (happy, fail, edge): with a fixture where an open pull request holds the next plugin version, the tool gives the one after it (T2)
- [ ] Adr (happy, fail, edge): `dod.mjs adr` gives a new ADR that free number in the file name, the header and the index; the ADR of the same slug keeps its number (A4)
- [ ] Given (happy, fail, edge): `dod.mjs adr --number N` writes that number in the file name, the header and the index, and refuses a number that is taken with the name of its holder (T3)
- [ ] Row (happy, fail, edge): `dod.mjs adr` changes only the index row of its own ADR: a stale or missing row of another ADR stays byte-equal (T4)
- [ ] Merge (happy, fail, edge): a merge commit that brings in another ADR and moved files leaves that ADR and its row byte-equal to the merged side; a file that the branch itself moves is still followed (T5)
- [ ] Renumber (happy, fail, edge): one command moves the ADR of the branch to the next free number: the file name, the title, the index row, and the links and "ADR N" mentions in lines that the branch added; it changes no line of other work, and a second run changes nothing (A2)
- [ ] Raise (happy, fail, edge): the same command raises the plugin version by the same kind of step (patch, minor or major) that the branch took, when the default branch or an open pull request has the same or a higher one (A2)
- [ ] Conflict (happy, fail, edge): in a merge that stopped on conflicts, the command also resolves the index and the manifest when the branch changed only its own row and only the version there; any other conflict stays, and the command names it (A2)
- [ ] Double (happy, fail, edge): CI fails when two files of the ADR folder have the same number, and names both files (T6)
- [ ] Red (happy, fail, edge): CI fails when a pull request changes a shipped file and its plugin version is not above the one of the default branch; the message gives the version to take (A1)
- [ ] Quiet (happy, fail, edge): the version check says nothing for a pull request with only docs, tests, CI tools or exam files, and nothing on a push to the default branch; run over the last 45 commits of main it reports only the one that did not raise the version (#148) (A3)
- [ ] Offline (happy, fail, edge): when the pull requests cannot be read (no CLI, no network, no sign-in, an answer that is not JSON), the numbers come from the default branch and the local folder, the command exits 0 and says what it could not read (A3)
- [ ] Gitlab (happy, fail, edge): a GitLab remote gives the same answers from its open merge requests (A3)
- [ ] Flag (happy, fail, edge): DOD_FREE_NUMBERS_ENABLED=false looks only at the local folder and starts no network call; a value that is not true or false stops the command with the fix (A3)
- [ ] Docs (happy, fail, edge): definition-of-done and dev-workflow name the commands in place of the look by hand, and both SKILL.md files stay under their size cap (A4)

- feature flag: DOD_FREE_NUMBERS_ENABLED=true|false, default true; false looks only at the local folder, as before (A3)
- backward compat: every command and output field of today stays; new fields and options only are added; a repo with no plugin manifest or no remote gets the numbers as today; the plugin gets the next minor version (A3)
- non-goals: repair of old ADRs or old index rows, filling gaps in the numbers, a robot that gives the numbers at the merge, a change of what merge-check asks (A3)
- verify env: [cloud] this container with fixture repos and the real GitHub repo (read only); [ci] the GitHub Actions run of the pull request (A3)
- test tiers: unit, integration, e2e, fuzz (A3)
