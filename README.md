# TokenWhisper v0.3.0 — Native Claude Code Plugin (Whisper Studio)

Local-first 3-tool MCP memory server (`.mcp.json`), **PostToolUse Bash output firewall** (`hooks/hooks.json`), **prompt-cache-safe Super Brain**, **native slash commands** (`/tokenwhisper:brief`, `/tokenwhisper:stats`, `/tokenwhisper:tidy`, `/tokenwhisper:bench`), **SHA-256 disk-cached Ollama embeddings**, and **Claude Code cache-hit statusLine**.
Part of [Whisper Studio](https://whisperstudio.pro) alongside GhostCoder, testwhisper, and SpecWhisper.

## Install as a Native Claude Code Plugin (Node 18+)

### Option 1 — Install from GitHub Marketplace
```bash
/plugin marketplace add tarasu2008Guidesly/tokenwhisper
/plugin install tokenwhisper@whisperstudio
```

### Option 2 — Install from Local Folder
Unzip this package (for example to `F:\tokenwhisper`), then run inside Claude Code:
```bash
/plugin marketplace add F:\tokenwhisper
/plugin install tokenwhisper@whisperstudio
```

### Option 3 — Instant Single-Session Test (No Marketplace Needed)
```bash
claude --plugin-dir F:\tokenwhisper
```

### Live Status Bar with Prompt Cache-Hit %
Add to your Claude Code user settings:
```json
{
  "statusLine": {
    "type": "command",
    "command": "node F:\\tokenwhisper\\hooks\\statusline.mjs"
  }
}
```

## Included Slash Commands
- `/tokenwhisper:brief` — Build or refresh `.tokenwhisper/index.md`
- `/tokenwhisper:stats` — Show token savings & note metrics
- `/tokenwhisper:tidy` — Audit stale, duplicate, or dead-end notes
- `/tokenwhisper:bench` — Print reproducible benchmark table

## Local Semantic Search (CPU-Friendly via Disk Cache)

```bash
ollama pull nomic-embed-text
```

Vectors are cached in `.tokenwhisper/.embeddings.json` by SHA-256 hash so unchanged notes are never re-embedded on recall.

## Reproducible Benchmark & Whisper Studio Bridge

```bash
npx @whisperstudio/tokenwhisper bench
npx @whisperstudio/tokenwhisper ingest --from=testwhisper --title="Healed checkout locator"
```
