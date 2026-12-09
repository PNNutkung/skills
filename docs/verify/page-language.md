# Verify: page-language (ADR 0026)

## Default
<!-- verify: written by verify.mjs; sha256:728b7c76711b8728 -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Default
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.453339
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.147546
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 5.814611
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 7.170637
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 19.518591
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 6.995402
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 0.790588
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.815509
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 1.454294
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 3.964596
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 1.157307
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 9.596657
      type: 'test'
      ...
    1..8
ok 2 - page in the chosen language
  ---
  duration_ms: 44.798823
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 2.228815
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.205904
      type: 'test'
      ...
    # Subtest: should show raw html as text and drop the link when the markdown holds a script or a javascript link
    ok 3 - should show raw html as text and drop the link when the markdown holds a script or a javascript link
      ---
      duration_ms: 0.146119
      type: 'test'
      ...
    # Subtest: 
... [cut: the output was 34204 chars; the first and last 4000 are kept] ...
 writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 991.46281
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1003.82124
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 831.911391
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 281.697603
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 767.526138
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 251.372383
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 4128.894401
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 111.177231
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 97.680476
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 135.227807
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 114.685385
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 125.371325
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 126.252896
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 241.379036
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 67.237891
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 1020.434875
  type: 'suite'
  ...
1..25
# tests 118
# suites 25
# pass 118
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8099.594963
```

## Flag
<!-- verify: written by verify.mjs; sha256:7d7001fa17c389df -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Flag
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.510342
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.146129
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 6.682464
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 8.170926
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 14.003229
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 2.745074
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 0.86865
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 4.994133
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 1.688042
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 1.084287
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 17.626595
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 13.951068
      type: 'test'
      ...
    1..8
ok 2 - page in the chosen language
  ---
  duration_ms: 57.511282
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 6.758272
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.299611
      type: 'test'
      ...
    # Subtest: should show raw html as text and drop the link when the markdown holds a script or a javascript link
    ok 3 - should show raw html as text and drop the link when the markdown holds a script or a javascript link
      ---
      duration_ms: 0.196452
      type: 'test'
      ...
    # Subtest:
... [cut: the output was 34209 chars; the first and last 4000 are kept] ...
n writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 934.182442
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1318.972645
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 864.168001
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 243.720716
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 780.809599
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 255.274603
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 4399.038388
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 213.168032
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 125.184054
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 89.167909
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 196.927191
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 33.206443
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 352.186427
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 180.97084
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 45.44691
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 1237.572323
  type: 'suite'
  ...
1..25
# tests 118
# suites 25
# pass 118
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8263.693253
```

## BadValue
<!-- verify: written by verify.mjs; sha256:adb9e0faf987b1c1 -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with BadValue
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.552028
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.162362
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 12.150761
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 13.753995
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 5.390031
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 9.05534
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 0.899686
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.872421
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 1.625523
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 14.269921
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 10.976542
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 17.576609
      type: 'test'
      ...
    1..8
ok 2 - page in the chosen language
  ---
  duration_ms: 61.180321
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 2.633698
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 1.611738
      type: 'test'
      ...
    # Subtest: should show raw html as text and drop the link when the markdown holds a script or a javascript link
    ok 3 - should show raw html as text and drop the link when the markdown holds a script or a javascript link
      ---
      duration_ms: 0.260504
      type: 'test'
      ...
    # Subtes
... [cut: the output was 34213 chars; the first and last 4000 are kept] ...
writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1007.598315
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 794.427786
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 948.264663
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 347.078752
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 730.873035
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 236.304412
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 4065.826062
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 143.919979
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 53.821804
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 162.194829
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 165.61175
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 95.613843
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 325.372673
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 290.841882
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 179.071056
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 1422.652676
  type: 'suite'
  ...
1..25
# tests 118
# suites 25
# pass 118
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8100.626601
```

## Fallback
<!-- verify: written by verify.mjs; sha256:fb5c686964b70fae -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Fallback
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.516557
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 8.297584
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 5.023329
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 14.725881
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 14.025304
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 5.101281
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 0.814838
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.830945
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 13.154835
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 1.13331
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 5.27993
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 15.140363
      type: 'test'
      ...
    1..8
ok 2 - page in the chosen language
  ---
  duration_ms: 55.950904
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 14.325237
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.340408
      type: 'test'
      ...
    # Subtest: should show raw html as text and drop the link when the markdown holds a script or a javascript link
    ok 3 - should show raw html as text and drop the link when the markdown holds a script or a javascript link
      ---
      duration_ms: 0.154109
      type: 'test'
      ...
    # Subtest
... [cut: the output was 34216 chars; the first and last 4000 are kept] ...
rites docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 785.956621
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1077.247857
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1021.543297
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 265.176744
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 716.313274
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 300.59772
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 4167.935624
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 194.623794
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 209.036273
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 76.481412
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 138.881205
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 109.710911
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 368.086615
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 210.024976
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 38.179015
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 1346.375569
  type: 'suite'
  ...
1..25
# tests 118
# suites 25
# pass 118
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8417.863633
```

