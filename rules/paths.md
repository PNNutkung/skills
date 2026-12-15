# Paths

Compare two paths only after resolving both to their real paths.

- On macOS, `/tmp` and `/var` are links to `/private/...`. `git rev-parse --show-toplevel` and `realpathSync` print the real path. A cwd recorded by a tool, such as a Claude Code transcript or `process.cwd()` in a child process, may keep the linked one. <!-- rule: paths/macos-links -->
- When code checks whether one path is the same as another, or lies inside it, resolve both sides first, for example with `realpathSync`. Wrap the call in try/catch, because the path may no longer exist. <!-- rule: paths/realpath-compare -->
- When a test checks such a comparison, make it run through a linked folder: create a symlink to the real folder in a temp directory. Then the test fails on Linux too, not only on the macOS CI job. <!-- rule: paths/linked-test -->
- An in-process entry, `main(argv, { cwd })`, resolves its cwd with `realpathSync`, as a started process sees it, and keeps a test marked `// cwd: linked` beside it that runs it through a linked folder. `rules/checks/inproc-cwd.mjs` checks both in CI. <!-- rule: paths/inproc-cwd -->
- When code writes a file that a later trust check reads (owner, mode, not a symlink), pass an explicit mode such as `{ mode: 0o600 }`; the default follows the umask, which is 002 or 000 on some machines (WSL). Its test runs under umask 000 or checks the mode it wrote. <!-- rule: paths/explicit-mode -->

Found by the retro of the retro skill (2026-11-22): sessions in temp folders matched on Linux but not on macOS. Fixed in `skills/retro/sessions.mjs`.

Found again by the retro of issue #19 (2026-11-23): the in-process `mutate.mjs` main printed `/var/...` where the CLI printed `/private/var/...`, and macOS CI failed twice (fixed in b31ba12).

Found a third time by the retro of the verify skill (2026-11-25): `skills/verify/verify.mjs` compared the git repo root (real) with `VERIFY_CACHE_DIR` (linked), and only the macOS CI jobs failed (fixed in 8e01a32). Since then the ratchet rule `path-relative` (`.ratchet.json`) counts `relative(` calls per file: a new one stops the commit. Resolve both paths first, then raise the count with `node skills/retro/ratchet.mjs accept --rule path-relative --file <path> --reason "<why both sides are real paths>"`.

Found a fourth time by the retro of the reply-style rule (2026-11-26): `hooks/reply-style.mjs` compared `process.argv[1]` (`/var/...`) with `import.meta.url` (`/private/var/...`), so the hook did nothing on macOS CI (fixed in 69e43c2); `hooks/retro-collect.mjs` had the same compare. Since then `rules/checks/main-realpath.mjs` fails CI when a hook compares them without `realpathSync` on both sides.

Found a fifth and sixth time by the retro of PR #95 (2026-12-15): qa-sweep's snapshot and the kill stage's coverage paths compared a linked temp path with a real one, and only the macOS CI job failed (a1c9600, ca01223). Since then the Linux CI test job runs `node rules/checks/run-tests.mjs --linked-tmp`: TMPDIR is a symlink of a real temp folder, so every temp path is a linked one and such a compare fails on Linux too. Run the same locally before a push when you touch path code.

Found by the retro of dod open --resume (2026-12-03): `dod.mjs check` wrote `<slug>.md` with the umask's mode, so `open --resume` refused it on the WSL CI job (umask 000) only (fixed in cb3bfe0).
