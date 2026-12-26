# Verify: fewer-waits (ADR 0044)

## RoundOne
<!-- verify: written by verify.mjs; sha256:f236e54b4a625c68 -->
env: cloud (local shell)
run: node --test hooks/workflow-guard.merge.test.mjs skills/definition-of-done/plan.e2e.test.mjs skills/definition-of-done/plan.test.mjs skills/dev-workflow/merge.check.ask.test.mjs skills/dev-workflow/merge.check.ci.test.mjs skills/dev-workflow/merge.check.code.test.mjs skills/dev-workflow/merge.check.items.test.mjs skills/dev-workflow/merge.check.lost.test.mjs skills/dev-workflow/merge.check.machine.test.mjs skills/dev-workflow/merge.check.reason.test.mjs skills/dev-workflow/merge.check.test.mjs skills/dev-workflow/merge.checks.test.mjs skills/dev-workflow/merge.history.test.mjs skills/dev-workflow/onepage.test.mjs skills/dev-workflow/twopages.e2e.test.mjs skills/retro/log.open.test.mjs skills/review-page/board.errors.test.mjs skills/verify/commit.test.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RoundOne
shared: one run for RoundOne, BoardSame, PlanPage, PlanBound, MergeChoice, MergeStrict, NoMachine, MainMoved, RetroAfter, AskAgain, LostRun, OldRuns, TwoPages
```
TAP version 13
# Subtest: commands that merge
    # Subtest: should give "gh pr merge" when the command is "gh pr merge 5 --squash"
    ok 1 - should give "gh pr merge" when the command is "gh pr merge 5 --squash"
      ---
      duration_ms: 1.336181
      type: 'test'
      ...
    # Subtest: should give "glab mr merge" when the command is "glab mr merge 3"
    ok 2 - should give "glab mr merge" when the command is "glab mr merge 3"
      ---
      duration_ms: 0.212107
      type: 'test'
      ...
    # Subtest: should give "glab mr accept" when the command is "glab mr accept 3"
    ok 3 - should give "glab mr accept" when the command is "glab mr accept 3"
      ---
      duration_ms: 0.084818
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
    ok 4 - should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 1.231665
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
    ok 5 - should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.200873
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
    ok 6 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
      ---
      duration_ms: 0.082351
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
    ok 7 - should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
      ---
      duration_ms: 0.29518
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
    ok 8 - should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
      ---
      duration_ms: 0.304596
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
    ok 9 - should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.179189
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
    ok 10 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
      ---
      duration_ms: 0.244928
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
    ok 11 - should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.079242
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
    ok 12 - should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.077854
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
    ok 13 - should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.053083
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
    ok 14 - should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
      -
... [cut: the output was 108914 chars; the first and last 4000 are kept] ...
he result and inside the hashed body when it is given
    ok 1 - should write the commit right after the result and inside the hashed body when it is given
      ---
      duration_ms: 3.480236
      type: 'test'
      ...
    # Subtest: should keep the words about uncommitted changes when a failed item has them
    ok 2 - should keep the words about uncommitted changes when a failed item has them
      ---
      duration_ms: 0.230986
      type: 'test'
      ...
    # Subtest: should write the section as before when no commit is given
    ok 3 - should write the section as before when no commit is given
      ---
      duration_ms: 0.101684
      type: 'test'
      ...
    1..3
ok 51 - commit line of a section
  ---
  duration_ms: 6.077131
  type: 'suite'
  ...
# Subtest: commit line of verify run
    # Subtest: should name HEAD in each section when the work tree is clean
    ok 1 - should name HEAD in each section when the work tree is clean
      ---
      duration_ms: 522.593806
      type: 'test'
      ...
    # Subtest: should say uncommitted changes when a source file is changed, staged, deleted or new
    ok 2 - should say uncommitted changes when a source file is changed, staged, deleted or new
      ---
      duration_ms: 1335.809307
      type: 'test'
      ...
    # Subtest: should name HEAD alone when only files under docs/verify are changed or new
    ok 3 - should name HEAD alone when only files under docs/verify are changed or new
      ---
      duration_ms: 414.779728
      type: 'test'
      ...
# warning: no HTML page: /tmp/verify-fx-G77znc/repo/cache/repo-748535da927b/demo is inside a git working tree (/tmp/verify-fx-G77znc/repo): pass an outDir outside the repo
    # Subtest: should name HEAD alone when the run folder is in the repo
    ok 4 - should name HEAD alone when the run folder is in the repo
      ---
      duration_ms: 299.255324
      type: 'test'
      ...
    # Subtest: should give a failed item its commit line too when its command fails
    ok 5 - should give a failed item its commit line too when its command fails
      ---
      duration_ms: 276.274067
      type: 'test'
      ...
    # Subtest: should give accepted and ci items a commit line too when run writes them
    ok 6 - should give accepted and ci items a commit line too when run writes them
      ---
      duration_ms: 535.478423
      type: 'test'
      ...
    # Subtest: should write no commit line when HEAD has no commit yet
    ok 7 - should write no commit line when HEAD has no commit yet
      ---
      duration_ms: 231.523739
      type: 'test'
      ...
    # Subtest: should keep the older commit of an item when only another item runs on a newer commit
    ok 8 - should keep the older commit of an item when only another item runs on a newer commit
      ---
      duration_ms: 624.58557
      type: 'test'
      ...
    1..8
ok 52 - commit line of verify run
  ---
  duration_ms: 4241.185051
  type: 'suite'
  ...
# Subtest: commit line of seen and record
    # Subtest: should not count the image of the plan and keep the line when seen passes the item
    ok 1 - should not count the image of the plan and keep the line when seen passes the item
      ---
      duration_ms: 457.658058
      type: 'test'
      ...
    # Subtest: should write no commit line when record saves the output of another machine
    ok 2 - should write no commit line when record saves the output of another machine
      ---
      duration_ms: 488.4398
      type: 'test'
      ...
    # Subtest: should run nothing and write no section when only an item of another machine is picked
    ok 3 - should run nothing and write no section when only an item of another machine is picked
      ---
      duration_ms: 199.341047
      type: 'test'
      ...
    1..3
ok 53 - commit line of seen and record
  ---
  duration_ms: 1145.703548
  type: 'suite'
  ...
1..53
# tests 415
# suites 53
# pass 415
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 43691.290976
```

## BoardSame
<!-- verify: written by verify.mjs; sha256:b3ba70e99f56f94c -->
env: cloud (local shell)
run: node --test hooks/workflow-guard.merge.test.mjs skills/definition-of-done/plan.e2e.test.mjs skills/definition-of-done/plan.test.mjs skills/dev-workflow/merge.check.ask.test.mjs skills/dev-workflow/merge.check.ci.test.mjs skills/dev-workflow/merge.check.code.test.mjs skills/dev-workflow/merge.check.items.test.mjs skills/dev-workflow/merge.check.lost.test.mjs skills/dev-workflow/merge.check.machine.test.mjs skills/dev-workflow/merge.check.reason.test.mjs skills/dev-workflow/merge.check.test.mjs skills/dev-workflow/merge.checks.test.mjs skills/dev-workflow/merge.history.test.mjs skills/dev-workflow/onepage.test.mjs skills/dev-workflow/twopages.e2e.test.mjs skills/retro/log.open.test.mjs skills/review-page/board.errors.test.mjs skills/verify/commit.test.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with BoardSame
shared: one run for RoundOne, BoardSame, PlanPage, PlanBound, MergeChoice, MergeStrict, NoMachine, MainMoved, RetroAfter, AskAgain, LostRun, OldRuns, TwoPages
```
TAP version 13
# Subtest: commands that merge
    # Subtest: should give "gh pr merge" when the command is "gh pr merge 5 --squash"
    ok 1 - should give "gh pr merge" when the command is "gh pr merge 5 --squash"
      ---
      duration_ms: 1.336181
      type: 'test'
      ...
    # Subtest: should give "glab mr merge" when the command is "glab mr merge 3"
    ok 2 - should give "glab mr merge" when the command is "glab mr merge 3"
      ---
      duration_ms: 0.212107
      type: 'test'
      ...
    # Subtest: should give "glab mr accept" when the command is "glab mr accept 3"
    ok 3 - should give "glab mr accept" when the command is "glab mr accept 3"
      ---
      duration_ms: 0.084818
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
    ok 4 - should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 1.231665
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
    ok 5 - should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.200873
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
    ok 6 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
      ---
      duration_ms: 0.082351
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
    ok 7 - should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
      ---
      duration_ms: 0.29518
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
    ok 8 - should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
      ---
      duration_ms: 0.304596
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
    ok 9 - should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.179189
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
    ok 10 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
      ---
      duration_ms: 0.244928
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
    ok 11 - should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.079242
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
    ok 12 - should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.077854
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
    ok 13 - should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.053083
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
    ok 14 - should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
      -
... [cut: the output was 108914 chars; the first and last 4000 are kept] ...
he result and inside the hashed body when it is given
    ok 1 - should write the commit right after the result and inside the hashed body when it is given
      ---
      duration_ms: 3.480236
      type: 'test'
      ...
    # Subtest: should keep the words about uncommitted changes when a failed item has them
    ok 2 - should keep the words about uncommitted changes when a failed item has them
      ---
      duration_ms: 0.230986
      type: 'test'
      ...
    # Subtest: should write the section as before when no commit is given
    ok 3 - should write the section as before when no commit is given
      ---
      duration_ms: 0.101684
      type: 'test'
      ...
    1..3
ok 51 - commit line of a section
  ---
  duration_ms: 6.077131
  type: 'suite'
  ...
# Subtest: commit line of verify run
    # Subtest: should name HEAD in each section when the work tree is clean
    ok 1 - should name HEAD in each section when the work tree is clean
      ---
      duration_ms: 522.593806
      type: 'test'
      ...
    # Subtest: should say uncommitted changes when a source file is changed, staged, deleted or new
    ok 2 - should say uncommitted changes when a source file is changed, staged, deleted or new
      ---
      duration_ms: 1335.809307
      type: 'test'
      ...
    # Subtest: should name HEAD alone when only files under docs/verify are changed or new
    ok 3 - should name HEAD alone when only files under docs/verify are changed or new
      ---
      duration_ms: 414.779728
      type: 'test'
      ...
# warning: no HTML page: /tmp/verify-fx-G77znc/repo/cache/repo-748535da927b/demo is inside a git working tree (/tmp/verify-fx-G77znc/repo): pass an outDir outside the repo
    # Subtest: should name HEAD alone when the run folder is in the repo
    ok 4 - should name HEAD alone when the run folder is in the repo
      ---
      duration_ms: 299.255324
      type: 'test'
      ...
    # Subtest: should give a failed item its commit line too when its command fails
    ok 5 - should give a failed item its commit line too when its command fails
      ---
      duration_ms: 276.274067
      type: 'test'
      ...
    # Subtest: should give accepted and ci items a commit line too when run writes them
    ok 6 - should give accepted and ci items a commit line too when run writes them
      ---
      duration_ms: 535.478423
      type: 'test'
      ...
    # Subtest: should write no commit line when HEAD has no commit yet
    ok 7 - should write no commit line when HEAD has no commit yet
      ---
      duration_ms: 231.523739
      type: 'test'
      ...
    # Subtest: should keep the older commit of an item when only another item runs on a newer commit
    ok 8 - should keep the older commit of an item when only another item runs on a newer commit
      ---
      duration_ms: 624.58557
      type: 'test'
      ...
    1..8
ok 52 - commit line of verify run
  ---
  duration_ms: 4241.185051
  type: 'suite'
  ...
# Subtest: commit line of seen and record
    # Subtest: should not count the image of the plan and keep the line when seen passes the item
    ok 1 - should not count the image of the plan and keep the line when seen passes the item
      ---
      duration_ms: 457.658058
      type: 'test'
      ...
    # Subtest: should write no commit line when record saves the output of another machine
    ok 2 - should write no commit line when record saves the output of another machine
      ---
      duration_ms: 488.4398
      type: 'test'
      ...
    # Subtest: should run nothing and write no section when only an item of another machine is picked
    ok 3 - should run nothing and write no section when only an item of another machine is picked
      ---
      duration_ms: 199.341047
      type: 'test'
      ...
    1..3
ok 53 - commit line of seen and record
  ---
  duration_ms: 1145.703548
  type: 'suite'
  ...
1..53
# tests 415
# suites 53
# pass 415
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 43691.290976
```

