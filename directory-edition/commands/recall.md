---
description: Search .tokenwhisper/index.md and open the best matching saved project note first
---

# /tokenwhisper:recall

Answer the user's question from local project memory before scanning raw files:

1. Read `.tokenwhisper/index.md` and match the user's topic against saved note titles and paths.
2. Open only the highest-relevance note file(s) from `.tokenwhisper/` and prefer notes with higher `useful` counts in `.tokenwhisper/.ratings.json`.
3. Present the recalled answer concisely and note the approximate tokens read compared to a typical multi-file repository scan (about 3,400 tokens).
4. If no note matches, let the user know and check `graphify-out/graph.json` if present before scanning raw files.

If this is a chat with no project folder, look for the notes in the Claude Project's knowledge or in a file attached to the conversation, and say so plainly if there are none.
