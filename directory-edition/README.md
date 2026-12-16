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

## In chat

claude.ai and the mobile apps have no repository, and nothing written during a conversation
survives it, so there is nowhere to keep notes. TokenWhisper still recalls from notes you
supply: add your `.tokenwhisper/` notes or `index.md` to a Claude Project's knowledge, or
attach them to the conversation, and the recall workflow runs against those. When you save,
it hands you the note as Markdown with the path it belongs at, for you to commit yourself.

Nothing is uploaded anywhere and no account is involved. The full automation - session
loading, the log firewall, vector search - needs Claude Code or Cowork.

## Full edition

A version with a local MCP server, Ollama vector search, session hooks and an automatic log
firewall is in the same repository, installable with:

```bash
claude plugin marketplace add tarasu2008Guidesly/tokenwhisper
claude plugin install tokenwhisper@whisperstudio
```

MIT licensed. Built by [Whisper Studio](https://whisperstudio.pro).