## PlanPage
<!-- verify: written by verify.mjs; sha256:e498407017b9074d -->
env: cloud (local shell)
run: node --test hooks/workflow-guard.merge.test.mjs skills/definition-of-done/plan.e2e.test.mjs skills/definition-of-done/plan.test.mjs skills/dev-workflow/merge.check.ask.test.mjs skills/dev-workflow/merge.check.ci.test.mjs skills/dev-workflow/merge.check.code.test.mjs skills/dev-workflow/merge.check.items.test.mjs skills/dev-workflow/merge.check.lost.test.mjs skills/dev-workflow/merge.check.machine.test.mjs skills/dev-workflow/merge.check.reason.test.mjs skills/dev-workflow/merge.check.test.mjs skills/dev-workflow/merge.checks.test.mjs skills/dev-workflow/merge.history.test.mjs skills/dev-workflow/onepage.test.mjs skills/dev-workflow/twopages.e2e.test.mjs skills/retro/log.open.test.mjs skills/review-page/board.errors.test.mjs skills/verify/commit.test.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PlanPage
shared: one run for RoundOne, BoardSame, PlanPage, PlanBound, MergeChoice, MergeStrict, NoMachine, MainMoved, RetroAfter, AskAgain, LostRun, OldRuns, TwoPages
```
TAP version 13
# Subtest: commands that merge
    # Subtest: should give "gh pr merge" when the command is "gh pr merge 5 --squash"
    ok 1 - should give "gh pr merge" when the command is "gh pr merge 5 --squash"
      ---
      duration_ms: 1.336181
      type: 'test'
      ...
    # Subtest: should give "glab mr merge" when the command is "glab mr merge 3"
    ok 2 - should give "glab mr merge" when the command is "glab mr merge 3"
      ---
      duration_ms: 0.212107
      type: 'test'
      ...
    # Subtest: should give "glab mr accept" when the command is "glab mr accept 3"
    ok 3 - should give "glab mr accept" when the command is "glab mr accept 3"
      ---
      duration_ms: 0.084818
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
    ok 4 - should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 1.231665
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
    ok 5 - should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.200873
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
    ok 6 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
      ---
      duration_ms: 0.082351
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
    ok 7 - should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
      ---
      duration_ms: 0.29518
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
    ok 8 - should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
      ---
      duration_ms: 0.304596
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
    ok 9 - should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.179189
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
    ok 10 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
      ---
      duration_ms: 0.244928
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
    ok 11 - should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.079242
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
    ok 12 - should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.077854
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
    ok 13 - should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.053083
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
    ok 14 - should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
      -
... [cut: the output was 108914 chars; the first and last 4000 are kept] ...
he result and inside the hashed body when it is given
    ok 1 - should write the commit right after the result and inside the hashed body when it is given
      ---
      duration_ms: 3.480236
      type: 'test'
      ...
    # Subtest: should keep the words about uncommitted changes when a failed item has them
    ok 2 - should keep the words about uncommitted changes when a failed item has them
      ---
      duration_ms: 0.230986
      type: 'test'
      ...
    # Subtest: should write the section as before when no commit is given
    ok 3 - should write the section as before when no commit is given
      ---
      duration_ms: 0.101684
      type: 'test'
      ...
    1..3
ok 51 - commit line of a section
  ---
  duration_ms: 6.077131
  type: 'suite'
  ...
# Subtest: commit line of verify run
    # Subtest: should name HEAD in each section when the work tree is clean
    ok 1 - should name HEAD in each section when the work tree is clean
      ---
      duration_ms: 522.593806
      type: 'test'
      ...
    # Subtest: should say uncommitted changes when a source file is changed, staged, deleted or new
    ok 2 - should say uncommitted changes when a source file is changed, staged, deleted or new
      ---
      duration_ms: 1335.809307
      type: 'test'
      ...
    # Subtest: should name HEAD alone when only files under docs/verify are changed or new
    ok 3 - should name HEAD alone when only files under docs/verify are changed or new
      ---
      duration_ms: 414.779728
      type: 'test'
      ...
# warning: no HTML page: /tmp/verify-fx-G77znc/repo/cache/repo-748535da927b/demo is inside a git working tree (/tmp/verify-fx-G77znc/repo): pass an outDir outside the repo
    # Subtest: should name HEAD alone when the run folder is in the repo
    ok 4 - should name HEAD alone when the run folder is in the repo
      ---
      duration_ms: 299.255324
      type: 'test'
      ...
    # Subtest: should give a failed item its commit line too when its command fails
    ok 5 - should give a failed item its commit line too when its command fails
      ---
      duration_ms: 276.274067
      type: 'test'
      ...
    # Subtest: should give accepted and ci items a commit line too when run writes them
    ok 6 - should give accepted and ci items a commit line too when run writes them
      ---
      duration_ms: 535.478423
      type: 'test'
      ...
    # Subtest: should write no commit line when HEAD has no commit yet
    ok 7 - should write no commit line when HEAD has no commit yet
      ---
      duration_ms: 231.523739
      type: 'test'
      ...
    # Subtest: should keep the older commit of an item when only another item runs on a newer commit
    ok 8 - should keep the older commit of an item when only another item runs on a newer commit
      ---
      duration_ms: 624.58557
      type: 'test'
      ...
    1..8
ok 52 - commit line of verify run
  ---
  duration_ms: 4241.185051
  type: 'suite'
  ...
# Subtest: commit line of seen and record
    # Subtest: should not count the image of the plan and keep the line when seen passes the item
    ok 1 - should not count the image of the plan and keep the line when seen passes the item
      ---
      duration_ms: 457.658058
      type: 'test'
      ...
    # Subtest: should write no commit line when record saves the output of another machine
    ok 2 - should write no commit line when record saves the output of another machine
      ---
      duration_ms: 488.4398
      type: 'test'
      ...
    # Subtest: should run nothing and write no section when only an item of another machine is picked
    ok 3 - should run nothing and write no section when only an item of another machine is picked
      ---
      duration_ms: 199.341047
      type: 'test'
      ...
    1..3
ok 53 - commit line of seen and record
  ---
  duration_ms: 1145.703548
  type: 'suite'
  ...
1..53
# tests 415
# suites 53
# pass 415
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 43691.290976
```

