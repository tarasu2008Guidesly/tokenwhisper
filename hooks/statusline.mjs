#!/usr/bin/env node
// TokenWhisper v0.3.0 Claude Code statusLine Script
// Add to ~/.claude/settings.json: { "statusLine": { "type": "command", "command": "node F:\\tokenwhisper\\hooks\\statusline.mjs" } }
import fs from 'node:fs';
import path from 'node:path';

let stdinData = '';
process.stdin.on('data', (c) => { stdinData += c; });
process.stdin.on('end', () => {
  let ctx = {};
  try { ctx = JSON.parse(stdinData || '{}'); } catch { /* ignore */ }

  const brainDir = path.resolve(process.cwd(), '.tokenwhisper');
  const categories = ['commands', 'rules', 'errors', 'decisions', 'howto'];
  let noteCount = 0;
  for (const cat of categories) {
    const dir = path.join(brainDir, cat);
    if (fs.existsSync(dir)) {
      noteCount += fs.readdirSync(dir).filter((f) => f.endsWith('.md')).length;
    }
  }

  let saved = 0;
  try {
    const s = JSON.parse(fs.readFileSync(path.join(brainDir, '.savings.json'), 'utf8'));
    saved = s.sessionSaved || 0;
  } catch { /* ignore */ }

  // Read Claude Code session usage + prompt cache hit rate from statusLine JSON or latest .jsonl turn
  const usage = ctx?.context_window?.current_usage || {};
  const inputTok = Number(usage.input_tokens || 0);
  const cacheRead = Number(usage.cache_read_input_tokens || 0);
  const cacheCreate = Number(usage.cache_creation_input_tokens || 0);
  const used = inputTok + cacheRead + cacheCreate;
  const cacheHitPct = used > 0 ? Math.round((cacheRead / used) * 100) : 0;

  const fmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));
  process.stdout.write(
    `Brain ${noteCount} notes · ${fmt(used)} used · ${fmt(saved)} saved · ${cacheHitPct}% cache hit`
  );
});
