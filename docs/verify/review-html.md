# Verify: review-html (ADR 0025)

## Pages
<!-- verify: written by verify.mjs; sha256:5e331dd652bfc705 -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Pages
```
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 52.373897
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 6.346066
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 10.594971
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 11.072897
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 3.438653
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 2.645342
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 6.733816
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 103.607209
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 2.399247
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 1.641351
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 4.628411
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 11.45696
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 4.941934
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 5.066528
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 21.946978
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 9.505692
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_m
... [cut: the output was 34522 chars; the first and last 4000 are kept] ...
tml with a picker per proposal when check passes
      ---
      duration_ms: 895.34607
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1026.960608
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.640502
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 980.65238
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 533.908125
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3440.047562
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1209.75148
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 964.869816
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 799.060002
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 270.582176
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3245.748887
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 166.367353
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 248.018211
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 311.337866
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 246.308881
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 112.218807
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 218.348204
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1304.120265
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8535.857706
```

## Alone
<!-- verify: written by verify.mjs; sha256:11a7349753e1d9b2 -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Alone
```
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 15.389989
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 11.960924
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 1.799877
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 15.627233
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 7.05809
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 6.809617
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 1.048949
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 73.76993
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 1.341141
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 12.291919
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 14.128836
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 2.985144
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 2.344731
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 2.443094
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 8.025055
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 10.897986
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_ms
... [cut: the output was 34527 chars; the first and last 4000 are kept] ...
ml with a picker per proposal when check passes
      ---
      duration_ms: 998.712881
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1070.252724
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 5.231602
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 603.098452
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 625.044323
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3303.852779
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1208.457733
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 814.183188
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 757.539769
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 404.402438
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3197.467519
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 235.84781
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 173.851655
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 102.798507
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 219.505661
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 110.764211
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 287.817892
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1132.81424
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8305.330033
```

## NoGit
<!-- verify: written by verify.mjs; sha256:9d91c42fc9c55bf3 -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoGit
```
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 49.929924
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 19.158269
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 9.147312
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 17.418201
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 14.572351
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 1.507714
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 8.604908
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 122.077957
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 2.18951
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 29.013176
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 31.90726
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 14.110998
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 6.651967
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 4.561443
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 25.706022
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 18.740877
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duratio
... [cut: the output was 34520 chars; the first and last 4000 are kept] ...
ml with a picker per proposal when check passes
      ---
      duration_ms: 990.584061
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1036.70442
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 5.454795
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 630.083723
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 671.271469
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3335.706886
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1335.58491
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 954.087311
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 741.871753
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 304.816436
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3337.401609
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 242.745806
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 200.841902
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 136.928956
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 140.282301
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 135.445416
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 291.017871
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1148.636847
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8570.996128
```

## Static
<!-- verify: written by verify.mjs; sha256:00fe0e708446f818 -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Static
```
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 22.877545
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 1.934574
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 1.574261
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 4.162045
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 6.027173
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 4.06297
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 0.901944
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 42.786003
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 1.418491
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 11.858723
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 13.740186
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 5.169553
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 4.443485
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 12.098352
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 22.049212
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 7.165051
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_ms
... [cut: the output was 34520 chars; the first and last 4000 are kept] ...
ml with a picker per proposal when check passes
      ---
      duration_ms: 735.996529
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 949.704663
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 2.221342
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 845.559623
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 489.729043
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3024.755289
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1407.953901
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 977.647027
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 845.790348
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 235.219945
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3468.018343
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 379.083796
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 130.372862
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 147.817256
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 166.404553
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 167.52662
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 353.845741
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1350.899109
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8481.805833
```

## Mermaid
<!-- verify: written by verify.mjs; sha256:03898283b23e7f9e -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Mermaid
```
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 10.300363
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 3.385401
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 1.548871
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 5.265972
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 2.240231
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 1.570123
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 1.649336
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 27.64824
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 1.776845
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 1.134618
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 3.291603
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 4.624033
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 1.728987
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 4.75844
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 11.38639
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 11.762638
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_ms: 8.
... [cut: the output was 34497 chars; the first and last 4000 are kept] ...
l with a picker per proposal when check passes
      ---
      duration_ms: 926.006454
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 874.830949
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 15.613486
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1063.428431
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 806.528109
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3688.200265
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 949.881469
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1219.354519
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1057.355325
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 302.682995
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3539.293677
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 243.124235
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 75.99031
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 144.473915
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 144.511071
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 68.910434
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 365.425872
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1044.985433
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7538.456485
```