## PlanBound
<!-- verify: written by verify.mjs; sha256:bd611e35e2704fa0 -->
env: cloud (local shell)
run: node --test hooks/workflow-guard.merge.test.mjs skills/definition-of-done/plan.e2e.test.mjs skills/definition-of-done/plan.test.mjs skills/dev-workflow/merge.check.ask.test.mjs skills/dev-workflow/merge.check.ci.test.mjs skills/dev-workflow/merge.check.code.test.mjs skills/dev-workflow/merge.check.items.test.mjs skills/dev-workflow/merge.check.lost.test.mjs skills/dev-workflow/merge.check.machine.test.mjs skills/dev-workflow/merge.check.reason.test.mjs skills/dev-workflow/merge.check.test.mjs skills/dev-workflow/merge.checks.test.mjs skills/dev-workflow/merge.history.test.mjs skills/dev-workflow/onepage.test.mjs skills/dev-workflow/twopages.e2e.test.mjs skills/retro/log.open.test.mjs skills/review-page/board.errors.test.mjs skills/verify/commit.test.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PlanBound
shared: one run for RoundOne, BoardSame, PlanPage, PlanBound, MergeChoice, MergeStrict, NoMachine, MainMoved, RetroAfter, AskAgain, LostRun, OldRuns, TwoPages
```
TAP version 13
# Subtest: commands that merge
    # Subtest: should give "gh pr merge" when the command is "gh pr merge 5 --squash"
    ok 1 - should give "gh pr merge" when the command is "gh pr merge 5 --squash"
      ---
      duration_ms: 1.336181
      type: 'test'
      ...
    # Subtest: should give "glab mr merge" when the command is "glab mr merge 3"
    ok 2 - should give "glab mr merge" when the command is "glab mr merge 3"
      ---
      duration_ms: 0.212107
      type: 'test'
      ...
    # Subtest: should give "glab mr accept" when the command is "glab mr accept 3"
    ok 3 - should give "glab mr accept" when the command is "glab mr accept 3"
      ---
      duration_ms: 0.084818
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
    ok 4 - should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 1.231665
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
    ok 5 - should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.200873
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
    ok 6 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
      ---
      duration_ms: 0.082351
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
    ok 7 - should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
      ---
      duration_ms: 0.29518
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
    ok 8 - should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
      ---
      duration_ms: 0.304596
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
    ok 9 - should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.179189
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
    ok 10 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
      ---
      duration_ms: 0.244928
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
    ok 11 - should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.079242
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
    ok 12 - should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.077854
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
    ok 13 - should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.053083
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
    ok 14 - should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
      -
... [cut: the output was 108914 chars; the first and last 4000 are kept] ...
he result and inside the hashed body when it is given
    ok 1 - should write the commit right after the result and inside the hashed body when it is given
      ---
      duration_ms: 3.480236
      type: 'test'
      ...
    # Subtest: should keep the words about uncommitted changes when a failed item has them
    ok 2 - should keep the words about uncommitted changes when a failed item has them
      ---
      duration_ms: 0.230986
      type: 'test'
      ...
    # Subtest: should write the section as before when no commit is given
    ok 3 - should write the section as before when no commit is given
      ---
      duration_ms: 0.101684
      type: 'test'
      ...
    1..3
ok 51 - commit line of a section
  ---
  duration_ms: 6.077131
  type: 'suite'
  ...
# Subtest: commit line of verify run
    # Subtest: should name HEAD in each section when the work tree is clean
    ok 1 - should name HEAD in each section when the work tree is clean
      ---
      duration_ms: 522.593806
      type: 'test'
      ...
    # Subtest: should say uncommitted changes when a source file is changed, staged, deleted or new
    ok 2 - should say uncommitted changes when a source file is changed, staged, deleted or new
      ---
      duration_ms: 1335.809307
      type: 'test'
      ...
    # Subtest: should name HEAD alone when only files under docs/verify are changed or new
    ok 3 - should name HEAD alone when only files under docs/verify are changed or new
      ---
      duration_ms: 414.779728
      type: 'test'
      ...
# warning: no HTML page: /tmp/verify-fx-G77znc/repo/cache/repo-748535da927b/demo is inside a git working tree (/tmp/verify-fx-G77znc/repo): pass an outDir outside the repo
    # Subtest: should name HEAD alone when the run folder is in the repo
    ok 4 - should name HEAD alone when the run folder is in the repo
      ---
      duration_ms: 299.255324
      type: 'test'
      ...
    # Subtest: should give a failed item its commit line too when its command fails
    ok 5 - should give a failed item its commit line too when its command fails
      ---
      duration_ms: 276.274067
      type: 'test'
      ...
    # Subtest: should give accepted and ci items a commit line too when run writes them
    ok 6 - should give accepted and ci items a commit line too when run writes them
      ---
      duration_ms: 535.478423
      type: 'test'
      ...
    # Subtest: should write no commit line when HEAD has no commit yet
    ok 7 - should write no commit line when HEAD has no commit yet
      ---
      duration_ms: 231.523739
      type: 'test'
      ...
    # Subtest: should keep the older commit of an item when only another item runs on a newer commit
    ok 8 - should keep the older commit of an item when only another item runs on a newer commit
      ---
      duration_ms: 624.58557
      type: 'test'
      ...
    1..8
ok 52 - commit line of verify run
  ---
  duration_ms: 4241.185051
  type: 'suite'
  ...
# Subtest: commit line of seen and record
    # Subtest: should not count the image of the plan and keep the line when seen passes the item
    ok 1 - should not count the image of the plan and keep the line when seen passes the item
      ---
      duration_ms: 457.658058
      type: 'test'
      ...
    # Subtest: should write no commit line when record saves the output of another machine
    ok 2 - should write no commit line when record saves the output of another machine
      ---
      duration_ms: 488.4398
      type: 'test'
      ...
    # Subtest: should run nothing and write no section when only an item of another machine is picked
    ok 3 - should run nothing and write no section when only an item of another machine is picked
      ---
      duration_ms: 199.341047
      type: 'test'
      ...
    1..3
ok 53 - commit line of seen and record
  ---
  duration_ms: 1145.703548
  type: 'suite'
  ...
1..53
# tests 415
# suites 53
# pass 415
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 43691.290976
```

## MergeChoice
<!-- verify: written by verify.mjs; sha256:803065afa260a5ab -->
env: cloud (local shell)
run: node --test hooks/workflow-guard.merge.test.mjs skills/definition-of-done/plan.e2e.test.mjs skills/definition-of-done/plan.test.mjs skills/dev-workflow/merge.check.ask.test.mjs skills/dev-workflow/merge.check.ci.test.mjs skills/dev-workflow/merge.check.code.test.mjs skills/dev-workflow/merge.check.items.test.mjs skills/dev-workflow/merge.check.lost.test.mjs skills/dev-workflow/merge.check.machine.test.mjs skills/dev-workflow/merge.check.reason.test.mjs skills/dev-workflow/merge.check.test.mjs skills/dev-workflow/merge.checks.test.mjs skills/dev-workflow/merge.history.test.mjs skills/dev-workflow/onepage.test.mjs skills/dev-workflow/twopages.e2e.test.mjs skills/retro/log.open.test.mjs skills/review-page/board.errors.test.mjs skills/verify/commit.test.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with MergeChoice
shared: one run for RoundOne, BoardSame, PlanPage, PlanBound, MergeChoice, MergeStrict, NoMachine, MainMoved, RetroAfter, AskAgain, LostRun, OldRuns, TwoPages
```
TAP version 13
# Subtest: commands that merge
    # Subtest: should give "gh pr merge" when the command is "gh pr merge 5 --squash"
    ok 1 - should give "gh pr merge" when the command is "gh pr merge 5 --squash"
      ---
      duration_ms: 1.336181
      type: 'test'
      ...
    # Subtest: should give "glab mr merge" when the command is "glab mr merge 3"
    ok 2 - should give "glab mr merge" when the command is "glab mr merge 3"
      ---
      duration_ms: 0.212107
      type: 'test'
      ...
    # Subtest: should give "glab mr accept" when the command is "glab mr accept 3"
    ok 3 - should give "glab mr accept" when the command is "glab mr accept 3"
      ---
      duration_ms: 0.084818
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
    ok 4 - should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 1.231665
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
    ok 5 - should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.200873
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
    ok 6 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
      ---
      duration_ms: 0.082351
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
    ok 7 - should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
      ---
      duration_ms: 0.29518
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
    ok 8 - should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
      ---
      duration_ms: 0.304596
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
    ok 9 - should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.179189
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
    ok 10 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
      ---
      duration_ms: 0.244928
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
    ok 11 - should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.079242
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
    ok 12 - should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.077854
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
    ok 13 - should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.053083
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
    ok 14 - should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
      -
... [cut: the output was 108914 chars; the first and last 4000 are kept] ...
he result and inside the hashed body when it is given
    ok 1 - should write the commit right after the result and inside the hashed body when it is given
      ---
      duration_ms: 3.480236
      type: 'test'
      ...
    # Subtest: should keep the words about uncommitted changes when a failed item has them
    ok 2 - should keep the words about uncommitted changes when a failed item has them
      ---
      duration_ms: 0.230986
      type: 'test'
      ...
    # Subtest: should write the section as before when no commit is given
    ok 3 - should write the section as before when no commit is given
      ---
      duration_ms: 0.101684
      type: 'test'
      ...
    1..3
ok 51 - commit line of a section
  ---
  duration_ms: 6.077131
  type: 'suite'
  ...
# Subtest: commit line of verify run
    # Subtest: should name HEAD in each section when the work tree is clean
    ok 1 - should name HEAD in each section when the work tree is clean
      ---
      duration_ms: 522.593806
      type: 'test'
      ...
    # Subtest: should say uncommitted changes when a source file is changed, staged, deleted or new
    ok 2 - should say uncommitted changes when a source file is changed, staged, deleted or new
      ---
      duration_ms: 1335.809307
      type: 'test'
      ...
    # Subtest: should name HEAD alone when only files under docs/verify are changed or new
    ok 3 - should name HEAD alone when only files under docs/verify are changed or new
      ---
      duration_ms: 414.779728
      type: 'test'
      ...
# warning: no HTML page: /tmp/verify-fx-G77znc/repo/cache/repo-748535da927b/demo is inside a git working tree (/tmp/verify-fx-G77znc/repo): pass an outDir outside the repo
    # Subtest: should name HEAD alone when the run folder is in the repo
    ok 4 - should name HEAD alone when the run folder is in the repo
      ---
      duration_ms: 299.255324
      type: 'test'
      ...
    # Subtest: should give a failed item its commit line too when its command fails
    ok 5 - should give a failed item its commit line too when its command fails
      ---
      duration_ms: 276.274067
      type: 'test'
      ...
    # Subtest: should give accepted and ci items a commit line too when run writes them
    ok 6 - should give accepted and ci items a commit line too when run writes them
      ---
      duration_ms: 535.478423
      type: 'test'
      ...
    # Subtest: should write no commit line when HEAD has no commit yet
    ok 7 - should write no commit line when HEAD has no commit yet
      ---
      duration_ms: 231.523739
      type: 'test'
      ...
    # Subtest: should keep the older commit of an item when only another item runs on a newer commit
    ok 8 - should keep the older commit of an item when only another item runs on a newer commit
      ---
      duration_ms: 624.58557
      type: 'test'
      ...
    1..8
ok 52 - commit line of verify run
  ---
  duration_ms: 4241.185051
  type: 'suite'
  ...
# Subtest: commit line of seen and record
    # Subtest: should not count the image of the plan and keep the line when seen passes the item
    ok 1 - should not count the image of the plan and keep the line when seen passes the item
      ---
      duration_ms: 457.658058
      type: 'test'
      ...
    # Subtest: should write no commit line when record saves the output of another machine
    ok 2 - should write no commit line when record saves the output of another machine
      ---
      duration_ms: 488.4398
      type: 'test'
      ...
    # Subtest: should run nothing and write no section when only an item of another machine is picked
    ok 3 - should run nothing and write no section when only an item of another machine is picked
      ---
      duration_ms: 199.341047
      type: 'test'
      ...
    1..3
ok 53 - commit line of seen and record
  ---
  duration_ms: 1145.703548
  type: 'suite'
  ...
1..53
# tests 415
# suites 53
# pass 415
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 43691.290976
```

