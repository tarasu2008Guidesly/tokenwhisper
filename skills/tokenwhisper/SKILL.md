---
name: tokenwhisper
description: Use TokenWhisper local project memory (.tokenwhisper/) to recall verified commands, rules, and error fixes before scanning raw repository files.
---

# TokenWhisper Memory Workflow

1. **Recall first**: Before reading multiple source, fixture, or config files for a recurring question (test commands, POM rules, setup steps, known errors), call the `tokenwhisper` MCP tool `recall`.
2. **Graphify fallback**: If `recall` returns no match and `graphify-out/graph.json` exists, query the code map with `graphify query "<question>"` before grepping raw files.
3. **Save verified fixes**: When you solve a non-trivial bug, discover a project-specific command, or establish a rule, call `save_note` with a concise summary (keep notes free of credentials or personal tokens).
4. **Rate notes honestly**: After using a recalled note, call `rate_note` (`useful`, `corrected`, or `dead_end`) so reliable notes earn Trusted status and broken workarounds stop wasting turns.