## Zoom
<!-- verify: written by verify.mjs; sha256:0562e1afd5875e1e -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Zoom
```
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 32.808444
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 2.376512
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 14.50398
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 13.628477
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 14.850019
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 1.237027
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 1.220146
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 105.339147
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 8.319325
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 1.759046
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 19.339769
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 18.524672
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 1.653641
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 5.520785
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 25.981612
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 8.248134
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration
... [cut: the output was 34509 chars; the first and last 4000 are kept] ...
.html with a picker per proposal when check passes
      ---
      duration_ms: 836.359475
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 673.782703
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.330415
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 904.949064
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 956.013501
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3373.896753
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1224.233546
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1078.025209
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 695.526197
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 420.851544
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3419.79621
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 101.52531
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 80.538975
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 166.890834
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 287.93869
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 151.909363
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 260.665803
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1050.790554
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7719.62106
```

## Picker
<!-- verify: written by verify.mjs; sha256:542728fe103989f8 -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Picker
```
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 14.948835
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 1.298272
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 7.905005
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 3.443846
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 4.282254
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 2.853358
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 1.712794
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 37.763435
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 2.301806
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 3.012856
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 5.760565
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 2.732972
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 2.670413
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 1.922782
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 7.551477
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 8.280533
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_ms: 7
... [cut: the output was 34499 chars; the first and last 4000 are kept] ...
ml with a picker per proposal when check passes
      ---
      duration_ms: 734.046072
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 732.086123
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.313814
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 955.049451
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 800.947454
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3225.006453
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 959.403902
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1262.015425
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 762.896043
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 285.753051
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3271.529293
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 219.765344
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 112.040252
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 164.463659
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 132.432761
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 149.768129
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 154.575466
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 934.632961
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7173.861556
```

## RetroPick
<!-- verify: written by verify.mjs; sha256:d8cbed9d62541d65 -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RetroPick
```
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 19.781052
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 9.742304
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 14.809848
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 7.590019
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 9.127347
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 0.932676
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 6.256099
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 69.399253
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 6.535427
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 1.206695
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 8.137621
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 1.439881
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 13.681956
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 10.710779
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 26.104476
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 21.222622
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_
... [cut: the output was 34521 chars; the first and last 4000 are kept] ...
t.html with a picker per proposal when check passes
      ---
      duration_ms: 903.692902
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 732.726938
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.35462
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 897.373946
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 765.334688
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3301.828673
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1272.814632
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1096.436046
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 667.562659
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 310.930879
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3348.843981
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 75.750698
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 197.525905
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 79.55949
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 64.936475
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 109.299009
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 152.160342
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 682.428667
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7398.206801
```