## MergeStrict
<!-- verify: written by verify.mjs; sha256:aba70afd8ad2d945 -->
env: cloud (local shell)
run: node --test hooks/workflow-guard.merge.test.mjs skills/definition-of-done/plan.e2e.test.mjs skills/definition-of-done/plan.test.mjs skills/dev-workflow/merge.check.ask.test.mjs skills/dev-workflow/merge.check.ci.test.mjs skills/dev-workflow/merge.check.code.test.mjs skills/dev-workflow/merge.check.items.test.mjs skills/dev-workflow/merge.check.lost.test.mjs skills/dev-workflow/merge.check.machine.test.mjs skills/dev-workflow/merge.check.reason.test.mjs skills/dev-workflow/merge.check.test.mjs skills/dev-workflow/merge.checks.test.mjs skills/dev-workflow/merge.history.test.mjs skills/dev-workflow/onepage.test.mjs skills/dev-workflow/twopages.e2e.test.mjs skills/retro/log.open.test.mjs skills/review-page/board.errors.test.mjs skills/verify/commit.test.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with MergeStrict
shared: one run for RoundOne, BoardSame, PlanPage, PlanBound, MergeChoice, MergeStrict, NoMachine, MainMoved, RetroAfter, AskAgain, LostRun, OldRuns, TwoPages
```
TAP version 13
# Subtest: commands that merge
    # Subtest: should give "gh pr merge" when the command is "gh pr merge 5 --squash"
    ok 1 - should give "gh pr merge" when the command is "gh pr merge 5 --squash"
      ---
      duration_ms: 1.336181
      type: 'test'
      ...
    # Subtest: should give "glab mr merge" when the command is "glab mr merge 3"
    ok 2 - should give "glab mr merge" when the command is "glab mr merge 3"
      ---
      duration_ms: 0.212107
      type: 'test'
      ...
    # Subtest: should give "glab mr accept" when the command is "glab mr accept 3"
    ok 3 - should give "glab mr accept" when the command is "glab mr accept 3"
      ---
      duration_ms: 0.084818
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
    ok 4 - should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 1.231665
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
    ok 5 - should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.200873
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
    ok 6 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
      ---
      duration_ms: 0.082351
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
    ok 7 - should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
      ---
      duration_ms: 0.29518
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
    ok 8 - should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
      ---
      duration_ms: 0.304596
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
    ok 9 - should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.179189
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
    ok 10 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
      ---
      duration_ms: 0.244928
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
    ok 11 - should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.079242
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
    ok 12 - should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.077854
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
    ok 13 - should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.053083
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
    ok 14 - should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
      -
... [cut: the output was 108914 chars; the first and last 4000 are kept] ...
he result and inside the hashed body when it is given
    ok 1 - should write the commit right after the result and inside the hashed body when it is given
      ---
      duration_ms: 3.480236
      type: 'test'
      ...
    # Subtest: should keep the words about uncommitted changes when a failed item has them
    ok 2 - should keep the words about uncommitted changes when a failed item has them
      ---
      duration_ms: 0.230986
      type: 'test'
      ...
    # Subtest: should write the section as before when no commit is given
    ok 3 - should write the section as before when no commit is given
      ---
      duration_ms: 0.101684
      type: 'test'
      ...
    1..3
ok 51 - commit line of a section
  ---
  duration_ms: 6.077131
  type: 'suite'
  ...
# Subtest: commit line of verify run
    # Subtest: should name HEAD in each section when the work tree is clean
    ok 1 - should name HEAD in each section when the work tree is clean
      ---
      duration_ms: 522.593806
      type: 'test'
      ...
    # Subtest: should say uncommitted changes when a source file is changed, staged, deleted or new
    ok 2 - should say uncommitted changes when a source file is changed, staged, deleted or new
      ---
      duration_ms: 1335.809307
      type: 'test'
      ...
    # Subtest: should name HEAD alone when only files under docs/verify are changed or new
    ok 3 - should name HEAD alone when only files under docs/verify are changed or new
      ---
      duration_ms: 414.779728
      type: 'test'
      ...
# warning: no HTML page: /tmp/verify-fx-G77znc/repo/cache/repo-748535da927b/demo is inside a git working tree (/tmp/verify-fx-G77znc/repo): pass an outDir outside the repo
    # Subtest: should name HEAD alone when the run folder is in the repo
    ok 4 - should name HEAD alone when the run folder is in the repo
      ---
      duration_ms: 299.255324
      type: 'test'
      ...
    # Subtest: should give a failed item its commit line too when its command fails
    ok 5 - should give a failed item its commit line too when its command fails
      ---
      duration_ms: 276.274067
      type: 'test'
      ...
    # Subtest: should give accepted and ci items a commit line too when run writes them
    ok 6 - should give accepted and ci items a commit line too when run writes them
      ---
      duration_ms: 535.478423
      type: 'test'
      ...
    # Subtest: should write no commit line when HEAD has no commit yet
    ok 7 - should write no commit line when HEAD has no commit yet
      ---
      duration_ms: 231.523739
      type: 'test'
      ...
    # Subtest: should keep the older commit of an item when only another item runs on a newer commit
    ok 8 - should keep the older commit of an item when only another item runs on a newer commit
      ---
      duration_ms: 624.58557
      type: 'test'
      ...
    1..8
ok 52 - commit line of verify run
  ---
  duration_ms: 4241.185051
  type: 'suite'
  ...
# Subtest: commit line of seen and record
    # Subtest: should not count the image of the plan and keep the line when seen passes the item
    ok 1 - should not count the image of the plan and keep the line when seen passes the item
      ---
      duration_ms: 457.658058
      type: 'test'
      ...
    # Subtest: should write no commit line when record saves the output of another machine
    ok 2 - should write no commit line when record saves the output of another machine
      ---
      duration_ms: 488.4398
      type: 'test'
      ...
    # Subtest: should run nothing and write no section when only an item of another machine is picked
    ok 3 - should run nothing and write no section when only an item of another machine is picked
      ---
      duration_ms: 199.341047
      type: 'test'
      ...
    1..3
ok 53 - commit line of seen and record
  ---
  duration_ms: 1145.703548
  type: 'suite'
  ...
1..53
# tests 415
# suites 53
# pass 415
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 43691.290976
```

## NoMachine
<!-- verify: written by verify.mjs; sha256:22c027e7e5235345 -->
env: cloud (local shell)
run: node --test hooks/workflow-guard.merge.test.mjs skills/definition-of-done/plan.e2e.test.mjs skills/definition-of-done/plan.test.mjs skills/dev-workflow/merge.check.ask.test.mjs skills/dev-workflow/merge.check.ci.test.mjs skills/dev-workflow/merge.check.code.test.mjs skills/dev-workflow/merge.check.items.test.mjs skills/dev-workflow/merge.check.lost.test.mjs skills/dev-workflow/merge.check.machine.test.mjs skills/dev-workflow/merge.check.reason.test.mjs skills/dev-workflow/merge.check.test.mjs skills/dev-workflow/merge.checks.test.mjs skills/dev-workflow/merge.history.test.mjs skills/dev-workflow/onepage.test.mjs skills/dev-workflow/twopages.e2e.test.mjs skills/retro/log.open.test.mjs skills/review-page/board.errors.test.mjs skills/verify/commit.test.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoMachine
shared: one run for RoundOne, BoardSame, PlanPage, PlanBound, MergeChoice, MergeStrict, NoMachine, MainMoved, RetroAfter, AskAgain, LostRun, OldRuns, TwoPages
```
TAP version 13
# Subtest: commands that merge
    # Subtest: should give "gh pr merge" when the command is "gh pr merge 5 --squash"
    ok 1 - should give "gh pr merge" when the command is "gh pr merge 5 --squash"
      ---
      duration_ms: 1.336181
      type: 'test'
      ...
    # Subtest: should give "glab mr merge" when the command is "glab mr merge 3"
    ok 2 - should give "glab mr merge" when the command is "glab mr merge 3"
      ---
      duration_ms: 0.212107
      type: 'test'
      ...
    # Subtest: should give "glab mr accept" when the command is "glab mr accept 3"
    ok 3 - should give "glab mr accept" when the command is "glab mr accept 3"
      ---
      duration_ms: 0.084818
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
    ok 4 - should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 1.231665
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
    ok 5 - should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.200873
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
    ok 6 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
      ---
      duration_ms: 0.082351
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
    ok 7 - should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
      ---
      duration_ms: 0.29518
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
    ok 8 - should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
      ---
      duration_ms: 0.304596
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
    ok 9 - should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.179189
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
    ok 10 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
      ---
      duration_ms: 0.244928
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
    ok 11 - should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.079242
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
    ok 12 - should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.077854
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
    ok 13 - should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.053083
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
    ok 14 - should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
      -
... [cut: the output was 108914 chars; the first and last 4000 are kept] ...
he result and inside the hashed body when it is given
    ok 1 - should write the commit right after the result and inside the hashed body when it is given
      ---
      duration_ms: 3.480236
      type: 'test'
      ...
    # Subtest: should keep the words about uncommitted changes when a failed item has them
    ok 2 - should keep the words about uncommitted changes when a failed item has them
      ---
      duration_ms: 0.230986
      type: 'test'
      ...
    # Subtest: should write the section as before when no commit is given
    ok 3 - should write the section as before when no commit is given
      ---
      duration_ms: 0.101684
      type: 'test'
      ...
    1..3
ok 51 - commit line of a section
  ---
  duration_ms: 6.077131
  type: 'suite'
  ...
# Subtest: commit line of verify run
    # Subtest: should name HEAD in each section when the work tree is clean
    ok 1 - should name HEAD in each section when the work tree is clean
      ---
      duration_ms: 522.593806
      type: 'test'
      ...
    # Subtest: should say uncommitted changes when a source file is changed, staged, deleted or new
    ok 2 - should say uncommitted changes when a source file is changed, staged, deleted or new
      ---
      duration_ms: 1335.809307
      type: 'test'
      ...
    # Subtest: should name HEAD alone when only files under docs/verify are changed or new
    ok 3 - should name HEAD alone when only files under docs/verify are changed or new
      ---
      duration_ms: 414.779728
      type: 'test'
      ...
# warning: no HTML page: /tmp/verify-fx-G77znc/repo/cache/repo-748535da927b/demo is inside a git working tree (/tmp/verify-fx-G77znc/repo): pass an outDir outside the repo
    # Subtest: should name HEAD alone when the run folder is in the repo
    ok 4 - should name HEAD alone when the run folder is in the repo
      ---
      duration_ms: 299.255324
      type: 'test'
      ...
    # Subtest: should give a failed item its commit line too when its command fails
    ok 5 - should give a failed item its commit line too when its command fails
      ---
      duration_ms: 276.274067
      type: 'test'
      ...
    # Subtest: should give accepted and ci items a commit line too when run writes them
    ok 6 - should give accepted and ci items a commit line too when run writes them
      ---
      duration_ms: 535.478423
      type: 'test'
      ...
    # Subtest: should write no commit line when HEAD has no commit yet
    ok 7 - should write no commit line when HEAD has no commit yet
      ---
      duration_ms: 231.523739
      type: 'test'
      ...
    # Subtest: should keep the older commit of an item when only another item runs on a newer commit
    ok 8 - should keep the older commit of an item when only another item runs on a newer commit
      ---
      duration_ms: 624.58557
      type: 'test'
      ...
    1..8
ok 52 - commit line of verify run
  ---
  duration_ms: 4241.185051
  type: 'suite'
  ...
# Subtest: commit line of seen and record
    # Subtest: should not count the image of the plan and keep the line when seen passes the item
    ok 1 - should not count the image of the plan and keep the line when seen passes the item
      ---
      duration_ms: 457.658058
      type: 'test'
      ...
    # Subtest: should write no commit line when record saves the output of another machine
    ok 2 - should write no commit line when record saves the output of another machine
      ---
      duration_ms: 488.4398
      type: 'test'
      ...
    # Subtest: should run nothing and write no section when only an item of another machine is picked
    ok 3 - should run nothing and write no section when only an item of another machine is picked
      ---
      duration_ms: 199.341047
      type: 'test'
      ...
    1..3
ok 53 - commit line of seen and record
  ---
  duration_ms: 1145.703548
  type: 'suite'
  ...
1..53
# tests 415
# suites 53
# pass 415
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 43691.290976
```

