#!/usr/bin/env node
// TokenWhisper v0.3.0 PreToolUse Reminder Hook (Graphify-inspired factual reminder, 5/session cap)
import fs from 'node:fs';
import path from 'node:path';

let rawInput = '';
process.stdin.on('data', (chunk) => { rawInput += chunk; });
process.stdin.on('end', () => {
  let payload = {};
  try { payload = JSON.parse(rawInput || '{}'); } catch { /* ignore */ }

  const BRAIN_INDEX = path.resolve(process.cwd(), '.tokenwhisper', 'index.md');
  const STATE_FILE = path.resolve(process.cwd(), '.tokenwhisper', '.hook-state.json');
  const MAX_REMINDERS = 5;

  if (!fs.existsSync(BRAIN_INDEX)) process.exit(0);

  const sessionId = typeof payload?.session_id === 'string' ? payload.session_id : 'default';
  let state = { count: 0, sessionId };
  try {
    const prev = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    if (prev.sessionId === sessionId) state = prev;
  } catch { /* fresh session */ }

  if (state.count >= MAX_REMINDERS) process.exit(0);

  state.count += 1;
  fs.writeFileSync(STATE_FILE, JSON.stringify(state), 'utf8');

  const hasGraph = fs.existsSync(path.resolve(process.cwd(), 'graphify-out', 'graph.json'));
  const note = hasGraph
    ? 'Saved project notes exist in .tokenwhisper/index.md and a Graphify code map exists. Calling TokenWhisper recall or graphify query uses fewer tokens than scanning raw files.'
    : 'Saved project notes exist in .tokenwhisper/index.md. Calling TokenWhisper recall first uses fewer tokens than reading raw files.';

  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        additionalContext: note,
      },
    }) + '\n'
  );
});
