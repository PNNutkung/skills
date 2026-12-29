brief: We add a CSV export to the report pages, because staff retype reports into Excel.

Q1: Over 10,000 rows?
matters: scope
source: the ticket does not say
doing: set what the export does with a big report
why: the code has no limit, and a big export can hang the server
gain: exports finish, and the user knows what a big report gives
(A) export all, streamed
  + nothing is lost
  - a long request can time out
(B) cap at 10,000 and warn
  ◆ **Limit**: the first 10,000 rows, newest first
  + fast and predictable
  - big reports get a partial file
recommended: B, a long request would time out

D1: Which encoding does the file get?
source: src/reports/export.ts:40
(A) UTF-8 with BOM
  ◆ Excel reads Thai text right
(B) UTF-8
  + 3 bytes smaller
decided: A, Excel shows Thai text wrong without the BOM

D2: Where does the export code go?
(A) src/reports/export/a-new-module-with-a-very-long-path-name-that-has-no-space-in-it.ts
(B) inside the page
decided: A, two pages call it
