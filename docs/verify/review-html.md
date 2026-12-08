# Verify: review-html (ADR 0025)

## Pages
<!-- verify: written by verify.mjs; sha256:f699ef089820bf39 -->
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
      duration_ms: 19.081008
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 2.067225
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 1.584307
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 8.537227
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 5.933013
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 2.17336
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 1.026556
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 41.719808
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 12.766329
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 4.293439
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 17.450862
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 16.559904
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 1.673402
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 13.391608
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 31.904934
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 6.070162
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_m
... [cut: the output was 34502 chars; the first and last 4000 are kept] ...
tml with a picker per proposal when check passes
      ---
      duration_ms: 768.326374
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 805.876369
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 8.335456
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 953.818684
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 799.491035
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3337.26831
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1330.79301
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1036.349345
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 737.460142
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 410.407636
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3516.472101
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 116.018965
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 114.477795
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 156.275422
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 131.089239
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 154.223402
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 158.025978
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 831.458351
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
# duration_ms 7587.045178
```

## Alone
<!-- verify: written by verify.mjs; sha256:2551daa83d9f40c1 -->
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
      duration_ms: 28.600435
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 10.001135
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 2.147834
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 18.113039
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 13.890307
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 1.261478
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 1.249093
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 76.676337
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 16.001494
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 5.929067
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 22.606429
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 2.174728
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 8.639936
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 5.138872
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 16.287836
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 14.867306
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duratio
... [cut: the output was 34520 chars; the first and last 4000 are kept] ...
html with a picker per proposal when check passes
      ---
      duration_ms: 981.732939
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 970.182478
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.442821
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 815.903793
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 591.908932
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3362.563277
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1095.487063
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1132.308165
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 757.482266
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 360.277958
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3351.352526
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 135.185794
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 181.743304
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 104.28015
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 200.526286
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 124.06215
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 116.01315
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 863.919988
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
# duration_ms 8114.479175
```

## NoGit
<!-- verify: written by verify.mjs; sha256:379e7909302de26f -->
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
      duration_ms: 14.713825
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 5.738185
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 2.977259
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 7.240248
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 7.050305
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 5.520277
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 1.41493
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 54.079648
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 3.793476
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 1.167468
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 5.322602
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 5.741301
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 1.095969
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 3.659211
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 10.746752
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 9.619529
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_ms: 9
... [cut: the output was 34500 chars; the first and last 4000 are kept] ...
t.html with a picker per proposal when check passes
      ---
      duration_ms: 888.71552
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 922.108803
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 2.23691
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 838.641145
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 556.346687
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3218.728928
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1218.775756
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 986.171099
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 736.379188
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 269.880203
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3212.362896
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 137.588368
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 123.445483
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 99.503078
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 296.534133
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 96.408533
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 222.106369
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 977.244684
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
# duration_ms 7678.443962
```

## Static
<!-- verify: written by verify.mjs; sha256:a0d6354187750c17 -->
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
      duration_ms: 24.815249
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 19.395217
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 1.600415
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 18.043003
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 5.107392
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 4.43257
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 3.652607
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 81.185051
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 8.789294
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 8.745862
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 18.004908
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 11.013835
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 1.177705
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 11.525356
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 23.95503
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 15.749161
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_
... [cut: the output was 34515 chars; the first and last 4000 are kept] ...
rt.html with a picker per proposal when check passes
      ---
      duration_ms: 706.70813
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 674.187676
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.321615
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 943.252579
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 835.709184
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3162.534394
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1046.430368
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 941.142034
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 745.403345
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 345.24685
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3079.397548
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 94.539242
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 133.526218
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 232.411845
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 97.440437
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 130.279057
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 165.138164
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 854.781711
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
# duration_ms 7463.73676
```

