---
description: Refresh or initialize the project's .tokenwhisper/index.md Super Brain map
---

# /tokenwhisper:brief

Rebuild or initialize the local Super Brain map for the current repository:
1. Check whether `.tokenwhisper/` exists; if not, create `.tokenwhisper/commands`, `rules`, `errors`, `decisions`, and `howto`.
2. Scan existing notes and key project configs (`package.json`, test runner config, and `graphify-out/graph.json` if present).
3. Save any missing high-value project commands or conventions via `save_note`, keeping `.tokenwhisper/index.md` under 1500 tokens.
4. Report the active note count and current Super Brain token footprint.
