# Verify: page-language (ADR 0026)

## Default
<!-- verify: written by verify.mjs; sha256:1a24456c47313544 -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/branch-summary/language.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Default
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.391512
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 1.29103
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 0.435929
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 2.842481
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 9.345116
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 2.685056
      type: 'test'
      ...
    # Subtest: should write no page and name the copy to write when the copy in the chosen language is not there
    ok 3 - should write no page and name the copy to write when the copy in the chosen language is not there
      ---
      duration_ms: 0.565044
      type: 'test'
      ...
    # Subtest: should remove the old english page when the copy in the chosen language is not there
    ok 4 - should remove the old english page when the copy in the chosen language is not there
      ---
      duration_ms: 0.818087
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 5 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.645661
      type: 'test'
      ...
    # Subtest: should write no page and ask for the copy again when the markdown changed after the copy was made
    ok 6 - should write no page and ask for the copy again when the markdown changed after the copy was made
      ---
      duration_ms: 11.929121
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 7 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 12.889034
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 8 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 1.5366
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 9 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 430.619641
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 10 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 28.272657
      type: 'test'
      ...
    # Subtest: should say on stderr that no page was written and which copy to write when the copy is missing
    ok 11 - should say on stderr that no page was written and which copy to write when the copy is missing
      ---
      duration_ms: 38.126016
      type: 'test'
      ...
    1..11
ok 2 - page in the chosen language
  ---
  duration_ms: 538.030897
  type: 'suite'
  ...
# Sub
... [cut: the output was 37167 chars; the first and last 4000 are kept] ...
uld write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1469.13679
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1061.990214
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 735.166853
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 370.497493
      type: 'test'
      ...
    # Subtest: should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
    ok 5 - should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 1053.214966
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 482.499688
      type: 'test'
      ...
    1..6
ok 26 - verify review page
  ---
  duration_ms: 5176.063065
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 132.831943
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 80.304677
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 66.613696
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 374.819449
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 63.988783
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 209.510582
      type: 'test'
      ...
    # Subtest: should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
    ok 7 - should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 291.907353
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 83.343957
      type: 'test'
      ...
    1..8
ok 27 - zero-trust-review report page
  ---
  duration_ms: 1304.864329
  type: 'suite'
  ...
1..27
# tests 128
# suites 27
# pass 128
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11266.048949
```

## Flag
<!-- verify: written by verify.mjs; sha256:75157112cbe48d64 -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/branch-summary/language.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Flag
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.408055
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 1.497194
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 0.771886
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 3.689389
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 419.196471
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 29.696912
      type: 'test'
      ...
    # Subtest: should write no page and name the copy to write when the copy in the chosen language is not there
    ok 3 - should write no page and name the copy to write when the copy in the chosen language is not there
      ---
      duration_ms: 35.183102
      type: 'test'
      ...
    # Subtest: should remove the old english page when the copy in the chosen language is not there
    ok 4 - should remove the old english page when the copy in the chosen language is not there
      ---
      duration_ms: 7.881268
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 5 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 1.857698
      type: 'test'
      ...
    # Subtest: should write no page and ask for the copy again when the markdown changed after the copy was made
    ok 6 - should write no page and ask for the copy again when the markdown changed after the copy was made
      ---
      duration_ms: 10.051791
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 7 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 9.56826
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 8 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 29.276362
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 9 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 0.97033
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 10 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 6.197417
      type: 'test'
      ...
    # Subtest: should say on stderr that no page was written and which copy to write when the copy is missing
    ok 11 - should say on stderr that no page was written and which copy to write when the copy is missing
      ---
      duration_ms: 18.802654
      type: 'test'
      ...
    1..11
ok 2 - page in the chosen language
  ---
  duration_ms: 569.234687
  type: 'suite'
  ...
# S
... [cut: the output was 37179 chars; the first and last 4000 are kept] ...
 write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1297.696693
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1517.590784
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 777.548309
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 549.956965
      type: 'test'
      ...
    # Subtest: should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
    ok 5 - should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 1015.199127
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 850.455662
      type: 'test'
      ...
    1..6
ok 26 - verify review page
  ---
  duration_ms: 6011.258722
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 173.648608
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 90.569893
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 151.494326
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 505.749361
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 112.12228
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 271.760932
      type: 'test'
      ...
    # Subtest: should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
    ok 7 - should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 280.938839
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 103.141944
      type: 'test'
      ...
    1..8
ok 27 - zero-trust-review report page
  ---
  duration_ms: 1690.981144
  type: 'suite'
  ...
1..27
# tests 128
# suites 27
# pass 128
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11287.767841
```