## Mermaid
<!-- verify: written by verify.mjs; sha256:78a65d37e16d9ba1 -->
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
      duration_ms: 15.064956
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 3.348962
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 2.23509
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 18.155347
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 8.291441
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 9.113167
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 2.687959
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 60.55869
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 5.80337
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 4.513115
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 10.935484
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 8.538636
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 1.523219
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 7.978992
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 19.345894
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 8.367427
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_ms: 1
... [cut: the output was 34503 chars; the first and last 4000 are kept] ...
ml with a picker per proposal when check passes
      ---
      duration_ms: 763.240097
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 661.959849
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.428378
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 677.801475
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 1023.574679
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3129.482038
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1420.377011
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 860.610478
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 729.471613
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 438.690711
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3450.546841
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 125.083926
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 173.927761
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 153.000632
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 166.897074
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 144.290188
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 179.483049
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 944.136925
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
# duration_ms 7851.29128
```

## Zoom
<!-- verify: written by verify.mjs; sha256:82f3a87079e4aa58 -->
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
      duration_ms: 7.886518
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 5.909605
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 2.755037
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 2.885446
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 2.016566
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 0.956493
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 0.97123
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 24.539388
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 1.336944
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 5.371384
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 7.100855
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 1.833912
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 2.931983
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 1.614931
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 6.681654
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 3.690291
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_ms: 11.
... [cut: the output was 34493 chars; the first and last 4000 are kept] ...
t.html with a picker per proposal when check passes
      ---
      duration_ms: 717.769184
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 694.601211
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.506546
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 550.751601
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 1084.483384
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3050.690497
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 985.516581
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1195.662304
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 642.01292
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 341.715542
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3166.304895
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 77.929608
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 286.03817
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 65.23372
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 196.70073
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 181.187996
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 351.418132
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1159.835539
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
# duration_ms 6846.505674
```

## Picker
<!-- verify: written by verify.mjs; sha256:80997ced6b790c14 -->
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
      duration_ms: 21.726177
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 1.702097
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 2.842023
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 8.679143
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 2.933041
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 0.905906
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 0.869327
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 40.798095
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 5.705425
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 1.838827
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 7.982807
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 5.933365
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 1.088258
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 9.023398
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 16.296246
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 6.080833
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_ms: 
... [cut: the output was 34502 chars; the first and last 4000 are kept] ...
ml with a picker per proposal when check passes
      ---
      duration_ms: 716.375137
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 658.385302
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.906276
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 702.896186
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 1054.84269
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3138.171284
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1024.216059
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1017.307727
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 641.621669
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 287.980208
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 2972.316517
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 231.257802
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 77.187692
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 150.471446
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 155.879474
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 112.189499
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 267.899945
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 996.394722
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
# duration_ms 7061.967152
```

## RetroPick
<!-- verify: written by verify.mjs; sha256:d08b67d3ecee0d88 -->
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
      duration_ms: 20.197476
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 17.625908
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 7.668544
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 9.250368
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 20.349692
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 1.389879
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 1.306361
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 84.367803
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 7.483887
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 5.971325
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 14.004661
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 1.463098
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 1.084627
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 6.050671
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 8.824936
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 7.352229
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_ms
... [cut: the output was 34502 chars; the first and last 4000 are kept] ...
ort.html with a picker per proposal when check passes
      ---
      duration_ms: 808.145072
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 690.850704
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 2.497898
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 962.491118
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 797.306998
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 3264.276281
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1555.883035
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 635.2231
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 774.57165
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 526.259232
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3493.729075
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 71.300032
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 119.908433
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 78.807685
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 69.565579
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 105.096143
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 182.515003
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 634.330277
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
# duration_ms 7637.689981
```

## Board
<!-- verify: written by verify.mjs; sha256:3a0caf4c2978d4f2 -->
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
      duration_ms: 276.274095
      type: 'test'
      ...
    # Subtest: should refuse and write no page when board.json does not pass its check
    ok 2 - should refuse and write no page when board.json does not pass its check
      ---
      duration_ms: 263.484527
      type: 'test'
      ...
    # Subtest: should refuse when board.json is missing
    ok 3 - should refuse when board.json is missing
      ---
      duration_ms: 289.548161
      type: 'test'
      ...
    # Subtest: should refuse with the parse error when board.json is not JSON
    ok 4 - should refuse with the parse error when board.json is not JSON
      ---
      duration_ms: 222.887961
      type: 'test'
      ...
    # Subtest: should hand the page to the subagent with a warning when the page cannot be written
    ok 5 - should hand the page to the subagent with a warning when the page cannot be written
      ---
      duration_ms: 150.863341
      type: 'test'
      ...
    # Subtest: should k