## Labels
<!-- verify: written by verify.mjs; sha256:7b30ce664a7c60e5 -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Labels
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.450868
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.175746
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 1.74915
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 3.212518
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 4.66048
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 2.36595
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 0.684301
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.891838
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 1.662752
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 0.94526
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 8.784165
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 8.809487
      type: 'test'
      ...
    1..8
ok 2 - page in the chosen language
  ---
  duration_ms: 29.254202
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 2.752583
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.231757
      type: 'test'
      ...
    # Subtest: should show raw html as text and drop the link when the markdown holds a script or a javascript link
    ok 3 - should show raw html as text and drop the link when the markdown holds a script or a javascript link
      ---
      duration_ms: 0.243653
      type: 'test'
      ...
    # Subtest: shoul
... [cut: the output was 34197 chars; the first and last 4000 are kept] ...
 run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 707.363095
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 735.567277
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 730.312195
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 324.632699
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 630.644499
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 195.211141
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 3324.691039
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 107.974114
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 79.73319
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 64.255721
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 83.054726
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 78.090369
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 133.722034
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 242.558166
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 151.570052
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 943.391122
  type: 'suite'
  ...
1..25
# tests 118
# suites 25
# pass 118
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6200.90023
```

## AllSkills
<!-- verify: written by verify.mjs; sha256:58814631a851f642 -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with AllSkills
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.906933
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.205526
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 1.991257
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 3.967299
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 3.521261
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 2.395462
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 0.737367
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.842729
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 4.513117
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 2.408495
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 1.089887
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 11.869686
      type: 'test'
      ...
    1..8
ok 2 - page in the chosen language
  ---
  duration_ms: 27.885285
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 3.172747
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.404597
      type: 'test'
      ...
    # Subtest: should show raw html as text and drop the link when the markdown holds a script or a javascript link
    ok 3 - should show raw html as text and drop the link when the markdown holds a script or a javascript link
      ---
      duration_ms: 0.209003
      type: 'test'
      ...
    # Subtest: 
... [cut: the output was 34204 chars; the first and last 4000 are kept] ...
 run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 625.720274
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 816.609035
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 799.213369
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 259.089878
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 636.521401
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 198.066095
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 3337.067889
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 140.582107
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 75.137272
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 92.594741
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 90.922691
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 49.385018
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 210.18088
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 175.077964
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 61.334875
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 900.964894
  type: 'suite'
  ...
1..25
# tests 118
# suites 25
# pass 118
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6003.036761
```

## Compat
<!-- verify: written by verify.mjs; sha256:5ab08765fae40494 -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Compat
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.529416
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.152063
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 1.531938
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 3.027648
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 3.917971
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 4.500931
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 0.75636
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.994116
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 1.555406
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 1.017519
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 1.180009
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 11.453299
      type: 'test'
      ...
    1..8
ok 2 - page in the chosen language
  ---
  duration_ms: 25.935279
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 2.350048
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.242173
      type: 'test'
      ...
    # Subtest: should show raw html as text and drop the link when the markdown holds a script or a javascript link
    ok 3 - should show raw html as text and drop the link when the markdown holds a script or a javascript link
      ---
      duration_ms: 0.148516
      type: 'test'
      ...
    # Subtest: s
... [cut: the output was 34197 chars; the first and last 4000 are kept] ...
 run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 724.805859
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 739.789861
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 412.163915
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 238.670684
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 586.702599
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 184.577109
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 2893.223302
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 64.080132
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 89.175114
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 78.762332
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 156.465661
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 209.04832
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 136.470676
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 109.865778
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 55.066036
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 900.46496
  type: 'suite'
  ...
1..25
# tests 118
# suites 25
# pass 118
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6381.505184
```

## Terms
<!-- verify: written by verify.mjs; sha256:fe9fa2aa6d378696 -->
env: cloud (local shell)
run: grep -c 'the first time it appears in each section' rules/reply-style.md
result: pass
expect: exit 0; text "1"
```
1
```

## Samples
<!-- verify: written by verify.mjs; sha256:eb29e93667f4de47 -->
env: nut-app (relayed: Nut in the Claude app)
run: open a Thai sample page in the Claude app and confirm it reads well
result: pass
expect: exit 0; text "reads well"
```
Nut, 2026-12-09 03:57 UTC, in the project thread after opening https://claude.ai/artifact/HSJcH6qJM8t1G161vVrvfZ (the Thai questions page made by the new code with no flag set): "ok แล้ว" (the Thai sample page reads well)
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:a1f560ce0f42c4ac -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| times Nut must ask for a Thai review page | 2 (2026-12-08, 2026-12-09) | 0 | Default, AllSkills | met |
