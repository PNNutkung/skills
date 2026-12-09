# Verify: page-language (ADR 0026)

## Default
<!-- verify: written by verify.mjs; sha256:ec4da23d6953371d -->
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
      duration_ms: 0.36235
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.184341
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 1.425981
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 15.241758
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 4.487222
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 2.041628
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 0.515868
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 3.452299
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 1.205471
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 2.205654
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 1.034657
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 28.699087
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 0.637572
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 44.690587
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 11.445042
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.245871
      type: 'test'
      ...
    # Subtest: should show raw html as text and dr
... [cut: the output was 34509 chars; the first and last 4000 are kept] ...
 docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 9058.746445
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 4608.120197
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 6573.208526
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 4164.555035
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 4312.105667
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 5587.829689
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 34305.440019
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 335.348945
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 291.118825
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 463.065235
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 4788.51237
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 38.44327
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 442.62061
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 298.365233
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 210.86883
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 6870.474485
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
# duration_ms 52988.247425
```

## Flag
<!-- verify: written by verify.mjs; sha256:7b33e48cbd89aea5 -->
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
      duration_ms: 0.459286
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.130097
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 3.864112
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 5.132027
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 9.928444
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 6.843
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 1.665422
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.831541
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 4.023078
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 5.90119
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 8.266874
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 25.833548
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 4.949729
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 68.795103
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 10.019227
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.167765
      type: 'test'
      ...
    # Subtest: should show raw html as text and drop t
... [cut: the output was 34487 chars; the first and last 4000 are kept] ...
docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 6655.984709
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 2167.329858
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 11353.944883
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 4307.694567
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 2274.825292
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 1627.337206
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 28388.025045
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 222.688984
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 68.030955
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 293.087223
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 4326.13552
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 26.045019
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 359.820352
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 121.826749
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 36.45384
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 5457.300387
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
# duration_ms 52902.351215
```

## BadValue
<!-- verify: written by verify.mjs; sha256:a4e487064cc49aa6 -->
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
      duration_ms: 0.386107
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.154784
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 6.03545
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 7.203637
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 8.365971
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 1.921819
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 0.590399
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.544611
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 1.18876
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 0.678545
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 4.37066
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 12.177276
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 0.579313
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 30.800235
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 2.183455
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.225329
      type: 'test'
      ...
    # Subtest: should show raw html as text and drop t
... [cut: the output was 34507 chars; the first and last 4000 are kept] ...
ocs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 8790.861582
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 6900.841925
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 4277.1106
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 3644.113982
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 4699.441463
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 5697.016578
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 34010.310603
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 381.600637
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 820.248973
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 249.768328
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 5674.047029
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 29.283381
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 190.854489
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 312.343742
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 354.170709
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 8013.630334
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
# duration_ms 49914.439926
```

## Fallback
<!-- verify: written by verify.mjs; sha256:3d4903317d472770 -->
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
      duration_ms: 0.412433
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.176277
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 0.468471
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 20.015966
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 31.043592
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 3.345918
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 0.610034
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.577331
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 1.247305
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 0.660838
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 9.320221
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 30.452256
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 0.700693
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 78.397953
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 9.234187
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.168186
      type: 'test'
      ...
    # Subtest: should show raw html as text and d
... [cut: the output was 34492 chars; the first and last 4000 are kept] ...
 docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 6653.930846
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 2169.760819
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 11645.88049
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 6500.17913
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 3889.19217
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 4444.439109
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 35304.445722
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 277.064348
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 204.249082
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 505.111953
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 5148.288902
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 31.147554
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 79.987442
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 199.229753
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 28.155153
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 6474.421451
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
# duration_ms 41913.876025
```

## Labels
<!-- verify: written by verify.mjs; sha256:1e2f35809fd3f500 -->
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
      duration_ms: 0.489902
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.142826
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 1.406708
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 2.723474
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 164.4834
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 220.112392
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 740.33037
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 101.14739
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 404.764404
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 958.453143
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 262.377995
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 550.689557
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 38.322934
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 3441.293709
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 1.862972
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.198499
      type: 'test'
      ...
    # Subtest: should show raw html a