... [cut: the output was 5362 chars; the first and last 1283 are kept] ...
 whole number from 0 to 100 when the mutation flags are set (Flags happy)
ok 8 - should read true or false in any case and a whole number from 0 to 100 when the mutation flags are set (Flags happy)
  ---
  duration_ms: 0.333772
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when WORKFLOW_MUTATION_CHECK_ENABLED is not true or false (Flags fail)
ok 9 - should throw a FlagError naming the fix when WORKFLOW_MUTATION_CHECK_ENABLED is not true or false (Flags fail)
  ---
  duration_ms: 0.350609
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when WORKFLOW_MUTATION_SCORE_MIN is not a whole number from 0 to 100 (Flags fail, Flags edge)
ok 10 - should throw a FlagError naming the fix when WORKFLOW_MUTATION_SCORE_MIN is not a whole number from 0 to 100 (Flags fail, Flags edge)
  ---
  duration_ms: 0.502361
  type: 'test'
  ...
# Subtest: should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
ok 11 - should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
  ---
  duration_ms: 0.418347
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
# duration_ms 2593.173309
boardHtml=true
--- 2/3 WORKFLOW_BOARD_HTML_ENABLED=false: exit 0 ---
TAP version 13
# Subtest: concept board page
    # Subtest: should write board.html with the concept, the diagram and a picker over the variants when board.json is valid
    ok 1 - should write board.html with the concept, the diagram and a picker over the variants when board.json is valid
      ---
      duration_ms: 166.003669
      type: 'test'
      ...
    # Subtest: should refuse and write no page when board.json does not pass its check
    ok 2 - should refuse and write no page when board.json does not pass its check
      ---
      duration_ms: 322.200733
      type: 'test'
      ...
    # Subtest: should refuse when board.json is missing
    ok 3 - should refuse when board.json is missing
      ---
      duration_ms: 260.611084
      type: 'test'
      ...
    # Subtest: should refuse with the parse error when board.json is not JSON
    ok 4 - should refuse with the parse error when board.json is not JSON
      ---
      duration_ms: 217.448918
      type: 'test'
      ...
    # Subtest: should hand the page to the subagent with a warning when the page cannot be written
    ok 5 - should hand the page to the subagent with a warning when the page cannot be written
      ---
      duration_ms: 194.064071
    
... [cut: the output was 8112 chars; the first and last 4000 are kept] ...
e kept] ...
a whole number from 0 to 100 when the mutation flags are set (Flags happy)
ok 8 - should read true or false in any case and a whole number from 0 to 100 when the mutation flags are set (Flags happy)
  ---
  duration_ms: 0.387652
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when WORKFLOW_MUTATION_CHECK_ENABLED is not true or false (Flags fail)
ok 9 - should throw a FlagError naming the fix when WORKFLOW_MUTATION_CHECK_ENABLED is not true or false (Flags fail)
  ---
  duration_ms: 0.39643
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when WORKFLOW_MUTATION_SCORE_MIN is not a whole number from 0 to 100 (Flags fail, Flags edge)
ok 10 - should throw a FlagError naming the fix when WORKFLOW_MUTATION_SCORE_MIN is not a whole number from 0 to 100 (Flags fail, Flags edge)
  ---
  duration_ms: 0.48195
  type: 'test'
  ...
