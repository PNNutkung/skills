# The review report (zero-trust-review Step 4)

The lead writes this report from the proofchecked return (graph node `report`). Moved here from SKILL.md to keep it under its size cap ([ADR 0022](../../docs/adr/0022-skill-size-caps.md)).

```bash
REPORT="${TMPDIR:-/tmp}/review-$(git rev-parse --abbrev-ref HEAD | tr '/' '-')-$(date +%Y%m%d-%H%M%S).md"
```

`${TMPDIR:-/tmp}` keeps macOS's per-user isolation. Write the report with the Write tool from the compact return and print its absolute path as the last line. Its grouping is independent of Step 3's posting. Start with a **Summary** table, `Result` | `Count`, one row each for `confirmed`, `plausible` and `refuted` and a last row `verdict` | the verdict. Write the findings of sections 1, 3, 4 and 7 as a table, one row per finding: `#` | `Severity` (`critical`, `high`, `medium`, `low`) | `Status` (`confirmed`, `plausible`) | `Where` (the permalink) | `Defect` | `Failure scenario` | `Fix`. The review page colors the Severity and Status cells ([ADR 0025](../../docs/adr/0025-review-html.md)). Sections in order, "None found" rather than padding:

1. **Critical Blockers** — missing requirements, broken edge cases, security flaws, unindexed queries, OOM risk, async leaks, pool starvation, swallowed errors, contract breaks, dual-write bugs, data loss, flaky tests, SIGTERM drops, LLM failure cascades, rollback hazards.
2. **Test Coverage, Integrity and Flakiness** — table: `File/Function` | `Deficit (missing case / flaky / deceptive mock / weakened)` | `Risk`.
3. **Duplication and Reuse** — what was reinvented and the existing helper that covers it.
4. **Production and Operational Readiness** — non-blocking findings from points 9-29, grouped.
5. **Refactoring Recommendations (separate CR)** — concrete split proposals for tech debt.
6. **Grilling and Ambiguities** — point-30 questions and unverified items, addressed to the author.
7. **Minor / Nitpicks**.
8. **Verdict** — `APPROVE` | `REQUEST CHANGES` | `BLOCKED`, plus mode, agent total, skipped points.

Verdict rule: any unresolved Critical Blocker is `BLOCKED`. Findings in sections 2-4 only are `REQUEST CHANGES`. `APPROVE` needs empty sections 1 and 2 **and** an empty `notReviewed`; an unverified, disputed or `unproven` critical/high caps the verdict at `REQUEST CHANGES`. Report from the proofchecked return and list `$RUN/evidence.md` under Grilling as "noted for review".
