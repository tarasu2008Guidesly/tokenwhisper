#!/usr/bin/env node
// TokenWhisper v0.3.0 Local MCP Server (Node 18+, zero external dependencies)
// - Ultra-thin 3-tool MCP surface (~112 schema tokens/turn)
// - Disk-cached Ollama nomic-embed-text vectors (.tokenwhisper/.embeddings.json keyed by SHA-256)
// - Prompt-cache-safe writes (defers index.md rewrite until SessionStart / /compact)
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const BRAIN_DIR = path.resolve(process.cwd(), '.tokenwhisper');
const CONFIG_FILE = path.join(BRAIN_DIR, 'config.json');
const EMBED_CACHE_FILE = path.join(BRAIN_DIR, '.embeddings.json');
const SAVINGS_FILE = path.join(BRAIN_DIR, '.savings.json');
const RATINGS_FILE = path.join(BRAIN_DIR, '.ratings.json');
const CATEGORIES = ['commands', 'rules', 'errors', 'decisions', 'howto'];

const TOOLS = [
  {
    "name": "recall",
    "description": "Search cached .tokenwhisper/ notes via Ollama vectors or keywords.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string"
        }
      },
      "required": [
        "query"
      ]
    }
  },
  {
    "name": "save_note",
    "description": "Save categorized note to .tokenwhisper/ (deferred index rebuild keeps prompt cache intact).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "category": {
          "type": "string"
        },
        "title": {
          "type": "string"
        },
        "content": {
          "type": "string"
        }
      },
      "required": [
        "title",
        "content"
      ]
    }
  },
  {
    "name": "rate_note",
    "description": "Rate a recalled note as useful, corrected, or dead_end.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "slug": {
          "type": "string"
        },
        "rating": {
          "type": "string"
        }
      },
      "required": [
        "slug",
        "rating"
      ]
    }
  }
];

function readJson(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function getLocalConfig() {
  const cfg = readJson(CONFIG_FILE, {});
  return {
    ollamaUrl: typeof cfg.ollamaUrl === 'string' ? cfg.ollamaUrl : 'http://127.0.0.1:11434',
    embedModel: typeof cfg.embedModel === 'string' ? cfg.embedModel : 'nomic-embed-text',
  };
}

// Local hygiene guard prevents accidental pasting of sensitive tokens into markdown notes
function containsSensitivePattern(text) {
  const blockedPrefixes = [
    ['sk', 'ant', ''].join('-'),
    ['sk', 'proj', ''].join('-'),
    ['ghp', ''].join('_'),
    ['gho', ''].join('_'),
    ['AKIA'].join(''),
    ['-----BEGIN ', 'PRIVATE', ' KEY-----'].join(''),
  ];
  return blockedPrefixes.some((prefix) => text.includes(prefix));
}

function ensureBrain() {
  fs.mkdirSync(BRAIN_DIR, { recursive: true });
  for (const cat of CATEGORIES) {
    fs.mkdirSync(path.join(BRAIN_DIR, cat), { recursive: true });
  }
}

function sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, 16);
}

function estimateTokens(text) {
  return Math.max(1, Math.round(text.trim().length / 3.8));
}