# Subtest: should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
ok 11 - should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
  ---
  duration_ms: 0.523061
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
# duration_ms 2866.404143
boardHtml=false
--- 3/3 WORKFLOW_BOARD_HTML_ENABLED=maybe (invalid): exit 1 ---
TAP version 13
# Subtest: concept board page
    # Subtest: should write board.html with the concept, the diagram and a picker over the variants when board.json is valid
    ok 1 - should write board.html with the concept, the diagram and a picker over the variants when board.json is valid
      ---
      duration_ms: 309.800956
      type: 'test'
      ...
    # Subtest: should refuse and write no page when board.json does not pass its check
    ok 2 - should refuse and write no page when board.json does not pass its check
      ---
      duration_ms: 330.445123
      type: 'test'
      ...
    # Subtest: should refuse when board.json is missing
    ok 3 - should refuse when board.json is missing
      ---
      duration_ms: 187.089042
      type: 'test'
      ...
    # Subtest: should refuse with the parse error when board.json is not JSON
    ok 4 - should refuse with the parse error when board.json is not JSON
      ---
      duration_ms: 258.213363
      type: 'test'
      ...
    # Subtest: should hand the page to the subagent with a warning when the page cannot be written
    ok 5 - should hand the page to the subagent with a warning when the page cannot be written
      ---
      duration_ms: 390.959586
      type: 'test'
      ...
    # Subtest: should k
... [cut: the output was 6114 chars; the first and last 1283 are kept] ...
ON_SCORE_MIN is not a whole number from 0 to 100 (Flags fail, Flags edge)
  ---
  duration_ms: 0.392137
  type: 'test'
  ...
# Subtest: should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
ok 11 - should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
  ---
  duration_ms: 0.296493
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
# duration_ms 2986.501344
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
<!-- verify: written by verify.mjs; sha256:d3eea76c858f74dd -->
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
      duration_ms: 37.367747
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 25.514202
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 8.375318
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 16.404827
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms
... [cut: the output was 34547 chars; the first and last 1283 are kept] ...
int a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 289.903202
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 352.583913
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 191.144024
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 208.249382
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 202.996657
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1386.678679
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
# duration_ms 11651.900055
ztPage=true
--- 2/3 ZT_REVIEW_HTML_ENABLED=false: exit 0 ---
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 43.351992
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 23.817994
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 14.261447
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 27.460754
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg ha
... [cut: the output was 8100 chars; the first and last 4000 are kept] ...
3 are kept] ...
int a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 147.529576
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 183.613069
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 219.108801
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 182.16154
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 292.889631
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1166.862711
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
# duration_ms 11179.769918
ztPage=false
--- 3/3 ZT_REVIEW_HTML_ENABLED=maybe (invalid): exit 2 ---
TAP version 13
# Subtest: review page script: diagram zoom
    # Subtest: should draw the diagram at its natural width with a 100% label when the page loads
    ok 1 - should draw the diagram at its natural width with a 100% label when the page loads
      ---
      duration_ms: 67.308282
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 31.148576
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 19.269644
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 25.354748
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_m
... [cut: the output was 34597 chars; the first and last 1283 are kept] ...
    ---
      duration_ms: 289.63866
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 155.587571
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 193.50345
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 163.02935
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 380.066602
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1420.57593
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
# duration_ms 11109.802952
report-page: ZT_REVIEW_HTML_ENABLED=maybe is not valid: use true or false
```

## Compat
<!-- verify: written by verify.mjs; sha256:e26feb815cded19b -->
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
      duration_ms: 40.561331
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 11.84174
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 18.356226
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 12.592587
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 11.871417
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 12.199638
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 1.307283
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 110.436427
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 19.315954
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 6.56912
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 26.415226
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 2.134179
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 25.774665
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 20.677853
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 48.917171
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 19.302422
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      dura
... [cut: the output was 34531 chars; the first and last 4000 are kept] ...
th a picker per proposal when check passes
      ---
      duration_ms: 1158.443714
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1261.058176
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.888473
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1354.405304
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 1352.791241
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 5130.141117
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1703.448555
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1388.553151
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1043.95013
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 276.220282
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 4413.592775
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 246.907643
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 120.485461
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 97.557539
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 137.559055
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 218.890464
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 441.681536
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1264.390682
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
# duration_ms 10991.68175
```

