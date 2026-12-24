# Wiki

Notes that agents write for the next agent. Read [index.md](index.md) first, then only the pages that fit your work.

- **Topic page** (`<name>.md`): how a thing works now, what failed, the traps, the open work. One page for each topic, 6 KB at most.
- **Work note** (`log/<date>-<branch>.md`): what one branch did and what is left. One file for each branch, 2 KB at most.
- **Experiment page** (`experiments/<id>.md`): one try to improve a skill, with its result.

Rules:

- Write pages with the `wiki` skill (`wiki.mjs page`, `wiki.mjs note`), so the stamp and the index stay right.
- Give each paragraph and each list item of a topic page a source: a link to a file, a pull request, an issue or a commit.
- Update the page that is there. Do not add a second page on the same topic.
- One fact on each line. Use → for a result and ※ for a side note.
- Do not write private text: email addresses, keys, paths of a home folder, chat links.
- After a git conflict in `index.md`, run `wiki.mjs index`. In a page, keep the right text and remove the marks.
