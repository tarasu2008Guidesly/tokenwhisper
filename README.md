# TokenWhisper — Local Project Memory Plugin for Claude

TokenWhisper helps Claude avoid repeatedly re-reading large repository files and verbose test logs by organizing verified project knowledge inside a compact `.tokenwhisper/` folder.

Built by [Whisper Studio](https://whisperstudio.pro).

## Install

```bash
/plugin install tokenwhisper --marketplace tarasu2008Guidesly/tokenwhisper
```

Or from your shell:

```bash
claude plugin marketplace add tarasu2008Guidesly/tokenwhisper
claude plugin install tokenwhisper@whisperstudio
```

Optional, for vector search and log condensing:

```bash
ollama pull nomic-embed-text
```

Without Ollama it falls back to keyword search.

## What Is Included

### Skills
- **tokenwhisper** (`skills/tokenwhisper/SKILL.md`) — Guides Claude to check `.tokenwhisper/index.md` first, read only the matching saved note, record verified fixes cleanly without secrets, and track note reliability.
- **log-firewall** (`skills/log-firewall/SKILL.md`) — Guides Claude to isolate the first root-cause failure in verbose test or CI output, skip repetitive retry traces, and capture resolved fixes in `.tokenwhisper/errors/`.

### Slash Commands
- `/tokenwhisper:brief` — Initialize or refresh `.tokenwhisper/index.md` under token budget.
- `/tokenwhisper:recall` — Look up a topic in `.tokenwhisper/` before scanning raw files.
- `/tokenwhisper:save` — Save a verified command, rule, error fix, decision, or how-to note.
- `/tokenwhisper:stats` — Summarize note counts, trust ratings, and estimated token savings.
- `/tokenwhisper:tidy` — Audit `.tokenwhisper/` for stale, duplicate, or `dead_end` notes.
- `/tokenwhisper:bench` — Output a Markdown token-savings table from current `.tokenwhisper/` notes.

## Folder Structure Created in Your Project

```text
.tokenwhisper/
  index.md        # Compact Super Brain map (under 1,500 tokens)
  commands/       # Verified build, test, and workflow commands
  rules/          # Project architecture and coding conventions
  errors/         # Known failures and confirmed root-cause fixes
  decisions/      # Architectural decisions and rationale
  howto/          # Step-by-step setup and troubleshooting guides
```

## License

MIT License — see `LICENSE`.