## Fail
<!-- verify: written by verify.mjs; sha256:343ee2018258bdfb -->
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
      duration_ms: 25.917455
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 15.103609
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 1.605887
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 51.372249
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 16.091473
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 1.083061
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 0.912116
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 121.141644
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 1.350834
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 37.716298
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 39.48343
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 27.497887
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 1.216712
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 21.623552
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 50.636138
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 22.486411
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      durat
... [cut: the output was 34538 chars; the first and last 4000 are kept] ...
th a picker per proposal when check passes
      ---
      duration_ms: 1417.768746
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1243.303112
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.689611
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1159.033657
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 1082.882245
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 4906.18685
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1830.805243
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1110.963558
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 679.91012
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 319.760045
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 3942.463378
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 288.090416
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 237.788607
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 204.537269
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 128.436986
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 114.696405
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 295.706556
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 1270.707694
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
# duration_ms 10895.954738
```

## Atomic
<!-- verify: written by verify.mjs; sha256:ed1eca3e3cdaebcd -->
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
      duration_ms: 69.276086
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 19.55113
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 8.815627
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 27.473315
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 19.431752
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 8.257726
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 11.009276
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 165.369437
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 1.358325
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 1.093922
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 2.817169
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 21.473561
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 2.974109
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 7.807402
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 32.524999
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 12.766876
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duratio
... [cut: the output was 34518 chars; the first and last 4000 are kept] ...
.html with a picker per proposal when check passes
      ---
      duration_ms: 1397.263378
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1355.422025
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.958832
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 927.49613
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 504.304809
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 4187.837032
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1075.805668
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 587.916885
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 564.255264
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 328.153871
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 2557.263848
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 117.282091
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 89.450773
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 63.728457
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 96.367213
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 54.433726
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 135.289795
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 570.011694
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
# duration_ms 9995.467022
```

