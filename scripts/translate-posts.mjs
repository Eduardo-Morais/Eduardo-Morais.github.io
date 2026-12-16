import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = join(__dirname, '..');
const PT_DIR = join(ROOT_DIR, 'src', 'content', 'blog', 'pt-br');
const EN_DIR = join(ROOT_DIR, 'src', 'content', 'blog', 'en');
const CACHE_DIR = join(ROOT_DIR, '.translation-cache');
const CACHE_FILE = join(CACHE_DIR, 'en.json');

export function computeHash(content) {
  return createHash('sha256').update(content, 'utf8').digest('hex').slice(0, 16);
}

function unquoteYamlString(raw) {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    const inner = trimmed.slice(1, -1);
    if (trimmed.startsWith('"')) {
      return inner
        .replace(/\\"/g, '"')
        .replace(/\\n/g, '\n')
        .replace(/\\\\/g, '\\');
    }
    return inner.replace(/''/g, "'");
  }
  return trimmed;
}

function quoteYamlString(str) {
  const safe = String(str ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, ' ');
  return `"${safe}"`;
}

function parseInlineArray(raw) {
  const inner = raw.slice(1, -1).trim();
  if (!inner) return [];
  const items = [];
  let current = '';
  let quote = null;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (quote) {
      if (ch === quote && inner[i - 1] !== '\\') {
        quote = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ',') {
      const val = unquoteYamlString(current);
      if (val) items.push(val);
      current = '';
    } else {
      current += ch;
    }
  }
  const tail = unquoteYamlString(current);
  if (tail) items.push(tail);
  return items;
}

export function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error('Markdown file is missing valid YAML frontmatter.');
  }

  const [, rawFm, body] = match;
  const data = {};
  const lines = rawFm.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;

    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!kv) continue;

    const [, key, rawVal] = kv;
    const val = rawVal.trim();

    if (val === '') {
      // Check for YAML list items on subsequent lines
      const list = [];
      let j = i + 1;
      while (j < lines.length) {
        const nextLine = lines[j];
        const itemMatch = nextLine.match(/^\s+-\s+(.*)$/);
        if (!itemMatch) break;
        list.push(unquoteYamlString(itemMatch[1]));
        j += 1;
      }
      if (list.length > 0) {
        data[key] = list;
        i = j - 1;
      } else {
        data[key] = '';
      }
    } else if (val.startsWith('[') && val.endsWith(']')) {
      data[key] = parseInlineArray(val);
    } else if (val === 'true') {
      data[key] = true;
    } else if (val === 'false') {
      data[key] = false;
    } else {
      data[key] = unquoteYamlString(val);
    }
  }

  return { data, body };
}

export function serializeFrontmatter(data, body) {
  const lines = ['---'];
  lines.push(`title: ${quoteYamlString(data.title ?? '')}`);
  lines.push(`description: ${quoteYamlString(data.description ?? '')}`);
  lines.push(`pubDate: ${data.pubDate}`);
  if (data.updatedDate) {
    lines.push(`updatedDate: ${data.updatedDate}`);
  }
  const tags = Array.isArray(data.tags) ? data.tags : [];
  if (tags.length === 0) {
    lines.push('tags: []');
  } else {
    lines.push('tags:');
    for (const tag of tags) {
      lines.push(`  - ${quoteYamlString(tag)}`);
    }
  }
  lines.push(`draft: ${Boolean(data.draft)}`);
  if (typeof data.autoTranslated === 'boolean') {
    lines.push(`autoTranslated: ${data.autoTranslated}`);
  }
  if (data.sourceHash) {
    lines.push(`sourceHash: ${quoteYamlString(data.sourceHash)}`);
  }
  lines.push('---');

  const cleanBody = body.replace(/^\r?\n+/, '');
  return `${lines.join('\n')}\n\n${cleanBody.endsWith('\n') ? cleanBody : `${cleanBody}\n`}`;
}

