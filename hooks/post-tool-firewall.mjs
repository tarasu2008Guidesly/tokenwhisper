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
  let retryCount = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    // Keep the first attempt's failure detail: it is usually the root cause.
    // Only collapse the repeats after it.
    if (/^Retry #\d+/.test(line)) {
      retryCount += 1;
      if (retryCount > 1) { inRetry = true; retriesCollapsed += 1; }
      continue;
    }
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

  // Never replace the output if condensing threw away every sign of what failed.
  // The original is gone once it is replaced, so a lossy pass is worse than a long log.
  const FAILURE = /(error|failed|failure|expected|received|assert|exception|\u2718|\u00d7)/i;
  const hadFailureDetail = lines.some((l) => FAILURE.test(l));
  const keptFailureDetail = kept.some((l) => FAILURE.test(l));
  if (hadFailureDetail && !keptFailureDetail) process.exit(0);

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

    // updatedToolOutput REPLACES the tool result Claude sees. additionalContext
    // only appends alongside the original, which would cost tokens instead of
    // saving them. The value must match the Bash output shape or Claude is given
    // the original result instead, so the other fields are carried over as they were.
    const original = (payload && typeof payload.tool_response === 'object' && payload.tool_response) || {};
    const banner = `[TokenWhisper Bash Firewall: condensed ${beforeTok} -> ${afterTok} tok (-${Math.round((saved / beforeTok) * 100)}%). Re-run the command to see the full output.]`;

    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PostToolUse',
          updatedToolOutput: {
            stdout: `${banner}\n${condensed}`,
            stderr: typeof original.stderr === 'string' ? original.stderr : '',
            interrupted: original.interrupted === true,
            isImage: original.isImage === true,
          },
        },
      }) + '\n'
    );
  }
});