## Board
<!-- verify: written by verify.mjs; sha256:0f563198f685a4a0 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/board.e2e.test.mjs skills/dev-workflow/flags.test.mjs && node --input-type=module -e "import { readFlags } from './skills/dev-workflow/flags.mjs'; console.log('boardHtml=' + readFlags().boardHtml);"
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Board; regex /^boardHtml=(true|false)$/m
```
--- 1/3 WORKFLOW_BOARD_HTML_ENABLED unset (default true): exit 0 ---
TAP version 13
# Subtest: concept board page
    # Subtest: should write board.html with the concept, the diagram and a picker over the variants when board.json is valid
    ok 1 - should write board.html with the concept, the diagram and a picker over the variants when board.json is valid
      ---
      duration_ms: 465.376445
      type: 'test'
      ...
    # Subtest: should refuse and write no page when board.json does not pass its check
    ok 2 - should refuse and write no page when board.json does not pass its check
      ---
      duration_ms: 315.038345
      type: 'test'
      ...
    # Subtest: should refuse when board.json is missing
    ok 3 - should refuse when board.json is missing
      ---
      duration_ms: 326.119337
      type: 'test'
      ...
    # Subtest: should refuse with the parse error when board.json is not JSON
    ok 4 - should refuse with the parse error when board.json is not JSON
      ---
      duration_ms: 305.88395
      type: 'test'
      ...
    # Subtest: should hand the page to the subagent with a warning when the page cannot be written
    ok 5 - should hand the page to the subagent with a warning when the page cannot be written
      ---
      duration_ms: 252.151489
      type: 'test'
      ...
    # Subtest: should ke
... [cut: the output was 5361 chars; the first and last 1283 are kept] ...
a whole number from 0 to 100 when the mutation flags are set (Flags happy)
ok 8 - should read true or false in any case and a whole number from 0 to 100 when the mutation flags are set (Flags happy)
  ---
  duration_ms: 0.393942
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when WORKFLOW_MUTATION_CHECK_ENABLED is not true or false (Flags fail)
ok 9 - should throw a FlagError naming the fix when WORKFLOW_MUTATION_CHECK_ENABLED is not true or false (Flags fail)
  ---
  duration_ms: 0.460843
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when WORKFLOW_MUTATION_SCORE_MIN is not a whole number from 0 to 100 (Flags fail, Flags edge)
ok 10 - should throw a FlagError naming the fix when WORKFLOW_MUTATION_SCORE_MIN is not a whole number from 0 to 100 (Flags fail, Flags edge)
  ---
  duration_ms: 0.919204
  type: 'test'
  ...
# Subtest: should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
ok 11 - should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
  ---
  duration_ms: 0.56185
  type: 'test'
  ...
1..11
# tests 19
# suites 1
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3112.149489
boardHtml=true
--- 2/3 WORKFLOW_BOARD_HTML_ENABLED=false: exit 0 ---
TAP version 13
# Subtest: concept board page
    # Subtest: should write board.html with the concept, the diagram and a picker over the variants when board.json is valid
    ok 1 - should write board.html with the concept, the diagram and a picker over the variants when board.json is valid
      ---
      duration_ms: 274.57026
      type: 'test'
      ...
    # Subtest: should refuse and write no page when board.json does not pass its check
    ok 2 - should refuse and write no page when board.json does not pass its check
      ---
      duration_ms: 316.915965
      type: 'test'
      ...
    # Subtest: should refuse when board.json is missing
    ok 3 - should refuse when board.json is missing
      ---
      duration_ms: 355.577668
      type: 'test'
      ...
    # Subtest: should refuse with the parse error when board.json is not JSON
    ok 4 - should refuse with the parse error when board.json is not JSON
      ---
      duration_ms: 237.96779
      type: 'test'
      ...
    # Subtest: should hand the page to the subagent with a warning when the page cannot be written
    ok 5 - should hand the page to the subagent with a warning when the page cannot be written
      ---
      duration_ms: 365.396906
      
... [cut: the output was 8112 chars; the first and last 4000 are kept] ...
e kept] ...
 whole number from 0 to 100 when the mutation flags are set (Flags happy)
ok 8 - should read true or false in any case and a whole number from 0 to 100 when the mutation flags are set (Flags happy)
  ---
  duration_ms: 0.355308
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when WORKFLOW_MUTATION_CHECK_ENABLED is not true or false (Flags fail)
ok 9 - should throw a FlagError naming the fix when WORKFLOW_MUTATION_CHECK_ENABLED is not true or false (Flags fail)
  ---
  duration_ms: 0.404347
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when WORKFLOW_MUTATION_SCORE_MIN is not a whole number from 0 to 100 (Flags fail, Flags edge)
ok 10 - should throw a FlagError naming the fix when WORKFLOW_MUTATION_SCORE_MIN is not a whole number from 0 to 100 (Flags fail, Flags edge)
  ---
  duration_ms: 5.541571
  type: 'test'
  ...
# Subtest: should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
ok 11 - should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
  ---
  duration_ms: 0.595671
  type: 'test'
  ...
1..11
# tests 19
# suites 1
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3060.36174
boardHtml=false
--- 3/3 WORKFLOW_BOARD_HTML_ENABLED=maybe (invalid): exit 1 ---
TAP version 13
# Subtest: concept board page
    # Subtest: should write board.html with the concept, the diagram and a picker over the variants when board.json is valid
    ok 1 - should write board.html with the concept, the diagram and a picker over the variants when board.json is valid
      ---
      duration_ms: 292.275105
      type: 'test'
      ...
    # Subtest: should refuse and write no page when board.json does not pass its check
    ok 2 - should refuse and write no page when board.json does not pass its check
      ---
      duration_ms: 358.596076
      type: 'test'
      ...
    # Subtest: should refuse when board.json is missing
    ok 3 - should refuse when board.json is missing
      ---
      duration_ms: 438.537194
      type: 'test'
      ...
    # Subtest: should refuse with the parse error when board.json is not JSON
    ok 4 - should refuse with the parse error when board.json is not JSON
      ---
      duration_ms: 223.253431
      type: 'test'
      ...
    # Subtest: should hand the page to the subagent with a warning when the page cannot be written
    ok 5 - should hand the page to the subagent with a warning when the page cannot be written
      ---
      duration_ms: 326.913537
      type: 'test'
      ...
    # Subtest: should k
... [cut: the output was 6111 chars; the first and last 1283 are kept] ...
ON_SCORE_MIN is not a whole number from 0 to 100 (Flags fail, Flags edge)
  ---
  duration_ms: 0.448019
  type: 'test'
  ...
# Subtest: should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
ok 11 - should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
  ---
  duration_ms: 0.463015
  type: 'test'
  ...
1..11
# tests 19
# suites 1
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3256.148782
file:///home/user/skills/skills/dev-workflow/flags.mjs:18
  throw new FlagError(`${name}=${env[name]} is not valid: use true or false`);
        ^

FlagError: WORKFLOW_BOARD_HTML_ENABLED=maybe is not valid: use true or false
    at enabled (file:///home/user/skills/skills/dev-workflow/flags.mjs:18:9)
    at readFlags (file:///home/user/skills/skills/dev-workflow/flags.mjs:40:16)
    at file:///home/user/skills/[eval1]:1:89
    at ModuleJob.run (node:internal/modules/esm/module_job:343:25)
    at async onImport.tracePromise.__proto__ (node:internal/modules/esm/loader:282:26)
    at async ModuleLoader.executeModuleJob (node:internal/modules/esm/loader:278:20)
    at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:117:5)

Node.js v22.23.5
```

