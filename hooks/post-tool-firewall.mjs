#!/usr/bin/env node
// TokenWhisper v0.3.0 PostToolUse Bash Output Firewall
// Condenses verbose Playwright/CI/build logs and logs savings to .tokenwhisper/.savings.json.
import fs from 'node:fs';
import path from 'node:path';

let rawInput = '';
process.stdin.on('data', (chunk) => { rawInput += chunk; });
process.stdin.on('end', () => {
  let payload;
  try { payload = JSON.parse(rawInput); } catch { process.exit(0); }

  const toolOutput = typeof payload?.tool_response === 'string'
    ? payload.tool_response
    : payload?.tool_response?.stdout || '';
  if (!toolOutput || toolOutput.length < 600) process.exit(0);

  const clean = toolOutput.replace(/\u001b\[[0-9;]*m/g, '');
  const lines = clean.split('\n');
  const kept = [];
  const seen = new Set();
  let inRetry = false;
  let retriesCollapsed = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/^Retry #\d+/.test(line)) { inRetry = true; retriesCollapsed += 1; continue; }
    if (/^attachment #\d+/.test(line)) { inRetry = false; kept.push(line); continue; }
    if (inRetry) continue;
    if (/node_modules\//.test(line)) continue;
    if (/^(?:✓|PASS\s)/.test(line) && lines.length > 25) continue;
    if (/^(?:- scrolling into view|- done scrolling|- waiting for element to be visible|- element is visible|- attempting click)/.test(line)) continue;
    const norm = line.replace(/\s+/g, ' ');
    if (!seen.has(norm)) {
      seen.add(norm);
      kept.push(norm);
    }
  }

  if (retriesCollapsed > 0) {
    kept.push(`[TokenWhisper Firewall: collapsed ${retriesCollapsed} duplicate retry block(s) & node_modules frames]`);
  }

  const condensed = kept.join('\n');
  const beforeTok = Math.round(toolOutput.length / 3.8);
  const afterTok = Math.round(condensed.length / 3.8);
  const saved = beforeTok - afterTok;

  if (saved > 0 && saved / beforeTok >= 0.25) {
    const savingsFile = path.resolve(process.cwd(), '.tokenwhisper', '.savings.json');
    try {
      fs.mkdirSync(path.dirname(savingsFile), { recursive: true });
      const stats = fs.existsSync(savingsFile)
        ? JSON.parse(fs.readFileSync(savingsFile, 'utf8'))
        : { sessionSaved: 0, totalSaved: 0, firewallSaved: 0 };
      stats.sessionSaved = (stats.sessionSaved || 0) + saved;
      stats.totalSaved = (stats.totalSaved || 0) + saved;
      stats.firewallSaved = (stats.firewallSaved || 0) + saved;
      fs.writeFileSync(savingsFile, JSON.stringify(stats, null, 2), 'utf8');
    } catch { /* ignore */ }

    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PostToolUse',
          additionalContext: `[TokenWhisper Bash Firewall: condensed ${beforeTok} -> ${afterTok} tok (-${Math.round((saved / beforeTok) * 100)}%)]\n${condensed}`,
        },
      }) + '\n'
    );
  }
});
