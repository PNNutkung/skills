# Ignore node_modules and .DS_Store in git

**Branch**: `chore/gitignore-local-files` | **Base**: `origin/main` | **Files**: 1
**Why**: Local npm installs and macOS Finder files showed up in git status. _(source: commit 7976033)_
**Expected outcome**: not measurable: housekeeping change; no metric in any source.
**If we do nothing**: unknown: no PR body or issue; ask the author for the cost.
**How we know**: unknown: no test or check in any source; run `git status` after `npm install` and check that `node_modules/` is not listed.

This branch adds two patterns to `.gitignore`: `node_modules/` and `.DS_Store`. Git then ignores local npm installs and macOS Finder metadata files.

**Files**:
- `.gitignore`: adds `node_modules/` and `.DS_Store` below the existing `/graft/` and `__pycache__/` entries.