## BadValue
<!-- verify: written by verify.mjs; sha256:c773977cb0dc7bf0 -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/branch-summary/language.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with BadValue
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 4.748583
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 3.498985
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 0.711339
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 9.936923
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 7.891638
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 11.579815
      type: 'test'
      ...
    # Subtest: should write no page and name the copy to write when the copy in the chosen language is not there
    ok 3 - should write no page and name the copy to write when the copy in the chosen language is not there
      ---
      duration_ms: 6.508466
      type: 'test'
      ...
    # Subtest: should remove the old english page when the copy in the chosen language is not there
    ok 4 - should remove the old english page when the copy in the chosen language is not there
      ---
      duration_ms: 9.189123
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 5 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 419.660494
      type: 'test'
      ...
    # Subtest: should write no page and ask for the copy again when the markdown changed after the copy was made
    ok 6 - should write no page and ask for the copy again when the markdown changed after the copy was made
      ---
      duration_ms: 5.81614
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 7 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 1.165626
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 8 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 5.059149
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 9 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 5.172124
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 10 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 5.437878
      type: 'test'
      ...
    # Subtest: should say on stderr that no page was written and which copy to write when the copy is missing
    ok 11 - should say on stderr that no page was written and which copy to write when the copy is missing
      ---
      duration_ms: 4.641864
      type: 'test'
      ...
    1..11
ok 2 - page in the chosen language
  ---
  duration_ms: 482.658482
  type: 'suite'
  ...
# Subt
... [cut: the output was 37162 chars; the first and last 4000 are kept] ...
d write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1316.395291
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1415.89935
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 805.757454
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 503.293107
      type: 'test'
      ...
    # Subtest: should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
    ok 5 - should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 1011.249597
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 891.618209
      type: 'test'
      ...
    1..6
ok 26 - verify review page
  ---
  duration_ms: 5945.414229
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 112.600199
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 123.332975
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 115.710256
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 447.827593
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 51.566679
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 140.609153
      type: 'test'
      ...
    # Subtest: should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
    ok 7 - should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 332.354738
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 99.028471
      type: 'test'
      ...
    1..8
ok 27 - zero-trust-review report page
  ---
  duration_ms: 1424.676385
  type: 'suite'
  ...