... [cut: the output was 34516 chars; the first and last 4000 are kept] ...
n run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 520.460443
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 677.105472
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 443.736669
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 258.889923
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 642.591628
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 193.783171
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 2737.944694
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 41.510589
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 33.715264
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 35.037537
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 29.571173
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 31.992844
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 97.463207
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 83.420723
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 35.276343
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 389.162217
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
# duration_ms 19806.312917
```

## AllSkills
<!-- verify: written by verify.mjs; sha256:3bff6a8c75fa4a3c -->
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
      duration_ms: 0.376055
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.128153
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 1.452083
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 2.5856
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 216.709224
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 588.372237
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 229.013298
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 477.07418
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 240.499533
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 159.085486
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 630.458747
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 290.811923
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 0.594775
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 2833.238453
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 2.957606
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.287347
      type: 'test'
      ...
    # Subtest: should show raw html a
... [cut: the output was 34506 chars; the first and last 4000 are kept] ...
run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 617.167011
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 686.575589
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 477.446885
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 222.701478
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 614.950025
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 162.101144
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 2781.993153
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 57.572954
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 66.011542
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 48.045389
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 41.932286
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 48.897071
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 105.715025
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 106.385695
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 66.106245
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 541.778165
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
# duration_ms 12194.337894
```

## Compat
<!-- verify: written by verify.mjs; sha256:5f6a811dd2b6957a -->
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
      duration_ms: 0.417994
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 0.119228
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 0.396727
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 2.135146
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 258.263096
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 153.535945
      type: 'test'
      ...
    # Subtest: should render english with english labels and a warning naming the missing copy when the copy is not there
    ok 3 - should render english with english labels and a warning naming the missing copy when the copy is not there
      ---
      duration_ms: 332.564773
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 4 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 371.343344
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 5 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 788.654446
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 6 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 199.178857
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 7 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 769.465914
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 8 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 456.50465
      type: 'test'
      ...
    # Subtest: should say on stderr that the page was written in english when the copy is missing
    ok 9 - should say on stderr that the page was written in english when the copy is missing
      ---
      duration_ms: 245.688186
      type: 'test'
      ...
    1..9
ok 2 - page in the chosen language
  ---
  duration_ms: 3575.88206
  type: 'suite'
  ...
# Subtest: markdown to html
    # Subtest: should render headings, emphasis, code, lists, tables and quotes when the markdown has them
    ok 1 - should render headings, emphasis, code, lists, tables and quotes when the markdown has them
      ---
      duration_ms: 1.944506
      type: 'test'
      ...
    # Subtest: should keep http and https links live when a link uses them
    ok 2 - should keep http and https links live when a link uses them
      ---
      duration_ms: 0.1786
      type: 'test'
      ...
    # Subtest: should show raw html 
... [cut: the output was 34505 chars; the first and last 4000 are kept] ...
n run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 404.668375
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 595.357472
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 442.112592
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 263.056765
      type: 'test'
      ...
    # Subtest: should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
    ok 5 - should render the thai copy from the run folder when REVIEW_PAGE_LANGUAGE is unset, and english with a warning before it is written
      ---
      duration_ms: 671.494877
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 194.861862
      type: 'test'
      ...
    1..6
ok 24 - verify review page
  ---
  duration_ms: 2572.513205
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 69.312879
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 36.859432
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 47.666596
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 75.410775
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 48.02356
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 117.264001
      type: 'test'
      ...
    # Subtest: should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
    ok 7 - should render the thai copy when REVIEW_PAGE_LANGUAGE is unset and review.th.md is there, and english with a warning when it is not
      ---
      duration_ms: 189.750344
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 59.038522
      type: 'test'
      ...
    1..8
ok 25 - zero-trust-review report page
  ---
  duration_ms: 644.493604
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
# duration_ms 8905.444536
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
