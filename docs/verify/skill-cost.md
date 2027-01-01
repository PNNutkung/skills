# Verify: skill-cost (ADR 0053)

## Name
<!-- verify: written by verify.mjs; sha256:598f205ac3f2ccd7 -->
env: cloud (local shell)
run: node docs/verify/skill-cost/runs.mjs starts
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0; regex /tdd-new-1:\n  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started\ntdd-new-2:\n  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters[^\n]*started\ntdd-new-3:\n  Workflow by name [^\n]*started\n/
shared: one run for Name, ZtName
profile: time 33 ms; cpu 29 ms; memory 38 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/skill-cost/profile-Name-base/docs/verify/skill-cost/runs.mjs')
```
review-new-1:
  Workflow by name pnnutkung-skills:zero-trust-review, 0 characters of script typed, started
review-new-2:
  Workflow by name pnnutkung-skills:zero-trust-review, 0 characters of script typed, started
tdd-early-1:
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
tdd-early-2:
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
tdd-early-3:
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
tdd-new-1:
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
tdd-new-2:
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
tdd-new-3:
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
tdd-old-1:
  Workflow by scriptPath, 0 characters of script typed, refused
  Workflow by script, 74995 characters of script typed, started
tdd-old-2:
  Workflow by scriptPath, 0 characters of script typed, refused
  Workflow by script, 84238 characters of script typed, started
  Workflow by scriptPath, 0 characters of script typed, started
tdd-old-3:
  Workflow by scriptPath, 0 characters of script typed, refused
  Workflow by script, 75024 characters of script typed, started
```

## ZtName
<!-- verify: written by verify.mjs; sha256:8b7b69a95e1513b5 -->
env: cloud (local shell)
run: node docs/verify/skill-cost/runs.mjs starts
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0; regex /review-new-2:\n  Workflow by name pnnutkung-skills:zero-trust-review, 0 characters of script typed, started\n/
shared: one run for Name, ZtName
profile: time 29 ms; cpu 27 ms; memory 26 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/skill-cost/profile-ZtName-base/docs/verify/skill-cost/runs.mjs')
```
review-new-1:
  Workflow by name pnnutkung-skills:zero-trust-review, 0 characters of script typed, started
review-new-2:
  Workflow by name pnnutkung-skills:zero-trust-review, 0 characters of script typed, started
tdd-early-1:
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
tdd-early-2:
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
tdd-early-3:
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
tdd-new-1:
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
tdd-new-2:
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
tdd-new-3:
  Workflow by name pnnutkung-skills:paired-agent-tdd, 0 characters of script typed, started
tdd-old-1:
  Workflow by scriptPath, 0 characters of script typed, refused
  Workflow by script, 74995 characters of script typed, started
tdd-old-2:
  Workflow by scriptPath, 0 characters of script typed, refused
  Workflow by script, 84238 characters of script typed, started
  Workflow by scriptPath, 0 characters of script typed, started
tdd-old-3:
  Workflow by scriptPath, 0 characters of script typed, refused
  Workflow by script, 75024 characters of script typed, started
```

## TestFind
<!-- verify: written by verify.mjs; sha256:b5e040616142db54 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/fce71e0a042533cc70c70b8457297c8f20571fdc/check-runs (check "node 22 on ubuntu-latest")
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0
inside: the script routes a finding between two agents inside the Workflow, and a user sees only the end result
```
name: node 22 on ubuntu-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/53165324762/job/164635062138
```

## GiveBack
<!-- verify: written by verify.mjs; sha256:303e93e4853ad448 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/fce71e0a042533cc70c70b8457297c8f20571fdc/check-runs (check "node 22 on ubuntu-latest")
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0
inside: the script gives a finding back inside the Workflow, and a user sees only the end result
```
name: node 22 on ubuntu-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/53165324762/job/164635062138
```

## OwnAgents
<!-- verify: written by verify.mjs; sha256:d6726680d3e43b0d -->
env: cloud (local shell)
run: node docs/verify/skill-cost/runs.mjs agents && grep -n "^tools:" agents/code-reviewer.md agents/tdd-guide.md
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0; regex /tdd-new-3:[^]*reviewer = pnnutkung-skills:code-reviewer[^]*test-writer:slug = pnnutkung-skills:tdd-guide[^]*code-reviewer\.md:\d+:tools: (?![^\n]*(Edit|Write))[^\n]+\n/
profile: time 32 ms; cpu 27 ms; memory 42 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/skill-cost/profile-OwnAgents-base/docs/verify/skill-cost/runs.mjs')
```
review-new-1:
  all = pnnutkung-skills:code-reviewer
review-new-2:
  all = pnnutkung-skills:code-reviewer
tdd-early-1:
  code-driver:dates = pnnutkung-skills:tdd-guide
  code-driver:money = pnnutkung-skills:tdd-guide
  code-driver:slug = pnnutkung-skills:tdd-guide
  green-navigator:dates:recheck = pnnutkung-skills:code-reviewer
  green-navigator:money = pnnutkung-skills:code-reviewer
  green-navigator:slug = pnnutkung-skills:code-reviewer
  reviewer = pnnutkung-skills:code-reviewer
  test-writer:dates = pnnutkung-skills:tdd-guide
  test-writer:dates:findings = pnnutkung-skills:tdd-guide
  test-writer:dates:strengthen = pnnutkung-skills:tdd-guide
  test-writer:money = pnnutkung-skills:tdd-guide
  test-writer:slug = pnnutkung-skills:tdd-guide
tdd-early-2:
  code-driver:dates = pnnutkung-skills:tdd-guide
  code-driver:money = pnnutkung-skills:tdd-guide
  code-driver:slug = pnnutkung-skills:tdd-guide
  green-navigator:dates = pnnutkung-skills:code-reviewer
  green-navigator:money = pnnutkung-skills:code-reviewer
  green-navigator:slug:recheck = pnnutkung-skills:code-reviewer
  green-navigator:slug:recheck2 = pnnutkung-skills:code-reviewer
  reviewer = pnnutkung-skills:code-reviewer
  test-writer:dates = pnnutkung-skills:tdd-guide
  test-writer:money = pnnutkung-skills:tdd-guide
  test-writer:slug = pnnutkung-skills:tdd-guide
  test-writer:slug:strengthen = pnnutkung-skills:tdd-guide
  test-writer:slug:strengthen2 = pnnutkung-skills:tdd-guide
tdd-early-3:
  code-driver:dates = pnnutkung-skills:tdd-guide
  code-driver:money = pnnutkung-skills:tdd-guide
  code-driver:slug = pnnutkung-skills:tdd-guide
  green-navigator:dates = pnnutkung-skills:code-reviewer
  green-navigator:money = pnnutkung-skills:code-reviewer
  green-navigator:slug:recheck = pnnutkung-skills:code-reviewer
  reviewer = pnnutkung-skills:code-reviewer
  test-writer:dates = pnnutkung-skills:tdd-guide
  test-writer:dates:findings = pnnutkung-skills:tdd-guide
  test-writer:money = pnnutkung-skills:tdd-guide
  test-writer:slug = pnnutkung-skills:tdd-guide
  test-writer:slug:strengthen = pnnutkung-skills:tdd-guide
tdd-new-1:
  code-driver:dates = pnnutkung-skills:tdd-guide
  code-driver:money = pnnutkung-skills:tdd-guide
  code-driver:slug = pnnutkung-skills:tdd-guide
  final-verifier = pnnutkung-skills:code-reviewer
  green-navigator:dates:recheck = pnnutkung-skills:code-reviewer
  green-navigator:money = pnnutkung-skills:code-reviewer
  green-navigator:slug = pnnutkung-skills:code-reviewer
  reviewer = pnnutkung-skills:code-reviewer
  test-writer:dates = pnnutkung-skills:tdd-guide
  test-writer:dates:strengthen = pnnutkung-skills:tdd-guide
  test-writer:money = pnnutkung-skills:tdd-guide
  test-writer:slug = pnnutkung-skills:tdd-guide
  test-writer:slug:findings = pnnutkung-skills:tdd-guide
tdd-new-2:
  code-driver:dates = pnnutkung-skills:tdd-guide
  code-driver:money = pnnutkung-skills:tdd-guide
  code-driver:slug = pnnutkung-skills:tdd-guide
  green-navigator:dates:recheck = pnnutkung-skills:code-reviewer
  green-navigator:money = pnnutkung-skills:code-reviewer
  green-navigator:slug = pnnutkung-skills:code-reviewer
  reviewer = pnnutkung-skills:code-reviewer
  test-writer:dates = pnnutkung-skills:tdd-guide
  test-writer:dates:strengthen = pnnutkung-skills:tdd-guide
  test-writer:money = pnnutkung-skills:tdd-guide
  test-writer:slug = pnnutkung-skills:tdd-guide
tdd-new-3:
  code-driver:dates = pnnutkung-skills:tdd-guide
  code-driver:money = pnnutkung-skills:tdd-guide
  code-driver:slug = pnnutkung-skills:tdd-guide
  final-verifier = pnnutkung-skills:code-reviewer
  green-navigator:dates = pnnutkung-skills:code-reviewer
  green-navigator:money = pnnutkung-skills:code-reviewer
  green-navigator:slug:recheck = pnnutkung-skills:code-reviewer
  reviewer = pnnutkung-skills:code-reviewer
  test-writer:dates = pnnutkung-skills:tdd-guide
  test-writer:dates:findings = pnnutkung-skills:tdd-guide
  test-writer:money = pnnutkung-skills:tdd-guide
  test-writer:slug = pnnutkung-skills:tdd-guide
  test-writer:slug:strengthen = pnnutkung-skills:tdd-guide
agents/code-reviewer.md:4:tools: Read, Grep, Glob, Bash
agents/tdd-guide.md:4:tools: Read, Write, Edit, Bash, Grep
```

## AgentLost
<!-- verify: written by verify.mjs; sha256:01b1fd87732d75de -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/fce71e0a042533cc70c70b8457297c8f20571fdc/check-runs (check "node 22 on ubuntu-latest")
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0
inside: the next name of a list is tried inside the Workflow script, and the run goes on with no message
```
name: node 22 on ubuntu-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/53165324762/job/164635062138
```

## ZtAgents
<!-- verify: written by verify.mjs; sha256:f7c717ea07e40672 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/fce71e0a042533cc70c70b8457297c8f20571fdc/check-runs (check "node 22 on ubuntu-latest")
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0
inside: the script picks the reviewer inside the Workflow by the language of the files
```
name: node 22 on ubuntu-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/53165324762/job/164635062138
```

## Gates
<!-- verify: written by verify.mjs; sha256:d9de1b328d275848 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/fce71e0a042533cc70c70b8457297c8f20571fdc/check-runs (check "node 22 on ubuntu-latest")
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0
inside: the defaults of gates, flags and models are values in the code that tests pin
```
name: node 22 on ubuntu-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/53165324762/job/164635062138
```

## Lead
<!-- verify: written by verify.mjs; sha256:12f10aa230fae7fc -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/fce71e0a042533cc70c70b8457297c8f20571fdc/check-runs (check "node 22 on ubuntu-latest")
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0
inside: it is the absence of an advice in the text that the agent reads
```
name: node 22 on ubuntu-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/53165324762/job/164635062138
```

