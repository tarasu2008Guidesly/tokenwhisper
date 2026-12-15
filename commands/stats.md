---
description: Show TokenWhisper note counts, trust ratings, and estimated token savings
---

# /tokenwhisper:stats

Summarize the current project's `.tokenwhisper/` memory health:

1. Count Markdown note files across `commands`, `rules`, `errors`, `decisions`, and `howto`.
2. Read `.tokenwhisper/.ratings.json` and `.tokenwhisper/.savings.json` if present.
3. Output a concise Markdown summary showing active notes per category, trusted notes, any `dead_end` notes needing review, and cumulative estimated token savings.
