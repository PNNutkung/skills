# Verify: dod-resume (ADR 0020, issues #31 #41 #56)

Every output block below is the tail of a real run in the cloud container (Linux, node v22.23.5), on commit 0327a1f.

## ResumePath
Also a real run: this PR's own DoD run was continued with `dod.mjs open --resume` (no path) after its session closed; it copied 8 files and `dod.mjs check` passed on the new run (2026-12-03 12:15 UTC).
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 5 tests tagged ResumePath>' resume.test.mjs resume.e2e.test.mjs
result: pass
```
✔ should open a new run and print the old run and the copied names when open --resume names an expired run
✔ should resume the named run and not the newest one when open --resume names an older run
✔ should return the old run and the copied names and write each file 0600 when open gets the result of readOld
✔ should make no new run folder when open with resume fails because a run is already active
✔ should carry the files again and point resumedFrom at the last run when a resumed run is resumed
# tests 5
# pass 5
# fail 0
```

## ResumeSearch
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 8 tests tagged ResumeSearch>' resume.test.mjs resume.fuzz.test.mjs resume.e2e.test.mjs
result: pass
```
✔ should resume the newest run of the same slug and repo when open --resume gets no path
✔ should pick only a run of the asked slug and of the same repo or no repo, and the latest of them, when candidates are random
✔ should read back the slug when a folder name is built from a random valid slug, time and pid
✔ should pick the newest run of the same slug and repo when several runs exist
✔ should match a run by slug only when it has no repo because it was made before run.json
✔ should never pick a run of another repo when it is the newest run of the slug
✔ should keep the first candidate when two runs of the same slug and repo started at the same time
✔ should match a run by slug only when its run.json is a symlink
# tests 8
# pass 8
# fail 0
```

## OtherSlug
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 4 tests tagged OtherSlug>' resume.test.mjs resume.fuzz.test.mjs resume.e2e.test.mjs
result: pass
```
✔ should not copy a run of another slug when it is the newest run under the run base
✔ should return null when the folder name is random junk or a broken run folder name
✔ should never pick a run of another slug when it is the newest run under the run base
✔ should tell a slug from a longer slug that starts with it when the folder names are read
# tests 4
# pass 4
# fail 0
```

## CopySet
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 2 tests tagged CopySet>' resume.test.mjs
result: pass
```
✔ should read every private top-level file except .ticket-ok byte for byte when the old run expired
✔ should skip folders and change nothing in the old run when its files are read
# tests 2
# pass 2
# fail 0
```

## ApproveAgain
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 2 tests tagged ApproveAgain>' resume.test.mjs
result: pass
```
✔ should not approve the new run until the user approves again when the old run was approved
✔ should leave .ticket-ok out of the read files, the copied names and the new run when a run is resumed
# tests 2
# pass 2
# fail 0
```

## CheckPasses
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 2 tests tagged CheckPasses>' resume.e2e.test.mjs
result: pass
```
✔ should pass check on the resumed run with no other step when check passed on the old run
✔ should still fail check on the resumed run with the same open question when check failed on the old run
# tests 2
# pass 2
# fail 0
```

## MissingPath
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 7 tests tagged MissingPath>' resume.test.mjs resume.e2e.test.mjs
result: pass
```
✔ should exit 2 and make no run and no marker when the --resume path does not exist
✔ should exit 2 and make no run when the --resume path is a folder outside the run base
✔ should exit 2 and make no run when open has a repo but no slug
✔ should exit 2 and make no run when open --resume gets two old run folders
✔ should throw a ResumeError when the old run path does not exist
✔ should throw a ResumeError when the path is not a run folder directly under the run base
✔ should throw a ResumeError when readOld gets no run folder
# tests 7
# pass 7
# fail 0
```

## NoMatch
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 3 tests tagged NoMatch>' resume.e2e.test.mjs
result: pass
```
✔ should open a new empty run and print resumed null when the run base holds no run
✔ should print resumed null when the only run of the slug belongs to another repo
✔ should open a new run and print resumed null when the run base does not exist yet
# tests 3
# pass 3
# fail 0
```