1..27
# tests 128
# suites 27
# pass 128
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11283.363424
```

## Fallback
<!-- verify: written by verify.mjs; sha256:3999e98ee1140f18 -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/branch-summary/language.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Fallback
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.403583
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 3.792595
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 0.532287
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 5.417078
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 8.672071
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 6.875807
      type: 'test'
      ...
    # Subtest: should write no page and name the copy to write when the copy in the chosen language is not there
    ok 3 - should write no page and name the copy to write when the copy in the chosen language is not there
      ---
      duration_ms: 5.860012
      type: 'test'
      ...
    # Subtest: should remove the old english page when the copy in the chosen language is not there
    ok 4 - should remove the old english page when the copy in the chosen language is not there
      ---
      duration_ms: 427.199393
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 5 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 2.20367
      type: 'test'
      ...
    # Subtest: should write no page and ask for the copy again when the markdown changed after the copy was made
    ok 6 - should write no page and ask for the copy again when the markdown changed after the copy was made
      ---
      duration_ms: 29.512753
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 7 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 17.358261
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 8 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 30.610039
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 9 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 13.593375
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 10 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 23.912116
      type: 'test'
      ...
    # Subtest: should say on stderr that no page was written and which copy to write when the copy is missing
    ok 11 - should say on stderr that no page was written and which copy to write when the copy is missing
      ---
      duration_ms: 22.279334
      type: 'test'
      ...
    1..11
ok 2 - page in the chosen language
  ---
  duration_ms: 588.735148
  type: 'suite'
  ...
#
... [cut: the output was 37177 chars; the first and last 4000 are kept] ...
uld write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 1509.015474
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1220.721165
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 703.512633
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 444.729208
      type: 'test'
      ...
    # Subtest: should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
    ok 5 - should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 1449.17226
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 271.654415
      type: 'test'
      ...
    1..6
ok 26 - verify review page
  ---
  duration_ms: 5600.099194
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 170.091639
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 90.603905
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 165.62826
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 262.055842
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 43.957405
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 306.403315
      type: 'test'
      ...
    # Subtest: should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
    ok 7 - should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 171.244614
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 47.942802
      type: 'test'
      ...
    1..8
ok 27 - zero-trust-review report page
  ---
  duration_ms: 1265.216262
  type: 'suite'
  ...
1..27
# tests 128
# suites 27
# pass 128
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11635.265882
```

## Labels
<!-- verify: written by verify.mjs; sha256:6771cac04b9ae926 -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/branch-summary/language.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Labels
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.449956
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 1.289066
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 0.501638
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 2.886788
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 7.221256
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 6.872941
      type: 'test'
      ...
    # Subtest: should write no page and name the copy to write when the copy in the chosen language is not there
    ok 3 - should write no page and name the copy to write when the copy in the chosen language is not there
      ---
      duration_ms: 0.596466
      type: 'test'
      ...
    # Subtest: should remove the old english page when the copy in the chosen language is not there
    ok 4 - should remove the old english page when the copy in the chosen language is not there
      ---
      duration_ms: 14.268714
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 5 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.6756
      type: 'test'
      ...
    # Subtest: should write no page and ask for the copy again when the markdown changed after the copy was made
    ok 6 - should write no page and ask for the copy again when the markdown changed after the copy was made
      ---
      duration_ms: 14.49374
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 7 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 2.57303
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 8 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 1.802889
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 9 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 4.401004
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 10 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 14.571286
      type: 'test'
      ...
    # Subtest: should say on stderr that no page was written and which copy to write when the copy is missing
    ok 11 - should say on stderr that no page was written and which copy to write when the copy is missing
      ---
      duration_ms: 1.345528
      type: 'test'
      ...
    1..11
ok 2 - page in the chosen language
  ---
  duration_ms: 69.449519
  type: 'suite'
  ...
# Subtest:
... [cut: the output was 37143 chars; the first and last 4000 are kept] ...
: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 694.236467
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 739.410715
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 865.250664
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 324.216397
      type: 'test'
      ...
    # Subtest: should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
    ok 5 - should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 703.045876
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 214.49622
      type: 'test'
      ...
    1..6
ok 26 - verify review page
  ---
  duration_ms: 3541.802749
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 154.705572
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 82.694755
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 91.895724
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 140.361852
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 103.432407
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 251.7865
      type: 'test'
      ...
    # Subtest: should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
    ok 7 - should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 220.149105
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 109.40167
      type: 'test'
      ...
    1..8
ok 27 - zero-trust-review report page
  ---
  duration_ms: 1163.979542
  type: 'suite'
  ...
