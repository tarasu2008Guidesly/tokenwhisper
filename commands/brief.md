---
description: Initialize or refresh the project .tokenwhisper/index.md Super Brain map under token budget
---

# /tokenwhisper:brief

Initialize or rebuild the local Super Brain index for the current workspace:

1. Check whether `.tokenwhisper/` exists. If not, create `.tokenwhisper/commands`, `.tokenwhisper/rules`, `.tokenwhisper/errors`, `.tokenwhisper/decisions`, and `.tokenwhisper/howto`.
2. Inspect existing Markdown notes in `.tokenwhisper/` and key project documentation files to identify high-value commands, rules, and known error fixes.
3. Write or refresh `.tokenwhisper/index.md` as a compact directory of one-line links grouped by category, keeping the full map under 1500 tokens.
4. Report the active note count per category and the approximate token size of `.tokenwhisper/index.md`.
