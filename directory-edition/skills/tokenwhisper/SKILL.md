---
name: tokenwhisper
description: Use the local .tokenwhisper/ project memory brain to recall verified commands, rules, and error fixes before scanning raw repository files.
---

# TokenWhisper Memory Workflow

Follow this recall-first workflow whenever working in a project that contains a `.tokenwhisper/` folder (or when initializing one):

1. **Check the Super Brain map first**: Before reading multiple source, test, or configuration files for a recurring question (test commands, architecture conventions, setup steps, or known errors), read `.tokenwhisper/index.md`.
2. **Read only the matching note**: If `.tokenwhisper/index.md` lists a relevant entry under `commands/`, `rules/`, `errors/`, `decisions/`, or `howto/`, read that single note file instead of scanning the full repository.
3. **Graphify fallback**: If no saved note answers the question and `graphify-out/graph.json` exists in the project, inspect the code map before reading raw files across the codebase.
4. **Save verified discoveries**: When you resolve a recurring error, discover an important project command, or confirm a team convention, save a concise Markdown note under `.tokenwhisper/<category>/<slug>.md` and keep `.tokenwhisper/index.md` under 1500 tokens. Never store personal tokens, passwords, or private keys in notes.
5. **Track note reliability**: When a recalled note helps, record a `useful` rating in `.tokenwhisper/.ratings.json`; if a note is outdated or wrong, mark it `corrected` or `dead_end` and update or archive it.