1..27
# tests 128
# suites 27
# pass 128
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7300.842352
```

## AllSkills
<!-- verify: written by verify.mjs; sha256:1aca1e9042132244 -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/branch-summary/language.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with AllSkills
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.399321
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 1.303604
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 0.426914
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 2.873735
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 5.238221
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 2.134259
      type: 'test'
      ...
    # Subtest: should write no page and name the copy to write when the copy in the chosen language is not there
    ok 3 - should write no page and name the copy to write when the copy in the chosen language is not there
      ---
      duration_ms: 0.427838
      type: 'test'
      ...
    # Subtest: should remove the old english page when the copy in the chosen language is not there
    ok 4 - should remove the old english page when the copy in the chosen language is not there
      ---
      duration_ms: 0.740228
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 5 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.327402
      type: 'test'
      ...
    # Subtest: should write no page and ask for the copy again when the markdown changed after the copy was made
    ok 6 - should write no page and ask for the copy again when the markdown changed after the copy was made
      ---
      duration_ms: 2.052343
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 7 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 6.360507
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 8 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 5.250191
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 9 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 0.611434
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 10 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 4.830547
      type: 'test'
      ...
    # Subtest: should say on stderr that no page was written and which copy to write when the copy is missing
    ok 11 - should say on stderr that no page was written and which copy to write when the copy is missing
      ---
      duration_ms: 0.64882
      type: 'test'
      ...
    1..11
ok 2 - page in the chosen language
  ---
  duration_ms: 29.077904
  type: 'suite'
  ...
# Subtest:
... [cut: the output was 37146 chars; the first and last 4000 are kept] ...
 should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 712.989477
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 748.692792
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 917.841369
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 460.975801
      type: 'test'
      ...
    # Subtest: should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
    ok 5 - should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 647.07664
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 249.282433
      type: 'test'
      ...
    1..6
ok 26 - verify review page
  ---
  duration_ms: 3738.037406
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 117.657823
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 84.130315
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 87.569563
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 121.892571
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 76.186278
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 247.682742
      type: 'test'
      ...
    # Subtest: should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
    ok 7 - should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 178.606348
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 91.208938
      type: 'test'
      ...
    1..8
ok 27 - zero-trust-review report page
  ---
  duration_ms: 1006.485145
  type: 'suite'
  ...
1..27
# tests 128
# suites 27
# pass 128
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7117.382957
```

## Compat
<!-- verify: written by verify.mjs; sha256:bd9dedbef07c5a7a -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs lib/review-page/page.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/review-html.e2e.test.mjs skills/zero-trust-review/report-page.test.mjs skills/branch-summary/language.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Compat
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.451576
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 6.142431
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 0.552732
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 7.939089
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 13.63073
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 17.818236
      type: 'test'
      ...
    # Subtest: should write no page and name the copy to write when the copy in the chosen language is not there
    ok 3 - should write no page and name the copy to write when the copy in the chosen language is not there
      ---
      duration_ms: 0.904863
      type: 'test'
      ...
    # Subtest: should remove the old english page when the copy in the chosen language is not there
    ok 4 - should remove the old english page when the copy in the chosen language is not there
      ---
      duration_ms: 0.838296
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 5 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.749163
      type: 'test'
      ...
    # Subtest: should write no page and ask for the copy again when the markdown changed after the copy was made
    ok 6 - should write no page and ask for the copy again when the markdown changed after the copy was made
      ---
      duration_ms: 4.550527
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 7 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 1.028739
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 8 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 0.981723
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 9 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 0.983482
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 10 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 10.627136
      type: 'test'
      ...
    # Subtest: should say on stderr that no page was written and which copy to write when the copy is missing
    ok 11 - should say on stderr that no page was written and which copy to write when the copy is missing
      ---
      duration_ms: 1.93899
      type: 'test'
      ...
    1..11
ok 2 - page in the chosen language
  ---
  duration_ms: 54.589446
  type: 'suite'
  ...
