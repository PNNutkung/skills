# Wiki

For a repo with `docs/wiki/`. The `wiki` skill has the steps ([ADR 0038](../docs/adr/0038-llm-wiki.md)).

- Before you start work, read `docs/wiki/index.md` and the pages that cover your files (`wiki.mjs find <file>...`). This is also for work outside dev-workflow. <!-- rule: wiki/read-first -->
- Before you push code, write the work note of the branch (`wiki.mjs note`). Write what the next agent cannot see in the code: what failed, and the next step. <!-- rule: wiki/note-before-push -->
- When you learn something that the next agent needs, update the topic page and link the source. Do not add a second page on the same topic. <!-- rule: wiki/update-page -->
- Give each paragraph and list item of a topic page a source that proves it: a file, a pull request, an issue or a commit. <!-- rule: wiki/source -->
- Do not write private text in the wiki: email addresses, keys, a path of a home folder or of project files, chat links. <!-- rule: wiki/no-private -->
- In a repo with no wiki, ask the user once before you make one, and save a no with `wiki.mjs decline`. <!-- rule: wiki/ask-once -->
