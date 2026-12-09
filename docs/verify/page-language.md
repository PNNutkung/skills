# Verify: page-language (ADR 0026)

## Default
<!-- verify: written by verify.mjs; sha256:e97031ef209ef4ba -->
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
      duration_ms: 0.572747
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.218342
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 8.734611
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 10.572466
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 17.722598
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 13.691543
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 7.277059
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 2.466738
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 9.116862
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 4.885876
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 19.019274
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 25.830798
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 20.167639
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 120.767253
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 10.673926
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 1.98988
      type: 'test'
      ...
    # Subtest: should show raw html as text a
... [cut: the output was 34482 chars; the first and last 4000 are kept] ...
 writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 772.756604
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1175.174348
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 983.320574
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 259.375478
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 770.511436
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 219.06853
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 4181.314594
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 171.888091
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 81.986424
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 177.84171
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 189.574736
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 118.558532
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 133.799744
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 302.942645
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 67.732526
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 1245.779506
  type: 'suite'
  ...
1..25
# tests 119
# suites 25
# pass 119
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7907.166355
```

## Flag
<!-- verify: written by verify.mjs; sha256:4063fbf09446c204 -->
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
      duration_ms: 1.271852
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.170725
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 2.373032
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 9.736449
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 12.499382
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 7.291848
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 3.892143
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 12.709347
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 4.492183
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 4.554045
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 6.031887
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 18.489206
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 5.029268
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 76.724766
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 9.436707
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.272073
      type: 'test'
      ...
    # Subtest: should show raw html as text and d
... [cut: the output was 34472 chars; the first and last 4000 are kept] ...
un writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1585.984929
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1083.001211
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 490.20953
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 288.297975
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 692.71196
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 960.241945
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 5101.532843
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 77.329049
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 88.23887
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 141.924527
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 175.202985
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 42.307897
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 160.160024
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 316.021984
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 123.70031
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 1126.774061
  type: 'suite'
  ...
1..25
# tests 119
# suites 25
# pass 119
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 9098.750114
```

## BadValue
<!-- verify: written by verify.mjs; sha256:cd238342663a8a9e -->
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
      duration_ms: 0.760322
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.183417
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 2.315295
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 7.445779
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 14.89424
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 16.141649
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 9.727143
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 17.280906
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 2.804788
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 5.059173
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 11.096638
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 20.85804
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 0.725501
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 99.105978
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 6.497376
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.223231
      type: 'test'
      ...
    # Subtest: should show raw html as text and d
... [cut: the output was 34478 chars; the first and last 4000 are kept] ...
tes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1090.273421
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1444.868259
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1032.735993
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 277.065599
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 765.218041
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 243.819474
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 4855.073365
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 202.504868
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 92.541047
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 164.413758
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 179.725858
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 85.288314
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 176.876752
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 240.286014
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 139.891346
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 1285.868603
  type: 'suite'
  ...
1..25
# tests 119
# suites 25
# pass 119
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7995.756418
```

## Fallback
<!-- verify: written by verify.mjs; sha256:4646335ab0d87ac7 -->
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
      duration_ms: 4.691088
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.181231
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 7.140872
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 12.826469
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 15.966053
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 5.149006
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 5.717641
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 7.15094
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 6.30793
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 5.763861
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 2.32165
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 16.44299
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 14.666703
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 79.996927
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 7.194929
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.268175
      type: 'test'
      ...
    # Subtest: should show raw html as text and drop
... [cut: the output was 34480 chars; the first and last 4000 are kept] ...
ites docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 837.52656
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1460.283749
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 1040.390504
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 241.101088
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 746.201367
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 211.068626
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 4537.745138
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 100.849799
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 249.977722
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 86.261455
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 179.019567
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 112.051544
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 277.242545
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 155.067274
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 106.979825
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 1268.651882
  type: 'suite'
  ...
1..25
# tests 119
# suites 25
# pass 119
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7919.656114
```

## Labels
<!-- verify: written by verify.mjs; sha256:052d00ef5e926e09 -->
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
      duration_ms: 0.555452
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.173275
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 5.551757
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 7.288242
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 14.152599
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 5.089629
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 4.324433
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 3.177729
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 5.611099
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 141.824667
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 3.015748
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 14.224358
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 0.477321
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 195.424247
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 2.156038
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 4.364167
      type: 'test'
      ...
    # Subtest: should show raw html as text and
... [cut: the output was 34479 chars; the first and last 4000 are kept] ...
run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 518.388126
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 616.313811
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 560.067749
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 228.010973
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 670.435186
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 188.42344
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 2785.523357
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 138.598511
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 62.951655
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 70.225556
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 104.626905
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 86.492642
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 115.018249
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 149.580755
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 65.991195
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 794.646398
  type: 'suite'
  ...
1..25
# tests 119
# suites 25
# pass 119
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5754.165326
```

## AllSkills
<!-- verify: written by verify.mjs; sha256:2a35dcbcb75a02d3 -->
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
      duration_ms: 0.543797
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.164362
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 2.17662
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 3.778245
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 7.099142
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 7.22684
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 1.669747
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 6.618141
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 2.504886
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 141.632134
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 9.801003
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 147.285901
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 62.727054
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 387.868476
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 2.058509
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.209493
      type: 'test'
      ...
    # Subtest: should show raw html as text and 
... [cut: the output was 34469 chars; the first and last 4000 are kept] ...
n run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 652.455702
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 596.193195
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 509.733559
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 233.09025
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 628.937903
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 180.078007
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 2801.421853
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 87.539416
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 64.944051
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 48.891945
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 95.58768
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 142.164112
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 166.020357
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 131.087504
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 60.222909
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 797.610921
  type: 'suite'
  ...
1..25
# tests 119
# suites 25
# pass 119
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5879.417349
```

## Compat
<!-- verify: written by verify.mjs; sha256:3cb2fd03ca97ca1b -->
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
      duration_ms: 0.372439
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.112988
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 0.393915
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 1.526767
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 121.025937
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 5.288482
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 2.459415
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 140.559856
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 12.617977
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 57.958455
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 9.139963
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 250.515599
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 190.481441
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 791.347062
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 1.901196
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.169
      type: 'test'
      ...
    # Subtest: should show raw html as text 
... [cut: the output was 34476 chars; the first and last 4000 are kept] ...
en run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 571.565222
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 559.336886
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 479.314792
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 277.171229
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 565.592109
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 160.305458
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 2614.267943
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 90.286097
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 49.369281
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 51.1622
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 92.063924
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 84.414873
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 114.585089
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 165.305829
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 72.688254
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 722.688681
  type: 'suite'
  ...
1..25
# tests 119
# suites 25
# pass 119
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6020.915931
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

## Ci
<!-- verify: written by verify.mjs; sha256:1fadac4906f37bf4 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/05994c68683e41a7d153948fd1123a0f28286823/check-runs (check "node 24 on ubuntu-latest (shard 1/2)")
result: pass
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/2)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/48228153449/job/148045087510
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:a1f560ce0f42c4ac -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| times Nut must ask for a Thai review page | 2 (2026-12-08, 2026-12-09) | 0 | Default, AllSkills | met |
