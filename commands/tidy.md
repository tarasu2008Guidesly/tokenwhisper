---
description: Audit .tokenwhisper/ for stale, duplicate, unused, or dead-end notes
---

# /tokenwhisper:tidy

Audit the project's `.tokenwhisper/` folder to keep the Super Brain lean:
1. Inspect every markdown file in `.tokenwhisper/` and check `git status` / recent `git log` to flag notes referencing changed files.
2. Identify overlapping near-duplicate notes that should be merged.
3. Flag any notes rated `dead_end` or unused for 60+ days and ask the user which ones to archive or update.