# Subtes
... [cut: the output was 37143 chars; the first and last 4000 are kept] ...
t: should write the verify page into the run folder when run writes docs/verify
    ok 1 - should write the verify page into the run folder when run writes docs/verify
      ---
      duration_ms: 682.311914
      type: 'test'
      ...
    # Subtest: should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
    ok 2 - should write no page and add no field when VERIFY_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 795.772202
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without lib/review-page
    ok 3 - should warn and write no page when the skill is installed without lib/review-page
      ---
      duration_ms: 801.810921
      type: 'test'
      ...
    # Subtest: should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
    ok 4 - should stop with exit 2 when VERIFY_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 222.873503
      type: 'test'
      ...
    # Subtest: should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
    ok 5 - should exit 3 naming the thai copy with no page, then render the copy from the run folder, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 679.034918
      type: 'test'
      ...
    # Subtest: should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 6 - should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 200.948251
      type: 'test'
      ...
    1..6
ok 26 - verify review page
  ---
  duration_ms: 3383.853956
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 96.055092
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 121.225155
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 144.25036
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without lib/review-page
    ok 4 - should warn and exit 0 when the skill is installed without lib/review-page
      ---
      duration_ms: 88.733946
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 71.417152
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 183.878857
      type: 'test'
      ...
    # Subtest: should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
    ok 7 - should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 196.731183
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 62.315442
      type: 'test'
      ...
    1..8
ok 27 - zero-trust-review report page
  ---
  duration_ms: 979.196556
  type: 'suite'
  ...
1..27
# tests 128
# suites 27
# pass 128
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6919.83472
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
<!-- verify: written by verify.mjs; sha256:e72c82fd916c307e -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/7f4951727ca4c222be2e40b4416013deb2477ea5/check-runs (check "node 24 on ubuntu-latest (shard 1/2)")
result: pass
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/2)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/48280519623/job/148221540226
```

## BranchSum
<!-- verify: written by verify.mjs; sha256:7ac7f4c95af4f844 -->
env: cloud (local shell)
run: node --test skills/branch-summary/language.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with BranchSum
```
TAP version 13
# Subtest: branch-summary report language
    # Subtest: should exit 3, write no HTML and name report.th.md when REVIEW_PAGE_LANGUAGE is unset and there is no thai copy
    ok 1 - should exit 3, write no HTML and name report.th.md when REVIEW_PAGE_LANGUAGE is unset and there is no thai copy
      ---
      duration_ms: 69.051173
      type: 'test'
      ...
    # Subtest: should render the thai copy with lang th when REVIEW_PAGE_LANGUAGE is unset and report.th.md is there
    ok 2 - should render the thai copy with lang th when REVIEW_PAGE_LANGUAGE is unset and report.th.md is there
      ---
      duration_ms: 61.718628
      type: 'test'
      ...
    # Subtest: should exit 3 and remove the old page when the thai copy is older than the report
    ok 3 - should exit 3 and remove the old page when the thai copy is older than the report
      ---
      duration_ms: 130.264124
      type: 'test'
      ...
    # Subtest: should render the english report with lang en when REVIEW_PAGE_LANGUAGE is en
    ok 4 - should render the english report with lang en when REVIEW_PAGE_LANGUAGE is en
      ---
      duration_ms: 72.204003
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no HTML when REVIEW_PAGE_LANGUAGE is not a language code
    ok 5 - should exit 2 naming the fix and write no HTML when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 57.496306
      type: 'test'
      ...
    1..5
ok 1 - branch-summary report language
  ---
  duration_ms: 391.591323
  type: 'suite'
  ...
1..1
# tests 5
# suites 1
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 449.853973
```

## SkillDocs
<!-- verify: written by verify.mjs; sha256:55bf074189d6c984 -->
env: cloud (local shell)
run: node --test lib/review-page/language.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with SkillDocs
```
TAP version 13
# Subtest: page language flag
    # Subtest: should give th when REVIEW_PAGE_LANGUAGE is not set
    ok 1 - should give th when REVIEW_PAGE_LANGUAGE is not set
      ---
      duration_ms: 0.676299
      type: 'test'
      ...
    # Subtest: should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
    ok 2 - should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters
      ---
      duration_ms: 2.84063
      type: 'test'
      ...
    # Subtest: should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
    ok 3 - should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code
      ---
      duration_ms: 0.488066
      type: 'test'
      ...
    1..3
