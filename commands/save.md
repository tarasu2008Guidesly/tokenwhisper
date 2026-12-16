---
description: Save a verified command, rule, error fix, decision, or how-to into .tokenwhisper/
---

# /tokenwhisper:save

Capture a concise, reusable note in local project memory:

1. Verify the content contains no secrets, passwords, or private keys. If any sensitive string is present, stop and ask the user to redact it first.
2. Choose the best category (`commands`, `rules`, `errors`, `decisions`, or `howto`) and a short kebab-case filename slug.
3. Write the Markdown note to `.tokenwhisper/<category>/<slug>.md` with a clear title heading, verified steps or rules, and relevant file references.
4. Add or update its one-line link in `.tokenwhisper/index.md` while keeping the map under 1500 tokens.

If this is a chat with no project folder, there is nowhere to write: output the note as a Markdown block with the path it should take, and ask the user to commit it to their repository. Do not say it was saved.