export function protectMarkdown(markdown) {
  const tokens = [];
  let text = markdown;

  const saveToken = (prefix, value) => {
    const token = `ZX${prefix}${tokens.length}XZ`;
    tokens.push({ token, value });
    return token;
  };

  // 1. Protect fenced code blocks (``` or ~~~)
  text = text.replace(/(^|\n)(```|~~~)[^\n]*\n[\s\S]*?\n\2(?=\n|$)/g, (m) =>
    saveToken('CODEBLOCK', m),
  );

  // 2. Protect inline code (`...`)
  text = text.replace(/`+[^`\n]+`+/g, (m) => saveToken('INLINECODE', m));

  // 3. Protect Markdown link/image destinations [label](url) or ![alt](url)
  text = text.replace(
    /(\[[^\]]*\]\()([^)\s]+(?:\s+"[^"]*")?)(\))/g,
    (_, open, urlPart, close) => `${open}${saveToken('URL', urlPart)}${close}`,
  );

  return { text, tokens };
}

export function restoreMarkdown(translatedText, tokens) {
  let result = translatedText;
  // Restore in reverse order in case any token was nested
  for (let i = tokens.length - 1; i >= 0; i -= 1) {
    const { token, value } = tokens[i];
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Match even if translator inserted spaces around or inside token subtly
    const pattern = new RegExp(escaped, 'g');
    result = result.replace(pattern, () => value);
  }
  return result;
}

export function rewriteRelativeLinksToEn(markdown) {
  return markdown
    .replace(/(\]\()\/pt-br\/sobre\/?(\))/g, '$1/about/$2')
    .replace(/(\]\()\/sobre\/?(\))/g, '$1/about/$2')
    .replace(/(\]\()\/pt-br\/blog\//g, '$1/blog/')
    .replace(/(\]\()\/pt-br\/tags\//g, '$1/tags/');
}

function splitIntoChunks(text, maxChars = 1500) {
  if (text.length <= maxChars) return [text];

  const blocks = text.split(/(\n{2,})/);
  const chunks = [];
  let current = '';

  for (const part of blocks) {
    if (current.length + part.length > maxChars && current.length > 0) {
      chunks.push(current);
      current = part;
    } else {
      current += part;
    }
  }
  if (current.length > 0) chunks.push(current);
  return chunks;
}

async function fetchWithRetry(url, options, attempts = 3) {
  let lastErr;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, options);
      if (!response.ok) {
        const body = await response.text().catch(() => '');
        throw new Error(`HTTP ${response.status}: ${body.slice(0, 200)}`);
      }
      return response;
    } catch (err) {
      lastErr = err;
      if (attempt < attempts) {
        await new Promise((r) => setTimeout(r, 600 * attempt));
      }
    }
  }
  throw lastErr;
}

async function googleTranslateText(text) {
  if (!text.trim()) return text;
  const chunks = splitIntoChunks(text, 1400);
  const translatedChunks = [];

  for (const chunk of chunks) {
    const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=pt&tl=en&dt=t';
    const body = new URLSearchParams({ q: chunk });
    const res = await fetchWithRetry(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      },
      body: body.toString(),
    });
    const json = await res.json();
    const translated = Array.isArray(json?.[0])
      ? json[0].map((segment) => segment?.[0] ?? '').join('')
      : chunk;
    translatedChunks.push(translated);
  }

  return translatedChunks.join('');
}

async function translateWithGoogle({ title, description, body }) {
  const protectedBody = protectMarkdown(body);
  const [enTitle, enDescription, enProtectedBody] = await Promise.all([
    googleTranslateText(title),
    googleTranslateText(description),
    googleTranslateText(protectedBody.text),
  ]);

  const restoredBody = restoreMarkdown(enProtectedBody, protectedBody.tokens);
  return {
    title: enTitle.trim(),
    description: enDescription.trim(),
    body: rewriteRelativeLinksToEn(restoredBody),
  };
}

async function translateWithGemini({ title, description, body }, apiKey) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = `Translate the following Brazilian Portuguese technical blog post to natural, idiomatic English.
Rules:
- Preserve all Markdown formatting, headings, lists, blockquotes, tables, and inline code exactly.
- Do NOT translate code inside fenced code blocks or inline code backticks (except brief code comments if clearly prose).
- Preserve all URLs, and rewrite internal "/pt-br/sobre" or "/sobre" links to "/about/".
- Return ONLY valid JSON with keys: "title", "description", "body".

Input JSON:
${JSON.stringify({ title, description, body })}`;

  const res = await fetchWithRetry(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    }),
  });

  const payload = await res.json();
  const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Empty response from Gemini API.');
  }

  const parsed = JSON.parse(rawText);
  if (
    typeof parsed.title !== 'string' ||
    typeof parsed.description !== 'string' ||
    typeof parsed.body !== 'string'
  ) {
    throw new Error('Gemini API returned invalid JSON structure.');
  }

  return {
    title: parsed.title.trim(),
    description: parsed.description.trim(),
    body: rewriteRelativeLinksToEn(parsed.body),
  };
}