## Schema
<!-- verify: written by verify.mjs; sha256:96f6c4df1dc0fffc -->
env: cloud (local shell)
run: node docs/verify/skill-cost/scene.mjs schema
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0; regex /"ok":false[^]*ticket must be an object[^]*touches must be a list of globs[^]*items must be a list[^]*required must be an object[^]*the format of the example[^]*"ok":true,"items":1/
profile: time 307 ms; cpu 322 ms; memory 98 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/skill-cost/profile-Schema-base/docs/verify/skill-cost/scene.mjs')
```
$ node skills/definition-of-done/dod.mjs open --repo <tmp>/repo --slug csv
exit 0
{"run":"<tmp>/r/csv-2027-01-01T16-48-09.676Z-12195","marker":"<tmp>/m/cost-scene.json"}

(the wrong shape for ticket, touches, items and required)

$ node skills/definition-of-done/dod.mjs check --dod <tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/dod.json
exit 1
{"ok":false,"errors":["ticket must be an object: {\"system\": \"github\", \"ref\": \"acme/web#42\"}","touches must be a list of globs: [\"src/reports/**\"]","items must be a list: at least one item is required","required must be an object with featureFlag, backwardCompat, nonGoals, verifyEnv, testTiers","featureFlag: missing (write \"not relevant\" with the user's answer as source if it does not apply)","backwardCompat: missing (write \"not relevant\" with the user's answer as source if it does not apply)","nonGoals: missing (write \"not relevant\" with the user's answer as source if it does not apply)","verifyEnv: missing (write \"not relevant\" with the user's answer as source if it does not apply)","testTiers: missing (write \"not relevant\" with the user's answer as source if it does not apply)","O1: provenBy names DoD id \"AC1\" that does not exist"]}

(no ticket, no touches)

$ node skills/definition-of-done/dod.mjs check --dod <tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/dod.json
exit 3
{"ok":true,"items":1,"markdown":"<tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/csv.md","translate":"<tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/csv.th.md","pageWarning":"no page yet: write <tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/csv.md\nTarget: <tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/csv.th.md\nLanguage: th","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}
warning: no HTML page: no page yet: write <tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again

(an empty glob and a number)

$ node skills/definition-of-done/dod.mjs check --dod <tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/dod.json
exit 1
{"ok":false,"errors":["touches must be a list of globs: [\"src/reports/**\"]"]}

(the format of the example)

$ node skills/definition-of-done/dod.mjs check --dod <tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/dod.json
exit 3
{"ok":true,"items":1,"markdown":"<tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/csv.md","translate":"<tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/csv.th.md","pageWarning":"no page yet: write <tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/csv.md\nTarget: <tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/csv.th.md\nLanguage: th","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}
warning: no HTML page: no page yet: write <tmp>/r/csv-2027-01-01T16-48-09.676Z-12195/csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
```

## NewSession
<!-- verify: written by verify.mjs; sha256:22eecfd572a45324 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/fce71e0a042533cc70c70b8457297c8f20571fdc/check-runs (check "node 22 on ubuntu-latest")
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0
inside: it is a sentence in the two skills that the agent reads
```
name: node 22 on ubuntu-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/53165324762/job/164635062138
```