## Escape
<!-- verify: written by verify.mjs; sha256:c3efd6a118915d31 -->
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
      duration_ms: 8.061942
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 3.118253
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 1.386298
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 3.727134
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 1.555113
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 6.868905
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 6.898133
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 32.709097
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 1.307474
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 1.101677
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 12.114812
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 8.350856
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 1.474465
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 0.935017
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 10.95591
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 21.287797
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_ms: 
... [cut: the output was 34497 chars; the first and last 4000 are kept] ...
ort.html with a picker per proposal when check passes
      ---
      duration_ms: 524.550767
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 548.672616
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.661188
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 463.878579
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 414.480825
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 1954.788766
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 664.596275
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 598.560659
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 479.502568
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 243.276476
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 1987.261589
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 70.982032
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 63.004865
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 56.271446
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 78.125831
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 55.386204
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 126.417381
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 452.133085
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
# duration_ms 4386.516831
```

## Lang
<!-- verify: written by verify.mjs; sha256:182ae6d9a5a117c0 -->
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
      duration_ms: 7.009744
      type: 'test'
      ...
    # Subtest: should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
    ok 2 - should grow by 25% on + and shrink by the same step on - when the user clicks the zoom buttons
      ---
      duration_ms: 1.660366
      type: 'test'
      ...
    # Subtest: should stop at 25% and at 400% when the user keeps clicking one zoom button
    ok 3 - should stop at 25% and at 400% when the user keeps clicking one zoom button
      ---
      duration_ms: 1.591096
      type: 'test'
      ...
    # Subtest: should fit the diagram into the box width less its 2 px border when the user clicks Fit
    ok 4 - should fit the diagram into the box width less its 2 px border when the user clicks Fit
      ---
      duration_ms: 5.307884
      type: 'test'
      ...
    # Subtest: should take the drawn width when the svg has no viewBox
    ok 5 - should take the drawn width when the svg has no viewBox
      ---
      duration_ms: 4.031192
      type: 'test'
      ...
    # Subtest: should use the viewBox width over the drawn width when the svg has both
    ok 6 - should use the viewBox width over the drawn width when the svg has both
      ---
      duration_ms: 1.351344
      type: 'test'
      ...
    # Subtest: should leave the block alone when mermaid drew no svg
    ok 7 - should leave the block alone when mermaid drew no svg
      ---
      duration_ms: 1.094888
      type: 'test'
      ...
    1..7
ok 1 - review page script: diagram zoom
  ---
  duration_ms: 23.32415
  type: 'suite'
  ...
# Subtest: review page script: mermaid settings
    # Subtest: should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
    ok 1 - should run mermaid by hand with plain-text labels, natural size and errors kept quiet when the page has a diagram
      ---
      duration_ms: 4.82608
      type: 'test'
      ...
    # Subtest: should not start mermaid when the page has no diagram
    ok 2 - should not start mermaid when the page has no diagram
      ---
      duration_ms: 1.811126
      type: 'test'
      ...
    1..2
ok 2 - review page script: mermaid settings
  ---
  duration_ms: 7.020699
  type: 'suite'
  ...
# Subtest: review page script: theme
    # Subtest: should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
    ok 1 - should switch to the dark theme and draw the diagram again from its source when the user clicks the theme button
      ---
      duration_ms: 2.555872
      type: 'test'
      ...
    # Subtest: should go back to the light theme when the user clicks the theme button again
    ok 2 - should go back to the light theme when the user clicks the theme button again
      ---
      duration_ms: 1.091718
      type: 'test'
      ...
    # Subtest: should switch the theme and draw nothing when the page has no diagram
    ok 3 - should switch the theme and draw nothing when the page has no diagram
      ---
      duration_ms: 1.23098
      type: 'test'
      ...
    1..3
ok 3 - review page script: theme
  ---
  duration_ms: 5.149673
  type: 'suite'
  ...
# Subtest: review page script: answer picker
    # Subtest: should show the answer line of the picked options and notes when the page loads
    ok 1 - should show the answer line of the picked options and notes when the page loads
      ---
      duration_ms: 4.923733
      type: 'test'
      ...
    # Subtest: should copy the line, say so, and put the label back after 2 s when the user clicks Copy
    ok 2 - should copy the line, say so, and put the label back after 2 s when the user clicks Copy
      ---
      duration_ms: 4.413
... [cut: the output was 34486 chars; the first and last 4000 are kept] ...
eport.html with a picker per proposal when check passes
      ---
      duration_ms: 520.352476
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 2 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 576.646771
      type: 'test'
      ...
    # Subtest: should approve the picked proposals when the copied line is saved as the answer
    ok 3 - should approve the picked proposals when the copied line is saved as the answer
      ---
      duration_ms: 1.463868
      type: 'test'
      ...
    # Subtest: should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 584.614763
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
    ok 5 - should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 383.223445
      type: 'test'
      ...
    1..5
ok 35 - retro review page
  ---
  duration_ms: 2067.48252
  type: 'suite'
  ...
# Subtest: verify review page
    # Subtest: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 670.349237
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 555.886595
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 496.427443
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 222.744897
      type: 'test'
      ...
    1..4
ok 36 - verify review page
  ---
  duration_ms: 1946.928658
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 72.20347
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 49.194989
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 65.072967
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 109.455418
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 58.662678
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 119.043213
      type: 'test'
      ...
    1..6
ok 37 - zero-trust-review report page
  ---
  duration_ms: 475.151756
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
# duration_ms 4042.68302
```

## Ci
<!-- verify: written by verify.mjs; sha256:5774588c4771a6d5 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/6a53a8b8dce99f8b26593bf2a540cbe124c2dcd9/check-runs (check "node 24 on ubuntu-latest (shard 1/2)")
result: pass
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/2)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/48059617923/job/147453981929
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:af6b03f0afe99d3c -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| kinds of review document given as an HTML page | 2 of 10 | 10 of 10 | Pages, Board | met |
