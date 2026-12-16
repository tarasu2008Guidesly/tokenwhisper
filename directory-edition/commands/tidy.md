---
description: Audit .tokenwhisper/ for stale, duplicate, unused, or dead-end notes
---

# /tokenwhisper:tidy

Audit the project's `.tokenwhisper/` folder to keep the Super Brain lean and accurate:

1. Inspect every Markdown file in `.tokenwhisper/` and verify whether the files or rules it references still match the current workspace.
2. Identify overlapping or duplicate notes that should be merged into a single canonical note.
3. Flag any notes marked `dead_end` in `.tokenwhisper/.ratings.json` or clearly outdated, and ask the user which entries to update, merge, or archive.
