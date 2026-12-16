---
name: tokenwhisper
description: Use the .tokenwhisper/ project memory brain to recall verified commands, rules, and error fixes before scanning raw repository files. Also use it in a chat with no project folder, when the saved notes or index.md are in project knowledge or uploaded to the conversation.
---

# TokenWhisper Memory Workflow

Follow this recall-first workflow whenever working in a project that contains a `.tokenwhisper/` folder (or when initializing one):

1. **Check the Super Brain map first**: Before reading multiple source, test, or configuration files for a recurring question (test commands, architecture conventions, setup steps, or known errors), read `.tokenwhisper/index.md`.
2. **Read only the matching note**: If `.tokenwhisper/index.md` lists a relevant entry under `commands/`, `rules/`, `errors/`, `decisions/`, or `howto/`, read that single note file instead of scanning the full repository.
3. **Graphify fallback**: If no saved note answers the question and `graphify-out/graph.json` exists in the project, inspect the code map before reading raw files across the codebase.
4. **Save verified discoveries**: When you resolve a recurring error, discover an important project command, or confirm a team convention, save a concise Markdown note under `.tokenwhisper/<category>/<slug>.md` and keep `.tokenwhisper/index.md` under 1500 tokens. Never store personal tokens, passwords, or private keys in notes.
5. **Track note reliability**: When a recalled note helps, record a `useful` rating in `.tokenwhisper/.ratings.json`; if a note is outdated or wrong, mark it `corrected` or `dead_end` and update or archive it.

## Working in a chat with no project folder

On claude.ai and in the mobile apps there is no repository, and nothing written during the
conversation survives it. Work from whatever the user has supplied instead, and never imply
that a note was stored:

6. **Find the notes**: look for `index.md` or `.tokenwhisper/` notes in the project knowledge
   of a Claude Project, or in a file the user attached to this conversation. If neither is
   there, say so in one line and answer normally.
7. **Recall the same way**: match the question against the map, then use only the matching
   note, exactly as steps 1 and 2 describe.
8. **Hand saves back to the user**: there is nowhere to write, so produce the note as a
   Markdown block with the category and filename it should take
   (`.tokenwhisper/<category>/<slug>.md`), and tell the user to commit it to their repository
   or add it to the project's knowledge so the next conversation can use it. Do not claim to
   have saved anything.
