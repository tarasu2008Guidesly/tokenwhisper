# TokenWhisper v0.3.0 — Whisper Studio

Local-first 3-tool MCP memory server, **PostToolUse Bash output firewall**, **prompt-cache-safe Super Brain**, **SHA-256 disk-cached Ollama embeddings**, and **Claude Code cache-hit statusLine** for **seadwellers**.
Part of [Whisper Studio](https://whisperstudio.pro) alongside GhostCoder, testwhisper, and SpecWhisper.

## Quick Install (Claude Code)

```bash
/plugin marketplace add F:\tokenwhisper
/plugin install tokenwhisper@whisperstudio
```

Enable the live status bar with prompt cache-hit % in `~/.claude/settings.json`:
```json
{
  "statusLine": {
    "type": "command",
    "command": "node F:\\tokenwhisper\\hooks\\statusline.mjs"
  }
}
```

## Local Semantic Search (CPU-Friendly via Disk Cache)

```bash
ollama pull nomic-embed-text
```

Vectors are cached in `.tokenwhisper/.embeddings.json` by SHA-256 hash so unchanged notes are never re-embedded on recall.

## Reproducible Benchmark & Whisper Studio Bridge

```bash
npx tokenwhisper bench
npx tokenwhisper ingest --from=testwhisper --title="Healed checkout locator"
```