## Flags
<!-- verify: written by verify.mjs; sha256:630b34d6316a028d -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs && d=$(mktemp -d) && printf '# Review\n' > "$d/r.md" && out=$(node skills/zero-trust-review/report-page.mjs "$d/r.md") && echo "$out" | sed 's/^{}$/ztPage=false/; s/^{"page":.*r\.html"}$/ztPage=true/'
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Flags; regex /^ztPage=(true|false)$/m
```
--- 1/3 ZT_REVIEW_HTML_ENABLED unset (default true): exit 0 ---
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 41.246446
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 21.890346
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 1.66506
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 16.11649
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 
... [cut: the output was 34538 chars; the first and last 1283 are kept] ...
int a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 153.458317
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 318.319281
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 235.394832
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 141.357578
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 286.730399
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1284.007846
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11402.891581
ztPage=true
--- 2/3 ZT_REVIEW_HTML_ENABLED=false: exit 0 ---
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 46.852025
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 1.47849
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 57.838193
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 24.220025
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has 
... [cut: the output was 8100 chars; the first and last 4000 are kept] ...
3 are kept] ...
nt a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 181.664907
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 188.660851
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 206.740462
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 221.547484
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 491.667275
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1491.263563
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11618.280935
ztPage=false
--- 3/3 ZT_REVIEW_HTML_ENABLED=maybe (invalid): exit 2 ---
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 47.745299
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 3.316501
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 1.906093
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 30.755201
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms:
... [cut: the output was 34609 chars; the first and last 1283 are kept] ...
---
      duration_ms: 326.590536
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 182.974263
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 209.418454
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 219.815742
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 252.431776
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1442.391071
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11530.633287
report-page: ZT_REVIEW_HTML_ENABLED=maybe is not valid: use true or false
```

## Compat
<!-- verify: written by verify.mjs; sha256:75e784bb10000198 -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Compat
```
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 55.436189
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 36.279015
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 2.583378
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 34.516481
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 42.78149
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 1.562809
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 1.404282
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 177.360037
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 22.274389
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 1.829201
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 35.60861
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 15.81932
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 10.479266
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 14.972833
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 41.607887
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 26.265553
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      durati
... [cut: the output was 34541 chars; the first and last 4000 are kept] ...
with a picker per proposal when check passes
      ---
      duration_ms: 1163.736202
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1242.374375
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 2.119835
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1452.297997
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 1018.525736
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 4880.961571
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1992.158573
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1323.684118
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 862.720513
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 355.626921
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 4535.47121
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 141.81927
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 181.68197
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 130.290049
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 346.191738
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 94.134204
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 347.250685
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1243.032691
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11859.833226
```

