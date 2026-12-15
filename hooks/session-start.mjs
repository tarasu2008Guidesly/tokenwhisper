#!/usr/bin/env node
// TokenWhisper v0.3.0 SessionStart Hook — Prompt-Cache-Safe Super Brain Compiler
// Rebuilds .tokenwhisper/index.md ONCE at session start (or after /compact), never mid-session.
import fs from 'node:fs';
import path from 'node:path';

let rawInput = '';
process.stdin.on('data', (chunk) => { rawInput += chunk; });
process.stdin.on('end', () => {
  let payload = {};
  try { payload = JSON.parse(rawInput || '{}'); } catch { /* ignore */ }

  const BRAIN_DIR = path.resolve(process.cwd(), '.tokenwhisper');
  const DIRTY_FLAG = path.join(BRAIN_DIR, '.index-dirty');
  const INDEX_FILE = path.join(BRAIN_DIR, 'index.md');
  const CATEGORIES = ['commands', 'rules', 'errors', 'decisions', 'howto'];

  if (!fs.existsSync(BRAIN_DIR)) process.exit(0);

  if (fs.existsSync(DIRTY_FLAG) || !fs.existsSync(INDEX_FILE)) {
    const lines = [
      `# Super Brain — ${path.basename(process.cwd())}`,
      `Snapshot: ${new Date().toISOString().slice(0, 10)} · Cap: 1500 tokens`,
      '',
    ];
    for (const cat of CATEGORIES) {
      const dir = path.join(BRAIN_DIR, cat);
      if (!fs.existsSync(dir)) continue;
      const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));
      if (!files.length) continue;
      lines.push(`## ${cat} (${files.length})`);
      for (const file of files) {
        const raw = fs.readFileSync(path.join(dir, file), 'utf8');
        const title = (raw.match(/^#\s+(.+)$/m)?.[1] || file.replace(/\.md$/, '')).trim();
        lines.push(`- ${title} -> ${cat}/${file}`);
      }
      lines.push('');
    }
    fs.writeFileSync(INDEX_FILE, lines.join('\n').trim() + '\n', 'utf8');
    if (fs.existsSync(DIRTY_FLAG)) fs.unlinkSync(DIRTY_FLAG);
  }

  const sessionId = typeof payload?.session_id === 'string' ? payload.session_id : 'default';
  fs.writeFileSync(
    path.join(BRAIN_DIR, '.hook-state.json'),
    JSON.stringify({ count: 0, sessionId }),
    'utf8'
  );

  const snapshot = fs.readFileSync(INDEX_FILE, 'utf8').trim();
  if (snapshot) {
    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'SessionStart',
          additionalContext: snapshot,
        },
      }) + '\n'
    );
  }
});