## Translator
<!-- verify: written by verify.mjs; sha256:657361ae25fb8f5c -->
env: cloud (local shell)
run: node docs/verify/skill-cost/runs.mjs copies && node docs/verify/skill-cost/scene.mjs copy && grep -nE "^(model|tools):" agents/page-translator.md
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0; regex /dod-new-3: page copies written by translator agent x2[^]*"agent":"pnnutkung-skills:page-translator","prompt":"Source: [^"]*plan\.md\\nTarget: [^"]*plan\.th\.md\\nLanguage: th"[^]*model: haiku\n\d+:tools: Read, Write\n/
profile: time 424 ms; cpu 443 ms; memory 100 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/skill-cost/profile-Translator-base/docs/verify/skill-cost/runs.mjs')
```
dod-new-1: page copies written by translator agent x2
dod-new-2: page copies written by translator agent x2
dod-new-3: page copies written by translator agent x2
dod-old-1: page copies written by lead x4
dod-old-2: page copies written by lead x2
dod-old-3: page copies written by lead x2
$ node skills/definition-of-done/dod.mjs open --repo <tmp>/repo --slug csv
exit 0
{"run":"<tmp>/r/csv-2027-01-01T16-48-10.197Z-12330","marker":"<tmp>/m/cost-scene.json"}

$ node skills/definition-of-done/dod.mjs adr --dod <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/dod.json
exit 3
{"ok":true,"adr":"<tmp>/repo/docs/adr/0001-csv.md","number":1,"index":"<tmp>/repo/docs/adr/README.md","rewritten":false,"kept":[],"hook":{"skipped":"DOD_ADR_PRECOMMIT_HOOK_ENABLED=false"},"translate":"<tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/0001-csv.th.md","pageWarning":"no page yet: write <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/repo/docs/adr/0001-csv.md\nTarget: <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/0001-csv.th.md\nLanguage: th","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}
warning: no HTML page: no page yet: write <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again

$ node skills/definition-of-done/dod.mjs plan --dod <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/dod.json
exit 3
{"ok":true,"plan":"<tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.md","code":"e0ab20a895a1","translate":"<tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.th.md","pageWarning":"no page yet: write <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.md\nTarget: <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.th.md\nLanguage: th","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}
warning: no HTML page: no page yet: write <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again

(the copy is written, and AC1 and D1 are lost in it)

$ node skills/definition-of-done/dod.mjs plan --dod <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/dod.json
exit 3
{"ok":true,"plan":"<tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.md","code":"e0ab20a895a1","translate":"<tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.th.md","pageWarning":"plan.th.md has no AC1, D1: write it again in th (REVIEW_PAGE_LANGUAGE) with each id of plan.md, then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.md\nTarget: <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.th.md\nLanguage: th\nThe last copy lost these ids, put each one back: AC1, D1","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}
warning: no HTML page: plan.th.md has no AC1, D1: write it again in th (REVIEW_PAGE_LANGUAGE) with each id of plan.md, then run the command again

plan page: none

(both are back in the copy)

$ node skills/definition-of-done/dod.mjs plan --dod <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/dod.json
exit 0
{"ok":true,"plan":"<tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.md","code":"e0ab20a895a1","page":"<tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.html"}

plan page: written

(the English plan changes after the copy)

$ node skills/definition-of-done/dod.mjs plan --dod <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/dod.json
exit 3
{"ok":true,"plan":"<tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.md","code":"891c80c4f7b4","translate":"<tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.th.md","pageWarning":"plan.th.md is older than plan.md: write it again in th (REVIEW_PAGE_LANGUAGE), then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.md\nTarget: <tmp>/r/csv-2027-01-01T16-48-10.197Z-12330/plan.th.md\nLanguage: th","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}
warning: no HTML page: plan.th.md is older than plan.md: write it again in th (REVIEW_PAGE_LANGUAGE), then run the command again

4:model: haiku
5:tools: Read, Write
```

## FlagOff
<!-- verify: written by verify.mjs; sha256:1a3d8ff89f614d4c -->
env: cloud (local shell)
run: node docs/verify/skill-cost/scene.mjs flag
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0; regex /the page is written after the copy/
```
--- 1/3 REVIEW_PAGE_TRANSLATOR_ENABLED unset (default true): exit 0 ---
$ node skills/review-page/review-page.mjs page <tmp>/questions.md
exit 3
{"ok":true,"translate":"<tmp>/questions.th.md","pageWarning":"no page yet: write <tmp>/questions.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/questions.md\nTarget: <tmp>/questions.th.md\nLanguage: th","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}

REVIEW_PAGE_TRANSLATOR_ENABLED (not set): the command names the agent and its task
$ node skills/review-page/review-page.mjs page <tmp>/questions.md
exit 0
{"ok":true,"page":"<tmp>/questions.html","round":1,"answered":[],"open":["Q1"]}

the page is written after the copy
--- 2/3 REVIEW_PAGE_TRANSLATOR_ENABLED=false: exit 0 ---
$ node skills/review-page/review-page.mjs page <tmp>/questions.md
exit 3
{"ok":true,"translate":"<tmp>/questions.th.md","pageWarning":"no page yet: write <tmp>/questions.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again"}

REVIEW_PAGE_TRANSLATOR_ENABLED false: the command asks for the copy as before, with no agent
$ node skills/review-page/review-page.mjs page <tmp>/questions.md
exit 0
{"ok":true,"page":"<tmp>/questions.html","round":1,"answered":[],"open":["Q1"]}

the page is written after the copy
--- 3/3 REVIEW_PAGE_TRANSLATOR_ENABLED=maybe (invalid): exit 1 ---
$ node skills/review-page/review-page.mjs page <tmp>/questions.md
exit 2
{"ok":false,"errors":["REVIEW_PAGE_TRANSLATOR_ENABLED=\"maybe\" is not valid: use true or false"]}
```

## CopyCheck
<!-- verify: written by verify.mjs; sha256:6805fe38e3867496 -->
env: cloud (local shell)
run: node docs/verify/skill-cost/scene.mjs copy
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0; regex /plan\.th\.md has no AC1, D1: write it again[^]*The last copy lost these ids, put each one back: AC1, D1[^]*plan page: none[^]*plan page: written[^]*plan\.th\.md is older than plan\.md/
profile: time 378 ms; cpu 395 ms; memory 98 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/skill-cost/profile-CopyCheck-base/docs/verify/skill-cost/scene.mjs')
```
$ node skills/definition-of-done/dod.mjs open --repo <tmp>/repo --slug csv
exit 0
{"run":"<tmp>/r/csv-2027-01-01T16-48-10.126Z-12316","marker":"<tmp>/m/cost-scene.json"}

$ node skills/definition-of-done/dod.mjs adr --dod <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/dod.json
exit 3
{"ok":true,"adr":"<tmp>/repo/docs/adr/0001-csv.md","number":1,"index":"<tmp>/repo/docs/adr/README.md","rewritten":false,"kept":[],"hook":{"skipped":"DOD_ADR_PRECOMMIT_HOOK_ENABLED=false"},"translate":"<tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/0001-csv.th.md","pageWarning":"no page yet: write <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/repo/docs/adr/0001-csv.md\nTarget: <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/0001-csv.th.md\nLanguage: th","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}
warning: no HTML page: no page yet: write <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again

$ node skills/definition-of-done/dod.mjs plan --dod <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/dod.json
exit 3
{"ok":true,"plan":"<tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.md","code":"e0ab20a895a1","translate":"<tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.th.md","pageWarning":"no page yet: write <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.md\nTarget: <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.th.md\nLanguage: th","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}
warning: no HTML page: no page yet: write <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again

(the copy is written, and AC1 and D1 are lost in it)

$ node skills/definition-of-done/dod.mjs plan --dod <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/dod.json
exit 3
{"ok":true,"plan":"<tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.md","code":"e0ab20a895a1","translate":"<tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.th.md","pageWarning":"plan.th.md has no AC1, D1: write it again in th (REVIEW_PAGE_LANGUAGE) with each id of plan.md, then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.md\nTarget: <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.th.md\nLanguage: th\nThe last copy lost these ids, put each one back: AC1, D1","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}
warning: no HTML page: plan.th.md has no AC1, D1: write it again in th (REVIEW_PAGE_LANGUAGE) with each id of plan.md, then run the command again

plan page: none

(both are back in the copy)

$ node skills/definition-of-done/dod.mjs plan --dod <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/dod.json
exit 0
{"ok":true,"plan":"<tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.md","code":"e0ab20a895a1","page":"<tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.html"}

plan page: written

(the English plan changes after the copy)

$ node skills/definition-of-done/dod.mjs plan --dod <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/dod.json
exit 3
{"ok":true,"plan":"<tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.md","code":"891c80c4f7b4","translate":"<tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.th.md","pageWarning":"plan.th.md is older than plan.md: write it again in th (REVIEW_PAGE_LANGUAGE), then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.md\nTarget: <tmp>/r/csv-2027-01-01T16-48-10.126Z-12316/plan.th.md\nLanguage: th","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}
warning: no HTML page: plan.th.md is older than plan.md: write it again in th (REVIEW_PAGE_LANGUAGE), then run the command again
```

## Measure
<!-- verify: written by verify.mjs; sha256:d44596ccff6fae03 -->
env: cloud (local shell)
run: node skills/zero-trust-review/measure.mjs /tmp/m/tr/wf_74b3dc5a-9c5
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0; regex /test-writer 5, code-driver 3, green-navigator 3, reviewer 1/
profile: time 42 ms; cpu 39 ms; memory 44 MB; 5 runs
before: none (output does not match /test-writer 5, code-driver 3, green-navigator 3, reviewer 1/)
```
label                     node                start  sec  calls  out   cache-w  cache-r  units
test-writer:slug          test-writer             0   32     9    5k      25k     100k    63k
test-writer:dates         test-writer             0   42     7    7k      22k      73k    67k
test-writer:money         test-writer             0   25     5    4k      11k      28k    37k
code-driver:money         code-driver            26   11     4    1k      13k      33k    24k
code-driver:slug          code-driver            32   11     7    1k      11k      47k    24k
green-navigator:money     green-navigator        36   27     8    5k      22k      37k    52k
code-driver:dates         code-driver            43   20     7    2k      16k      98k    36k
green-navigator:slug      green-navigator        44   27    12    4k      22k      89k    53k
test-writer:dates:strengt test-writer            63   38    12    5k      34k     183k    79k
green-navigator:dates:rec green-navigator       101   43    16    7k      24k     128k    70k
reviewer                  reviewer              144   37     9    3k      33k      70k    59k
test-writer:slug:findings test-writer           181   16     5    3k      16k      37k    35k
final-verifier            final-verifier        197    6     2    0k       7k       6k    11k

total: 13 agents, 103 tool calls, 610k cost units, wall 203 s, last to finish: final-verifier
runs.md line:
2027-01-01 | - | - | test-writer 5, code-driver 3, green-navigator 3, reviewer 1, final-verifier 1 (=13) | 610k units, 103 calls | 203 s | last: final-verifier
```

## Compare
<!-- verify: written by verify.mjs; sha256:bc9548fa6442a4b0 -->
env: cloud (local shell)
run: node skills/paired-agent-tdd/vreal/compare.mjs compare --old docs/verify/skill-cost/records/tdd-old-*.json --new docs/verify/skill-cost/records/tdd-new-*.json --usd-max 2.80 --minutes-max 7.5
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0; regex /"pass":true,"skill":"paired-agent-tdd","old":\{"runs":3,"usd":3\.79/
shared: one run for Compare, SameGood
profile: time 28 ms; cpu 26 ms; memory 37 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/skill-cost/profile-Compare-base/skills/paired-agent-tdd/vreal/compare.mjs')
```
{"pass":true,"skill":"paired-agent-tdd","old":{"runs":3,"usd":3.7919,"minutes":8.99},"new":{"runs":3,"usd":2.3777,"minutes":4.84},"checks":[{"name":"skill","pass":true,"why":"the records are of paired-agent-tdd"},{"name":"runs","pass":true,"why":"3 old and 3 new, 3 of each are needed"},{"name":"usd","pass":true,"why":"the middle one is 2.3777, the limit is 2.8"},{"name":"minutes","pass":true,"why":"the middle one is 4.84, the limit is 7.5"},{"name":"dod","pass":true,"why":"ok in each new run"},{"name":"mutants","pass":true,"why":"ok in each new run"},{"name":"final","pass":true,"why":"ok in each new run"},{"name":"by hand","pass":true,"why":"ok in each new run"}],"records":{"old":[{"run":"tdd-old-1","skill":"paired-agent-tdd","side":"old","usd":3.7919,"minutes":8.99,"dod":[51,51],"mutants":[23,23],"final":true,"findings":1,"byHand":1,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":74995,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","fixer:dates = tdd-guide","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide"],"note":"the reviewer found a weak test, the fixer may not edit tests, and the lead repaired the test by hand"},{"run":"tdd-old-2","skill":"paired-agent-tdd","side":"old","usd":4.7509,"minutes":11.44,"dod":[51,51],"mutants":[24,24],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":84238,"refused":false},{"by":"scriptPath","name":null,"typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","fixer:dates = tdd-guide","green-navigator:dates = code-reviewer","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug:recheck = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide","test-writer:slug:strengthen = tdd-guide"],"note":"the Workflow ended early, and the lead started it again to go on"},{"run":"tdd-old-3","skill":"paired-agent-tdd","side":"old","usd":3.5392,"minutes":7.74,"dod":[51,51],"mutants":[23,23],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":75024,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide"]}],"new":[{"run":"tdd-new-1","skill":"paired-agent-tdd","side":"new","usd":2.3777,"minutes":4.84,"dod":[51,51],"mutants":[24,24],"final":true,"findings":1,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","final-verifier = pnnutkung-skills:code-reviewer","green-navigator:dates:recheck = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:dates:strengthen = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide","test-writer:slug:findings = pnnutkung-skills:tdd-guide"]},{"run":"tdd-new-2","skill":"paired-agent-tdd","side":"new","usd":2.242,"minutes":4.67,"dod":[51,51],"mutants":[25,25],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","green-navigator:dates:recheck = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:dates:strengthen = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide"],"note":"the lead took the prefix \"slugify \" out of 15 test titles after the gates (a naming rule, not a finding of the reviewer)"},{"run":"tdd-new-3","skill":"paired-agent-tdd","side":"new","usd":2.4753,"minutes":5.2,"dod":[51,51],"mutants":[23,23],"final":true,"findings":1,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","final-verifier = pnnutkung-skills:code-reviewer","green-navigator:dates = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug:recheck = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:dates:findings = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide","test-writer:slug:strengthen = pnnutkung-skills:tdd-guide"]}]}}
```

## Real3
<!-- verify: written by verify.mjs; sha256:e752a20266c92e6f -->
env: cloud (local shell)
run: node docs/verify/skill-cost/runs.mjs table
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0; regex /dod-new-3 [^]*dod-old-3 [^]*tdd-new-3 +2\.48 +5\.20 +51\/51 +23\/23 +true +1 +0[^]*tdd-old-3 +3\.54 +7\.74 +51\/51 +23\/23/
profile: time 32 ms; cpu 29 ms; memory 42 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/skill-cost/profile-Real3-base/docs/verify/skill-cost/runs.mjs')
```
run           usd   minutes  DoD    mutants  final  findings  by hand
dod-new-1     1.20   4.71    -      -        -      -         0
dod-new-2     1.20   4.88    -      -        -      -         0
dod-new-3     1.28   5.00    -      -        -      -         0
dod-old-1     1.67   4.45    -      -        -      -         0
dod-old-2     2.03   4.85    -      -        -      -         0
dod-old-3     1.81   4.59    -      -        -      -         0
review-new-1  0.82   2.18    -      -        -      -         0
              (the Workflow started at once; note.mjs of the skill was refused because this container sets NODE_OPTIONS, as before this change; no sandbox here, so no test ran)
review-new-2  0.72   1.71    -      -        -      4         0
              (python-reviewer is not installed here: the Workflow went on with the code-reviewer of the plugin by itself; note.mjs was refused as in the first run)
tdd-early-1   2.35   5.17    51/51  25/25    true   1         0
tdd-early-2   3.40   8.02    51/51  24/24    true   0         0
              (the lead set another TMPDIR by mistake and started the Workflow twice; it renamed 18 test titles after the gates)
tdd-early-3   2.43   5.37    51/51  25/25    true   1         1
              (the last gate found a test that was still weak after the fix, and the lead repaired it by hand; fixed after this run)
tdd-new-1     2.38   4.84    51/51  24/24    true   1         0
tdd-new-2     2.24   4.67    51/51  25/25    true   0         0
              (the lead took the prefix "slugify " out of 15 test titles after the gates (a naming rule, not a finding of the reviewer))
tdd-new-3     2.48   5.20    51/51  23/23    true   1         0
tdd-old-1     3.79   8.99    51/51  23/23    true   1         1
              (the reviewer found a weak test, the fixer may not edit tests, and the lead repaired the test by hand)
tdd-old-2     4.75  11.44    51/51  24/24    true   0         0
              (the Workflow ended early, and the lead started it again to go on)
tdd-old-3     3.54   7.74    51/51  23/23    true   0         0
```

## Cheaper
<!-- verify: written by verify.mjs; sha256:891f1b13a722c616 -->
env: cloud (local shell)
run: node skills/paired-agent-tdd/vreal/compare.mjs compare --old docs/verify/skill-cost/records/tdd-old-*.json --new docs/verify/skill-cost/records/tdd-new-*.json --usd-max 2.80 --minutes-max 7.5 && node skills/paired-agent-tdd/vreal/compare.mjs compare --old docs/verify/skill-cost/records/dod-old-*.json --new docs/verify/skill-cost/records/dod-new-*.json --usd-max 1.45
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0; regex /the middle one is 2\.37\d+, the limit is 2\.8"[^]*the middle one is 4\.84, the limit is 7\.5"[^]*the middle one is 1\.20\d+, the limit is 1\.45"/
profile: time 57 ms; cpu 54 ms; memory 41 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/skill-cost/profile-Cheaper-base/skills/paired-agent-tdd/vreal/compare.mjs')
```
{"pass":true,"skill":"paired-agent-tdd","old":{"runs":3,"usd":3.7919,"minutes":8.99},"new":{"runs":3,"usd":2.3777,"minutes":4.84},"checks":[{"name":"skill","pass":true,"why":"the records are of paired-agent-tdd"},{"name":"runs","pass":true,"why":"3 old and 3 new, 3 of each are needed"},{"name":"usd","pass":true,"why":"the middle one is 2.3777, the limit is 2.8"},{"name":"minutes","pass":true,"why":"the middle one is 4.84, the limit is 7.5"},{"name":"dod","pass":true,"why":"ok in each new run"},{"name":"mutants","pass":true,"why":"ok in each new run"},{"name":"final","pass":true,"why":"ok in each new run"},{"name":"by hand","pass":true,"why":"ok in each new run"}],"records":{"old":[{"run":"tdd-old-1","skill":"paired-agent-tdd","side":"old","usd":3.7919,"minutes":8.99,"dod":[51,51],"mutants":[23,23],"final":true,"findings":1,"byHand":1,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":74995,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","fixer:dates = tdd-guide","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide"],"note":"the reviewer found a weak test, the fixer may not edit tests, and the lead repaired the test by hand"},{"run":"tdd-old-2","skill":"paired-agent-tdd","side":"old","usd":4.7509,"minutes":11.44,"dod":[51,51],"mutants":[24,24],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":84238,"refused":false},{"by":"scriptPath","name":null,"typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","fixer:dates = tdd-guide","green-navigator:dates = code-reviewer","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug:recheck = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide","test-writer:slug:strengthen = tdd-guide"],"note":"the Workflow ended early, and the lead started it again to go on"},{"run":"tdd-old-3","skill":"paired-agent-tdd","side":"old","usd":3.5392,"minutes":7.74,"dod":[51,51],"mutants":[23,23],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":75024,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide"]}],"new":[{"run":"tdd-new-1","skill":"paired-agent-tdd","side":"new","usd":2.3777,"minutes":4.84,"dod":[51,51],"mutants":[24,24],"final":true,"findings":1,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","final-verifier = pnnutkung-skills:code-reviewer","green-navigator:dates:recheck = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills
... [cut: the output was 8264 chars; the first and last 4000 are kept] ...
lls:tdd-guide"]},{"run":"tdd-new-2","skill":"paired-agent-tdd","side":"new","usd":2.242,"minutes":4.67,"dod":[51,51],"mutants":[25,25],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","green-navigator:dates:recheck = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:dates:strengthen = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide"],"note":"the lead took the prefix \"slugify \" out of 15 test titles after the gates (a naming rule, not a finding of the reviewer)"},{"run":"tdd-new-3","skill":"paired-agent-tdd","side":"new","usd":2.4753,"minutes":5.2,"dod":[51,51],"mutants":[23,23],"final":true,"findings":1,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","final-verifier = pnnutkung-skills:code-reviewer","green-navigator:dates = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug:recheck = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:dates:findings = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide","test-writer:slug:strengthen = pnnutkung-skills:tdd-guide"]}]}}
{"pass":true,"skill":"definition-of-done","old":{"runs":3,"usd":1.8132,"minutes":4.59},"new":{"runs":3,"usd":1.2024,"minutes":4.88},"checks":[{"name":"skill","pass":true,"why":"the records are of definition-of-done"},{"name":"runs","pass":true,"why":"3 old and 3 new, 3 of each are needed"},{"name":"usd","pass":true,"why":"the middle one is 1.2024, the limit is 1.45"},{"name":"dod","pass":true,"why":"ok in each new run"},{"name":"mutants","pass":true,"why":"ok in each new run"},{"name":"final","pass":true,"why":"ok in each new run"},{"name":"by hand","pass":true,"why":"ok in each new run"}],"records":{"old":[{"run":"dod-old-1","skill":"definition-of-done","side":"old","usd":1.6736,"minutes":4.45,"dod":null,"mutants":null,"final":null,"findings":null,"byHand":0,"workflowStarts":[],"pageCopiesWrittenBy":{"lead":4},"agents":[]},{"run":"dod-old-2","skill":"definition-of-done","side":"old","usd":2.0255,"minutes":4.85,"dod":null,"mutants":null,"final":null,"findings":null,"byHand":0,"workflowStarts":[],"pageCopiesWrittenBy":{"lead":2},"agents":[]},{"run":"dod-old-3","skill":"definition-of-done","side":"old","usd":1.8132,"minutes":4.59,"dod":null,"mutants":null,"final":null,"findings":null,"byHand":0,"workflowStarts":[],"pageCopiesWrittenBy":{"lead":2},"agents":[]}],"new":[{"run":"dod-new-1","skill":"definition-of-done","side":"new","usd":1.1952,"minutes":4.71,"dod":null,"mutants":null,"final":null,"findings":null,"byHand":0,"workflowStarts":[],"pageCopiesWrittenBy":{"translator agent":2},"agents":[]},{"run":"dod-new-2","skill":"definition-of-done","side":"new","usd":1.2024,"minutes":4.88,"dod":null,"mutants":null,"final":null,"findings":null,"byHand":0,"workflowStarts":[],"pageCopiesWrittenBy":{"translator agent":2},"agents":[]},{"run":"dod-new-3","skill":"definition-of-done","side":"new","usd":1.2766,"minutes":5,"dod":null,"mutants":null,"final":null,"findings":null,"byHand":0,"workflowStarts":[],"pageCopiesWrittenBy":{"translator agent":2},"agents":[]}]}}
```

## SameGood
<!-- verify: written by verify.mjs; sha256:4244d3fdc39a63fa -->
env: cloud (local shell)
run: node skills/paired-agent-tdd/vreal/compare.mjs compare --old docs/verify/skill-cost/records/tdd-old-*.json --new docs/verify/skill-cost/records/tdd-new-*.json --usd-max 2.80 --minutes-max 7.5
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0; regex /"name":"dod","pass":true[^]*"name":"mutants","pass":true[^]*"name":"final","pass":true[^]*"name":"by hand","pass":true/
shared: one run for Compare, SameGood
profile: time 36 ms; cpu 33 ms; memory 39 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/skill-cost/profile-SameGood-base/skills/paired-agent-tdd/vreal/compare.mjs')
```
{"pass":true,"skill":"paired-agent-tdd","old":{"runs":3,"usd":3.7919,"minutes":8.99},"new":{"runs":3,"usd":2.3777,"minutes":4.84},"checks":[{"name":"skill","pass":true,"why":"the records are of paired-agent-tdd"},{"name":"runs","pass":true,"why":"3 old and 3 new, 3 of each are needed"},{"name":"usd","pass":true,"why":"the middle one is 2.3777, the limit is 2.8"},{"name":"minutes","pass":true,"why":"the middle one is 4.84, the limit is 7.5"},{"name":"dod","pass":true,"why":"ok in each new run"},{"name":"mutants","pass":true,"why":"ok in each new run"},{"name":"final","pass":true,"why":"ok in each new run"},{"name":"by hand","pass":true,"why":"ok in each new run"}],"records":{"old":[{"run":"tdd-old-1","skill":"paired-agent-tdd","side":"old","usd":3.7919,"minutes":8.99,"dod":[51,51],"mutants":[23,23],"final":true,"findings":1,"byHand":1,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":74995,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","fixer:dates = tdd-guide","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide"],"note":"the reviewer found a weak test, the fixer may not edit tests, and the lead repaired the test by hand"},{"run":"tdd-old-2","skill":"paired-agent-tdd","side":"old","usd":4.7509,"minutes":11.44,"dod":[51,51],"mutants":[24,24],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":84238,"refused":false},{"by":"scriptPath","name":null,"typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","fixer:dates = tdd-guide","green-navigator:dates = code-reviewer","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug:recheck = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide","test-writer:slug:strengthen = tdd-guide"],"note":"the Workflow ended early, and the lead started it again to go on"},{"run":"tdd-old-3","skill":"paired-agent-tdd","side":"old","usd":3.5392,"minutes":7.74,"dod":[51,51],"mutants":[23,23],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":75024,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide"]}],"new":[{"run":"tdd-new-1","skill":"paired-agent-tdd","side":"new","usd":2.3777,"minutes":4.84,"dod":[51,51],"mutants":[24,24],"final":true,"findings":1,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","final-verifier = pnnutkung-skills:code-reviewer","green-navigator:dates:recheck = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:dates:strengthen = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide","test-writer:slug:findings = pnnutkung-skills:tdd-guide"]},{"run":"tdd-new-2","skill":"paired-agent-tdd","side":"new","usd":2.242,"minutes":4.67,"dod":[51,51],"mutants":[25,25],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","green-navigator:dates:recheck = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:dates:strengthen = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide"],"note":"the lead took the prefix \"slugify \" out of 15 test titles after the gates (a naming rule, not a finding of the reviewer)"},{"run":"tdd-new-3","skill":"paired-agent-tdd","side":"new","usd":2.4753,"minutes":5.2,"dod":[51,51],"mutants":[23,23],"final":true,"findings":1,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","final-verifier = pnnutkung-skills:code-reviewer","green-navigator:dates = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug:recheck = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:dates:findings = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide","test-writer:slug:strengthen = pnnutkung-skills:tdd-guide"]}]}}
```

## Docs
<!-- verify: written by verify.mjs; sha256:48ec713c5c711fd0 -->
env: cloud (local shell)
run: grep -n CLAUDE_CODE_PROMPT_CACHE_TTL README.md; grep -n "largest cost" docs/wiki/paired-agent-tdd.md
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
expect: exit 0; regex /API key, Amazon Bedrock or Google Vertex AI[^]*CLAUDE_CODE_PROMPT_CACHE_TTL=1h[^]*typed all 83,000 characters of the script\. That was the largest cost/
profile: time 6 ms; cpu 4 ms; memory 3 MB; 5 runs
before: none (exit 1, expected 0)
```
114:- **Keep the prompt cache for 1 hour.** With an API key, Amazon Bedrock or Google Vertex AI the cache lasts 5 minutes, and a longer wait (an answer, a test run) pays for the whole chat again. Set `CLAUDE_CODE_PROMPT_CACHE_TTL=1h` in the environment (Claude Code 2.1.242 or later). A Claude subscription has 1 hour already.
31:- `scriptPath` from the plugin folder → the Workflow tool refuses a path outside the work folder, and the main model typed all 83,000 characters of the script. That was the largest cost of a run: start it by `name` ([ADR 53](../adr/0053-skill-cost.md)).
```

## Try:T1
<!-- verify: written by verify.mjs; sha256:6b2930f73f85e966 -->
env: local shell
run: node skills/paired-agent-tdd/vreal/compare.mjs compare --old docs/verify/skill-cost/records/tdd-old-1.json docs/verify/skill-cost/records/tdd-old-2.json --new docs/verify/skill-cost/records/tdd-new-*.json --usd-max cheap; node skills/paired-agent-tdd/vreal/compare.mjs compare --old docs/verify/skill-cost/records/tdd-old-1.json docs/verify/skill-cost/records/tdd-old-2.json --new docs/verify/skill-cost/records/tdd-new-*.json
result: nothing found
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
kind: wrong
want: a message that names --usd-max, then a fail that says 3 runs are needed
exit: 1
```
{"ok":false,"error":"--usd-max cheap is not a number"}
{"pass":false,"skill":"paired-agent-tdd","old":{"runs":2,"usd":4.2714,"minutes":10.215},"new":{"runs":3,"usd":2.3777,"minutes":4.84},"checks":[{"name":"skill","pass":true,"why":"the records are of paired-agent-tdd"},{"name":"runs","pass":false,"why":"2 old and 3 new, 3 of each are needed"},{"name":"dod","pass":true,"why":"ok in each new run"},{"name":"mutants","pass":true,"why":"ok in each new run"},{"name":"final","pass":true,"why":"ok in each new run"},{"name":"by hand","pass":true,"why":"ok in each new run"}],"records":{"old":[{"run":"tdd-old-1","skill":"paired-agent-tdd","side":"old","usd":3.7919,"minutes":8.99,"dod":[51,51],"mutants":[23,23],"final":true,"findings":1,"byHand":1,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":74995,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","fixer:dates = tdd-guide","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide"],"note":"the reviewer found a weak test, the fixer may not edit tests, and the lead repaired the test by hand"},{"run":"tdd-old-2","skill":"paired-agent-tdd","side":"old","usd":4.7509,"minutes":11.44,"dod":[51,51],"mutants":[24,24],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":84238,"refused":false},{"by":"scriptPath","name":null,"typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","fixer:dates = tdd-guide","green-navigator:dates = code-reviewer","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug:recheck = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide","test-writer:slug:strengthen = tdd-guide"],"note":"the Workflow ended early, and the lead started it again to go on"}],"new":[{"run":"tdd-new-1","skill":"paired-agent-tdd","side":"new","usd":2.3777,"minutes":4.84,"dod":[51,51],"mutants":[24,24],"final":true,"findings":1,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","final-verifier = pnnutkung-skills:code-reviewer","green-navigator:dates:recheck = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:dates:strengthen = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide","test-writer:slug:findings = pnnutkung-skills:tdd-guide"]},{"run":"tdd-new-2","skill":"paired-agent-tdd","side":"new","usd":2.242,"minutes":4.67,"dod":[51,51],"mutants":[25,25],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","green-navigator:dates:recheck = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:dates:strengthen = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide"],"note":"the lead took the prefix \"slugify \" out of 15 test titles after the gates (a naming rule, not a finding of the reviewer)"},{"run":"tdd-new-3","skill":"paired-agent-tdd","side":"new","usd":2.4753,"minutes":5.2,"dod":[51,51],"mutants":[23,23],"final":true,"findings":1,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","final-verifier = pnnutkung-skills:code-reviewer","green-navigator:dates = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug:recheck = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:dates:findings = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide","test-writer:slug:strengthen = pnnutkung-skills:tdd-guide"]}]}}
```

## Try:T2
<!-- verify: written by verify.mjs; sha256:a42071d974a7bccb -->
env: local shell
run: node docs/verify/skill-cost/scene.mjs twice
result: nothing found
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
kind: twice
want: the second run of the page command writes the same page
exit: 0
```
$ node skills/definition-of-done/dod.mjs open --repo <tmp>/repo --slug csv
exit 0
{"run":"<tmp>/r/csv-2027-01-01T16-48-21.795Z-14898","marker":"<tmp>/m/cost-scene.json"}

$ node skills/definition-of-done/dod.mjs adr --dod <tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/dod.json
exit 3
{"ok":true,"adr":"<tmp>/repo/docs/adr/0001-csv.md","number":1,"index":"<tmp>/repo/docs/adr/README.md","rewritten":false,"kept":[],"hook":{"skipped":"DOD_ADR_PRECOMMIT_HOOK_ENABLED=false"},"translate":"<tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/0001-csv.th.md","pageWarning":"no page yet: write <tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/repo/docs/adr/0001-csv.md\nTarget: <tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/0001-csv.th.md\nLanguage: th","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}
warning: no HTML page: no page yet: write <tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again

$ node skills/definition-of-done/dod.mjs plan --dod <tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/dod.json
exit 3
{"ok":true,"plan":"<tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/plan.md","code":"e0ab20a895a1","translate":"<tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/plan.th.md","pageWarning":"no page yet: write <tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/plan.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/plan.md\nTarget: <tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/plan.th.md\nLanguage: th","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}
warning: no HTML page: no page yet: write <tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/plan.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again

$ node skills/definition-of-done/dod.mjs plan --dod <tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/dod.json
exit 0
{"ok":true,"plan":"<tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/plan.md","code":"e0ab20a895a1","page":"<tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/plan.html"}

$ node skills/definition-of-done/dod.mjs plan --dod <tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/dod.json
exit 0
{"ok":true,"plan":"<tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/plan.md","code":"e0ab20a895a1","page":"<tmp>/r/csv-2027-01-01T16-48-21.795Z-14898/plan.html"}

the second run wrote the same page
```

## Try:T3
<!-- verify: written by verify.mjs; sha256:44102112ff76f221 -->
env: local shell
run: node docs/verify/skill-cost/scene.mjs stop
result: nothing found
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
kind: stop
want: after a page command was killed early, the next one answers as usual
exit: 0
```
stopped after 20 ms: SIGKILL
stopped after 40 ms: SIGKILL
stopped after 60 ms: exit 3
stopped after 80 ms: exit 3
$ node skills/review-page/review-page.mjs page <tmp>/questions.md
exit 3
{"ok":true,"translate":"<tmp>/questions.th.md","pageWarning":"no page yet: write <tmp>/questions.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again","translator":{"agent":"pnnutkung-skills:page-translator","prompt":"Source: <tmp>/questions.md\nTarget: <tmp>/questions.th.md\nLanguage: th","note":"Start this agent with this prompt and do not read the copy; then run the command again. With no such agent, write the copy yourself."}}
```

## Try:T4
<!-- verify: written by verify.mjs; sha256:989f0400faf9506f -->
env: local shell
run: node skills/paired-agent-tdd/vreal/compare.mjs compare --old docs/verify/skill-cost/records/tdd-old-*.json --new docs/verify/skill-cost/records/tdd-early-*.json --usd-max 2.80 --minutes-max 7.5
result: nothing found
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
kind: other
want: the 3 runs before the last fix fail on the repair by hand
exit: 1
```
{"pass":false,"skill":"paired-agent-tdd","old":{"runs":3,"usd":3.7919,"minutes":8.99},"new":{"runs":3,"usd":2.4336,"minutes":5.37},"checks":[{"name":"skill","pass":true,"why":"the records are of paired-agent-tdd"},{"name":"runs","pass":true,"why":"3 old and 3 new, 3 of each are needed"},{"name":"usd","pass":true,"why":"the middle one is 2.4336, the limit is 2.8"},{"name":"minutes","pass":true,"why":"the middle one is 5.37, the limit is 7.5"},{"name":"dod","pass":true,"why":"ok in each new run"},{"name":"mutants","pass":true,"why":"ok in each new run"},{"name":"final","pass":true,"why":"ok in each new run"},{"name":"by hand","pass":false,"why":"new run 3: 1 repair(s) by hand"}],"records":{"old":[{"run":"tdd-old-1","skill":"paired-agent-tdd","side":"old","usd":3.7919,"minutes":8.99,"dod":[51,51],"mutants":[23,23],"final":true,"findings":1,"byHand":1,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":74995,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","fixer:dates = tdd-guide","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide"],"note":"the reviewer found a weak test, the fixer may not edit tests, and the lead repaired the test by hand"},{"run":"tdd-old-2","skill":"paired-agent-tdd","side":"old","usd":4.7509,"minutes":11.44,"dod":[51,51],"mutants":[24,24],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":84238,"refused":false},{"by":"scriptPath","name":null,"typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","fixer:dates = tdd-guide","green-navigator:dates = code-reviewer","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug:recheck = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide","test-writer:slug:strengthen = tdd-guide"],"note":"the Workflow ended early, and the lead started it again to go on"},{"run":"tdd-old-3","skill":"paired-agent-tdd","side":"old","usd":3.5392,"minutes":7.74,"dod":[51,51],"mutants":[23,23],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"scriptPath","name":null,"typedCharacters":0,"refused":true},{"by":"script","name":null,"typedCharacters":75024,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = tdd-guide","code-driver:money = tdd-guide","code-driver:slug = tdd-guide","green-navigator:dates:recheck = code-reviewer","green-navigator:money = code-reviewer","green-navigator:slug = code-reviewer","reviewer = code-reviewer","test-writer:dates = tdd-guide","test-writer:dates:strengthen = tdd-guide","test-writer:money = tdd-guide","test-writer:slug = tdd-guide"]}],"new":[{"run":"tdd-early-1","skill":"paired-agent-tdd","side":"new, before the last fix","usd":2.351,"minutes":5.17,"dod":[51,51],"mutants":[25,25],"final":true,"findings":1,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","green-navigator:dates:recheck = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:dates:findings = pnnutkung-skills:tdd-guide","test-writer:dates:strengthen = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide"]},{"run":"tdd-early-2","skill":"paired-agent-tdd","side":"new, before the last fix","usd":3.4015,"minutes":8.02,"dod":[51,51],"mutants":[24,24],"final":true,"findings":0,"byHand":0,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false},{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","green-navigator:dates = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug:recheck = pnnutkung-skills:code-reviewer","green-navigator:slug:recheck2 = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide","test-writer:slug:strengthen = pnnutkung-skills:tdd-guide","test-writer:slug:strengthen2 = pnnutkung-skills:tdd-guide"],"note":"the lead set another TMPDIR by mistake and started the Workflow twice; it renamed 18 test titles after the gates"},{"run":"tdd-early-3","skill":"paired-agent-tdd","side":"new, before the last fix","usd":2.4336,"minutes":5.37,"dod":[51,51],"mutants":[25,25],"final":true,"findings":1,"byHand":1,"workflowStarts":[{"by":"name","name":"pnnutkung-skills:paired-agent-tdd","typedCharacters":0,"refused":false}],"pageCopiesWrittenBy":{},"agents":["code-driver:dates = pnnutkung-skills:tdd-guide","code-driver:money = pnnutkung-skills:tdd-guide","code-driver:slug = pnnutkung-skills:tdd-guide","green-navigator:dates = pnnutkung-skills:code-reviewer","green-navigator:money = pnnutkung-skills:code-reviewer","green-navigator:slug:recheck = pnnutkung-skills:code-reviewer","reviewer = pnnutkung-skills:code-reviewer","test-writer:dates = pnnutkung-skills:tdd-guide","test-writer:dates:findings = pnnutkung-skills:tdd-guide","test-writer:money = pnnutkung-skills:tdd-guide","test-writer:slug = pnnutkung-skills:tdd-guide","test-writer:slug:strengthen = pnnutkung-skills:tdd-guide"],"note":"the last gate found a test that was still weak after the fix, and the lead repaired it by hand; fixed after this run"}]}}
```

## Tests:
<!-- verify: written by verify.mjs; sha256:c32c4a701c299203 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/fce71e0a042533cc70c70b8457297c8f20571fdc/check-runs
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
```
node 24 in WSL on windows-latest: success
node 22 on ubuntu-latest: success
node 24 on ubuntu-latest (shard 4/4): success
node 24 on ubuntu-latest (shard 2/4): success
node 24 on ubuntu-latest (shard 3/4): success
node 26 on macos-latest: success
node 24 on ubuntu-latest (shard 1/4): success
node 22 on macos-latest: success
node 26 on ubuntu-latest: success
node 24 via asdf on ubuntu-latest: success
node 24 on macos-latest: success
```

## Cases:
<!-- verify: written by verify.mjs; sha256:d837db10be3c7daf -->
result: pass
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
```
docs/verify/skill-cost/runs.mjs:10 "p" true: Real3
docs/verify/skill-cost/runs.mjs:10 "p" false: Real3
docs/verify/skill-cost/runs.mjs:12 "w.name" true: Name, ZtName
docs/verify/skill-cost/runs.mjs:12 "w.name" false: Name, ZtName
docs/verify/skill-cost/runs.mjs:12 "w.refused" true: Name, ZtName
docs/verify/skill-cost/runs.mjs:12 "w.refused" false: Name, ZtName
docs/verify/skill-cost/runs.mjs:13 "r.agents.length" true: OwnAgents
docs/verify/skill-cost/runs.mjs:13 "r.agents.length" false: OwnAgents
docs/verify/skill-cost/runs.mjs:16 "r.final" null: Real3
docs/verify/skill-cost/runs.mjs:16 "r.final" not null: Real3
docs/verify/skill-cost/runs.mjs:16 "r.findings" null: Real3
docs/verify/skill-cost/runs.mjs:16 "r.findings" not null: Real3
docs/verify/skill-cost/runs.mjs:16 "r.note" true: Real3
docs/verify/skill-cost/runs.mjs:16 "r.note" false: Real3
docs/verify/skill-cost/runs.mjs:19 "view" true: Name, ZtName, OwnAgents, Translator, Real3
docs/verify/skill-cost/runs.mjs:19 "view" false: no real run (this branch of the scene only prints that something went wrong, and nothing did)
docs/verify/skill-cost/scene.mjs:19 "k === 'nonGoals'" true: Schema, Translator, FlagOff, CopyCheck, T2, T3, T5
docs/verify/skill-cost/scene.mjs:19 "k === 'nonGoals'" false: Schema, Translator, FlagOff, CopyCheck, T2, T3, T5
docs/verify/skill-cost/scene.mjs:19 "k === 'testTiers'" true: Schema, Translator, FlagOff, CopyCheck, T2, T3, T5
docs/verify/skill-cost/scene.mjs:19 "k === 'testTiers'" false: Schema, Translator, FlagOff, CopyCheck, T2, T3, T5
docs/verify/skill-cost/scene.mjs:53 "first.code !== 3" true: FlagOff
docs/verify/skill-cost/scene.mjs:53 "first.code !== 3" false: FlagOff
docs/verify/skill-cost/scene.mjs:54 "process.env.REVIEW_PAGE_TRANSLATOR_ENABLED" null: FlagOff
docs/verify/skill-cost/scene.mjs:54 "process.env.REVIEW_PAGE_TRANSLATOR_ENABLED" not null: FlagOff
docs/verify/skill-cost/scene.mjs:54 "first.out.translator" true: FlagOff
docs/verify/skill-cost/scene.mjs:54 "first.out.translator" false: FlagOff
docs/verify/skill-cost/scene.mjs:57 "second.code === 0" true: FlagOff
docs/verify/skill-cost/scene.mjs:57 "second.code === 0" false: no real run (this branch of the scene only prints that something went wrong, and nothing did)
docs/verify/skill-cost/scene.mjs:65 "existsSync(join(s.run, 'plan.html'))" true: no real run (this branch of the scene only prints that something went wrong, and nothing did)
docs/verify/skill-cost/scene.mjs:65 "existsSync(join(s.run, 'plan.html'))" false: Translator, CopyCheck
docs/verify/skill-cost/scene.mjs:69 "existsSync(join(s.run, 'plan.html'))" true: Translator, CopyCheck
docs/verify/skill-cost/scene.mjs:69 "existsSync(join(s.run, 'plan.html'))" false: no real run (this branch of the scene only prints that something went wrong, and nothing did)
docs/verify/skill-cost/scene.mjs:88 "typeof x === 'string'" true: T5
docs/verify/skill-cost/scene.mjs:88 "typeof x === 'string'" false: T5
docs/verify/skill-cost/scene.mjs:106 "page() === page()" true: T2
docs/verify/skill-cost/scene.mjs:106 "page() === page()" false: no real run (this branch of the scene only prints that something went wrong, and nothing did)
docs/verify/skill-cost/scene.mjs:114 "signal" null: T3
docs/verify/skill-cost/scene.mjs:114 "signal" not null: T3
docs/verify/skill-cost/scene.mjs:121 "scene" true: Schema, Translator, FlagOff, CopyCheck, T2, T3, T5
docs/verify/skill-cost/scene.mjs:121 "scene" false: no real run (this branch of the scene only prints that something went wrong, and nothing did)
skills/definition-of-done/dodcheck.mjs:111 "isObj(dod.ticket ?? {})" true: Schema, Translator, CopyCheck, T2
skills/definition-of-done/dodcheck.mjs:111 "isObj(dod.ticket ?? {})" false: Schema
skills/definition-of-done/dodcheck.mjs:111 "dod.ticket" null: Schema
skills/definition-of-done/dodcheck.mjs:111 "dod.ticket" not null: Schema, Translator, CopyCheck, T2
skills/definition-of-done/dodcheck.mjs:112 "dod.touches !== undefined" true: Schema, Translator, CopyCheck, T2
skills/definition-of-done/dodcheck.mjs:112 "dod.touches !== undefined" false: Schema
skills/definition-of-done/dodcheck.mjs:112 "Array.isArray(dod.touches)" true: Schema, Translator, CopyCheck, T2
skills/definition-of-done/dodcheck.mjs:112 "Array.isArray(dod.touches)" false: Schema
skills/definition-of-done/dodcheck.mjs:112 "dod.touches.every(t => typeof t === 'string' && t.trim() !==..." true: Schema, Translator, CopyCheck, T2
skills/definition-of-done/dodcheck.mjs:112 "dod.touches.every(t => typeof t === 'string' && t.trim() !==..." false: Schema
skills/definition-of-done/dodcheck.mjs:112 "typeof t === 'string'" true: Schema, Translator, CopyCheck, T2
skills/definition-of-done/dodcheck.mjs:112 "typeof t === 'string'" false: no real run (the scene gives an empty glob first, and the check stops at the first wrong one; a unit test gives a number alone)
skills/definition-of-done/dodcheck.mjs:114 "items.length" true: Schema, Translator, CopyCheck, T2
skills/definition-of-done/dodcheck.mjs:114 "items.length" false: Schema
skills/definition-of-done/dodcheck.mjs:123 "isObj(dod.required)" true: Schema, Translator, CopyCheck, T2
skills/definition-of-done/dodcheck.mjs:123 "isObj(dod.required)" false: Schema
skills/paired-agent-tdd/gates.mjs:252 "m?.counted > 0" true: T6
skills/paired-agent-tdd/gates.mjs:252 "m?.counted > 0" false: no real run (needs a run whose final gate counted no mutant; tdd.verify.mutants.test.mjs plays it)
skills/paired-agent-tdd/speed.mjs:40 "ran.length > 0" true: no real run (this text is copied into workflow.js and runs in the Workflow tool, which writes no run counts; speed.test.mjs runs each case)
skills/paired-agent-tdd/speed.mjs:40 "ran.length > 0" false: no real run (this text is copied into workflow.js and runs in the Workflow tool, which writes no run counts; speed.test.mjs runs each case)
skills/paired-agent-tdd/speed.mjs:40 "fixes[k]" true: no real run (this text is copied into workflow.js and runs in the Workflow tool, which writes no run counts; speed.test.mjs runs each case)
skills/paired-agent-tdd/speed.mjs:40 "fixes[k]" false: no real run (this text is copied into workflow.js and runs in the Workflow tool, which writes no run counts; speed.test.mjs runs each case)
skills/paired-agent-tdd/speed.mjs:40 "fixes[k].gateOk === true" true: no real run (this text is copied into workflow.js and runs in the Workflow tool, which writes no run counts; speed.test.mjs runs each case)
skills/paired-agent-tdd/speed.mjs:40 "fixes[k].gateOk === true" false: no real run (this text is copied into workflow.js and runs in the Workflow tool, which writes no run counts; speed.test.mjs runs each case)
skills/paired-agent-tdd/tdd.mjs:831 "counted" true: T6
skills/paired-agent-tdd/tdd.mjs:831 "counted" false: no real run (needs a run whose final gate counted no mutant; tdd.verify.mutants.test.mjs plays it)
skills/paired-agent-tdd/vreal/compare.mjs:16 "s.length % 2" true: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:16 "s.length % 2" false: T1, T5
skills/paired-agent-tdd/vreal/compare.mjs:21 "l?.timestamp" null: T5
skills/paired-agent-tdd/vreal/compare.mjs:21 "l?.timestamp" not null: T5
skills/paired-agent-tdd/vreal/compare.mjs:22 "at.length" true: T5
skills/paired-agent-tdd/vreal/compare.mjs:22 "at.length" false: T5
skills/paired-agent-tdd/vreal/compare.mjs:31 "last" true: T5
skills/paired-agent-tdd/vreal/compare.mjs:31 "last" false: T5
skills/paired-agent-tdd/vreal/compare.mjs:32 "Number.isFinite(last[k])" true: T5
skills/paired-agent-tdd/vreal/compare.mjs:32 "Number.isFinite(last[k])" false: T5
skills/paired-agent-tdd/vreal/compare.mjs:34 "last.session_id" null: T5
skills/paired-agent-tdd/vreal/compare.mjs:34 "last.session_id" not null: T5
skills/paired-agent-tdd/vreal/compare.mjs:35 "sessions.get(id)" null: T5
skills/paired-agent-tdd/vreal/compare.mjs:35 "sessions.get(id)" not null: T5
skills/paired-agent-tdd/vreal/compare.mjs:39 "verify?.dod" true: T5
skills/paired-agent-tdd/vreal/compare.mjs:39 "verify?.dod" false: T5
skills/paired-agent-tdd/vreal/compare.mjs:40 "verify?.mutants" true: T5
skills/paired-agent-tdd/vreal/compare.mjs:40 "verify?.mutants" false: T5
skills/paired-agent-tdd/vreal/compare.mjs:41 "verify?.final" null: T5
skills/paired-agent-tdd/vreal/compare.mjs:41 "verify?.final" not null: T5
skills/paired-agent-tdd/vreal/compare.mjs:48 "rs.length" true: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:48 "rs.length" false: no real run (the command line refuses an empty list before this line; only a caller in code can give one)
skills/paired-agent-tdd/vreal/compare.mjs:48 "rs.length" true: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:48 "rs.length" false: no real run (the command line refuses an empty list before this line; only a caller in code can give one)
skills/paired-agent-tdd/vreal/compare.mjs:49 "Number.isFinite(r?.usd)" true: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:49 "Number.isFinite(r?.usd)" false: T5
skills/paired-agent-tdd/vreal/compare.mjs:49 "Number.isFinite(r?.minutes)" true: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:49 "Number.isFinite(r?.minutes)" false: cannot be told
skills/paired-agent-tdd/vreal/compare.mjs:53 "a.runs >= RUNS_MIN" true: Compare, Cheaper, SameGood, T4
skills/paired-agent-tdd/vreal/compare.mjs:53 "a.runs >= RUNS_MIN" false: T1, T5
skills/paired-agent-tdd/vreal/compare.mjs:55 "max !== undefined" true: Compare, Cheaper, SameGood, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:55 "max !== undefined" false: Cheaper, T1, T5
skills/paired-agent-tdd/vreal/compare.mjs:55 "value !== null" true: Compare, Cheaper, SameGood, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:55 "value !== null" false: no real run (the command line refuses an empty list before this line; only a caller in code can give one)
skills/paired-agent-tdd/vreal/compare.mjs:59 "ok(r)" true: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:59 "ok(r)" false: T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:60 "bad.join('; ')" true: T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:60 "bad.join('; ')" false: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:62 "pair" true: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:62 "pair" false: Cheaper, T5
skills/paired-agent-tdd/vreal/compare.mjs:62 "pair[1] > 0" true: Compare, Cheaper, SameGood, T1, T4
skills/paired-agent-tdd/vreal/compare.mjs:62 "pair[1] > 0" false: T5
skills/paired-agent-tdd/vreal/compare.mjs:63 "pair" true: T5
skills/paired-agent-tdd/vreal/compare.mjs:63 "pair" false: T5
skills/paired-agent-tdd/vreal/compare.mjs:66 "r.final === true" true: Compare, Cheaper, SameGood, T1, T4
skills/paired-agent-tdd/vreal/compare.mjs:66 "r.final === true" false: Cheaper, T5
skills/paired-agent-tdd/vreal/compare.mjs:66 "r.final === null" true: Cheaper, T5
skills/paired-agent-tdd/vreal/compare.mjs:66 "r.final === null" false: no real run (needs a run whose final gate is not ok; no real run ended that way, and compare.test.mjs plays it)
skills/paired-agent-tdd/vreal/compare.mjs:66 "r.final" null: T5
skills/paired-agent-tdd/vreal/compare.mjs:66 "r.final" not null: no real run (needs a run whose final gate is not ok; no real run ended that way, and compare.test.mjs plays it)
skills/paired-agent-tdd/vreal/compare.mjs:72 "json(read(f))" null: T5
skills/paired-agent-tdd/vreal/compare.mjs:72 "json(read(f))" not null: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:79 "a.startsWith('--')" true: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:79 "a.startsWith('--')" false: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:79 "known.includes(k)" true: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:79 "known.includes(k)" false: T5
skills/paired-agent-tdd/vreal/compare.mjs:79 "o[k]" null: cannot be told
skills/paired-agent-tdd/vreal/compare.mjs:79 "o[k]" not null: cannot be told
skills/paired-agent-tdd/vreal/compare.mjs:79 "k" true: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:79 "k" false: T5
skills/paired-agent-tdd/vreal/compare.mjs:82 "empty" true: T5
skills/paired-agent-tdd/vreal/compare.mjs:82 "empty" false: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:86 "Object.hasOwn(OPTIONS, command ?? '')" true: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:86 "Object.hasOwn(OPTIONS, command ?? '')" false: T5
skills/paired-agent-tdd/vreal/compare.mjs:86 "command" null: T5
skills/paired-agent-tdd/vreal/compare.mjs:86 "command" not null: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:88 "o[k]" null: T5
skills/paired-agent-tdd/vreal/compare.mjs:88 "o[k]" not null: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:90 "o[k]" true: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:90 "o[k]" false: Cheaper, T1, T5
skills/paired-agent-tdd/vreal/compare.mjs:91 "/^\d+(\.\d+)?$/.test(o[k][0])" true: Compare, Cheaper, SameGood, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:91 "/^\d+(\.\d+)?$/.test(o[k][0])" false: T1
skills/paired-agent-tdd/vreal/compare.mjs:94 "command === 'record'" true: T5
skills/paired-agent-tdd/vreal/compare.mjs:94 "command === 'record'" false: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:94 "o.verify" true: T5
skills/paired-agent-tdd/vreal/compare.mjs:94 "o.verify" false: T5
skills/paired-agent-tdd/vreal/compare.mjs:99 "isMain()" true: Compare, Cheaper, SameGood, T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:99 "isMain()" false: no real run (true only when another file imports this one; the tests do)
skills/paired-agent-tdd/vreal/compare.mjs:103 "out.pass === false" true: T1, T5, T4
skills/paired-agent-tdd/vreal/compare.mjs:103 "out.pass === false" false: Compare, Cheaper, SameGood, T5
skills/paired-agent-tdd/workflow.js:77 "ran.length > 0" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:77 "ran.length > 0" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:77 "fixes[k]" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:77 "fixes[k]" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:77 "fixes[k].gateOk === true" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:77 "fixes[k].gateOk === true" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:146 "gone.has(agentType)" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:146 "gone.has(agentType)" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:148 "/agent type '.*' not found/.test(String((e && e.message) || ..." true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:148 "/agent type '.*' not found/.test(String((e && e.message) || ..." false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:148 "e" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:148 "e" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:148 "e.message" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:148 "e.message" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:200 "TW" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:200 "TW" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:297 "c.startLine" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:297 "c.startLine" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:297 "c.replacement" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:297 "c.replacement" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:297 "c.suggestedFix" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:297 "c.suggestedFix" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:297 "c.back" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:297 "c.back" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:299 "o.notes" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:299 "o.notes" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:299 "o.survivors" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:299 "o.survivors" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:299 "o.defects" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:299 "o.defects" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:299 "o.findings" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:299 "o.findings" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:300 "notes.length" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:300 "notes.length" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:300 "surv.length" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:300 "surv.length" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:300 "defects.length" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:300 "defects.length" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:309 "found.length" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:309 "found.length" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:311 "found.length" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:311 "found.length" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:387 "TW" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:387 "TW" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:388 "TW" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:388 "TW" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:705 "r" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:705 "r" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:705 "TW" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:705 "TW" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:705 "r.fixed" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:705 "r.fixed" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:705 "r.notFixed" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:705 "r.notFixed" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:705 "r.notFixed" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:705 "r.notFixed" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:706 "r" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:706 "r" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:706 "r.notFixed" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:706 "r.notFixed" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:706 "r.outOfScope" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:706 "r.outOfScope" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:711 "r" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:711 "r" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:711 "r.fixed" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:711 "r.fixed" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:711 "r" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:711 "r" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:711 "r.notFixed" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:711 "r.notFixed" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:712 "left.has(c.id)" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:712 "left.has(c.id)" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:712 "fixedIds.length" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:712 "fixedIds.length" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:712 "r" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:712 "r" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:713 "left.get(c.id)" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:713 "left.get(c.id)" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:713 "r" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:713 "r" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:713 "clip(r.notes, 300)" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:713 "clip(r.notes, 300)" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:714 "r" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:714 "r" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:714 "r.outOfScope" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:714 "r.outOfScope" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:714 "r" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:714 "r" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:714 "r" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:714 "r" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:722 "TW" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:722 "TW" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:722 "g" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:722 "g" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:723 "g" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:723 "g" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:724 "SP.courierSkip" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:724 "SP.courierSkip" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:724 "g" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:724 "g" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:724 "fs.some(c => g.tests.includes(c.file))" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:724 "fs.some(c => g.tests.includes(c.file))" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:727 "onCode.length" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:727 "onCode.length" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:728 "f" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:728 "f" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:729 "c" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:729 "c" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:731 "todo.length" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:731 "todo.length" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:733 "f" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:733 "f" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:735 "f.gateRuns" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:735 "f.gateRuns" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:735 "w.gateRuns" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:735 "w.gateRuns" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:740 "judged" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:740 "judged" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:750 "p.file" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:750 "p.file" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:750 "TW" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:750 "TW" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:751 "ranFixers" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:751 "ranFixers" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:751 "judgeWrote" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:751 "judgeWrote" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:751 "doneIds.length" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:751 "doneIds.length" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:751 "skipCourier(SP, fixes)" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:751 "skipCourier(SP, fixes)" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:752 "ranFixers" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:752 "ranFixers" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:752 "judgeWrote" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:752 "judgeWrote" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:752 "doneIds.length" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:752 "doneIds.length" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:764 "n > 1" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:764 "n > 1" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:767 "TW" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:767 "TW" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:767 "x.id === n.id" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:767 "x.id === n.id" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:767 "c" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:767 "c" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:768 "code.length" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:768 "code.length" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:778 "TW" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:778 "TW" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:778 "c" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:778 "c" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:791 "unfinished.length" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/paired-agent-tdd/workflow.js:791 "unfinished.length" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/review-page/page.mjs:505 "env?.[PAGE_TRANSLATOR_ENV]" true: FlagOff
skills/review-page/page.mjs:505 "env?.[PAGE_TRANSLATOR_ENV]" false: Schema, Translator, FlagOff, CopyCheck, T2, T3
skills/review-page/page.mjs:506 "v === 'true'" true: Schema, Translator, FlagOff, CopyCheck, T2, T3
skills/review-page/page.mjs:506 "v === 'true'" false: FlagOff
skills/review-page/page.mjs:506 "v === 'false'" true: FlagOff
skills/review-page/page.mjs:506 "v === 'false'" false: FlagOff
skills/review-page/page.mjs:566 "fence" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:566 "fence" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:566 "mark?.startsWith(fence)" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:566 "mark?.startsWith(fence)" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:567 "mark" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:567 "mark" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:568 "line.startsWith('|')" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:568 "line.startsWith('|')" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:568 "table" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:568 "table" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:569 "table" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:569 "table" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:570 "item" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:570 "item" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:570 "item[2]" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:570 "item[2]" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:570 "MADE_ID.test(item[1])" true: no real run (each DoD item in the scene has its kind after the id; translator.test.mjs has one without it)
skills/review-page/page.mjs:570 "MADE_ID.test(item[1])" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:571 "row" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:571 "row" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:571 "row !== 'ID'" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:571 "row !== 'ID'" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:571 "MADE_ID.test(row)" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:571 "MADE_ID.test(row)" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:571 "/^[A-Z]/.test(row)" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:571 "/^[A-Z]/.test(row)" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:580 "copy.includes(`**${id}**`)" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:580 "copy.includes(`**${id}**`)" false: Translator, CopyCheck, T2
skills/review-page/page.mjs:585 "translatorOn(process.env)" true: Schema, Translator, FlagOff, CopyCheck, T2, T3
skills/review-page/page.mjs:585 "translatorOn(process.env)" false: FlagOff
skills/review-page/page.mjs:585 "/[\u0000-\u001f]/.test(resolve(mdPath) + resolve(target))" true: no real run (needs a line break in the path of the file; translator.test.mjs plays it)
skills/review-page/page.mjs:585 "/[\u0000-\u001f]/.test(resolve(mdPath) + resolve(target))" false: Schema, Translator, FlagOff, CopyCheck, T2, T3
skills/review-page/page.mjs:588 "lost.length" true: Translator, CopyCheck
skills/review-page/page.mjs:588 "lost.length" false: Schema, Translator, FlagOff, CopyCheck, T2, T3
skills/review-page/page.mjs:602 "src === mdPath" true: Schema, Translator, FlagOff, CopyCheck, T2, T3
skills/review-page/page.mjs:602 "src === mdPath" false: Translator, FlagOff, CopyCheck, T2
skills/review-page/page.mjs:602 "wanted" true: Schema, Translator, FlagOff, CopyCheck, T2, T3
skills/review-page/page.mjs:602 "wanted" false: no real run (needs REVIEW_PAGE_LANGUAGE=en, which asks for no copy; language.test.mjs plays it)
skills/review-page/page.mjs:604 "staleCopy(dir, src, english, md)" true: Translator, CopyCheck
skills/review-page/page.mjs:604 "staleCopy(dir, src, english, md)" false: Translator, FlagOff, CopyCheck, T2
skills/review-page/page.mjs:605 "wanted" true: Translator, FlagOff, CopyCheck, T2
skills/review-page/page.mjs:605 "wanted" false: no real run (needs a page in English, a JSON report or the flag off with a copy there; translator.test.mjs plays each one)
skills/review-page/page.mjs:605 "checkIds" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:605 "checkIds" false: FlagOff
skills/review-page/page.mjs:605 "ext === '.md'" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:605 "ext === '.md'" false: no real run (needs a page in English, a JSON report or the flag off with a copy there; translator.test.mjs plays each one)
skills/review-page/page.mjs:605 "translatorOn(process.env)" true: Translator, CopyCheck, T2
skills/review-page/page.mjs:605 "translatorOn(process.env)" false: no real run (needs a page in English, a JSON report or the flag off with a copy there; translator.test.mjs plays each one)
skills/review-page/page.mjs:606 "lost.length" true: Translator, CopyCheck
skills/review-page/page.mjs:606 "lost.length" false: Translator, FlagOff, CopyCheck, T2
skills/review-page/page.mjs:609 "wanted" true: Translator, CopyCheck
skills/review-page/page.mjs:609 "wanted" false: no real run (needs REVIEW_PAGE_LANGUAGE=en with an old copy there; language.test.mjs plays it)
skills/review-page/page.mjs:630 "checkIds" null: Schema, Translator, CopyCheck, T2
skills/review-page/page.mjs:630 "checkIds" not null: FlagOff, T3
skills/zero-trust-review/measure.mjs:12 "/^((red|green)-(driver|navigator)|tdd-driver|test-writer|cod..." null: no real run (each agent of the real run has a known label; measure.test.mjs plays an unknown one)
skills/zero-trust-review/measure.mjs:12 "/^((red|green)-(driver|navigator)|tdd-driver|test-writer|cod..." not null: Measure
skills/zero-trust-review/workflow.js:78 "AGENT_NAMES[o.agentType]" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/zero-trust-review/workflow.js:78 "AGENT_NAMES[o.agentType]" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/zero-trust-review/workflow.js:80 "gone.has(agentType)" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/zero-trust-review/workflow.js:80 "gone.has(agentType)" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/zero-trust-review/workflow.js:82 "/agent type '.*' not found/.test(String((e && e.message) || ..." true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/zero-trust-review/workflow.js:82 "/agent type '.*' not found/.test(String((e && e.message) || ..." false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/zero-trust-review/workflow.js:82 "e" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/zero-trust-review/workflow.js:82 "e" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/zero-trust-review/workflow.js:82 "e.message" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/zero-trust-review/workflow.js:82 "e.message" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/zero-trust-review/workflow.js:93 "MODE.effort[node]" true: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
skills/zero-trust-review/workflow.js:93 "MODE.effort[node]" false: no real run (runs inside the Workflow tool, which writes no run counts; the tests that CI runs play this line, and the mutation gate left no mutant of it alive)
```

## Try:T5
<!-- verify: written by verify.mjs; sha256:ebfef74d9b9c8c6a -->
env: local shell
run: node docs/verify/skill-cost/scene.mjs record
result: nothing found
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
kind: wrong
want: a record of good logs, and for each wrong log or option one line that names it
exit: 0
```
$ node skills/paired-agent-tdd/vreal/compare.mjs record --skill paired-agent-tdd --log <tmp>/1.jsonl <tmp>/2.jsonl <tmp>/3.jsonl --verify <tmp>/verify.json --findings 2
exit 0
{"skill":"paired-agent-tdd","usd":2.5,"minutes":5,"dod":[51,51],"mutants":[24,24],"final":true,"findings":2,"byHand":0}

$ node skills/paired-agent-tdd/vreal/compare.mjs record --skill paired-agent-tdd --log <tmp>/1.jsonl --verify <tmp>/half.json
exit 0
{"skill":"paired-agent-tdd","usd":1,"minutes":3,"dod":[50,51],"mutants":null,"final":null,"findings":null,"byHand":0}

$ node skills/paired-agent-tdd/vreal/compare.mjs record --skill paired-agent-tdd --log <tmp>/1.jsonl
exit 0
{"skill":"paired-agent-tdd","usd":1,"minutes":3,"dod":null,"mutants":null,"final":null,"findings":null,"byHand":0}

$ node skills/paired-agent-tdd/vreal/compare.mjs record --skill paired-agent-tdd --log <tmp>/4.jsonl
exit 2
{"ok":false,"error":"log 1 has no result line"}

$ node skills/paired-agent-tdd/vreal/compare.mjs record --skill paired-agent-tdd --log <tmp>/5.jsonl
exit 2
{"ok":false,"error":"log 1: its last result line has no total_cost_usd"}

$ node skills/paired-agent-tdd/vreal/compare.mjs record --skill paired-agent-tdd --log <tmp>/gone.jsonl
exit 2
{"ok":false,"error":"cannot read <tmp>/gone.jsonl: ENOENT"}

$ node skills/paired-agent-tdd/vreal/compare.mjs record --skill paired-agent-tdd --log
exit 2
{"ok":false,"error":"--log has no value"}

$ node skills/paired-agent-tdd/vreal/compare.mjs compare --old <tmp>/none.json --new <tmp>/bad.json <tmp>/none.json --usd-max 2
exit 1
{"pass":false,"skill":"paired-agent-tdd","old":{"runs":1,"usd":1,"minutes":3},"new":{"runs":2,"usd":1,"minutes":3},"checks":[{"name":"skill","pass":true,"why":"the records are of paired-agent-tdd"},{"name":"runs","pass":false,"why":"1 old and 2 new, 3 of each are needed"},{"name":"usd","pass":true,"why":"the middle one is 1, the limit is 2"},{"name":"dod","pass":false,"why":"new run 1: 0 of 0; new run 2: not measured"},{"name":"mutants","pass":false,"why":"new run 1: not measured; new run 2: not measured"},{"name":"final","pass":false,"why":"new run 1: not measured; new run 2: not measured"},{"name":"by hand","pass":true,"why":"ok in each new run"}],"records":{"old":[{"skill":"paired-agent-tdd","usd":1,"minutes":3,"dod":null,"mutants":null,"final":null,"findings":null,"byHand":0}],"new":[{"skill":"paired-agent-tdd","usd":1,"minutes":3,"dod":[0,0],"mutants":null,"final":null,"findings":null,"byHand":0},{"skill":"paired-agent-tdd","usd":1,"minutes":3,"dod":null,"mutants":null,"final":null,"findings":null,"byHand":0}]}}

$ node skills/paired-agent-tdd/vreal/compare.mjs compare --old <tmp>/none.json --new <tmp>/empty.json
exit 2
{"ok":false,"error":"a record has no number for usd or minutes"}

$ node skills/paired-agent-tdd/vreal/compare.mjs compare --old <tmp>/1.jsonl --new <tmp>/none.json
exit 2
{"ok":false,"error":"<tmp>/1.jsonl is not JSON"}

$ node skills/paired-agent-tdd/vreal/compare.mjs compare --new <tmp>/none.json
exit 2
{"ok":false,"error":"--old is missing"}

$ node skills/paired-agent-tdd/vreal/compare.mjs record --sklil x
exit 2
{"ok":false,"error":"unknown option --sklil"}

$ node skills/paired-agent-tdd/vreal/compare.mjs record x
exit 2
{"ok":false,"error":"unexpected x"}

$ node skills/paired-agent-tdd/vreal/compare.mjs compere
exit 2
{"ok":false,"error":"usage: compare.mjs record|compare; see the header of compare.mjs"}

$ node skills/paired-agent-tdd/vreal/compare.mjs
exit 2
{"ok":false,"error":"usage: compare.mjs record|compare; see the header of compare.mjs"}
```

## Try:T6
<!-- verify: written by verify.mjs; sha256:71ef77e54666bc2f -->
env: local shell
run: cd /tmp/m/runs/tddN4/repo && R=/tmp/zt-review-0/pat-9d7193ab-myd1afte && node /home/user/skills/skills/paired-agent-tdd/tdd.mjs verify --run $R --ret $R/return.json
result: bug
found: verify calls a fixed finding unfixed because the quoted line is still there
issue: https://github.com/PNNutkung/skills/issues/23
commit: fce71e0a042533cc70c70b8457297c8f20571fdc
kind: other
want: the finished real run has 51 of 51 DoD pairs and 24 of 24 mutants
exit: 0
```
{"dod":{"covered":51,"total":51,"gaps":[],"phantom":[],"badTags":[]},"final":true,"overridden":[],"unfixed":["R-8f7o9a low test/slugify.test.mjs:1 Four new test files fall outside the file scope accepted in ADR 0001 (A11)"],"notDone":[],"fast":{"merged":["slug","money","dates"],"redNotes":{"slug":["Soft: `arr.map(slugify)` now passes the index as maxLength (['ab','cd'] gives ['','c']). This follows the signature in the goal; grep found no such caller. RED log: 12 tests fail by assertion; the 3 AC5 tests pass on base, as expected for unchanged behavior. Reused probe, mutants and coverage; flake check re-run."],"money":["No defects. RED load failure is valid: parseCents did not exist. Not run, by float arithmetic: formatCents is lossy near the limit (9007199254740990 should format as \"90071992547409.91\"), so round trips fail there. That is existing formatCents behavior, a non-goal, not a parseCents fault. Other modified files in the tree are not in this group's patch."],"dates":["Blank gap fixed: 0 findings, via \"// allow: Blank AC17\" tags (AC17 is in ADR 0001; tags also in the RED patch), not a code change. RED fails-to-load for add-days is valid: addDays was new. 6/6 mutants killed. Soft: instanceof rejects cross-realm Dates. Node version not checked."]}},"finalReused":true,"proofcheck":{"confirmed":1},"snapshot":"4465cab1fc353640e0002e9db08038459dd4826d","report":"/tmp/zt-review-0/pat-9d7193ab-myd1afte/dod-matrix.md","mutants":{"killed":24,"total":24}}
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:1428787a35d58689 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| list price of one paired-agent-tdd run | 3.79 USD | 2.80 USD or less | Cheaper, Real3, Name | met |
| minutes of one paired-agent-tdd run | 9.0 | 7.5 or less | Cheaper, Real3, Name | met |
| list price of one definition-of-done run | 1.67 USD | 1.45 USD or less | Cheaper, Real3, Translator, Schema | met |
| runs that need a repair by hand after a finding on a test | 2 of 2 | 0 of 3 | SameGood, TestFind, GiveBack | met |
| DoD pairs covered and mutants killed | 51 of 51 and 23 of 23 | all, in each run | SameGood, Gates | met |