## Fail
<!-- verify: written by verify.mjs; sha256:ea3d862d93bea1b2 -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Fail
```
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 60.798483
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 38.645293
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 2.657349
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 61.449636
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 24.594638
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 14.77273
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 8.453186
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 221.43372
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 32.449815
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 10.986366
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 44.022988
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 16.927623
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 26.09454
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 18.764795
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 62.193026
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 11.794989
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      dura
... [cut: the output was 34532 chars; the first and last 4000 are kept] ...
 with a picker per proposal when check passes
      ---
      duration_ms: 1083.468216
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1314.964344
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.913842
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1192.568914
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 1399.8626
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 4994.082769
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1767.841912
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1758.377946
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 837.353438
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 359.36646
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 4724.31769
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 389.365443
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 213.348929
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 135.790472
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 165.804053
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 95.161462
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 214.915972
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1215.964875
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11508.021956
```

## Atomic
<!-- verify: written by verify.mjs; sha256:aa41c12c9907803a -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Atomic
```
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 36.491194
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 17.97911
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 2.229182
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 19.890567
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 18.63385
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 1.377344
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 8.707785
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 106.983337
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 13.212771
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 1.614112
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 28.764269
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 15.523149
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 12.307667
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 6.134717
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 34.310929
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 25.552857
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      durati
... [cut: the output was 34529 chars; the first and last 4000 are kept] ...
.html with a picker per proposal when check passes
      ---
      duration_ms: 1297.243994
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1131.876063
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.901641
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 898.76316
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 816.348283
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 4149.844603
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1206.099518
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 963.307515
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 725.357541
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 332.237253
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3228.383789
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 72.138581
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 56.486764
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 125.936282
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 75.704278
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 88.374062
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 169.123189
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 589.560615
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 9874.443527
```

## Escape
<!-- verify: written by verify.mjs; sha256:026308c2ab9dceb7 -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Escape
```
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 17.858535
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 8.031819
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 9.526712
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 11.256066
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 9.635905
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 8.467542
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 1.347212
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 67.782245
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 10.319885
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 6.283286
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 17.200377
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 13.718679
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 2.176308
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 4.452232
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 20.602033
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 1.987813
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_
... [cut: the output was 34503 chars; the first and last 4000 are kept] ...
rt.html with a picker per proposal when check passes
      ---
      duration_ms: 542.962821
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 488.868837
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 7.011969
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 508.419665
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 475.914552
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 2025.078249
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 674.894476
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 660.575245
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 517.019907
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 232.611621
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 2086.500276
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 62.289654
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 75.891886
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 91.354272
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 79.450411
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 105.468694
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 174.772822
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 590.682709
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 4584.745978
```

## Lang
<!-- verify: written by verify.mjs; sha256:062d6251b460b886 -->
env: cloud (local shell)
run: node --test lib/review-page/page.test.mjs lib/review-page/page.script.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Lang
```
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 16.395542
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 4.477036
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 2.333471
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 4.461445
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 4.774346
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 1.295443
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 1.252949
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 36.539601
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 3.65781
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 2.630311
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 6.883059
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 3.671997
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 2.379189
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 2.295212
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 8.70249
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 6.815095
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_ms: 14.
... [cut: the output was 34490 chars; the first and last 4000 are kept] ...
ort.html with a picker per proposal when check passes
      ---
      duration_ms: 559.347863
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 569.894316
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.713853
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 611.50581
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 566.408154
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 2310.303031
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 705.309596
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 638.309552
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 517.275002
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 215.661273
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 2077.982909
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 80.383407
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 89.510055
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 104.992414
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 67.746444
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 105.698322
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 102.252526
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 552.093424
  type: 'suite'
  ...
1..37
# tests 121
# suites 27
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 4602.63482
```

## Ci
<!-- verify: written by verify.mjs; sha256:7c3b2e336d2573fd -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/8b1380a11c3571617cc76c3c7cd4edb238f87bd7/check-runs (check "node 24 on ubuntu-latest (shard 1/2)")
result: pass
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/2)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/48121713410/job/147674004085
```

## Samples
<!-- verify: written by verify.mjs; sha256:99a4446789f10111 -->
env: nut-app (relayed: Nut in the Claude app)
run: open the sample review pages in the Claude app and confirm they read well
result: pass
expect: exit 0; text "reads well"
```
Nut, 2026-12-08 17:46 UTC, in the project thread after opening https://claude.ai/artifact/KWzDb6DYvnioprrW2EYDHQ (version 1796750066-9bae): "หน้าตัวอย่างโอเคแล้ว" (the sample pages are OK: they reads well)
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:af6b03f0afe99d3c -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| kinds of review document given as an HTML page | 2 of 10 | 10 of 10 | Pages, Board | met |