## MainMoved
<!-- verify: written by verify.mjs; sha256:9cdc4539a2c74448 -->
env: cloud (local shell)
run: node --test hooks/workflow-guard.merge.test.mjs skills/definition-of-done/plan.e2e.test.mjs skills/definition-of-done/plan.test.mjs skills/dev-workflow/merge.check.ask.test.mjs skills/dev-workflow/merge.check.ci.test.mjs skills/dev-workflow/merge.check.code.test.mjs skills/dev-workflow/merge.check.items.test.mjs skills/dev-workflow/merge.check.lost.test.mjs skills/dev-workflow/merge.check.machine.test.mjs skills/dev-workflow/merge.check.reason.test.mjs skills/dev-workflow/merge.check.test.mjs skills/dev-workflow/merge.checks.test.mjs skills/dev-workflow/merge.history.test.mjs skills/dev-workflow/onepage.test.mjs skills/dev-workflow/twopages.e2e.test.mjs skills/retro/log.open.test.mjs skills/review-page/board.errors.test.mjs skills/verify/commit.test.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with MainMoved
shared: one run for RoundOne, BoardSame, PlanPage, PlanBound, MergeChoice, MergeStrict, NoMachine, MainMoved, RetroAfter, AskAgain, LostRun, OldRuns, TwoPages
```
TAP version 13
# Subtest: commands that merge
    # Subtest: should give "gh pr merge" when the command is "gh pr merge 5 --squash"
    ok 1 - should give "gh pr merge" when the command is "gh pr merge 5 --squash"
      ---
      duration_ms: 1.336181
      type: 'test'
      ...
    # Subtest: should give "glab mr merge" when the command is "glab mr merge 3"
    ok 2 - should give "glab mr merge" when the command is "glab mr merge 3"
      ---
      duration_ms: 0.212107
      type: 'test'
      ...
    # Subtest: should give "glab mr accept" when the command is "glab mr accept 3"
    ok 3 - should give "glab mr accept" when the command is "glab mr accept 3"
      ---
      duration_ms: 0.084818
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
    ok 4 - should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 1.231665
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
    ok 5 - should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.200873
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
    ok 6 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
      ---
      duration_ms: 0.082351
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
    ok 7 - should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
      ---
      duration_ms: 0.29518
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
    ok 8 - should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
      ---
      duration_ms: 0.304596
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
    ok 9 - should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.179189
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
    ok 10 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
      ---
      duration_ms: 0.244928
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
    ok 11 - should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.079242
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
    ok 12 - should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.077854
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
    ok 13 - should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.053083
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
    ok 14 - should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
      -
... [cut: the output was 108914 chars; the first and last 4000 are kept] ...
he result and inside the hashed body when it is given
    ok 1 - should write the commit right after the result and inside the hashed body when it is given
      ---
      duration_ms: 3.480236
      type: 'test'
      ...
    # Subtest: should keep the words about uncommitted changes when a failed item has them
    ok 2 - should keep the words about uncommitted changes when a failed item has them
      ---
      duration_ms: 0.230986
      type: 'test'
      ...
    # Subtest: should write the section as before when no commit is given
    ok 3 - should write the section as before when no commit is given
      ---
      duration_ms: 0.101684
      type: 'test'
      ...
    1..3
ok 51 - commit line of a section
  ---
  duration_ms: 6.077131
  type: 'suite'
  ...
# Subtest: commit line of verify run
    # Subtest: should name HEAD in each section when the work tree is clean
    ok 1 - should name HEAD in each section when the work tree is clean
      ---
      duration_ms: 522.593806
      type: 'test'
      ...
    # Subtest: should say uncommitted changes when a source file is changed, staged, deleted or new
    ok 2 - should say uncommitted changes when a source file is changed, staged, deleted or new
      ---
      duration_ms: 1335.809307
      type: 'test'
      ...
    # Subtest: should name HEAD alone when only files under docs/verify are changed or new
    ok 3 - should name HEAD alone when only files under docs/verify are changed or new
      ---
      duration_ms: 414.779728
      type: 'test'
      ...
# warning: no HTML page: /tmp/verify-fx-G77znc/repo/cache/repo-748535da927b/demo is inside a git working tree (/tmp/verify-fx-G77znc/repo): pass an outDir outside the repo
    # Subtest: should name HEAD alone when the run folder is in the repo
    ok 4 - should name HEAD alone when the run folder is in the repo
      ---
      duration_ms: 299.255324
      type: 'test'
      ...
    # Subtest: should give a failed item its commit line too when its command fails
    ok 5 - should give a failed item its commit line too when its command fails
      ---
      duration_ms: 276.274067
      type: 'test'
      ...
    # Subtest: should give accepted and ci items a commit line too when run writes them
    ok 6 - should give accepted and ci items a commit line too when run writes them
      ---
      duration_ms: 535.478423
      type: 'test'
      ...
    # Subtest: should write no commit line when HEAD has no commit yet
    ok 7 - should write no commit line when HEAD has no commit yet
      ---
      duration_ms: 231.523739
      type: 'test'
      ...
    # Subtest: should keep the older commit of an item when only another item runs on a newer commit
    ok 8 - should keep the older commit of an item when only another item runs on a newer commit
      ---
      duration_ms: 624.58557
      type: 'test'
      ...
    1..8
ok 52 - commit line of verify run
  ---
  duration_ms: 4241.185051
  type: 'suite'
  ...
# Subtest: commit line of seen and record
    # Subtest: should not count the image of the plan and keep the line when seen passes the item
    ok 1 - should not count the image of the plan and keep the line when seen passes the item
      ---
      duration_ms: 457.658058
      type: 'test'
      ...
    # Subtest: should write no commit line when record saves the output of another machine
    ok 2 - should write no commit line when record saves the output of another machine
      ---
      duration_ms: 488.4398
      type: 'test'
      ...
    # Subtest: should run nothing and write no section when only an item of another machine is picked
    ok 3 - should run nothing and write no section when only an item of another machine is picked
      ---
      duration_ms: 199.341047
      type: 'test'
      ...
    1..3
ok 53 - commit line of seen and record
  ---
  duration_ms: 1145.703548
  type: 'suite'
  ...
1..53
# tests 415
# suites 53
# pass 415
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 43691.290976
```

## RetroAfter
<!-- verify: written by verify.mjs; sha256:e39c24c6bcd5d2a7 -->
env: cloud (local shell)
run: node --test hooks/workflow-guard.merge.test.mjs skills/definition-of-done/plan.e2e.test.mjs skills/definition-of-done/plan.test.mjs skills/dev-workflow/merge.check.ask.test.mjs skills/dev-workflow/merge.check.ci.test.mjs skills/dev-workflow/merge.check.code.test.mjs skills/dev-workflow/merge.check.items.test.mjs skills/dev-workflow/merge.check.lost.test.mjs skills/dev-workflow/merge.check.machine.test.mjs skills/dev-workflow/merge.check.reason.test.mjs skills/dev-workflow/merge.check.test.mjs skills/dev-workflow/merge.checks.test.mjs skills/dev-workflow/merge.history.test.mjs skills/dev-workflow/onepage.test.mjs skills/dev-workflow/twopages.e2e.test.mjs skills/retro/log.open.test.mjs skills/review-page/board.errors.test.mjs skills/verify/commit.test.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RetroAfter
shared: one run for RoundOne, BoardSame, PlanPage, PlanBound, MergeChoice, MergeStrict, NoMachine, MainMoved, RetroAfter, AskAgain, LostRun, OldRuns, TwoPages
```
TAP version 13
# Subtest: commands that merge
    # Subtest: should give "gh pr merge" when the command is "gh pr merge 5 --squash"
    ok 1 - should give "gh pr merge" when the command is "gh pr merge 5 --squash"
      ---
      duration_ms: 1.336181
      type: 'test'
      ...
    # Subtest: should give "glab mr merge" when the command is "glab mr merge 3"
    ok 2 - should give "glab mr merge" when the command is "glab mr merge 3"
      ---
      duration_ms: 0.212107
      type: 'test'
      ...
    # Subtest: should give "glab mr accept" when the command is "glab mr accept 3"
    ok 3 - should give "glab mr accept" when the command is "glab mr accept 3"
      ---
      duration_ms: 0.084818
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
    ok 4 - should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 1.231665
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
    ok 5 - should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.200873
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
    ok 6 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
      ---
      duration_ms: 0.082351
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
    ok 7 - should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
      ---
      duration_ms: 0.29518
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
    ok 8 - should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
      ---
      duration_ms: 0.304596
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
    ok 9 - should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.179189
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
    ok 10 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
      ---
      duration_ms: 0.244928
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
    ok 11 - should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.079242
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
    ok 12 - should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.077854
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
    ok 13 - should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.053083
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
    ok 14 - should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
      -
... [cut: the output was 108914 chars; the first and last 4000 are kept] ...
he result and inside the hashed body when it is given
    ok 1 - should write the commit right after the result and inside the hashed body when it is given
      ---
      duration_ms: 3.480236
      type: 'test'
      ...
    # Subtest: should keep the words about uncommitted changes when a failed item has them
    ok 2 - should keep the words about uncommitted changes when a failed item has them
      ---
      duration_ms: 0.230986
      type: 'test'
      ...
    # Subtest: should write the section as before when no commit is given
    ok 3 - should write the section as before when no commit is given
      ---
      duration_ms: 0.101684
      type: 'test'
      ...
    1..3
ok 51 - commit line of a section
  ---
  duration_ms: 6.077131
  type: 'suite'
  ...
# Subtest: commit line of verify run
    # Subtest: should name HEAD in each section when the work tree is clean
    ok 1 - should name HEAD in each section when the work tree is clean
      ---
      duration_ms: 522.593806
      type: 'test'
      ...
    # Subtest: should say uncommitted changes when a source file is changed, staged, deleted or new
    ok 2 - should say uncommitted changes when a source file is changed, staged, deleted or new
      ---
      duration_ms: 1335.809307
      type: 'test'
      ...
    # Subtest: should name HEAD alone when only files under docs/verify are changed or new
    ok 3 - should name HEAD alone when only files under docs/verify are changed or new
      ---
      duration_ms: 414.779728
      type: 'test'
      ...
# warning: no HTML page: /tmp/verify-fx-G77znc/repo/cache/repo-748535da927b/demo is inside a git working tree (/tmp/verify-fx-G77znc/repo): pass an outDir outside the repo
    # Subtest: should name HEAD alone when the run folder is in the repo
    ok 4 - should name HEAD alone when the run folder is in the repo
      ---
      duration_ms: 299.255324
      type: 'test'
      ...
    # Subtest: should give a failed item its commit line too when its command fails
    ok 5 - should give a failed item its commit line too when its command fails
      ---
      duration_ms: 276.274067
      type: 'test'
      ...
    # Subtest: should give accepted and ci items a commit line too when run writes them
    ok 6 - should give accepted and ci items a commit line too when run writes them
      ---
      duration_ms: 535.478423
      type: 'test'
      ...
    # Subtest: should write no commit line when HEAD has no commit yet
    ok 7 - should write no commit line when HEAD has no commit yet
      ---
      duration_ms: 231.523739
      type: 'test'
      ...
    # Subtest: should keep the older commit of an item when only another item runs on a newer commit
    ok 8 - should keep the older commit of an item when only another item runs on a newer commit
      ---
      duration_ms: 624.58557
      type: 'test'
      ...
    1..8
ok 52 - commit line of verify run
  ---
  duration_ms: 4241.185051
  type: 'suite'
  ...
# Subtest: commit line of seen and record
    # Subtest: should not count the image of the plan and keep the line when seen passes the item
    ok 1 - should not count the image of the plan and keep the line when seen passes the item
      ---
      duration_ms: 457.658058
      type: 'test'
      ...
    # Subtest: should write no commit line when record saves the output of another machine
    ok 2 - should write no commit line when record saves the output of another machine
      ---
      duration_ms: 488.4398
      type: 'test'
      ...
    # Subtest: should run nothing and write no section when only an item of another machine is picked
    ok 3 - should run nothing and write no section when only an item of another machine is picked
      ---
      duration_ms: 199.341047
      type: 'test'
      ...
    1..3
ok 53 - commit line of seen and record
  ---
  duration_ms: 1145.703548
  type: 'suite'
  ...
1..53
# tests 415
# suites 53
# pass 415
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 43691.290976
```