function loadCache() {
  if (!existsSync(CACHE_FILE)) return {};
  try {
    return JSON.parse(readFileSync(CACHE_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function saveCache(cache) {
  mkdirSync(CACHE_DIR, { recursive: true });
  writeFileSync(CACHE_FILE, `${JSON.stringify(cache, null, 2)}\n`, 'utf8');
}

export async function runTranslate({
  force = false,
  check = false,
} = {}) {
  if (!existsSync(PT_DIR)) {
    console.log('No pt-br blog directory found. Nothing to translate.');
    return { checked: 0, translated: 0, pending: 0 };
  }

  mkdirSync(EN_DIR, { recursive: true });
  const cache = loadCache();
  const files = readdirSync(PT_DIR)
    .filter((f) => ['.md', '.mdx'].includes(extname(f)))
    .sort();

  const geminiKey = process.env.GEMINI_API_KEY?.trim() || '';
  let translatedCount = 0;
  let pendingCount = 0;

  for (const file of files) {
    const ptPath = join(PT_DIR, file);
    const enPath = join(EN_DIR, file);
    const ptRaw = readFileSync(ptPath, 'utf8');
    const sourceHash = computeHash(ptRaw);
    const ptParsed = parseFrontmatter(ptRaw);

    if (existsSync(enPath)) {
      const enRaw = readFileSync(enPath, 'utf8');
      const enParsed = parseFrontmatter(enRaw);
      if (enParsed.data.autoTranslated !== true) {
        console.log(`[skip] ${file} (manual English version)`);
        continue;
      }
      if (!force && enParsed.data.sourceHash === sourceHash) {
        console.log(`[ok] ${file} (up to date)`);
        continue;
      }
    }

    if (!force && cache[file]?.sourceHash === sourceHash && cache[file]?.content) {
      if (check) {
        console.log(`[cache-hit] ${file} (available in cache)`);
        continue;
      }
      writeFileSync(enPath, cache[file].content, 'utf8');
      console.log(`[cache] Restored ${file}`);
      continue;
    }

    if (check) {
      pendingCount += 1;
      console.log(`[pending] ${file} needs translation`);
      continue;
    }

    const input = {
      title: String(ptParsed.data.title ?? ''),
      description: String(ptParsed.data.description ?? ''),
      body: ptParsed.body,
    };

    const provider = geminiKey ? 'gemini' : 'google-translate';
    console.log(`[translate:${provider}] ${file}...`);

    const translated = geminiKey
      ? await translateWithGemini(input, geminiKey)
      : await translateWithGoogle(input);

    const enContent = serializeFrontmatter(
      {
        title: translated.title,
        description: translated.description,
        pubDate: ptParsed.data.pubDate,
        updatedDate: ptParsed.data.updatedDate,
        tags: ptParsed.data.tags,
        draft: ptParsed.data.draft,
        autoTranslated: true,
        sourceHash,
      },
      translated.body,
    );

    writeFileSync(enPath, enContent, 'utf8');
    cache[file] = { sourceHash, provider, content: enContent };
    saveCache(cache);
    translatedCount += 1;
    console.log(`[done] Wrote src/content/blog/en/${file}`);
  }

  return { checked: files.length, translated: translatedCount, pending: pendingCount };
}

const isCli =
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCli) {
  const args = new Set(process.argv.slice(2));
  const force = args.has('--force');
  const check = args.has('--check');

  runTranslate({ force, check })
    .then(({ checked, translated, pending }) => {
      if (check && pending > 0) {
        console.error(`${pending} post(s) need translation.`);
        process.exit(1);
      }
      console.log(
        `Summary: ${checked} PT-BR post(s) checked, ${translated} translated.`,
      );
    })
    .catch((err) => {
      console.error('Translation failed:', err);
      process.exit(1);
    });
}
