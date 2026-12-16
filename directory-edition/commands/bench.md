---
description: Compute a Markdown token-savings benchmark table from current .tokenwhisper/ notes
---

# /tokenwhisper:bench

Generate a reproducible token-savings summary directly from the current workspace's `.tokenwhisper/` notes:

1. Measure each active Markdown note in `.tokenwhisper/` using the estimate `characters / 3.8` tokens, and compute the average note size.
2. Compare average recall size against typical multi-file discovery costs across 5 recurring workflows (project command lookup, recurring error fix, coding conventions check, verbose test failure triage, and architecture lookup).
3. Return a clean Markdown table listing each task, baseline tokens, TokenWhisper tokens, percentage reduction, and overall totals.