## AskAgain
<!-- verify: written by verify.mjs; sha256:9a09f4a0cc938d51 -->
env: cloud (local shell)
run: node --test hooks/workflow-guard.merge.test.mjs skills/definition-of-done/plan.e2e.test.mjs skills/definition-of-done/plan.test.mjs skills/dev-workflow/merge.check.ask.test.mjs skills/dev-workflow/merge.check.ci.test.mjs skills/dev-workflow/merge.check.code.test.mjs skills/dev-workflow/merge.check.items.test.mjs skills/dev-workflow/merge.check.lost.test.mjs skills/dev-workflow/merge.check.machine.test.mjs skills/dev-workflow/merge.check.reason.test.mjs skills/dev-workflow/merge.check.test.mjs skills/dev-workflow/merge.checks.test.mjs skills/dev-workflow/merge.history.test.mjs skills/dev-workflow/onepage.test.mjs skills/dev-workflow/twopages.e2e.test.mjs skills/retro/log.open.test.mjs skills/review-page/board.errors.test.mjs skills/verify/commit.test.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with AskAgain
shared: one run for RoundOne, BoardSame, PlanPage, PlanBound, MergeChoice, MergeStrict, NoMachine, MainMoved, RetroAfter, AskAgain, LostRun, OldRuns, TwoPages
```
TAP version 13
# Subtest: commands that merge
    # Subtest: should give "gh pr merge" when the command is "gh pr merge 5 --squash"
    ok 1 - should give "gh pr merge" when the command is "gh pr merge 5 --squash"
      ---
      duration_ms: 1.336181
      type: 'test'
      ...
    # Subtest: should give "glab mr merge" when the command is "glab mr merge 3"
    ok 2 - should give "glab mr merge" when the command is "glab mr merge 3"
      ---
      duration_ms: 0.212107
      type: 'test'
      ...
    # Subtest: should give "glab mr accept" when the command is "glab mr accept 3"
    ok 3 - should give "glab mr accept" when the command is "glab mr accept 3"
      ---
      duration_ms: 0.084818
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
    ok 4 - should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 1.231665
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
    ok 5 - should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.200873
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
    ok 6 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
      ---
      duration_ms: 0.082351
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
    ok 7 - should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
      ---
      duration_ms: 0.29518
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
    ok 8 - should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
      ---
      duration_ms: 0.304596
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
    ok 9 - should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.179189
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
    ok 10 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
      ---
      duration_ms: 0.244928
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
    ok 11 - should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.079242
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
    ok 12 - should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.077854
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
    ok 13 - should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.053083
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
    ok 14 - should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
      -
... [cut: the output was 108914 chars; the first and last 4000 are kept] ...
he result and inside the hashed body when it is given
    ok 1 - should write the commit right after the result and inside the hashed body when it is given
      ---
      duration_ms: 3.480236
      type: 'test'
      ...
    # Subtest: should keep the words about uncommitted changes when a failed item has them
    ok 2 - should keep the words about uncommitted changes when a failed item has them
      ---
      duration_ms: 0.230986
      type: 'test'
      ...
    # Subtest: should write the section as before when no commit is given
    ok 3 - should write the section as before when no commit is given
      ---
      duration_ms: 0.101684
      type: 'test'
      ...
    1..3
ok 51 - commit line of a section
  ---
  duration_ms: 6.077131
  type: 'suite'
  ...
# Subtest: commit line of verify run
    # Subtest: should name HEAD in each section when the work tree is clean
    ok 1 - should name HEAD in each section when the work tree is clean
      ---
      duration_ms: 522.593806
      type: 'test'
      ...
    # Subtest: should say uncommitted changes when a source file is changed, staged, deleted or new
    ok 2 - should say uncommitted changes when a source file is changed, staged, deleted or new
      ---
      duration_ms: 1335.809307
      type: 'test'
      ...
    # Subtest: should name HEAD alone when only files under docs/verify are changed or new
    ok 3 - should name HEAD alone when only files under docs/verify are changed or new
      ---
      duration_ms: 414.779728
      type: 'test'
      ...
# warning: no HTML page: /tmp/verify-fx-G77znc/repo/cache/repo-748535da927b/demo is inside a git working tree (/tmp/verify-fx-G77znc/repo): pass an outDir outside the repo
    # Subtest: should name HEAD alone when the run folder is in the repo
    ok 4 - should name HEAD alone when the run folder is in the repo
      ---
      duration_ms: 299.255324
      type: 'test'
      ...
    # Subtest: should give a failed item its commit line too when its command fails
    ok 5 - should give a failed item its commit line too when its command fails
      ---
      duration_ms: 276.274067
      type: 'test'
      ...
    # Subtest: should give accepted and ci items a commit line too when run writes them
    ok 6 - should give accepted and ci items a commit line too when run writes them
      ---
      duration_ms: 535.478423
      type: 'test'
      ...
    # Subtest: should write no commit line when HEAD has no commit yet
    ok 7 - should write no commit line when HEAD has no commit yet
      ---
      duration_ms: 231.523739
      type: 'test'
      ...
    # Subtest: should keep the older commit of an item when only another item runs on a newer commit
    ok 8 - should keep the older commit of an item when only another item runs on a newer commit
      ---
      duration_ms: 624.58557
      type: 'test'
      ...
    1..8
ok 52 - commit line of verify run
  ---
  duration_ms: 4241.185051
  type: 'suite'
  ...
# Subtest: commit line of seen and record
    # Subtest: should not count the image of the plan and keep the line when seen passes the item
    ok 1 - should not count the image of the plan and keep the line when seen passes the item
      ---
      duration_ms: 457.658058
      type: 'test'
      ...
    # Subtest: should write no commit line when record saves the output of another machine
    ok 2 - should write no commit line when record saves the output of another machine
      ---
      duration_ms: 488.4398
      type: 'test'
      ...
    # Subtest: should run nothing and write no section when only an item of another machine is picked
    ok 3 - should run nothing and write no section when only an item of another machine is picked
      ---
      duration_ms: 199.341047
      type: 'test'
      ...
    1..3
ok 53 - commit line of seen and record
  ---
  duration_ms: 1145.703548
  type: 'suite'
  ...
1..53
# tests 415
# suites 53
# pass 415
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 43691.290976
```

