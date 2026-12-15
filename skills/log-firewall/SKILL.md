---
name: log-firewall
description: Condense verbose test, build, and CI failure logs by focusing on the first root-cause failure and deduplicating repeated retry traces.
---

# TokenWhisper Log Triage Workflow

When analyzing verbose test runner, Playwright, CI, or build output:

1. **Isolate the first failure**: Identify the first failing assertion, error message, and project source file line rather than repeating passing test lines or subsequent retry blocks.
2. **Ignore noise frames**: Skip repetitive internal framework stack frames, scroll/actionability boilerplate, and duplicate retry logs when summarizing the error.
3. **Capture the verified fix**: Once a recurring failure is fixed, save a compact root-cause and fix note under `.tokenwhisper/errors/` so future sessions resolve it in one read instead of re-debugging full logs.
