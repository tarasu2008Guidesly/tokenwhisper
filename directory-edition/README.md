# TokenWhisper

Local project memory for Claude. It keeps what you have already worked out as Markdown
notes inside your repository, and recalls the matching note instead of reading your files
again.

Everything stays in your project folder. Nothing is sent anywhere, and nothing runs on your
machine beyond the notes Claude reads and writes itself.

## What you get

- `/tokenwhisper:brief` - build or refresh `.tokenwhisper/index.md`, the map of every note
- `/tokenwhisper:recall` - answer from a saved note before scanning raw files
- `/tokenwhisper:save` - save a verified command, rule, error fix, decision or how-to
- `/tokenwhisper:stats` - note counts, trust ratings and estimated savings
- `/tokenwhisper:tidy` - find stale, duplicate, unused or dead-end notes
- `/tokenwhisper:bench` - a token-savings table built from your own notes

Two skills run on their own: one checks the notes before Claude scans the repository, and
one condenses long test or CI failure logs down to the first root cause.

## Your notes

```text
.tokenwhisper/
  index.md        map of every note, kept under 1,500 tokens
  commands/       verified build, test and workflow commands
  rules/          architecture and coding conventions
  errors/         known failures and their confirmed fixes
  decisions/      why something was done this way
  howto/          setup and troubleshooting guides
```

They are plain Markdown, so you can read, edit and commit them. Commit `.tokenwhisper/` to
share one memory with your team.

Start with `/tokenwhisper:brief` in a repository.

## Full edition

A version with a local MCP server, Ollama vector search, session hooks and an automatic log
firewall is in the same repository, installable with:

```bash
claude plugin marketplace add tarasu2008Guidesly/tokenwhisper
claude plugin install tokenwhisper@whisperstudio
```

MIT licensed. Built by [Whisper Studio](https://whisperstudio.pro).