## LostRun
<!-- verify: written by verify.mjs; sha256:d7ed000f1b3c8a9e -->
env: cloud (local shell)
run: node --test hooks/workflow-guard.merge.test.mjs skills/definition-of-done/plan.e2e.test.mjs skills/definition-of-done/plan.test.mjs skills/dev-workflow/merge.check.ask.test.mjs skills/dev-workflow/merge.check.ci.test.mjs skills/dev-workflow/merge.check.code.test.mjs skills/dev-workflow/merge.check.items.test.mjs skills/dev-workflow/merge.check.lost.test.mjs skills/dev-workflow/merge.check.machine.test.mjs skills/dev-workflow/merge.check.reason.test.mjs skills/dev-workflow/merge.check.test.mjs skills/dev-workflow/merge.checks.test.mjs skills/dev-workflow/merge.history.test.mjs skills/dev-workflow/onepage.test.mjs skills/dev-workflow/twopages.e2e.test.mjs skills/retro/log.open.test.mjs skills/review-page/board.errors.test.mjs skills/verify/commit.test.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with LostRun
shared: one run for RoundOne, BoardSame, PlanPage, PlanBound, MergeChoice, MergeStrict, NoMachine, MainMoved, RetroAfter, AskAgain, LostRun, OldRuns, TwoPages
```
TAP version 13
# Subtest: commands that merge
    # Subtest: should give "gh pr merge" when the command is "gh pr merge 5 --squash"
    ok 1 - should give "gh pr merge" when the command is "gh pr merge 5 --squash"
      ---
      duration_ms: 1.336181
      type: 'test'
      ...
    # Subtest: should give "glab mr merge" when the command is "glab mr merge 3"
    ok 2 - should give "glab mr merge" when the command is "glab mr merge 3"
      ---
      duration_ms: 0.212107
      type: 'test'
      ...
    # Subtest: should give "glab mr accept" when the command is "glab mr accept 3"
    ok 3 - should give "glab mr accept" when the command is "glab mr accept 3"
      ---
      duration_ms: 0.084818
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
    ok 4 - should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 1.231665
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
    ok 5 - should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.200873
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
    ok 6 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
      ---
      duration_ms: 0.082351
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
    ok 7 - should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
      ---
      duration_ms: 0.29518
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
    ok 8 - should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
      ---
      duration_ms: 0.304596
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
    ok 9 - should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.179189
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
    ok 10 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
      ---
      duration_ms: 0.244928
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
    ok 11 - should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.079242
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
    ok 12 - should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.077854
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
    ok 13 - should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.053083
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
    ok 14 - should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
      -
... [cut: the output was 108914 chars; the first and last 4000 are kept] ...
he result and inside the hashed body when it is given
    ok 1 - should write the commit right after the result and inside the hashed body when it is given
      ---
      duration_ms: 3.480236
      type: 'test'
      ...
    # Subtest: should keep the words about uncommitted changes when a failed item has them
    ok 2 - should keep the words about uncommitted changes when a failed item has them
      ---
      duration_ms: 0.230986
      type: 'test'
      ...
    # Subtest: should write the section as before when no commit is given
    ok 3 - should write the section as before when no commit is given
      ---
      duration_ms: 0.101684
      type: 'test'
      ...
    1..3
ok 51 - commit line of a section
  ---
  duration_ms: 6.077131
  type: 'suite'
  ...
# Subtest: commit line of verify run
    # Subtest: should name HEAD in each section when the work tree is clean
    ok 1 - should name HEAD in each section when the work tree is clean
      ---
      duration_ms: 522.593806
      type: 'test'
      ...
    # Subtest: should say uncommitted changes when a source file is changed, staged, deleted or new
    ok 2 - should say uncommitted changes when a source file is changed, staged, deleted or new
      ---
      duration_ms: 1335.809307
      type: 'test'
      ...
    # Subtest: should name HEAD alone when only files under docs/verify are changed or new
    ok 3 - should name HEAD alone when only files under docs/verify are changed or new
      ---
      duration_ms: 414.779728
      type: 'test'
      ...
# warning: no HTML page: /tmp/verify-fx-G77znc/repo/cache/repo-748535da927b/demo is inside a git working tree (/tmp/verify-fx-G77znc/repo): pass an outDir outside the repo
    # Subtest: should name HEAD alone when the run folder is in the repo
    ok 4 - should name HEAD alone when the run folder is in the repo
      ---
      duration_ms: 299.255324
      type: 'test'
      ...
    # Subtest: should give a failed item its commit line too when its command fails
    ok 5 - should give a failed item its commit line too when its command fails
      ---
      duration_ms: 276.274067
      type: 'test'
      ...
    # Subtest: should give accepted and ci items a commit line too when run writes them
    ok 6 - should give accepted and ci items a commit line too when run writes them
      ---
      duration_ms: 535.478423
      type: 'test'
      ...
    # Subtest: should write no commit line when HEAD has no commit yet
    ok 7 - should write no commit line when HEAD has no commit yet
      ---
      duration_ms: 231.523739
      type: 'test'
      ...
    # Subtest: should keep the older commit of an item when only another item runs on a newer commit
    ok 8 - should keep the older commit of an item when only another item runs on a newer commit
      ---
      duration_ms: 624.58557
      type: 'test'
      ...
    1..8
ok 52 - commit line of verify run
  ---
  duration_ms: 4241.185051
  type: 'suite'
  ...
# Subtest: commit line of seen and record
    # Subtest: should not count the image of the plan and keep the line when seen passes the item
    ok 1 - should not count the image of the plan and keep the line when seen passes the item
      ---
      duration_ms: 457.658058
      type: 'test'
      ...
    # Subtest: should write no commit line when record saves the output of another machine
    ok 2 - should write no commit line when record saves the output of another machine
      ---
      duration_ms: 488.4398
      type: 'test'
      ...
    # Subtest: should run nothing and write no section when only an item of another machine is picked
    ok 3 - should run nothing and write no section when only an item of another machine is picked
      ---
      duration_ms: 199.341047
      type: 'test'
      ...
    1..3
ok 53 - commit line of seen and record
  ---
  duration_ms: 1145.703548
  type: 'suite'
  ...
1..53
# tests 415
# suites 53
# pass 415
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 43691.290976
```

## OldRuns
<!-- verify: written by verify.mjs; sha256:b86e66e918bccfc5 -->
env: cloud (local shell)
run: node --test hooks/workflow-guard.merge.test.mjs skills/definition-of-done/plan.e2e.test.mjs skills/definition-of-done/plan.test.mjs skills/dev-workflow/merge.check.ask.test.mjs skills/dev-workflow/merge.check.ci.test.mjs skills/dev-workflow/merge.check.code.test.mjs skills/dev-workflow/merge.check.items.test.mjs skills/dev-workflow/merge.check.lost.test.mjs skills/dev-workflow/merge.check.machine.test.mjs skills/dev-workflow/merge.check.reason.test.mjs skills/dev-workflow/merge.check.test.mjs skills/dev-workflow/merge.checks.test.mjs skills/dev-workflow/merge.history.test.mjs skills/dev-workflow/onepage.test.mjs skills/dev-workflow/twopages.e2e.test.mjs skills/retro/log.open.test.mjs skills/review-page/board.errors.test.mjs skills/verify/commit.test.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with OldRuns
shared: one run for RoundOne, BoardSame, PlanPage, PlanBound, MergeChoice, MergeStrict, NoMachine, MainMoved, RetroAfter, AskAgain, LostRun, OldRuns, TwoPages
```
TAP version 13
# Subtest: commands that merge
    # Subtest: should give "gh pr merge" when the command is "gh pr merge 5 --squash"
    ok 1 - should give "gh pr merge" when the command is "gh pr merge 5 --squash"
      ---
      duration_ms: 1.336181
      type: 'test'
      ...
    # Subtest: should give "glab mr merge" when the command is "glab mr merge 3"
    ok 2 - should give "glab mr merge" when the command is "glab mr merge 3"
      ---
      duration_ms: 0.212107
      type: 'test'
      ...
    # Subtest: should give "glab mr accept" when the command is "glab mr accept 3"
    ok 3 - should give "glab mr accept" when the command is "glab mr accept 3"
      ---
      duration_ms: 0.084818
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
    ok 4 - should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 1.231665
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
    ok 5 - should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.200873
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
    ok 6 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
      ---
      duration_ms: 0.082351
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
    ok 7 - should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
      ---
      duration_ms: 0.29518
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
    ok 8 - should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
      ---
      duration_ms: 0.304596
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
    ok 9 - should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.179189
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
    ok 10 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
      ---
      duration_ms: 0.244928
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
    ok 11 - should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.079242
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
    ok 12 - should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.077854
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
    ok 13 - should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.053083
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
    ok 14 - should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
      -
... [cut: the output was 108914 chars; the first and last 4000 are kept] ...
he result and inside the hashed body when it is given
    ok 1 - should write the commit right after the result and inside the hashed body when it is given
      ---
      duration_ms: 3.480236
      type: 'test'
      ...
    # Subtest: should keep the words about uncommitted changes when a failed item has them
    ok 2 - should keep the words about uncommitted changes when a failed item has them
      ---
      duration_ms: 0.230986
      type: 'test'
      ...
    # Subtest: should write the section as before when no commit is given
    ok 3 - should write the section as before when no commit is given
      ---
      duration_ms: 0.101684
      type: 'test'
      ...
    1..3
ok 51 - commit line of a section
  ---
  duration_ms: 6.077131
  type: 'suite'
  ...
# Subtest: commit line of verify run
    # Subtest: should name HEAD in each section when the work tree is clean
    ok 1 - should name HEAD in each section when the work tree is clean
      ---
      duration_ms: 522.593806
      type: 'test'
      ...
    # Subtest: should say uncommitted changes when a source file is changed, staged, deleted or new
    ok 2 - should say uncommitted changes when a source file is changed, staged, deleted or new
      ---
      duration_ms: 1335.809307
      type: 'test'
      ...
    # Subtest: should name HEAD alone when only files under docs/verify are changed or new
    ok 3 - should name HEAD alone when only files under docs/verify are changed or new
      ---
      duration_ms: 414.779728
      type: 'test'
      ...
# warning: no HTML page: /tmp/verify-fx-G77znc/repo/cache/repo-748535da927b/demo is inside a git working tree (/tmp/verify-fx-G77znc/repo): pass an outDir outside the repo
    # Subtest: should name HEAD alone when the run folder is in the repo
    ok 4 - should name HEAD alone when the run folder is in the repo
      ---
      duration_ms: 299.255324
      type: 'test'
      ...
    # Subtest: should give a failed item its commit line too when its command fails
    ok 5 - should give a failed item its commit line too when its command fails
      ---
      duration_ms: 276.274067
      type: 'test'
      ...
    # Subtest: should give accepted and ci items a commit line too when run writes them
    ok 6 - should give accepted and ci items a commit line too when run writes them
      ---
      duration_ms: 535.478423
      type: 'test'
      ...
    # Subtest: should write no commit line when HEAD has no commit yet
    ok 7 - should write no commit line when HEAD has no commit yet
      ---
      duration_ms: 231.523739
      type: 'test'
      ...
    # Subtest: should keep the older commit of an item when only another item runs on a newer commit
    ok 8 - should keep the older commit of an item when only another item runs on a newer commit
      ---
      duration_ms: 624.58557
      type: 'test'
      ...
    1..8
ok 52 - commit line of verify run
  ---
  duration_ms: 4241.185051
  type: 'suite'
  ...
# Subtest: commit line of seen and record
    # Subtest: should not count the image of the plan and keep the line when seen passes the item
    ok 1 - should not count the image of the plan and keep the line when seen passes the item
      ---
      duration_ms: 457.658058
      type: 'test'
      ...
    # Subtest: should write no commit line when record saves the output of another machine
    ok 2 - should write no commit line when record saves the output of another machine
      ---
      duration_ms: 488.4398
      type: 'test'
      ...
    # Subtest: should run nothing and write no section when only an item of another machine is picked
    ok 3 - should run nothing and write no section when only an item of another machine is picked
      ---
      duration_ms: 199.341047
      type: 'test'
      ...
    1..3
ok 53 - commit line of seen and record
  ---
  duration_ms: 1145.703548
  type: 'suite'
  ...
1..53
# tests 415
# suites 53
# pass 415
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 43691.290976
```