ok 1 - page language flag
  ---
  duration_ms: 4.817
  type: 'suite'
  ...
# Subtest: page in the chosen language
    # Subtest: should render the thai copy with thai labels when lang is th and the copy is there
    ok 1 - should render the thai copy with thai labels when lang is th and the copy is there
      ---
      duration_ms: 14.26288
      type: 'test'
      ...
    # Subtest: should render the english file with no warning when lang is en even when a thai copy is there
    ok 2 - should render the english file with no warning when lang is en even when a thai copy is there
      ---
      duration_ms: 5.734992
      type: 'test'
      ...
    # Subtest: should write no page and name the copy to write when the copy in the chosen language is not there
    ok 3 - should write no page and name the copy to write when the copy in the chosen language is not there
      ---
      duration_ms: 0.617146
      type: 'test'
      ...
    # Subtest: should remove the old english page when the copy in the chosen language is not there
    ok 4 - should remove the old english page when the copy in the chosen language is not there
      ---
      duration_ms: 5.377078
      type: 'test'
      ...
    # Subtest: should not take another language copy when the chosen copy is missing
    ok 5 - should not take another language copy when the chosen copy is missing
      ---
      duration_ms: 0.458434
      type: 'test'
      ...
    # Subtest: should write no page and ask for the copy again when the markdown changed after the copy was made
    ok 6 - should write no page and ask for the copy again when the markdown changed after the copy was made
      ---
      duration_ms: 3.843311
      type: 'test'
      ...
    # Subtest: should use english labels and the copy body when the language has no label set
    ok 7 - should use english labels and the copy body when the language has no label set
      ---
      duration_ms: 1.314739
      type: 'test'
      ...
    # Subtest: should keep the ADR 0025 rule of the only copy when no lang is given
    ok 8 - should keep the ADR 0025 rule of the only copy when no lang is given
      ---
      duration_ms: 1.019976
      type: 'test'
      ...
    # Subtest: should render the markdown itself with its labels and no warning when it is already written in the chosen language
    ok 9 - should render the markdown itself with its labels and no warning when it is already written in the chosen language
      ---
      duration_ms: 5.030992
      type: 'test'
      ...
    # Subtest: should leave the markdown and its copy byte for byte the same when pages are written in any language
    ok 10 - should leave the markdown and its copy byte for byte the same when pages are written in any language
      ---
      duration_ms: 7.937993
      type: 'test'
      ...
    # Subtest: should say on stderr that no page was written and which copy to write when the copy is missing
    ok 11 - should say on stderr that no page was written and which copy to write when the copy is missing
      ---
      duration_ms: 0.381509
      type: 'test'
      ...
    1..11
ok 2 - page in the chosen language
  ---
  duration_ms: 46.578402
  type: 'suite'
  ...
# Subtest: page language docs
    # Subtest: should tell the agent what exit 3 means and that the language does not follow the chat when a skill writes a page
    ok 1 - should tell the agent what exit 3 means and that the language does not follow the chat when a skill writes a page
      ---
      duration_ms: 0.276645
      type: 'test'
      ...
    # Subtest: should say that other documents stay english and no english stand-in page is written when the rule is read
    ok 2 - should say that other documents stay english and no english stand-in page is written when the rule is read
      ---
      duration_ms: 0.171975
      type: 'test'
      ...
    1..2
ok 3 - page language docs
  ---
  duration_ms: 0.534581
  type: 'suite'
  ...
1..3
# tests 16
# suites 3
# pass 16
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 176.521257
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:a1f560ce0f42c4ac -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| times Nut must ask for a Thai review page | 2 (2026-12-08, 2026-12-09) | 0 | Default, AllSkills | met |