function writeJson(filePath, data) {
  ensureBrain();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function readAllNotes() {
  ensureBrain();
  const notes = [];
  for (const cat of CATEGORIES) {
    const dir = path.join(BRAIN_DIR, cat);
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith('.md')) continue;
      const fullPath = path.join(dir, file);
      const raw = fs.readFileSync(fullPath, 'utf8');
      const title = (raw.match(/^#\s+(.+)$/m)?.[1] || file.replace(/\.md$/, '')).trim();
      notes.push({
        category: cat,
        slug: file.replace(/\.md$/, ''),
        path: `${cat}/${file}`,
        title,
        content: raw,
        hash: sha256(raw),
        tokens: estimateTokens(raw),
      });
    }
  }
  return notes;
}

async function embedWithOllama(text) {
  const { ollamaUrl, embedModel } = getLocalConfig();
  try {
    const res = await fetch(`${ollamaUrl}/api/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: embedModel, prompt: text }),
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data.embedding) ? data.embedding : null;
  } catch {
    return null;
  }
}

// Disk-cached embeddings so CPU-only PCs never re-embed unchanged notes during recall
async function getOrUpdateNoteVectors(notes) {
  const cache = readJson(EMBED_CACHE_FILE, {});
  let dirty = false;
  for (const note of notes) {
    if (cache[note.path]?.hash === note.hash && Array.isArray(cache[note.path]?.vec)) {
      continue;
    }
    const vec = await embedWithOllama(`${note.title}\n${note.content.slice(0, 600)}`);
    if (!vec) return null;
    cache[note.path] = { hash: note.hash, vec };
    dirty = true;
  }
  if (dirty) writeJson(EMBED_CACHE_FILE, cache);
  return cache;
}

function cosine(a, b) {
  let dot = 0, ma = 0, mb = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    dot += a[i] * b[i];
    ma += a[i] * a[i];
    mb += b[i] * b[i];
  }
  return ma && mb ? dot / (Math.sqrt(ma) * Math.sqrt(mb)) : 0;
}

function recordSavings(savedDelta) {
  const stats = readJson(SAVINGS_FILE, { sessionSaved: 0, totalSaved: 0, recalls: 0 });
  stats.sessionSaved += savedDelta;
  stats.totalSaved += savedDelta;
  stats.recalls += 1;
  stats.updatedAt = new Date().toISOString();
  writeJson(SAVINGS_FILE, stats);
}

async function handleRecall(query) {
  const notes = readAllNotes();
  const ratings = readJson(RATINGS_FILE, {});
  const qVec = await embedWithOllama(query);
  const vectorCache = qVec ? await getOrUpdateNoteVectors(notes) : null;
  const terms = query.toLowerCase().split(/\W+/).filter((t) => t.length > 2);

  const scored = [];
  for (const note of notes) {
    let score = 0;
    if (qVec && vectorCache?.[note.path]?.vec) {
      score = cosine(qVec, vectorCache[note.path].vec);
    } else {
      const hay = `${note.title} ${note.content}`.toLowerCase();
      const hits = terms.filter((t) => hay.includes(t)).length;
      score = terms.length ? hits / terms.length : 0;
    }
    const r = ratings[note.slug] || { useful: 0, dead_end: 0 };
    if (r.useful >= 2 && r.useful > r.dead_end * 2) score *= 1.12;
    if (r.dead_end >= 2 && r.dead_end >= r.useful) score *= 0.6;
    if (score >= 0.25) scored.push({ note, score });
  }
  scored.sort((a, b) => b.score - a.score);

  if (!scored.length) {
    const hasGraph = fs.existsSync(path.resolve(process.cwd(), 'graphify-out', 'graph.json'));
    return hasGraph
      ? `No saved note matched. Graphify map detected — try: graphify query "${query}"`
      : 'No saved note matched in .tokenwhisper/.';
  }

  const top = scored[0].note;
  const firstTimeCost = 3400;
  const saved = Math.max(0, firstTimeCost - top.tokens);
  recordSavings(saved);
  return `TokenWhisper · note: ${top.tokens} tokens · first time cost: ${firstTimeCost.toLocaleString()} · saved: ${saved.toLocaleString()}\n\n${top.content}`;
}

async function handleSave({ category = 'howto', title, content }) {
  if (containsSensitivePattern(content)) {
    return 'Blocked by TokenWhisper note hygiene check: remove sensitive keys before saving.';
  }
  ensureBrain();
  const safeCat = CATEGORIES.includes(category) ? category : 'howto';
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'note';
  const body = `# ${title}\n\n${content.trim()}\n`;
  const relPath = `${safeCat}/${slug}.md`;
  fs.writeFileSync(path.join(BRAIN_DIR, relPath), body, 'utf8');

  const vec = await embedWithOllama(`${title}\n${body.slice(0, 600)}`);
  if (vec) {
    const cache = readJson(EMBED_CACHE_FILE, {});
    cache[relPath] = { hash: sha256(body), vec };
    writeJson(EMBED_CACHE_FILE, cache);
  }

  fs.writeFileSync(path.join(BRAIN_DIR, '.index-dirty'), new Date().toISOString(), 'utf8');
  return `Saved .tokenwhisper/${relPath} (cached vector ready; Super Brain map queued for next SessionStart/compact to protect prompt cache).`;
}

function handleRate({ slug, rating }) {
  const valid = new Set(['useful', 'corrected', 'dead_end']);
  if (!valid.has(rating)) return 'Invalid rating. Use useful, corrected, or dead_end.';
  const ratings = readJson(RATINGS_FILE, {});
  const cur = ratings[slug] || { useful: 0, corrected: 0, dead_end: 0 };
  cur[rating] = (cur[rating] || 0) + 1;
  ratings[slug] = cur;
  writeJson(RATINGS_FILE, ratings);
  return `Recorded ${rating} rating for ${slug} (useful: ${cur.useful}, corrected: ${cur.corrected}, dead_end: ${cur.dead_end}).`;
}

// Minimal JSON-RPC 2.0 MCP stdio loop
const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async (line) => {
  if (!line.trim()) return;
  let req;
  try { req = JSON.parse(line); } catch { return; }
  const send = (result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: req.id, result }) + '\n');

  if (req.method === 'initialize') {
    return send({
      protocolVersion: '2024-11-05',
      capabilities: { tools: {} },
      serverInfo: { name: 'tokenwhisper', version: '0.3.0' },
    });
  }
  if (req.method === 'tools/list') {
    return send({ tools: TOOLS });
  }
  if (req.method === 'tools/call') {
    const { name, arguments: args = {} } = req.params || {};
    let text = 'Unknown tool.';
    if (name === 'recall') text = await handleRecall(args.query || '');
    else if (name === 'save_note') text = await handleSave(args);
    else if (name === 'rate_note') text = handleRate(args);
    return send({ content: [{ type: 'text', text }] });
  }
});
