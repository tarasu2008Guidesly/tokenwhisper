#!/usr/bin/env node
// TokenWhisper v0.3.0 Universal CLI (zero MCP schema cost for admin commands)
// Usage:
//   npx @whisperstudio/tokenwhisper install --claude-code | --cursor | --vscode | --windsurf | --codex | --gemini-cli | --claude-desktop
//   npx @whisperstudio/tokenwhisper bench
//   npx @whisperstudio/tokenwhisper ingest --from=testwhisper|ghostcoder|specwhisper --title="..."
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [cmd = 'install', ...rest] = process.argv.slice(2);
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverPath = path.join(rootDir, 'mcp-server.mjs');
const statusLinePath = path.join(rootDir, 'hooks', 'statusline.mjs');

if (cmd === 'bench') {
  execFileSync(process.execPath, [path.join(rootDir, 'bin', 'bench.mjs')], { stdio: 'inherit' });
  process.exit(0);
}

if (cmd === 'ingest') {
  const from = (rest.find((a) => a.startsWith('--from=')) || '--from=testwhisper').split('=')[1];
  const title = (rest.find((a) => a.startsWith('--title=')) || '--title=Whisper Studio capture').split('=')[1];
  const category = from === 'ghostcoder' ? 'rules' : from === 'testwhisper' ? 'errors' : 'howto';
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'capture';
  const outDir = path.resolve(process.cwd(), '.tokenwhisper', category);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, `${slug}.md`), `# ${title}\n\nCaptured from ${from} (Whisper Studio).\n`, 'utf8');
  fs.writeFileSync(path.resolve(process.cwd(), '.tokenwhisper', '.index-dirty'), new Date().toISOString(), 'utf8');
  console.log(`Ingested ${from} artifact into .tokenwhisper/${category}/${slug}.md`);
  process.exit(0);
}

const targetFlag = rest.find((a) => a.startsWith('--')) || '--claude-code';
const RULE_TEXT = [
  'Project notes are stored in .tokenwhisper/index.md.',
  'Before scanning multiple files or answering recurring project questions, call the tokenwhisper recall tool.',
  'If no note matches and graphify-out/graph.json exists, prefer graphify query.',
].join('\n');

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(`Wrote ${filePath}`);
}

if (targetFlag === '--cursor') {
  writeJson('.cursor/mcp.json', { mcpServers: { tokenwhisper: { command: 'node', args: [serverPath] } } });
  fs.mkdirSync('.cursor/rules', { recursive: true });
  fs.writeFileSync('.cursor/rules/tokenwhisper.mdc', `---\ndescription: Recall saved TokenWhisper notes before reading files\nalwaysApply: true\n---\n\n${RULE_TEXT}\n`);
} else if (targetFlag === '--vscode') {
  writeJson('.vscode/mcp.json', { servers: { tokenwhisper: { type: 'stdio', command: 'node', args: [serverPath] } } });
  fs.mkdirSync('.github', { recursive: true });
  fs.writeFileSync('.github/copilot-instructions.md', RULE_TEXT + '\n');
} else if (targetFlag === '--windsurf') {
  writeJson('.windsurf/mcp.json', { mcpServers: { tokenwhisper: { command: 'node', args: [serverPath] } } });
  fs.writeFileSync('.windsurfrules', RULE_TEXT + '\n');
} else if (targetFlag === '--codex') {
  fs.writeFileSync('AGENTS.md', `## TokenWhisper Memory\n\n${RULE_TEXT}\n`);
} else if (targetFlag === '--gemini-cli') {
  writeJson('.gemini/settings.json', { mcpServers: { tokenwhisper: { command: 'node', args: [serverPath] } } });
  fs.writeFileSync('GEMINI.md', `## TokenWhisper Memory\n\n${RULE_TEXT}\n`);
} else if (targetFlag === '--claude-desktop') {
  writeJson('claude_desktop_config.json', { mcpServers: { tokenwhisper: { command: 'node', args: [serverPath] } } });
} else {
  console.log('Install inside Claude Code (Marketplace Plugin):');
  console.log('  /plugin marketplace add tarasu2008Guidesly/tokenwhisper');
  console.log('  /plugin install tokenwhisper@whisperstudio');
  console.log('');
  console.log('Or test immediately in one session:');
  console.log('  claude --plugin-dir "' + rootDir + '"');
  console.log('');
  console.log('Optional: enable live cache-hit statusLine in Claude settings:');
  console.log(JSON.stringify({ statusLine: { type: 'command', command: `node "${statusLinePath}"` } }, null, 2));
}
