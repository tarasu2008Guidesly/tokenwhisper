---
description: Show TokenWhisper token savings, note counts, and session metrics
---

# /tokenwhisper:stats

Read `.tokenwhisper/.savings.json`, `.tokenwhisper/.ratings.json`, and note files in `.tokenwhisper/`:
1. Summarize total active notes by category (`commands`, `rules`, `errors`, `decisions`, `howto`).
2. Show tokens saved this session and all-time from `.savings.json` (split between recall savings and Bash firewall savings when available).
3. List the top 3 highest-value notes and any notes flagged `dead_end`.