## NotExpired
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 6 tests tagged NotExpired>' resume.test.mjs resume.e2e.test.mjs
result: pass
```
✔ should exit 2 naming the session and make no run when a fresh marker of another session holds the old run
✔ should throw a ResumeError naming the session when its fresh marker still points to the old run
✔ should name another session when its fresh private marker points to the old run, and ignore a marker others can write
✔ should read the old run when its marker is older than IDLE_MS, by mtime or by now
✔ should still count a marker as fresh when it is exactly IDLE_MS old
✔ should read the old run when a fresh marker of another session points to a different run
# tests 6
# pass 6
# fail 0
```

## UnsafeFile
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 6 tests tagged UnsafeFile>' resume.test.mjs resume.e2e.test.mjs
result: pass
```
✔ should exit 1 naming the file and make no run and no marker when a top-level entry of the old run is a symlink
✔ should throw an unsafe error naming the file when a top-level entry is a symlink
✔ should throw an unsafe error naming the file when others can write it, and the folder when others can write the run
✔ should trust a private file or folder of mine when it is no symlink and no one else can write it
✔ should not trust an entry when it is a symlink, another user owns it, others can write it or it is the wrong kind
✔ should check the owner against my own uid when no uid is passed on a system with uids
# tests 6
# pass 6
# fail 0
```

## CarryMeta
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 5 tests tagged CarryMeta>' resume.test.mjs
result: pass
```
✔ should carry whyFields and adrFiles into the new marker and run.json and add resumedFrom when a run is resumed
✔ should resume with whyFields true and no adrFiles when the old run has no run.json
✔ should use whyFields true and no adrFiles when the old run.json is not valid JSON
✔ should return every recorded ADR file when recordAdr adds one
✔ should write run.json again when recordAdr runs on a run whose run.json is gone
# tests 5
# pass 5
# fail 0
```

## FlagOff
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 3 tests tagged FlagOff>' resume.e2e.test.mjs
result: pass
```
✔ should exit 2 naming the flag and make no run when DOD_RESUME_ENABLED is false and open gets --resume
✔ should print only run and marker as before when open has no --resume and the flag is FALSE or unset
✔ should exit 2 naming the flag and make no run when DOD_RESUME_ENABLED is neither true nor false on a plain open
# tests 3
# pass 3
# fail 0
```

## ExpiredHint
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 4 tests tagged ExpiredHint>' resume.test.mjs resume.e2e.test.mjs
result: pass
```
✔ should say the run expired and name open --resume and the old run when a command runs after the marker expired
✔ should keep the plain no active run message when the session never opened a run
✔ should name the run, repo and slug when this session marker is older than IDLE_MS
✔ should give no expired run when the marker is exactly IDLE_MS old or its run folder is gone
# tests 4
# pass 4
# fail 0
```

## SkillDoc
env: cloud, container (Linux, node v22.23.5) (booked as [cloud])
run: cd skills/definition-of-done/ && node --test --test-name-pattern='<the 3 tests tagged SkillDoc>' docs.test.mjs
result: pass
```
✔ should tell the agent to use open --resume after an expiry when SKILL.md describes the session
✔ should forbid copying the old run by hand when SKILL.md explains open --resume
✔ should list DOD_RESUME_ENABLED with its default when the README flags table and the dod.mjs header describe the flags
# tests 3
# pass 3
# fail 0
```

## TestsE2E
env: ci, GitHub Actions check runs on 0327a1f (booked as [ci])
run: gh api repos/PNNutkung/skills/commits/0327a1f/check-runs --jq '.check_runs[]|"\(.name): \(.conclusion)"'
result: pass
```
node 22 on macos-latest: success
node 22 on ubuntu-latest: success
node 24 in WSL on windows-latest: success
node 24 on macos-latest: success
node 24 on ubuntu-latest (shard 1/2): success
node 24 on ubuntu-latest (shard 2/2): success
node 24 via asdf on ubuntu-latest: success
node 26 on macos-latest: success
node 26 on ubuntu-latest: success
```
The suite in every job runs resume.test.mjs, resume.fuzz.test.mjs and resume.e2e.test.mjs (resume with files, no old run, another slug not copied) through rules/checks/run-tests.mjs.