## TwoPages
<!-- verify: written by verify.mjs; sha256:aff83dac6e8c504e -->
env: cloud (local shell)
run: node --test hooks/workflow-guard.merge.test.mjs skills/definition-of-done/plan.e2e.test.mjs skills/definition-of-done/plan.test.mjs skills/dev-workflow/merge.check.ask.test.mjs skills/dev-workflow/merge.check.ci.test.mjs skills/dev-workflow/merge.check.code.test.mjs skills/dev-workflow/merge.check.items.test.mjs skills/dev-workflow/merge.check.lost.test.mjs skills/dev-workflow/merge.check.machine.test.mjs skills/dev-workflow/merge.check.reason.test.mjs skills/dev-workflow/merge.check.test.mjs skills/dev-workflow/merge.checks.test.mjs skills/dev-workflow/merge.history.test.mjs skills/dev-workflow/onepage.test.mjs skills/dev-workflow/twopages.e2e.test.mjs skills/retro/log.open.test.mjs skills/review-page/board.errors.test.mjs skills/verify/commit.test.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with TwoPages
shared: one run for RoundOne, BoardSame, PlanPage, PlanBound, MergeChoice, MergeStrict, NoMachine, MainMoved, RetroAfter, AskAgain, LostRun, OldRuns, TwoPages
```
TAP version 13
# Subtest: commands that merge
    # Subtest: should give "gh pr merge" when the command is "gh pr merge 5 --squash"
    ok 1 - should give "gh pr merge" when the command is "gh pr merge 5 --squash"
      ---
      duration_ms: 1.336181
      type: 'test'
      ...
    # Subtest: should give "glab mr merge" when the command is "glab mr merge 3"
    ok 2 - should give "glab mr merge" when the command is "glab mr merge 3"
      ---
      duration_ms: 0.212107
      type: 'test'
      ...
    # Subtest: should give "glab mr accept" when the command is "glab mr accept 3"
    ok 3 - should give "glab mr accept" when the command is "glab mr accept 3"
      ---
      duration_ms: 0.084818
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
    ok 4 - should give "gh api merge" when the command is "gh api -iX PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 1.231665
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
    ok 5 - should give "gh api merge" when the command is "gh api -iXPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.200873
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
    ok 6 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X=PUT"
      ---
      duration_ms: 0.082351
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
    ok 7 - should give "gh api merge" when the command is "q='mutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }'; gh api graphql -f query=\\"$q\\""
      ---
      duration_ms: 0.29518
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
    ok 8 - should give "gh api merge" when the command is "gh api graphql -F query=@- <<'EOF'\\nmutation { mergePullRequest(input: {pullRequestId: \\"PR_1\\"}) { clientMutationId } }\\nEOF"
      ---
      duration_ms: 0.304596
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
    ok 9 - should give "gh api merge" when the command is "gh api -X PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.179189
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
    ok 10 - should give "gh api merge" when the command is "gh api repos/o/r/pulls/5/merge -X PUT"
      ---
      duration_ms: 0.244928
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
    ok 11 - should give "gh api merge" when the command is "gh api -XPUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.079242
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
    ok 12 - should give "gh api merge" when the command is "gh api --method PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.077854
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
    ok 13 - should give "gh api merge" when the command is "gh api --method=PUT repos/o/r/pulls/5/merge"
      ---
      duration_ms: 0.053083
      type: 'test'
      ...
    # Subtest: should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
    ok 14 - should give "gh api merge" when the command is "gh api -X PUT /repos/o/r/pulls/5/merge"
      -
... [cut: the output was 108914 chars; the first and last 4000 are kept] ...
he result and inside the hashed body when it is given
    ok 1 - should write the commit right after the result and inside the hashed body when it is given
      ---
      duration_ms: 3.480236
      type: 'test'
      ...
    # Subtest: should keep the words about uncommitted changes when a failed item has them
    ok 2 - should keep the words about uncommitted changes when a failed item has them
      ---
      duration_ms: 0.230986
      type: 'test'
      ...
    # Subtest: should write the section as before when no commit is given
    ok 3 - should write the section as before when no commit is given
      ---
      duration_ms: 0.101684
      type: 'test'
      ...
    1..3
ok 51 - commit line of a section
  ---
  duration_ms: 6.077131
  type: 'suite'
  ...
# Subtest: commit line of verify run
    # Subtest: should name HEAD in each section when the work tree is clean
    ok 1 - should name HEAD in each section when the work tree is clean
      ---
      duration_ms: 522.593806
      type: 'test'
      ...
    # Subtest: should say uncommitted changes when a source file is changed, staged, deleted or new
    ok 2 - should say uncommitted changes when a source file is changed, staged, deleted or new
      ---
      duration_ms: 1335.809307
      type: 'test'
      ...
    # Subtest: should name HEAD alone when only files under docs/verify are changed or new
    ok 3 - should name HEAD alone when only files under docs/verify are changed or new
      ---
      duration_ms: 414.779728
      type: 'test'
      ...
# warning: no HTML page: /tmp/verify-fx-G77znc/repo/cache/repo-748535da927b/demo is inside a git working tree (/tmp/verify-fx-G77znc/repo): pass an outDir outside the repo
    # Subtest: should name HEAD alone when the run folder is in the repo
    ok 4 - should name HEAD alone when the run folder is in the repo
      ---
      duration_ms: 299.255324
      type: 'test'
      ...
    # Subtest: should give a failed item its commit line too when its command fails
    ok 5 - should give a failed item its commit line too when its command fails
      ---
      duration_ms: 276.274067
      type: 'test'
      ...
    # Subtest: should give accepted and ci items a commit line too when run writes them
    ok 6 - should give accepted and ci items a commit line too when run writes them
      ---
      duration_ms: 535.478423
      type: 'test'
      ...
    # Subtest: should write no commit line when HEAD has no commit yet
    ok 7 - should write no commit line when HEAD has no commit yet
      ---
      duration_ms: 231.523739
      type: 'test'
      ...
    # Subtest: should keep the older commit of an item when only another item runs on a newer commit
    ok 8 - should keep the older commit of an item when only another item runs on a newer commit
      ---
      duration_ms: 624.58557
      type: 'test'
      ...
    1..8
ok 52 - commit line of verify run
  ---
  duration_ms: 4241.185051
  type: 'suite'
  ...
# Subtest: commit line of seen and record
    # Subtest: should not count the image of the plan and keep the line when seen passes the item
    ok 1 - should not count the image of the plan and keep the line when seen passes the item
      ---
      duration_ms: 457.658058
      type: 'test'
      ...
    # Subtest: should write no commit line when record saves the output of another machine
    ok 2 - should write no commit line when record saves the output of another machine
      ---
      duration_ms: 488.4398
      type: 'test'
      ...
    # Subtest: should run nothing and write no section when only an item of another machine is picked
    ok 3 - should run nothing and write no section when only an item of another machine is picked
      ---
      duration_ms: 199.341047
      type: 'test'
      ...
    1..3
ok 53 - commit line of seen and record
  ---
  duration_ms: 1145.703548
  type: 'suite'
  ...
1..53
# tests 415
# suites 53
# pass 415
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 43691.290976
```

## RoundsFlags
<!-- verify: written by verify.mjs; sha256:9808b844a7a32305 -->
env: cloud (local shell)
run: node docs/verify/fewer-waits/flags.mjs rounds
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; regex /^verdict: pass$/m
```
--- 1/3 WORKFLOW_ONE_PAGE_ROUNDS_ENABLED unset (default true): exit 0 ---
the lock asks for one approved plan page: true
step after next: lock
verdict: pass
--- 2/3 WORKFLOW_ONE_PAGE_ROUNDS_ENABLED=false: exit 0 ---
the lock asks for one approved plan page: false
step after next: tdd
verdict: pass
--- 3/3 WORKFLOW_ONE_PAGE_ROUNDS_ENABLED=maybe (invalid): exit 2 ---
{"ok":false,"errors":["WORKFLOW_ONE_PAGE_ROUNDS_ENABLED=maybe is not valid: use true or false"]}
```

## MergeGuard
<!-- verify: written by verify.mjs; sha256:12d008b5cb38a38b -->
env: cloud (local shell)
run: node docs/verify/fewer-waits/flags.mjs merge
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; regex /^verdict: pass$/m
```
--- 1/3 WORKFLOW_EARLY_MERGE_ENABLED unset (default true): exit 0 ---
before merge-check: gh pr merge 11 --squash: refused
before merge-check: gh api -X PUT repos/o/r/pulls/11/merge: refused
merge-check of https://github.com/o/r/pull/11: may merge
after merge-check: gh pr merge 11 --squash: allowed
after merge-check: gh api -X PUT repos/o/r/pulls/11/merge: allowed
verdict: pass
--- 2/3 WORKFLOW_EARLY_MERGE_ENABLED=false: exit 0 ---
before merge-check: gh pr merge 11 --squash: allowed
before merge-check: gh api -X PUT repos/o/r/pulls/11/merge: allowed
merge-check of https://github.com/o/r/pull/11: merge-check is off
after merge-check: gh pr merge 11 --squash: allowed
after merge-check: gh api -X PUT repos/o/r/pulls/11/merge: allowed
verdict: pass
--- 3/3 WORKFLOW_EARLY_MERGE_ENABLED=maybe (invalid): exit 2 ---
{"ok":false,"errors":["WORKFLOW_EARLY_MERGE_ENABLED=maybe is not valid: use true or false"]}
```

## Ci
<!-- verify: written by verify.mjs; sha256:5b2de63dfd356af9 -->
env: ci (local shell)
run: node docs/verify/verify-shared-run/ci.mjs
result: pass
commit: 1e975a00307eede5cd74cca6d4310a1ee6da58c9
expect: exit 0; regex /^green test jobs: 10 of 10; not green: none$/m
```
commit 1e975a00307eede5cd74cca6d4310a1ee6da58c9
node 22 on ubuntu-latest: completed, success
node 26 on ubuntu-latest: completed, success
node 24 in WSL on windows-latest: completed, success
node 24 on ubuntu-latest (shard 3/3): completed, success
node 24 on ubuntu-latest (shard 1/3): completed, success
node 24 on ubuntu-latest (shard 2/3): completed, success
node 26 on macos-latest: completed, success
node 22 on macos-latest: completed, success
node 24 via asdf on ubuntu-latest: completed, success
node 24 on macos-latest: completed, success
status exam-gate: pending, not examined
status exam-lock: success, skills and their exam are not changed together
green test jobs: 10 of 10; not green: none
verdict: pass
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:eebb1f908d1675f5 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| pages to answer before the code, when no answer opens a new question | 3 to 5 | 2 | RoundOne, PlanPage, TwoPages | met |
| questions between a clean run and the merge, when the merge was approved early | 2 to 4 | 0 | MergeChoice, RetroAfter, TwoPages | met |
